/**
 * Offscreen canvas processor for static high-res pixel-art sprite presets:
 *  - Edge-connected flood-fill removes solid #FFFFFF background while keeping interior whites
 *    (shirts, socks, shoes, sclera, metal speculars) 100% crisp and opaque.
 *  - Optional corner watermark removal (e.g. top-left label on streetwear reference #3).
 *  - Optional floor-shadow oval removal beneath shoes.
 *  - Tight auto-crop bounding box so every sprite aligns bottom-center consistently on stage.
 *  - 1px anti-halo edge fringe cleanup for JPEG compression edges around dark outlines.
 */

export interface AvatarHeadBounds {
  /** Horizontal center of the composited head as fraction of canvas width (0..1) */
  centerX: number;
  /** Top edge of the composited head/hair/hat as fraction of canvas height (0..1) */
  topY: number;
  /** Chin/collar anchor as fraction of canvas height (0..1) */
  chinY: number;
  /** Head/face height as fraction of canvas height (0..1) */
  headHeight: number;
  hasHat: boolean;
}

export interface ProcessedSprite {
  canvas: HTMLCanvasElement;
  dataUrl: string;
  width: number;
  height: number;
  headBounds?: AvatarHeadBounds;
}

export interface ProcessSpriteOptions {
  clearRect?: { x: number; y: number; w: number; h: number };
  stripFloorShadow?: boolean;
}

const SPRITE_CACHE = new Map<string, ProcessedSprite>();
const IN_FLIGHT = new Map<string, Promise<ProcessedSprite>>();

function isWhiteBg(r: number, g: number, b: number): boolean {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const sat = maxC - minC;
  return r >= 226 && g >= 226 && b >= 226 && sat <= 28;
}

function isSoftFloorGrey(r: number, g: number, b: number): boolean {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const sat = maxC - minC;
  const lum = (r + g + b) / 3;
  // Soft light-neutral shadow grey (not dark shoe leather or black outlines!)
  return lum >= 152 && sat <= 18;
}

