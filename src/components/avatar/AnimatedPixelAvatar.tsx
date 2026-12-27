import { useEffect, useMemo, useRef } from 'react';

interface AnimatedPixelAvatarProps {
  sourceCanvas: HTMLCanvasElement;
  label: string;
  displayWidth: number;
  displayHeight: number;
  cssFilter?: string;
  /** Offset in seconds so multiple avatars animate asynchronously */
  phaseOffset?: number;
  /** Incrementing counter that immediately triggers a cheerful wave pose */
  waveTrigger?: number;
  /** Optional baby/toddler flag for slightly softer head-heavy proportions */
  isChild?: boolean;
  /** Optional exact neck/chin vertical anchor (0..1) from compositeAvatar headBounds */
  neckYFrac?: number;
  className?: string;
}

interface LimbPart {
  canvas: HTMLCanvasElement;
  /** Pivot inside sourceCanvas pixel coordinates */
  pivotX: number;
  pivotY: number;
  /** Top-left offset of part canvas inside sourceCanvas */
  offsetX: number;
  offsetY: number;
}

interface RiggedSprite {
  w: number;
  h: number;
  cx: number;
  neckY: number;
  shoulderY: number;
  hipY: number;
  /** Gentle rotation multiplier so long hair/hijab/collars never show a horizontal slice line */
  headRotScale: number;
  bodyCanvas: HTMLCanvasElement;
  leftArm: LimbPart | null;
  rightArm: LimbPart | null;
}

const RIG_CACHE = new WeakMap<HTMLCanvasElement, RiggedSprite>();

/**
 * Extracts strictly separated outer arms using per-row transparent gap contours
 * and a 4-connected BFS flood fill so clothing (shorts, skirts, shirt hems, or hair)
 * NEVER gets sliced onto an arm.
 */