function processImageElement(
  img: HTMLImageElement,
  opts: ProcessSpriteOptions,
): ProcessedSprite {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;

  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    return { canvas: work, dataUrl: img.src, width: w, height: h };
  }

  ctx.drawImage(img, 0, 0, w, h);
  const srcUrl = img.currentSrc || img.src;
  const tl = ctx.getImageData(0, 0, 1, 1).data[3];
  const tr = ctx.getImageData(Math.max(0, w - 1), 0, 1, 1).data[3];
  // Fast path: sprite was already pre-cut to transparent WebP/PNG at build time
  if (!opts.clearRect && !opts.stripFloorShadow && (tl < 20 || tr < 20)) {
    return {
      canvas: work,
      dataUrl: srcUrl,
      width: w,
      height: h,
    };
  }

  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // 1. Optional corner watermark clear (set pixels pure white so flood-fill wipes them cleanly)
  if (opts.clearRect) {
    const x0 = Math.max(0, Math.floor(opts.clearRect.x * w));
    const y0 = Math.max(0, Math.floor(opts.clearRect.y * h));
    const x1 = Math.min(w, Math.ceil((opts.clearRect.x + opts.clearRect.w) * w));
    const y1 = Math.min(h, Math.ceil((opts.clearRect.y + opts.clearRect.h) * h));
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const i = (y * w + x) * 4;
        d[i] = 255;
        d[i + 1] = 255;
        d[i + 2] = 255;
        d[i + 3] = 255;
      }
    }
  }

  // 2. Edge-connected BFS flood fill for pure white background
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const pushIfBg = (x: number, y: number, allowGrey: boolean) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    const p = idx * 4;
    const r = d[p];
    const g = d[p + 1];
    const b = d[p + 2];
    const match = isWhiteBg(r, g, b) || (allowGrey && isSoftFloorGrey(r, g, b));
    if (match) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    pushIfBg(x, 0, false);
    pushIfBg(x, h - 1, false);
  }
  for (let y = 0; y < h; y++) {
    pushIfBg(0, y, false);
    pushIfBg(w - 1, y, false);
  }

  const shadowStartRow = Math.floor(h * 0.90);

  while (head < tail) {
    const cur = queue[head++];
    const cx = cur % w;
    const cy = (cur - cx) / w;
    const p = cur * 4;
    d[p + 3] = 0;

    const allowGrey = Boolean(opts.stripFloorShadow) && cy >= shadowStartRow;

    if (cx > 0) pushIfBg(cx - 1, cy, allowGrey);
    if (cx < w - 1) pushIfBg(cx + 1, cy, allowGrey);
    if (cy > 0) pushIfBg(cx, cy - 1, allowGrey);
    if (cy < h - 1) pushIfBg(cx, cy + 1, allowGrey);
  }

  // 3. Soft 1px white JPEG-compression fringe removal adjacent to transparent background
  const fringeClear: number[] = [];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const p = idx * 4;
      if (d[p + 3] === 0) continue;
      const nearBg =
        d[(idx - 1) * 4 + 3] === 0 ||
        d[(idx + 1) * 4 + 3] === 0 ||
        d[(idx - w) * 4 + 3] === 0 ||
        d[(idx + w) * 4 + 3] === 0;
      if (!nearBg) continue;
      const r = d[p];
      const g = d[p + 1];
      const b = d[p + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const lum = (r + g + b) / 3;
      if (lum > 195 && maxC - minC < 30) {
        fringeClear.push(p);
      }
    }
  }
  for (let i = 0; i < fringeClear.length; i++) {
    d[fringeClear[i] + 3] = 0;
  }

  // 4. Find tight non-transparent bounding box
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  let found = false;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        found = true;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  if (!found) {
    return { canvas: work, dataUrl: work.toDataURL('image/png'), width: w, height: h };
  }

  // Small symmetric horizontal padding so silhouettes never kiss canvas bounds
  const padX = Math.round(Math.max(4, (maxX - minX) * 0.03));
  const padTop = Math.round(Math.max(4, (maxY - minY) * 0.015));
  const padBot = 2;

  const cropX = Math.max(0, minX - padX);
  const cropY = Math.max(0, minY - padTop);
  const cropW = Math.min(w - cropX, maxX - minX + 1 + padX * 2);
  const cropH = Math.min(h - cropY, maxY - minY + 1 + padTop + padBot);

  const out = document.createElement('canvas');
  out.width = cropW;
  out.height = cropH;
  const octx = out.getContext('2d');
  if (octx) {
    octx.imageSmoothingEnabled = false;
    octx.drawImage(work, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
  }

  return {
    canvas: out,
    dataUrl: out.toDataURL('image/png'),
    width: cropW,
    height: cropH,
  };
}

export function getCachedProcessedSprite(key: string): ProcessedSprite | undefined {
  return SPRITE_CACHE.get(key);
}

export function loadProcessedSprite(
  src: string,
  opts: ProcessSpriteOptions = {},
): Promise<ProcessedSprite> {
  const key = `${src}|${opts.clearRect ? 'c' : '0'}|${opts.stripFloorShadow ? 's' : '0'}`;
  const cached = SPRITE_CACHE.get(key);
  if (cached) return Promise.resolve(cached);

  const pending = IN_FLIGHT.get(key);
  if (pending) return pending;

  const promise = new Promise<ProcessedSprite>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const result = processImageElement(img, opts);
        SPRITE_CACHE.set(key, result);
        IN_FLIGHT.delete(key);
        resolve(result);
      } catch (err) {
        IN_FLIGHT.delete(key);
        reject(err);
      }
    };
    img.onerror = (err) => {
      IN_FLIGHT.delete(key);
      reject(err);
    };
    img.src = src;
  });

  IN_FLIGHT.set(key, promise);
  return promise;
}

export function getSpriteCacheKey(src: string, opts: ProcessSpriteOptions = {}): string {
  return `${src}|${opts.clearRect ? 'c' : '0'}|${opts.stripFloorShadow ? 's' : '0'}`;
}

export function preloadAllAvatarSprites(
  presets: ReadonlyArray<{
    src: string;
    clearRect?: { x: number; y: number; w: number; h: number };
    stripFloorShadow?: boolean;
  }>,
): void {
  if (typeof window === 'undefined') return;
  for (const preset of presets) {
    loadProcessedSprite(preset.src, {
      clearRect: preset.clearRect,
      stripFloorShadow: preset.stripFloorShadow,
    }).catch(() => {
      // Individual components handle load failures gracefully
    });
  }
}

export type AgeVisualBand = 'none' | 'mid' | 'mature' | 'silver' | 'elder';