function buildContourSafeRig(
  src: HTMLCanvasElement,
  isChild: boolean,
  neckYFrac?: number,
): RiggedSprite {
  const cached = RIG_CACHE.get(src);
  if (cached) return cached;

  const w = src.width;
  const h = src.height;
  const cx = w * 0.5;

  const workCtx = src.getContext('2d', { willReadFrequently: true });
  if (!workCtx || w < 16 || h < 24) {
    const empty: RiggedSprite = {
      w,
      h,
      cx,
      neckY: Math.round(h * (neckYFrac ?? (isChild ? 0.30 : 0.20))),
      shoulderY: Math.round(h * ((neckYFrac ?? (isChild ? 0.30 : 0.20)) + 0.03)),
      hipY: h * (isChild ? 0.52 : 0.46),
      headRotScale: 0.4,
      bodyCanvas: src,
      leftArm: null,
      rightArm: null,
    };
    RIG_CACHE.set(src, empty);
    return empty;
  }

  const img = workCtx.getImageData(0, 0, w, h);
  const d = img.data;
  const alphaAt = (x: number, y: number): number => {
    if (x < 0 || x >= w || y < 0 || y >= h) return 0;
    return d[(y * w + x) * 4 + 3];
  };

  // 1. Measure row silhouette widths for smart neck detection
  const spanWidth = new Float32Array(h);
  for (let y = 0; y < h; y++) {
    let lx = -1;
    let rx = -1;
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 35) {
        lx = x;
        break;
      }
    }
    if (lx >= 0) {
      for (let x = w - 1; x >= lx; x--) {
        if (d[(y * w + x) * 4 + 3] > 35) {
          rx = x;
          break;
        }
      }
      spanWidth[y] = rx - lx + 1;
    }
  }

  let neckY: number;
  if (typeof neckYFrac === 'number' && neckYFrac > 0.08 && neckYFrac < 0.65) {
    neckY = Math.round(h * neckYFrac);
  } else {
    const neckMinY = Math.round(h * (isChild ? 0.22 : 0.13));
    const neckMaxY = Math.round(h * (isChild ? 0.38 : 0.27));
    neckY = Math.round(h * (isChild ? 0.30 : 0.19));
    let minSpan = Infinity;
    for (let y = neckMinY; y <= neckMaxY; y++) {
      const sw = spanWidth[y];
      if (sw > w * 0.1 && sw < minSpan) {
        minSpan = sw;
        neckY = y;
      }
    }
  }

  let maxHeadSpan = 1;
  for (let y = Math.round(h * 0.04); y < neckY; y++) {
    if (spanWidth[y] > maxHeadSpan) maxHeadSpan = spanWidth[y];
  }
  const neckRatio = (spanWidth[neckY] || maxHeadSpan) / maxHeadSpan;
  // Long hair, hijab, or wide collars stay seamless with gentle head tilt; clear necks tilt more freely
  const headRotScale = neckRatio > 0.72 ? 0.22 : 0.62;

  const shoulderY = Math.round(Math.min(h * 0.42, neckY + h * 0.045));
  const hipY = Math.round(Math.min(h * 0.62, neckY + (h - neckY) * (isChild ? 0.32 : 0.34)));

  // Ownership map: 0 = body, 1 = leftArm, 2 = rightArm
  const owner = new Uint8Array(w * h);

  const extractSideArm = (side: 'left' | 'right', ownerTag: 1 | 2): LimbPart | null => {
    const yScanStart = Math.round(shoulderY + h * 0.08);
    const yScanEnd = Math.round(Math.min(h * 0.68, hipY + h * 0.22));
    const minGapPx = Math.max(2, Math.round(w * 0.012));

    // Per-row gap detection: torso -> transparent corridor >= minGapPx -> outer arm pixels
    const rowArmSeedX = new Int16Array(h).fill(-1);
    const rowGapStartX = new Int16Array(h).fill(-1);
    const rowGapEndX = new Int16Array(h).fill(-1);

    let gapRowCount = 0;
    let firstGapY = -1;
    let lastGapY = -1;

    for (let y = yScanStart; y <= yScanEnd; y++) {
      let seenTorso = false;
      let transparentRun = 0;
      let gStart = -1;

      if (side === 'right') {
        const xFrom = Math.round(w * 0.54);
        const xTo = w - 1;
        for (let x = xFrom; x <= xTo; x++) {
          const a = alphaAt(x, y);
          if (a > 40) {
            if (seenTorso && transparentRun >= minGapPx) {
              // Confirmed separate outer arm pixel!
              rowGapStartX[y] = gStart;
              rowGapEndX[y] = x - 1;
              rowArmSeedX[y] = x;
              gapRowCount++;
              if (firstGapY < 0) firstGapY = y;
              lastGapY = y;
              break;
            }
            seenTorso = true;
            transparentRun = 0;
            gStart = -1;
          } else if (seenTorso) {
            if (transparentRun === 0) gStart = x;
            transparentRun++;
          }
        }
      } else {
        const xFrom = Math.round(w * 0.46);
        const xTo = 0;
        for (let x = xFrom; x >= xTo; x--) {
          const a = alphaAt(x, y);
          if (a > 40) {
            if (seenTorso && transparentRun >= minGapPx) {
              rowGapStartX[y] = gStart;
              rowGapEndX[y] = x + 1;
              rowArmSeedX[y] = x;
              gapRowCount++;
              if (firstGapY < 0) firstGapY = y;
              lastGapY = y;
              break;
            }
            seenTorso = true;
            transparentRun = 0;
            gStart = -1;
          } else if (seenTorso) {
            if (transparentRun === 0) gStart = x;
            transparentRun++;
          }
        }
      }
    }

    const totalScanH = Math.max(1, yScanEnd - yScanStart + 1);
    const gapSpanH = lastGapY >= firstGapY ? lastGapY - firstGapY + 1 : 0;

    // Require a clear, continuous transparent gap between arm and torso/pants
    if (gapRowCount < Math.max(10, totalScanH * 0.30) || gapSpanH < h * 0.09) {
      return null;
    }

    // Strictly reject if there are major closed-gap breaks inside the arm corridor
    const missingGapRows = gapSpanH - gapRowCount;
    if (missingGapRows > Math.max(2, Math.round(gapSpanH * 0.08))) {
      return null;
    }

    const armMaskTopY = firstGapY;
    const armMaskBotY = Math.min(h - 1, lastGapY);

    // Strictly collect pixels on rows with a confirmed transparent torso-to-arm gap.
    // Never propagate an inner boundary across a gapless row so wide shorts/skirts/shirts
    // can mathematically NEVER leak into an arm mask.
    const visited = new Uint8Array(w * h);
    const queue = new Int32Array(w * h);

    // Pick the single middle gap row as seed so we extract only ONE connected arm mass
    const midY = Math.round((armMaskTopY + armMaskBotY) * 0.5);
    let seedY = -1;
    let bestDist = Infinity;
    for (let y = armMaskTopY; y <= armMaskBotY; y++) {
      if (rowArmSeedX[y] >= 0) {
        const dist = Math.abs(y - midY);
        if (dist < bestDist) {
          bestDist = dist;
          seedY = y;
        }
      }
    }
    if (seedY < 0) return null;

    const startIdx = seedY * w + rowArmSeedX[seedY];
    if (alphaAt(rowArmSeedX[seedY], seedY) < 25) return null;

    let qHead = 0;
    let qTail = 0;
    visited[startIdx] = 1;
    queue[qTail++] = startIdx;

    let minAX = w;
    let maxAX = 0;
    let minAY = h;
    let maxAY = 0;
    let count = 0;

    const armPixels: number[] = [];

    while (qHead < qTail) {
      const cur = queue[qHead++];
      const x = cur % w;
      const y = (cur - x) / w;

      if (y < armMaskTopY || y > armMaskBotY) continue;
      const innerBound = rowGapEndX[y];
      // Hard row barrier: refuse to step onto any row without a confirmed transparent gap!
      if (innerBound < 0) continue;

      // Hard horizontal barrier: NEVER step inward across the gap into shorts, skirt, or shirt!
      const isStrictlyOutside =
        side === 'right' ? x > innerBound : x < innerBound;
      if (!isStrictlyOutside) continue;

      const p = cur * 4;
      if (d[p + 3] < 25) continue;

      armPixels.push(cur);
      count++;
      if (x < minAX) minAX = x;
      if (x > maxAX) maxAX = x;
      if (y < minAY) minAY = y;
      if (y > maxAY) maxAY = y;

      const neighbors = [
        x > 0 ? cur - 1 : -1,
        x < w - 1 ? cur + 1 : -1,
        y > armMaskTopY ? cur - w : -1,
        y < armMaskBotY ? cur + w : -1,
      ];
      for (let i = 0; i < 4; i++) {
        const ni = neighbors[i];
        if (ni >= 0 && !visited[ni]) {
          visited[ni] = 1;
          queue[qTail++] = ni;
        }
      }
    }

    // Sanity guards: reject if extracted piece is too tiny, too wide, or abnormally shaped
    const armW = maxAX - minAX + 1;
    const armH = maxAY - minAY + 1;
    if (
      count < 40 ||
      armW < 4 ||
      armH < Math.round(h * 0.08) ||
      armW > Math.round(w * 0.28) ||
      armH > Math.round(h * 0.42)
    ) {
      return null;
    }

    // Clean-termination guard: if opaque hand/clothing pixels continue directly below maxAY
    // (e.g. a thumb kissing red shorts on SD uniform), abort arm slicing so zero fingers clip!
    if (maxAY < h - 1) {
      let touchingBelow = 0;
      for (let i = 0; i < armPixels.length; i++) {
        const idx = armPixels[i];
        const py = Math.floor(idx / w);
        if (py === maxAY) {
          const px = idx % w;
          if (alphaAt(px, maxAY + 1) > 40) {
            touchingBelow++;
          }
        }
      }
      if (touchingBelow >= 2) {
        return null;
      }
    }

    // Compute exact horizontal center of top rows of the arm for natural joint pivot
    let topSumX = 0;
    let topCnt = 0;
    const topScanH = Math.min(maxAY, minAY + Math.max(3, Math.round(armH * 0.14)));
    for (let i = 0; i < armPixels.length; i++) {
      const idx = armPixels[i];
      const py = Math.floor(idx / w);
      if (py <= topScanH) {
        topSumX += idx % w;
        topCnt++;
      }
    }
    const pivotX = topCnt > 0 ? topSumX / topCnt : (minAX + maxAX) * 0.5;
    // Slight inward/upward pivot keeps the arm shoulder tucked seamlessly beneath the sleeve cuff
    const pivotY = minAY + Math.min(2, armH * 0.03);

    const pad = 1;
    const ox = Math.max(0, minAX - pad);
    const oy = Math.max(0, minAY - pad);
    const pw = Math.min(w - ox, armW + pad * 2);
    const ph = Math.min(h - oy, armH + pad * 2);

    const partCanvas = document.createElement('canvas');
    partCanvas.width = pw;
    partCanvas.height = ph;
    const pctx = partCanvas.getContext('2d');
    if (!pctx) return null;

    const pImg = pctx.createImageData(pw, ph);
    const pd = pImg.data;

    for (let i = 0; i < armPixels.length; i++) {
      const idx = armPixels[i];
      const px = idx % w;
      const py = (idx - px) / w;
      const si = idx * 4;
      const di = ((py - oy) * pw + (px - ox)) * 4;
      pd[di] = d[si];
      pd[di + 1] = d[si + 1];
      pd[di + 2] = d[si + 2];
      pd[di + 3] = d[si + 3];

      // Mark strictly owned pixels (keep top 2 rows on body as rounded shoulder socket under cuff)
      if (py > minAY + 1) {
        owner[idx] = ownerTag;
      }
    }

    pctx.putImageData(pImg, 0, 0);

    return {
      canvas: partCanvas,
      pivotX,
      pivotY,
      offsetX: ox,
      offsetY: oy,
    };
  };

  const rightArm = extractSideArm('right', 2);
  const leftArm = extractSideArm('left', 1);

  // Build clean bodyCanvas with ONLY exact BFS-owned arm pixels removed (zero sliced clothes!)
  const bodyCanvas = document.createElement('canvas');
  bodyCanvas.width = w;
  bodyCanvas.height = h;
  const bctx = bodyCanvas.getContext('2d');
  if (bctx) {
    const bodyImg = new ImageData(new Uint8ClampedArray(d), w, h);
    const bd = bodyImg.data;
    for (let i = 0; i < owner.length; i++) {
      if (owner[i] !== 0) {
        bd[i * 4 + 3] = 0;
      }
    }
    bctx.putImageData(bodyImg, 0, 0);
  }

  const rig: RiggedSprite = {
    w,
    h,
    cx,
    neckY,
    shoulderY,
    hipY,
    headRotScale,
    bodyCanvas,
    leftArm,
    rightArm,
  };

  RIG_CACHE.set(src, rig);
  return rig;
}

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