export function getAgeVisualBand(age: number): AgeVisualBand {
  if (age >= 75) return 'elder';
  if (age >= 60) return 'silver';
  if (age >= 45) return 'mature';
  if (age >= 30) return 'mid';
  return 'none';
}

const AGED_SPRITE_CACHE = new Map<string, ProcessedSprite>();

function isSkinPixel(r: number, g: number, b: number): boolean {
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const sat = maxC - minC;
  // Covers fair (#F2C7A5) through deep warm brown (#835133) Indonesian skin tones
  return r > 98 && g > 58 && b > 34 && r > g && g >= b - 8 && sat >= 18 && sat <= 140;
}

/**
 * Generates a cached aged variant of a processed pixel sprite:
 *  - Leaves crisp 1px outer silhouette outlines intact
 *  - Keeps hijab fabric vibrant & black peci caps black while still aging faces/brows
 *  - Greys black AND warm brown hair progressively:
 *      mid (35–49)    -> temple silver flecks
 *      mature (50–64) -> salt-and-pepper hair + faint brow silvering + soft smile/under-eye lines
 *      silver (65–74) -> strong silver-grey hair & brows + dignified forehead/eye/smile creases
 *      elder (75+)    -> snowy white hair & brows + warm mature skin + clear elderly lines
 *  - Scales wrinkle thickness proportionally to detected face height so aging stays
 *    visibly readable even inside compact 36px–56px bust portraits.
 */