interface PoseState {
  headRot: number;
  headY: number;
  headX: number;
  bodyRot: number;
  breatheScaleY: number;
  breatheScaleX: number;
  bounceY: number;
  rightArmRot: number;
  leftArmRot: number;
  shadowScale: number;
  shadowShiftX: number;
}

function evaluatePose(timeSec: number, waveBurstAge: number, headRotScale: number): PoseState {
  const cycle = ((timeSec % 10.5) + 10.5) % 10.5;
  const breath = Math.sin(timeSec * 2.15);
  const microHead = (Math.sin(timeSec * 1.15) * 0.026 + Math.sin(timeSec * 0.47) * 0.012) * headRotScale;

  // Base lively idle pose (subtle breathing, head nod/tilt, soft arm sway)
  const pose: PoseState = {
    headRot: microHead,
    headY: breath * -0.0014,
    headX: Math.sin(timeSec * 1.15) * 0.002 * headRotScale,
    bodyRot: Math.sin(timeSec * 0.92) * 0.014,
    breatheScaleY: 1 + breath * 0.011,
    breatheScaleX: 1 - breath * 0.005,
    bounceY: Math.max(0, breath) * -0.003,
    rightArmRot: -0.04 + Math.sin(timeSec * 1.8) * 0.028,
    leftArmRot: 0.04 + Math.sin(timeSec * 1.8 + 1.1) * 0.028,
    shadowScale: 1 - Math.max(0, breath) * 0.025,
    shadowShiftX: Math.sin(timeSec * 0.92) * 0.012,
  };

  // Cheerful waving pose (auto cycle 2.2..4.8s or instant tap burst 0..2.2s)
  let waveEnv = 0;
  let wavePhase = timeSec;
  if (waveBurstAge >= 0 && waveBurstAge < 2.2) {
    waveEnv = smoothstep(0, 0.25, waveBurstAge) * (1 - smoothstep(1.75, 2.2, waveBurstAge));
    wavePhase = waveBurstAge;
  } else if (cycle >= 2.2 && cycle < 4.8) {
    const local = cycle - 2.2;
    waveEnv = smoothstep(0, 0.38, local) * (1 - smoothstep(2.05, 2.6, local));
    wavePhase = local;
  }

  if (waveEnv > 0.001) {
    // Gentle friendly outward wave so sleeve cuff and upper arm always look 100% joined
    const swing = Math.sin(wavePhase * 9.0);
    const targetRight = -0.29 + swing * 0.12;
    const hop = Math.abs(Math.sin(wavePhase * 4.5)) * -0.012;

    pose.rightArmRot += (targetRight - pose.rightArmRot) * waveEnv;
    pose.leftArmRot += (0.09 - pose.leftArmRot) * waveEnv;
    pose.headRot += ((0.055 + swing * 0.02) * headRotScale - pose.headRot) * waveEnv;
    pose.bodyRot += (-0.018 - pose.bodyRot) * waveEnv;
    pose.bounceY += hop * waveEnv;
    pose.shadowScale -= 0.05 * waveEnv * Math.abs(Math.sin(wavePhase * 4.5));
  }

  // Confident standing pose (5.5..7.6s)
  if (cycle >= 5.5 && cycle < 7.6 && waveEnv < 0.1) {
    const local = cycle - 5.5;
    const pEnv = smoothstep(0, 0.35, local) * (1 - smoothstep(1.65, 2.1, local));
    pose.rightArmRot += (-0.14 - pose.rightArmRot) * pEnv;
    pose.leftArmRot += (0.14 - pose.leftArmRot) * pEnv;
    pose.headRot += (-0.04 * headRotScale - pose.headRot) * pEnv;
    pose.headY += -0.0018 * pEnv;
    pose.bodyRot += (0.022 - pose.bodyRot) * pEnv;
    pose.breatheScaleY += 0.014 * pEnv;
  }

  // Gentle weight-shift / energetic bounce (8.1..9.9s)
  if (cycle >= 8.1 && cycle < 9.9 && waveEnv < 0.1) {
    const local = cycle - 8.1;
    const sEnv = smoothstep(0, 0.28, local) * (1 - smoothstep(1.5, 1.8, local));
    const stepWave = Math.sin(local * 6.0);
    const stepAbs = Math.abs(stepWave);
    pose.bodyRot += stepWave * 0.024 * sEnv;
    pose.headRot += -stepWave * 0.026 * headRotScale * sEnv;
    pose.rightArmRot += (-0.03 + stepWave * 0.08 - pose.rightArmRot) * sEnv;
    pose.leftArmRot += (0.03 + stepWave * 0.08 - pose.leftArmRot) * sEnv;
    pose.bounceY += stepAbs * -0.012 * sEnv;
    pose.shadowScale -= stepAbs * 0.045 * sEnv;
    pose.shadowShiftX += stepWave * 0.02 * sEnv;
  }

  return pose;
}