export function getAgedSprite(
  baseSprite: ProcessedSprite,
  baseCacheKey: string,
  ageBand: AgeVisualBand,
  opts: { isHijab?: boolean; hasPeci?: boolean } = {},
): ProcessedSprite {
  if (ageBand === 'none') return baseSprite;

  const key = `${baseCacheKey}|age2:${ageBand}|h:${opts.isHijab ? 1 : 0}|p:${opts.hasPeci ? 1 : 0}`;
  const cached = AGED_SPRITE_CACHE.get(key);
  if (cached) return cached;

  const w = baseSprite.width;
  const h = baseSprite.height;
  const work = document.createElement('canvas');
  work.width = w;
  work.height = h;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) return baseSprite;

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(baseSprite.canvas, 0, 0);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;

  // Target silver/white hair & brow color per age band
  const targetR = ageBand === 'elder' ? 240 : ageBand === 'silver' ? 214 : ageBand === 'mature' ? 186 : 180;
  const targetG = ageBand === 'elder' ? 241 : ageBand === 'silver' ? 215 : ageBand === 'mature' ? 187 : 181;
  const targetB = ageBand === 'elder' ? 246 : ageBand === 'silver' ? 222 : ageBand === 'mature' ? 194 : 189;

  // 1. Dynamically detect face bounding box inside head region (top 29% of sprite)
  const scanMaxY = Math.round(h * 0.29);
  const scanMinX = Math.round(w * 0.22);
  const scanMaxX = Math.round(w * 0.78);
  let fMinX = w;
  let fMaxX = 0;
  let fMinY = h;
  let fMaxY = 0;
  let skinCount = 0;
  let sumX = 0;

  for (let y = Math.round(h * 0.03); y < scanMaxY; y++) {
    for (let x = scanMinX; x < scanMaxX; x++) {
      const i = (y * w + x) * 4;
      if (d[i + 3] < 200) continue;
      if (isSkinPixel(d[i], d[i + 1], d[i + 2])) {
        if (x < fMinX) fMinX = x;
        if (x > fMaxX) fMaxX = x;
        if (y < fMinY) fMinY = y;
        if (y > fMaxY) fMaxY = y;
        sumX += x;
        skinCount++;
      }
    }
  }

  const hasFace = skinCount >= Math.max(20, Math.round(w * h * 0.0005));
  const faceW = hasFace ? Math.max(8, fMaxX - fMinX + 1) : Math.round(w * 0.32);
  const faceH = hasFace ? Math.max(8, fMaxY - fMinY + 1) : Math.round(h * 0.14);
  const faceCx = hasFace ? sumX / skinCount : w * 0.5;
  const faceMinX = hasFace ? fMinX : Math.round(w * 0.34);
  const faceMaxX = hasFace ? fMaxX : Math.round(w * 0.66);
  const faceMinY = hasFace ? fMinY : Math.round(h * 0.075);
  const faceMaxY = hasFace ? fMaxY : Math.round(h * 0.215);

  // 2. Detect vertical eye center inside face box using dark pixel horizontal density
  let eyeY = Math.round(faceMinY + faceH * 0.44);
  if (hasFace) {
    const eFromY = Math.round(faceMinY + faceH * 0.26);
    const eToY = Math.round(faceMinY + faceH * 0.66);
    const eFromX = Math.round(faceMinX + faceW * 0.1);
    const eToX = Math.round(faceMaxX - faceW * 0.1);
    let bestRow = eyeY;
    let bestDark = -1;
    for (let y = eFromY; y <= eToY; y++) {
      let darkCount = 0;
      for (let x = eFromX; x <= eToX; x++) {
        const i = (y * w + x) * 4;
        if (d[i + 3] < 200) continue;
        const lum = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        if (lum < 88) darkCount++;
      }
      if (darkCount > bestDark) {
        bestDark = darkCount;
        bestRow = y;
      }
    }
    if (bestDark >= 2) eyeY = bestRow;
  }

  // Helper to guard crisp 1px outer sprite silhouette outlines
  const isOuterOutline = (x: number, y: number): boolean => {
    if (x <= 0 || x >= w - 1 || y <= 0 || y >= h - 1) return true;
    return (
      d[(y * w + (x - 1)) * 4 + 3] < 160 ||
      d[(y * w + (x + 1)) * 4 + 3] < 160 ||
      d[((y - 1) * w + x) * 4 + 3] < 160 ||
      d[((y + 1) * w + x) * 4 + 3] < 160
    );
  };

  // Hair vertical band (keep black peci cap intact by starting below cap rim)
  const hairMinY = opts.hasPeci
    ? Math.max(0, Math.round(faceMinY + faceH * 0.06))
    : Math.max(0, Math.round(h * 0.006));
  const hairMaxY = Math.min(
    h - 1,
    opts.hasPeci
      ? Math.round(faceMaxY + faceH * 0.06)
      : Math.round(Math.max(h * 0.255, faceMaxY + faceH * 0.22)),
  );

  // Eye pupil protection rectangle (so pupils & dark irises never turn white)
  const eyeGuardTop = Math.round(eyeY - faceH * 0.11);
  const eyeGuardBot = Math.round(eyeY + faceH * 0.12);
  const eyeGuardLeft = Math.round(faceMinX + faceW * 0.08);
  const eyeGuardRight = Math.round(faceMaxX - faceW * 0.08);

  // Eyebrow band directly above eye guard
  const browTop = Math.round(eyeY - faceH * 0.25);
  const browBot = eyeGuardTop - 1;

  // 3. Hair, Eyebrow & Skin Maturity Pass
  for (let y = 0; y <= hairMaxY; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const a = d[i + 3];
      if (a < 180) continue;

      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC - minC;
      const lum = r * 0.299 + g * 0.587 + b * 0.114;

      // Skip outer 1px ink outline so silhouettes stay crisp
      if (isOuterOutline(x, y)) continue;

      const inEyePupilZone =
        y >= eyeGuardTop && y <= eyeGuardBot && x >= eyeGuardLeft && x <= eyeGuardRight;

      const inBrowZone =
        y >= browTop && y <= browBot && x >= eyeGuardLeft && x <= eyeGuardRight;

      // Eyebrow greying for 50+ (works for ALL sprites including hijab & peci!)
      if (inBrowZone && ageBand !== 'mid' && lum <= 112 && sat <= 85 && !isSkinPixel(r, g, b)) {
        const browBlend = ageBand === 'elder' ? 0.78 : ageBand === 'silver' ? 0.58 : 0.34;
        d[i] = Math.round(r + (targetR - r) * browBlend);
        d[i + 1] = Math.round(g + (targetG - g) * browBlend);
        d[i + 2] = Math.round(b + (targetB - b) * browBlend);
        continue;
      }

      // Broad hair aging (captures jet black, charcoal, espresso & warm brown hair!)
      if (!opts.isHijab && y >= hairMinY && y <= hairMaxY && !inEyePupilZone && !isSkinPixel(r, g, b)) {
        const isBlackOrGreyHair = lum >= 8 && lum <= 130 && sat <= 52;
        const isBrownHair = lum >= 22 && lum <= 145 && sat <= 98 && r >= g - 10 && r >= b - 4 && !(r > 155 && sat > 70);
        const isHairCandidate = isBlackOrGreyHair || isBrownHair;
        // On peci sprites, restrict greying strictly to sides near temples/ears so cap stays solid black
        const inPeciSide =
          !opts.hasPeci || x <= faceMinX + faceW * 0.16 || x >= faceMaxX - faceW * 0.16;

        // Avoid greying center shirt/collar pixels that peek below chin
        const inBelowChinCenter =
          y > faceMaxY && x > faceMinX + faceW * 0.16 && x < faceMaxX - faceW * 0.16;

        if (isHairCandidate && inPeciSide && !inBelowChinCenter) {
          const hash = ((x * 37 + y * 91) & 15) / 15;
          const isTemple = x < faceMinX + faceW * 0.22 || x > faceMaxX - faceW * 0.22;
          let apply = false;
          let localBlend = 0.5;

          if (ageBand === 'mid') {
            apply = isTemple && y >= faceMinY + faceH * 0.18 && y <= faceMaxY && hash > 0.42;
            localBlend = 0.5;
          } else if (ageBand === 'mature') {
            apply = isTemple ? hash > 0.16 : hash > 0.3;
            localBlend = isTemple ? 0.68 : 0.54 + hash * 0.14;
          } else if (ageBand === 'silver') {
            apply = hash > 0.08;
            localBlend = 0.72 + hash * 0.14;
          } else {
            // elder (75+): full snowy silver-white hair
            apply = true;
            localBlend = 0.86 + hash * 0.1;
          }

          if (apply) {
            d[i] = Math.round(r + (targetR - r) * localBlend);
            d[i + 1] = Math.round(g + (targetG - g) * localBlend);
            d[i + 2] = Math.round(b + (targetB - b) * localBlend);
            continue;
          }
        }
      }

      // Warm mature facial skin tone shading (softens saturation & adds subtle patina)
      if (y >= faceMinY && y <= faceMaxY && x >= faceMinX && x <= faceMaxX && isSkinPixel(r, g, b)) {
        const factor =
          ageBand === 'elder' ? 0.86 : ageBand === 'silver' ? 0.91 : ageBand === 'mature' ? 0.96 : 0.99;
        const desat =
          ageBand === 'elder' ? 0.22 : ageBand === 'silver' ? 0.14 : ageBand === 'mature' ? 0.06 : 0.02;
        const rr = r * factor;
        const gg = g * factor;
        const bb = b * factor;
        const ll = rr * 0.299 + gg * 0.587 + bb * 0.114;
        d[i] = Math.round(rr + (ll - rr) * desat);
        d[i + 1] = Math.round(gg + (ll - gg) * desat);
        d[i + 2] = Math.round(bb + (ll - bb) * desat);
      }
    }
  }

  // 4. Proportional Soft Pixel-Art Aging Lines (works for ALL faces including hijab & peci!)
  if (hasFace && ageBand !== 'mid') {
    const stroke = Math.max(1, Math.round(faceH * 0.032));
    const shadeSkinAt = (px: number, py: number, shadeFactor: number) => {
      const ix = Math.round(px);
      const iy = Math.round(py);
      if (ix < faceMinX || ix > faceMaxX || iy < faceMinY || iy > faceMaxY) return;
      const idx = (iy * w + ix) * 4;
      if (d[idx + 3] < 200) return;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      // Only shade actual skin pixels (never paint over glasses, hijab edge, eyes, or mouth!)
      if (!isSkinPixel(r, g, b)) return;
      d[idx] = Math.max(0, Math.round(r * shadeFactor));
      d[idx + 1] = Math.max(0, Math.round(g * (shadeFactor - 0.02)));
      d[idx + 2] = Math.max(0, Math.round(b * (shadeFactor - 0.03)));
    };

    const drawSkinSegment = (x0: number, y0: number, x1: number, y1: number, factor: number, thick = stroke) => {
      const steps = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      const halfT = Math.floor(thick / 2);
      for (let s = 0; s <= steps; s++) {
        const px = x0 + ((x1 - x0) * s) / steps;
        const py = y0 + ((y1 - y0) * s) / steps;
        for (let oy = -halfT; oy <= halfT; oy++) {
          shadeSkinAt(px, py + oy, factor);
        }
      }
    };

    const eyeSpan = faceW * 0.24;
    const leftEyeCx = faceCx - faceW * 0.21;
    const rightEyeCx = faceCx + faceW * 0.21;
    const underEyeY = eyeY + faceH * 0.145;
    const smileTopY = eyeY + faceH * 0.18;
    const smileBotY = Math.min(faceMaxY - faceH * 0.08, eyeY + faceH * 0.39);
    const foldSpreadTop = faceW * 0.15;
    const foldSpreadBot = faceW * 0.28;

    const lineStrength = ageBand === 'elder' ? 0.72 : ageBand === 'silver' ? 0.78 : 0.86;
    const foldStrength = ageBand === 'elder' ? 0.74 : ageBand === 'silver' ? 0.81 : 0.88;

    // Gentle under-eye creases (50+, stronger at 65+/75+)
    drawSkinSegment(
      leftEyeCx - eyeSpan * 0.42,
      underEyeY,
      leftEyeCx + eyeSpan * 0.36,
      underEyeY + faceH * 0.015,
      lineStrength,
    );
    drawSkinSegment(
      rightEyeCx - eyeSpan * 0.36,
      underEyeY + faceH * 0.015,
      rightEyeCx + eyeSpan * 0.42,
      underEyeY,
      lineStrength,
    );

    // Soft nasolabial smile folds beside lower cheeks
    drawSkinSegment(faceCx - foldSpreadTop, smileTopY, faceCx - foldSpreadBot, smileBotY, foldStrength);
    drawSkinSegment(faceCx + foldSpreadTop, smileTopY, faceCx + foldSpreadBot, smileBotY, foldStrength);

    // Forehead creases & subtle crow's feet for Lansia (65+) & Sepuh (75+)
    if (ageBand === 'silver' || ageBand === 'elder') {
      const fhY1 = faceMinY + faceH * 0.2;
      drawSkinSegment(faceCx - faceW * 0.24, fhY1, faceCx + faceW * 0.24, fhY1, lineStrength);

      if (ageBand === 'elder') {
        const fhY2 = faceMinY + faceH * 0.12;
        drawSkinSegment(faceCx - faceW * 0.18, fhY2, faceCx + faceW * 0.18, fhY2, lineStrength + 0.04);
      }

      // Outer crow's feet flecks
      const crowLen = faceW * 0.11;
      drawSkinSegment(faceMinX + faceW * 0.04, eyeY - faceH * 0.03, faceMinX + faceW * 0.04 + crowLen, eyeY + faceH * 0.01, foldStrength);
      drawSkinSegment(faceMaxX - faceW * 0.04, eyeY - faceH * 0.03, faceMaxX - faceW * 0.04 - crowLen, eyeY + faceH * 0.01, foldStrength);
    }
  }

  ctx.putImageData(img, 0, 0);
  const result: ProcessedSprite = {
    canvas: work,
    dataUrl: work.toDataURL('image/png'),
    width: w,
    height: h,
  };
  AGED_SPRITE_CACHE.set(key, result);
  return result;
}