/**
 * Real-time 60fps Canvas Puppet renderer for HD static pixel-art avatars.
 * Uses contour-aware per-row transparent gap BFS extraction so clothing (shorts,
 * skirts, shirts, hair) is NEVER clipped onto waving arms and ZERO stray lines appear.
 */
export function AnimatedPixelAvatar({
  sourceCanvas,
  label,
  displayWidth,
  displayHeight,
  cssFilter,
  phaseOffset = 0,
  waveTrigger = 0,
  isChild = false,
  neckYFrac,
  className = '',
}: AnimatedPixelAvatarProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shadowRef = useRef<HTMLSpanElement | null>(null);
  const burstStartRef = useRef<number>(-999);
  const prevTriggerRef = useRef<number>(waveTrigger);

  const rig = useMemo(
    () => buildContourSafeRig(sourceCanvas, isChild, neckYFrac),
    [sourceCanvas, isChild, neckYFrac],
  );

  useEffect(() => {
    if (waveTrigger !== prevTriggerRef.current) {
      prevTriggerRef.current = waveTrigger;
      burstStartRef.current = performance.now() / 1000;
    }
  }, [waveTrigger]);

  // Transparent padding around sprite box so waving hands never clip at canvas edges
  const padXFrac = 0.36;
  const padTopFrac = 0.16;
  const padBotFrac = 0.05;

  const logicalW = Math.max(36, Math.round(displayWidth * (1 + padXFrac * 2)));
  const logicalH = Math.max(48, Math.round(displayHeight * (1 + padTopFrac + padBotFrac)));
  const padBotPx = Math.max(2, Math.round(displayHeight * padBotFrac));
  const baseLeft = (logicalW - displayWidth) * 0.5;
  const baseTop = logicalH - displayHeight - padBotPx;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(logicalW * dpr);
    canvas.height = Math.round(logicalH * dpr);

    const sx = displayWidth / Math.max(1, rig.w);
    const sy = displayHeight / Math.max(1, rig.h);

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const renderFrame = (nowMs: number) => {
      const nowSec = nowMs / 1000;
      const t = reducedMotion ? 0 : nowSec + phaseOffset;
      const burstAge = burstStartRef.current >= 0 ? nowSec - burstStartRef.current : -1;

      const pose = reducedMotion
        ? {
            headRot: 0,
            headY: 0,
            headX: 0,
            bodyRot: 0,
            breatheScaleY: 1,
            breatheScaleX: 1,
            bounceY: 0,
            rightArmRot: 0,
            leftArmRot: 0,
            shadowScale: 1,
            shadowShiftX: 0,
          }
        : evaluatePose(t, burstAge, rig.headRotScale);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, logicalW, logicalH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      const groundPivotX = baseLeft + displayWidth * 0.5;
      const groundPivotY = baseTop + displayHeight;
      const drawBounceY = pose.bounceY * displayHeight;

      if (shadowRef.current) {
        shadowRef.current.style.transform = `translateX(${(pose.shadowShiftX * displayWidth).toFixed(1)}px) scaleX(${pose.shadowScale.toFixed(3)})`;
      }

      ctx.save();
      ctx.translate(groundPivotX, groundPivotY + drawBounceY);
      ctx.rotate(pose.bodyRot);
      ctx.scale(pose.breatheScaleX, pose.breatheScaleY);
      ctx.translate(-rig.cx * sx, -rig.h * sy);

      // 1. Unified Body (legs + pelvis + torso — zero vertical seam down pants/skirts!)
      const neckY = rig.neckY;
      const bodyStartY = Math.max(0, neckY - 4);
      const bodyH = rig.h - bodyStartY;
      ctx.drawImage(
        rig.bodyCanvas,
        0,
        bodyStartY,
        rig.w,
        bodyH,
        0,
        bodyStartY * sy,
        rig.w * sx,
        bodyH * sy,
      );

      // 2. Articulated Left Arm (drawn cleanly over shoulder socket, strictly arm pixels only)
      if (rig.leftArm) {
        ctx.save();
        ctx.translate(rig.leftArm.pivotX * sx, rig.leftArm.pivotY * sy);
        ctx.rotate(pose.leftArmRot);
        ctx.drawImage(
          rig.leftArm.canvas,
          (rig.leftArm.offsetX - rig.leftArm.pivotX) * sx,
          (rig.leftArm.offsetY - rig.leftArm.pivotY) * sy,
          rig.leftArm.canvas.width * sx,
          rig.leftArm.canvas.height * sy,
        );
        ctx.restore();
      }

      // 3. Articulated Right Arm (waving hand — drawn cleanly over shoulder socket)
      if (rig.rightArm) {
        ctx.save();
        ctx.translate(rig.rightArm.pivotX * sx, rig.rightArm.pivotY * sy);
        ctx.rotate(pose.rightArmRot);
        ctx.drawImage(
          rig.rightArm.canvas,
          (rig.rightArm.offsetX - rig.rightArm.pivotX) * sx,
          (rig.rightArm.offsetY - rig.rightArm.pivotY) * sy,
          rig.rightArm.canvas.width * sx,
          rig.rightArm.canvas.height * sy,
        );
        ctx.restore();
      }

      // 4. Head (rotates smoothly around neck pivot with subtle overlap!)
      const headH = Math.min(rig.h, neckY + 3);
      ctx.save();
      ctx.translate(
        (rig.cx + pose.headX * rig.w) * sx,
        (neckY + pose.headY * rig.h) * sy,
      );
      ctx.rotate(pose.headRot);
      ctx.drawImage(
        rig.bodyCanvas,
        0,
        0,
        rig.w,
        headH,
        -rig.cx * sx,
        -neckY * sy,
        rig.w * sx,
        headH * sy,
      );
      ctx.restore();

      ctx.restore();

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [rig, logicalW, logicalH, displayWidth, displayHeight, baseLeft, baseTop, phaseOffset]);

  const shadowW = Math.max(16, Math.round(displayWidth * 0.4));
  const shadowH = Math.max(3, Math.round(displayHeight * 0.032));

  return (
    <div
      role="img"
      aria-label={label}
      style={{
        width: displayWidth,
        height: displayHeight,
      }}
      className={`relative shrink-0 select-none flex items-end justify-center overflow-visible ${className}`}
    >
      <span
        ref={shadowRef}
        aria-hidden="true"
        style={{
          width: shadowW,
          height: shadowH,
        }}
        className="pointer-events-none absolute -bottom-[1px] rounded-full bg-[#1C1410]/18 transition-none"
      />
      <canvas
        ref={canvasRef}
        style={{
          width: logicalW,
          height: logicalH,
          position: 'absolute',
          bottom: -padBotPx,
          left: '50%',
          transform: 'translateX(-50%)',
          filter: cssFilter,
        }}
        className="pointer-events-none block select-none z-[1]"
      />
    </div>
  );
}