/**
 * Returns a gentle non-destructive CSS filter harmonizing skin-tone selection & senior aging
 * without softening crisp 1px pixel outlines.
 */
export function computeSpriteFilter(params: {
  selectedSkinHex?: string;
  defaultSkinHex: string;
  isSenior: boolean;
  ageBand?: AgeVisualBand;
}): string | undefined {
  const parts: string[] = [];

  const sel = (params.selectedSkinHex ?? '').toLowerCase();
  const def = params.defaultSkinHex.toLowerCase();

  if (sel && sel !== def) {
    if (sel === '#f2c7a5') parts.push('brightness(1.06) saturate(0.96)');
    else if (sel === '#e3ad82') parts.push('brightness(1.00)');
    else if (sel === '#ce9265') parts.push('brightness(0.93) saturate(1.06)');
    else if (sel === '#ad7249') parts.push('brightness(0.84) saturate(1.08) contrast(1.04)');
    else if (sel === '#835133') parts.push('brightness(0.75) saturate(1.10) contrast(1.06)');
  }

  const band = params.ageBand ?? (params.isSenior ? 'silver' : 'none');
  if (band === 'elder') {
    parts.push('saturate(0.80) contrast(1.05)');
  } else if (band === 'silver') {
    parts.push('saturate(0.87) contrast(1.04)');
  } else if (band === 'mature') {
    parts.push('saturate(0.94) contrast(1.02)');
  }

  return parts.length > 0 ? parts.join(' ') : undefined;
}
