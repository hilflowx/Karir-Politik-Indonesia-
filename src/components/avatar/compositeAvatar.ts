import { AvatarAccessory, AvatarHairStyle, Gender } from '../../types/game';
import { getUniformHeadMeta, getUniformUrl } from '../../data/avatarPresets';
import HEAD_META_RAW from '../../data/headMeta.json';
import { ProcessedSprite } from './spriteCutout';

/**
 * Dynamic Composite Avatar Renderer v12:
 * Combines 252 HD transparent WebP uniforms with illustrated Indonesian chibi heads
 * using TRUE 3-layer paper-doll rig compositing AND locked age progression:
 *   - young (<40)      : base youthful face & hair
 *   - mature (40–54)   : mature face (kumis/pejabat_senior/mature_cepuk/mature_hijab) or subtle lines
 *   - senior (55–69)   : grey-haired senior face (senior_grey/senior_peci/senior_kacamata/senior_cepuk/senior_hijab)
 *   - elder (70+)      : very old snowy-white face (elder_white/elder_peci/elder_hijab + silvered creases)
 * DO NOT remove or disable age progression in resolveHeadKey or renderCompositeAvatar.
 */

export type AvatarAgeStage = 'young' | 'mature' | 'senior' | 'elder';

export function getAvatarAgeStage(age: number): AvatarAgeStage {
  if (age >= 70) return 'elder';
  if (age >= 55) return 'senior';
  if (age >= 40) return 'mature';
  return 'young';
}

interface HeadMetaEntry {
  fx: number;
  fy: number;
  fw: number;
  fh: number;
  ar: number;
}

const HEAD_META = HEAD_META_RAW as Record<string, HeadMetaEntry>;

const HEAD_GLOB = import.meta.glob('../../assets/heads/**/*.webp', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const HEAD_URLS: Record<string, string> = {};
for (const [filepath, url] of Object.entries(HEAD_GLOB)) {
  const m = filepath.match(/heads\/(pria|wanita)\/([^/]+)\.webp$/);
  if (m) {
    HEAD_URLS[`${m[1]}/${m[2]}`] = url;
  }
}

// Heads whose hair locks/pigtails flow past the chin and must render behind the uniform collar & lapels
const BACK_HAIR_HEADS = new Set([
  'wanita/panjang',
  'wanita/bergelombang',
  'wanita/girl_kid',
  'wanita/pasangan_wanita',
  'wanita/pengusaha_wanita',
  'wanita/anak_perempuan_pita',
]);

const IMG_CACHE = new Map<string, Promise<HTMLImageElement>>();
const COMPOSITE_CACHE = new Map<string, ProcessedSprite>();

function loadRawImage(url: string): Promise<HTMLImageElement> {
  const cached = IMG_CACHE.get(url);
  if (cached) return cached;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => {
      IMG_CACHE.delete(url);
      reject(e);
    };
    img.src = url;
  });
  IMG_CACHE.set(url, p);
  return p;
}

export interface CompositeAvatarParams {
  uniformId: string;
  gender: Gender;
  age: number;
  skinTone?: string;
  hairStyle?: AvatarHairStyle;
  hairColor?: string;
  hijabColor?: string;
  accessory?: AvatarAccessory;
  facialHair?: 'none' | 'mustache' | 'beard';
  seed?: string;
  headKey?: string;
  role?: string;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return [227, 173, 130];
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function isBodySkin(r: number, g: number, b: number): boolean {
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  return r > 170 && g > 120 && b > 90 && r > g && g >= b - 10 && sat >= 14 && sat <= 108;
}

function isHeadSkin(r: number, g: number, b: number): boolean {
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  return r > 165 && g > 105 && b > 65 && r > g + 8 && g > b - 2 && sat >= 22 && sat <= 135;
}

function isDarkHeadSkin(r: number, g: number, b: number): boolean {
  const sat = Math.max(r, g, b) - Math.min(r, g, b);
  return r >= 72 && r <= 220 && g >= 34 && b >= 16 && r > g + 14 && g >= b + 4 && sat >= 28 && sat <= 150;
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

// Uniforms whose old blank mannequin head+hat are replaced cleanly with matching full chibi heads
const HAT_UNIFORM_HEAD_MAP: Record<string, string> = {
  pria_r4_c04: 'pria/topi_polri',
  pria_r4_c06: 'pria/topi_polri',
  pria_r4_c07: 'pria/peci_presiden',
  pria_r4_c09: 'pria/topi_polri',
  pria_r4_c10: 'pria/topi_polri',
  pria_r4_c18: 'pria/topi_tni_putih',
  pria_r5_c10: 'pria/topi_dokter',
};

function resolveBaseHeadKey(p: CompositeAvatarParams): string {
  // Explicit headKey takes highest priority as base identity
  if (p.headKey && HEAD_URLS[p.headKey]) {
    return p.headKey;
  }

  const h = hashStr(p.seed ?? p.uniformId);
  const style = p.hairStyle;
  const acc = p.accessory;

  if (p.gender === 'female') {
    const wantsHijab = style === 'hijab';
    if (wantsHijab) {
      const hc = (p.hijabColor ?? '').toLowerCase();
      if (hc.includes('cbd') || hc.includes('e5') || hc.includes('f1') || hc.includes('d1') || hc.includes('eef')) {
        return 'wanita/hijab_cream';
      }
      if (hc.includes('3d6') || hc.includes('375') || hc.includes('495') || hc.includes('2f6')) {
        return 'wanita/hijab_teal';
      }
      if (hc.includes('2e4') || hc.includes('262') || hc.includes('294')) {
        return 'wanita/hijab_navy';
      }
      if (hc.includes('6a2') || hc.includes('8e3') || hc.includes('7a3')) {
        return 'wanita/mature_hijab';
      }
      const youngHijabs = [
        'wanita/hijab_navy',
        'wanita/hijab_cream',
        'wanita/hijab_teal',
        'wanita/hijab_terracotta',
        'wanita/hijab_pink',
        'wanita/teman_hijab',
      ];
      return youngHijabs[h % youngHijabs.length];
    }
    if (style === 'afro') return 'wanita/papua_ikal';
    if (style === 'bergelombang') return 'wanita/bergelombang';
    if (style === 'cepuk') return 'wanita/cepuk';
    return 'wanita/panjang';
  }

  if (acc === 'udeng') return 'pria/udeng_young';
  if (acc === 'peci') return 'pria/peci';
  if (acc === 'kacamata') return 'pria/kacamata';
  if (style === 'afro') return 'pria/papua_afro';
  if (style === 'pendek') return 'pria/pendek';
  if (style === 'belah') return 'pria/belah';
  return 'pria/fade';
}

function getHeadIntrinsicAgeStage(headKey: string): AvatarAgeStage {
  if (headKey.includes('elder')) return 'elder';
  if (headKey.includes('senior') || headKey.includes('pejabat_senior')) return 'senior';
  if (headKey.includes('mature')) return 'mature';
  return 'young';
}

export function resolveHeadKey(p: CompositeAvatarParams): string {
  // Official uniforms with built-in cap/peci/doctor hats keep their matching capped head
  // while receiving subtle facial aging lines at mature/senior/elder ages.
  const hatHead = HAT_UNIFORM_HEAD_MAP[p.uniformId];
  if (hatHead && HEAD_URLS[hatHead]) {
    return hatHead;
  }

  const baseKey = resolveBaseHeadKey(p);
  const stage = getAvatarAgeStage(p.age);
  if (stage === 'young') return baseKey;

  // Curly Afro heads age through dedicated senior/elder sprites with signature woven headbands
  if (baseKey === 'pria/papua_afro' || baseKey.startsWith('pria/papua_afro_')) {
    if (stage === 'elder' && HEAD_URLS['pria/papua_afro_elder']) return 'pria/papua_afro_elder';
    if (stage === 'senior' && HEAD_URLS['pria/papua_afro_senior']) return 'pria/papua_afro_senior';
    return baseKey;
  }
  if (baseKey === 'wanita/papua_ikal' || baseKey.startsWith('wanita/papua_ikal_')) {
    if (stage === 'elder' && HEAD_URLS['wanita/papua_ikal_elder']) return 'wanita/papua_ikal_elder';
    if (stage === 'senior' && HEAD_URLS['wanita/papua_ikal_senior']) return 'wanita/papua_ikal_senior';
    return baseKey;
  }

  // Udeng Batik keeps its signature knotted headband across all life stages
  const hasUdeng = p.accessory === 'udeng' || baseKey.includes('udeng');
  if (hasUdeng) {
    if ((stage === 'elder' || stage === 'senior') && HEAD_URLS['pria/udeng_elder']) {
      return 'pria/udeng_elder';
    }
    return HEAD_URLS['pria/udeng_young'] ? 'pria/udeng_young' : baseKey;
  }

  const h = hashStr(p.seed ?? p.uniformId);

  if (p.gender === 'female') {
    const isHijab = p.hairStyle === 'hijab' || baseKey.includes('hijab');
    if (isHijab) {
      if (stage === 'elder' && HEAD_URLS['wanita/elder_hijab']) return 'wanita/elder_hijab';
      if (stage === 'senior' && HEAD_URLS['wanita/senior_hijab']) return 'wanita/senior_hijab';
      if (baseKey === 'wanita/senior_hijab' || baseKey === 'wanita/elder_hijab') return baseKey;
      return HEAD_URLS['wanita/mature_hijab'] ? 'wanita/mature_hijab' : baseKey;
    }
    if (stage === 'elder' || stage === 'senior') {
      return HEAD_URLS['wanita/senior_cepuk'] ? 'wanita/senior_cepuk' : baseKey;
    }
    if (baseKey === 'wanita/senior_cepuk') return baseKey;
    return HEAD_URLS['wanita/mature_cepuk'] ? 'wanita/mature_cepuk' : baseKey;
  }

  // Male age progression preserving peci & glasses identity
  const hasPeci = p.accessory === 'peci' || baseKey.includes('peci');
  if (hasPeci) {
    if (stage === 'elder' && HEAD_URLS['pria/elder_peci']) return 'pria/elder_peci';
    if (stage === 'senior' && HEAD_URLS['pria/senior_peci']) return 'pria/senior_peci';
    if (baseKey === 'pria/senior_peci' || baseKey === 'pria/elder_peci') return baseKey;
    return baseKey;
  }

  const hasGlasses = p.accessory === 'kacamata' || baseKey.includes('kacamata');
  if (hasGlasses) {
    if ((stage === 'elder' || stage === 'senior') && HEAD_URLS['pria/senior_kacamata']) {
      return 'pria/senior_kacamata';
    }
    return baseKey;
  }

  if (stage === 'elder' && HEAD_URLS['pria/elder_white']) return 'pria/elder_white';
  if (stage === 'senior' && HEAD_URLS['pria/senior_grey']) return 'pria/senior_grey';
  if (baseKey === 'pria/senior_grey' || baseKey === 'pria/elder_white') return baseKey;
  if (baseKey === 'pria/mature_kumis' || baseKey === 'pria/pejabat_senior') return baseKey;
  return h % 2 === 0 && HEAD_URLS['pria/mature_kumis']
    ? 'pria/mature_kumis'
    : HEAD_URLS['pria/pejabat_senior']
      ? 'pria/pejabat_senior'
      : baseKey;
}

export function getCompositeCacheKey(p: CompositeAvatarParams): string {
  const stage = getAvatarAgeStage(p.age);
  return ['v13', p.uniformId, resolveHeadKey(p), stage, p.skinTone ?? ''].join('|');
}

export function getCachedCompositeAvatar(key: string): ProcessedSprite | undefined {
  return COMPOSITE_CACHE.get(key);
}

export async function loadCompositeAvatar(params: CompositeAvatarParams): Promise<ProcessedSprite> {
  const key = getCompositeCacheKey(params);
  const hit = COMPOSITE_CACHE.get(key);
  if (hit) return hit;

  const uniformUrl = getUniformUrl(params.uniformId);
  const headKey = resolveHeadKey(params);
  const headUrl = HEAD_URLS[headKey] ?? HEAD_URLS[params.gender === 'female' ? 'wanita/panjang' : 'pria/fade'];

  const [bodyImg, headImg] = await Promise.all([
    loadRawImage(uniformUrl),
    loadRawImage(headUrl),
  ]);
  const sprite = renderCompositeAvatar(bodyImg, headImg, headKey, params);
  COMPOSITE_CACHE.set(key, sprite);
  return sprite;
}

export function preloadStarterCompositeAvatars(
  presets: Array<{
    id: string;
    uniformId: string;
    gender: Gender | 'any';
    skinTone: string;
    hairStyle: AvatarHairStyle;
    hairColor: string;
    hijabColor?: string;
    accessory: AvatarAccessory;
    facialHair?: 'none' | 'mustache' | 'beard';
  }>,
): void {
  if (typeof window === 'undefined') return;
  const run = () => {
    for (const p of presets) {
      loadCompositeAvatar({
        uniformId: p.uniformId,
        gender: p.gender === 'female' ? 'female' : 'male',
        age: 22,
        skinTone: p.skinTone,
        hairStyle: p.hairStyle,
        hairColor: p.hairColor,
        hijabColor: p.hijabColor,
        accessory: p.accessory,
        facialHair: p.facialHair,
        seed: p.id,
      }).catch(() => {});
    }
  };
  if ('requestIdleCallback' in window) {
    (window as Window & { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(run);
  } else {
    setTimeout(run, 120);
  }
}

function recolorSkinRegion(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  targetHex: string,
  refRgb: [number, number, number],
  predicate: (r: number, g: number, b: number) => boolean,
): void {
  const [tr, tg, tb] = hexToRgb(targetHex);
  const mr = tr / refRgb[0];
  const mg = tg / refRgb[1];
  const mb = tb / refRgb[2];
  if (Math.abs(mr - 1) < 0.04 && Math.abs(mg - 1) < 0.04 && Math.abs(mb - 1) < 0.04) return;
  const rx = Math.max(0, Math.floor(x));
  const ry = Math.max(0, Math.floor(y));
  const rw = Math.min(ctx.canvas.width - rx, Math.ceil(w));
  const rh = Math.min(ctx.canvas.height - ry, Math.ceil(h));
  if (rw <= 0 || rh <= 0) return;

  const imgData = ctx.getImageData(rx, ry, rw, rh);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 120) continue;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    if (predicate(r, g, b)) {
      d[i] = Math.min(255, Math.max(0, Math.round(r * mr)));
      d[i + 1] = Math.min(255, Math.max(0, Math.round(g * mg)));
      d[i + 2] = Math.min(255, Math.max(0, Math.round(b * mb)));
    }
  }
  ctx.putImageData(imgData, rx, ry);
}

/** Sample average skin color near the lower center face/chin so the neck blends identically. */
function sampleChinSkinRgb(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number,
  fallbackHex: string,
  skinPred: (r: number, g: number, b: number) => boolean = isHeadSkin,
): [number, number, number] {
  const rx = Math.max(0, Math.floor(cx - halfW));
  const ry = Math.max(0, Math.floor(cy - halfH));
  const rw = Math.min(ctx.canvas.width - rx, Math.ceil(halfW * 2));
  const rh = Math.min(ctx.canvas.height - ry, Math.ceil(halfH * 2));
  if (rw <= 0 || rh <= 0) return hexToRgb(fallbackHex);

  const d = ctx.getImageData(rx, ry, rw, rh).data;
  let sr = 0;
  let sg = 0;
  let sb = 0;
  let count = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 200) continue;
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    if (skinPred(r, g, b)) {
      sr += r;
      sg += g;
      sb += b;
      count++;
    }
  }
  if (count < 4) return hexToRgb(fallbackHex);
  return [Math.round(sr / count), Math.round(sg / count), Math.round(sb / count)];
}

/** Recolor ONLY neck skin pixels inside the collar opening to match head skin + soft chin cast shadow. */
function blendNeckSkinWithChinShadow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  neckTopY: number,
  chinShadowY: number,
  neckHalfW: number,
  neckDepth: number,
  targetRgb: [number, number, number],
  refBodySkin: [number, number, number],
): void {
  const rx = Math.max(0, Math.floor(cx - neckHalfW));
  const ry = Math.max(0, Math.floor(neckTopY - 2));
  const rw = Math.min(ctx.canvas.width - rx, Math.ceil(neckHalfW * 2));
  const rh = Math.min(ctx.canvas.height - ry, Math.ceil(neckDepth + 4));
  if (rw <= 0 || rh <= 0) return;

  const imgData = ctx.getImageData(rx, ry, rw, rh);
  const d = imgData.data;
  const refLum = Math.max(1, 0.299 * refBodySkin[0] + 0.587 * refBodySkin[1] + 0.114 * refBodySkin[2]);
  const [tr, tg, tb] = targetRgb;

  for (let y = 0; y < rh; y++) {
    const absY = ry + y;
    const dy = absY - chinShadowY;
    const tY = dy <= 0 ? 0 : Math.min(1, dy / Math.max(1, neckDepth * 0.62));
    for (let x = 0; x < rw; x++) {
      const idx = (y * rw + x) * 4;
      if (d[idx + 3] < 120) continue;
      const r = d[idx];
      const g = d[idx + 1];
      const b = d[idx + 2];
      if (!isBodySkin(r, g, b)) continue;

      const absX = rx + x;
      const nx = Math.min(1, Math.abs(absX - cx) / Math.max(1, neckHalfW));
      // Preserve existing subtle neck shading from body sprite while matching head hue & brightness
      const pxLum = 0.299 * r + 0.587 * g + 0.114 * b;
      const shadeFactor = Math.max(0.76, Math.min(1.08, pxLum / refLum));
      // Smooth curved chin shadow directly beneath the seated jawline
      const chinShadow = 1 - (1 - tY) * (1 - tY) * (1 - nx * nx * 0.35) * 0.22;
      const mult = shadeFactor * chinShadow;

      d[idx] = Math.min(255, Math.max(0, Math.round(tr * mult)));
      d[idx + 1] = Math.min(255, Math.max(0, Math.round(tg * mult)));
      d[idx + 2] = Math.min(255, Math.max(0, Math.round(tb * mult)));
    }
  }
  ctx.putImageData(imgData, rx, ry);
}

/**
 * Applies tasteful hair/brow silvering and scaled facial creases so characters without
 * a dedicated mature/senior/elder sprite still visibly age at 40+, 55+, and 70+.
 */
function applyProceduralAgeOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  hMeta: HeadMetaEntry,
  stage: AvatarAgeStage,
  opts: { isHijab?: boolean; isHat?: boolean; hasPeci?: boolean; skipBaseWrinkles?: boolean },
): void {
  if (stage === 'young') return;

  // 1. Hair & brow silvering (never touches hijab fabric, black peci/hat, skin, or bright white eyes)
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const faceTopY = Math.round(hMeta.fy * h);
  const faceBotY = Math.round((hMeta.fy + hMeta.fh) * h);
  const faceLeftX = Math.round(hMeta.fx * w);
  const faceRightX = Math.round((hMeta.fx + hMeta.fw) * w);
  const faceCx = (faceLeftX + faceRightX) * 0.5;
  const faceW = Math.max(1, faceRightX - faceLeftX);
  const faceH = Math.max(1, faceBotY - faceTopY);

  const hairBlend = stage === 'elder' ? 0.82 : stage === 'senior' ? 0.56 : 0.22;
  const [tr, tg, tb] =
    stage === 'elder' ? [232, 234, 240] : stage === 'senior' ? [196, 199, 206] : [170, 173, 182];

  if (!opts.isHijab) {
    const hatGuardY = opts.isHat || opts.hasPeci ? faceTopY + faceH * 0.1 : 0;
    for (let y = Math.floor(hatGuardY); y < h; y += 1) {
      const inEyeZone = y > faceTopY + faceH * 0.34 && y < faceTopY + faceH * 0.68;
      for (let x = 0; x < w; x += 1) {
        const idx = (y * w + x) * 4;
        if (d[idx + 3] < 180) continue;
        const r = d[idx];
        const g = d[idx + 1];
        const b = d[idx + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        // Detect dark/grey hair pixels while leaving warm brown skin & crisp black lineart intact
        const isHairColor = lum >= 22 && lum <= 148 && sat <= 32;
        if (!isHairColor) continue;
        // Skip eye irises / eyelashes in center face
        const inCenterEye = inEyeZone && Math.abs(x - faceCx) < faceW * 0.42;
        if (inCenterEye) continue;
        // Skip lower mouth outline
        if (y > faceTopY + faceH * 0.66 && Math.abs(x - faceCx) < faceW * 0.34) continue;
        // On mature stage (40–54), focus silver flecks at temples & sides of hair
        const isTemple = y > faceTopY + faceH * 0.06 && y < faceTopY + faceH * 0.58 && Math.abs(x - faceCx) > faceW * 0.32;
        if (stage === 'mature' && !isTemple) continue;

        const blend = hairBlend * (stage === 'mature' ? 0.9 : 1);
        d[idx] = Math.round(r * (1 - blend) + tr * blend);
        d[idx + 1] = Math.round(g * (1 - blend) + tg * blend);
        d[idx + 2] = Math.round(b * (1 - blend) + tb * blend);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }

  // 2. Soft anatomical facial creases (scaled cleanly to face box)
  const alpha = stage === 'elder' ? 0.46 : stage === 'senior' ? 0.34 : 0.22;
  ctx.save();
  ctx.strokeStyle = `rgba(38, 22, 14, ${alpha})`;
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(0.8, Math.min(1.6, faceW * 0.018));

  // Forehead lines
  const fy1 = faceTopY + faceH * 0.16;
  const fy2 = faceTopY + faceH * 0.22;
  const fHalf = faceW * 0.20;
  ctx.beginPath();
  ctx.moveTo(faceCx - fHalf, fy1);
  ctx.quadraticCurveTo(faceCx, fy1 - faceH * 0.015, faceCx + fHalf, fy1);
  if (stage === 'senior' || stage === 'elder') {
    ctx.moveTo(faceCx - fHalf * 0.78, fy2);
    ctx.quadraticCurveTo(faceCx, fy2 - faceH * 0.012, faceCx + fHalf * 0.78, fy2);
  }
  ctx.stroke();

  if (!opts.skipBaseWrinkles || stage === 'elder') {
    // Nasolabial / smile lines
    const mouthY = faceTopY + faceH * 0.73;
    const smileDx = faceW * 0.22;
    ctx.beginPath();
    ctx.moveTo(faceCx - smileDx * 0.9, mouthY - faceH * 0.06);
    ctx.quadraticCurveTo(faceCx - smileDx * 1.15, mouthY + faceH * 0.02, faceCx - smileDx * 0.88, mouthY + faceH * 0.09);
    ctx.moveTo(faceCx + smileDx * 0.9, mouthY - faceH * 0.06);
    ctx.quadraticCurveTo(faceCx + smileDx * 1.15, mouthY + faceH * 0.02, faceCx + smileDx * 0.88, mouthY + faceH * 0.09);
    ctx.stroke();

    // Subtle under-eye / crow's-feet creases for senior & elder
    if (stage === 'senior' || stage === 'elder') {
      const eyeY = faceTopY + faceH * 0.56;
      const eyeDx = faceW * 0.24;
      ctx.beginPath();
      ctx.moveTo(faceCx - eyeDx - faceW * 0.08, eyeY);
      ctx.quadraticCurveTo(faceCx - eyeDx, eyeY + faceH * 0.025, faceCx - eyeDx + faceW * 0.07, eyeY);
      ctx.moveTo(faceCx + eyeDx - faceW * 0.07, eyeY);
      ctx.quadraticCurveTo(faceCx + eyeDx, eyeY + faceH * 0.025, faceCx + eyeDx + faceW * 0.08, eyeY);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function renderCompositeAvatar(
  bodyImg: HTMLImageElement,
  headImg: HTMLImageElement,
  headKey: string,
  p: CompositeAvatarParams,
): ProcessedSprite {
  const meta = getUniformHeadMeta(p.uniformId);
  const hMeta: HeadMetaEntry = HEAD_META[headKey] ?? {
    fx: 0.14,
    fy: 0.28,
    fw: 0.72,
    fh: 0.65,
    ar: 0.86,
  };

  // Bodies are native crisp HD WebP (320–478px tall), with extra headroom so peaked caps never clip
  const bodyW = bodyImg.naturalWidth || meta.w || 130;
  const bodyH = bodyImg.naturalHeight || meta.h || 330;
  const padTop = Math.round(bodyH * (meta.hat ? 0.17 : 0.14));
  const padSide = Math.round(bodyW * 0.24);
  const padBot = 3;
  const W = bodyW + padSide * 2;
  const H = bodyH + padTop + padBot;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { canvas, dataUrl: bodyImg.src, width: W, height: H };

  const bodyX = padSide;
  const bodyY = padTop;

  const hx = bodyX + meta.hx * bodyW;
  const hy = bodyY + meta.hy * bodyH;
  const hw = meta.hw * bodyW;
  const hh = meta.hh * bodyH;
  const hCx = hx + hw * 0.5;
  const chinY = hy + hh;
  const skinHex = p.skinTone ?? '#E3AD82';

  // Prepare HD body on its own offscreen canvas so back-hair stays 100% untouched behind shoulders/collar
  const bc = document.createElement('canvas');
  bc.width = bodyW;
  bc.height = bodyH;
  const bctx = bc.getContext('2d', { willReadFrequently: true });
  if (!bctx) return { canvas, dataUrl: bodyImg.src, width: W, height: H };
  bctx.imageSmoothingEnabled = true;
  bctx.imageSmoothingQuality = 'high';
  bctx.drawImage(bodyImg, 0, 0, bodyW, bodyH);
  recolorSkinRegion(bctx, 0, 0, bodyW, bodyH, skinHex, [242, 206, 181], isBodySkin);

  // Erase the old blank mannequin head (and old built-in hat/cap if meta.hat) cleanly above the neck/collar
  // Keep the body's original neck pillar & collar intact so zero transparent slits appear under the chin
  const localHx = meta.hx * bodyW;
  const localHy = meta.hy * bodyH;
  const localHw = meta.hw * bodyW;
  const localHh = meta.hh * bodyH;
  const localCx = localHx + localHw * 0.5;
  const localChinY = localHy + localHh;
  bctx.save();
  bctx.globalCompositeOperation = 'destination-out';
  bctx.fillStyle = '#000';
  if (meta.hat) {
    // Erase old cap/peci + blank face completely down to just above the neck/collar
    const eraseBot = localChinY - bodyH * 0.004;
    bctx.fillRect(0, 0, bodyW, Math.max(0, eraseBot));
    bctx.beginPath();
    bctx.ellipse(localCx, eraseBot, localHw * 0.42, bodyH * 0.008, 0, 0, Math.PI * 2);
    bctx.fill();
  } else {
    const eraseTop = Math.max(0, localHy - localHh * 0.28);
    const eraseBot = localChinY - localHh * 0.025;
    bctx.fillRect(localHx - localHw * 0.26, eraseTop, localHw * 1.52, Math.max(0, eraseBot - eraseTop));
    bctx.beginPath();
    bctx.ellipse(localCx, eraseBot, localHw * 0.39, localHh * 0.032, 0, 0, Math.PI * 2);
    bctx.fill();
  }
  bctx.restore();

  // Compute balanced harmonious head scale across kids, teens, adults, seniors & capped uniforms
  const isChildHead = headKey.includes('_kid') || headKey.includes('anak_');
  const isHijab = headKey.includes('hijab');
  const isHatHead = Boolean(meta.hat);
  const targetFaceH = isHatHead ? bodyH * 0.128 : hh * (isChildHead ? 0.92 : isHijab ? 0.98 : 0.97);
  let drawH = targetFaceH / Math.max(0.25, hMeta.fh);
  let drawW = drawH * hMeta.ar;
  const minFaceW = isHatHead
    ? bodyW * 0.39
    : hw * (isChildHead ? 0.88 : isHijab ? 0.94 : 0.93);
  if (drawW * hMeta.fw < minFaceW) {
    drawW = minFaceW / Math.max(0.25, hMeta.fw);
    drawH = drawW / Math.max(0.25, hMeta.ar);
  }
  const maxHeadW = bodyW * (isChildHead ? 0.96 : isHatHead ? 1.0 : 1.04);
  if (drawW > maxHeadW) {
    drawW = maxHeadW;
    drawH = drawW / Math.max(0.25, hMeta.ar);
  }

  const faceCenterFracX = hMeta.fx + hMeta.fw * 0.5;
  const faceBottomFracY = hMeta.fy + hMeta.fh;
  const drawX = hCx - faceCenterFracX * drawW;
  // Seat head snugly onto the neck so chin rests naturally over the collar without floating
  const chinDrop = isHatHead ? bodyH * 0.018 : isHijab ? hh * 0.065 : hh * 0.095;
  const drawY = chinY + chinDrop - faceBottomFracY * drawH;

  // Render tinted head onto offscreen canvas hc
  const ageStage = getAvatarAgeStage(p.age);
  const intrinsicStage = getHeadIntrinsicAgeStage(headKey);
  const isPapuaHead = headKey.includes('papua_');
  const headSkinPred = isPapuaHead ? isDarkHeadSkin : isHeadSkin;
  const hc = document.createElement('canvas');
  hc.width = Math.max(1, Math.round(drawW));
  hc.height = Math.max(1, Math.round(drawH));
  const hctx = hc.getContext('2d', { willReadFrequently: true });
  if (hctx) {
    hctx.imageSmoothingEnabled = true;
    hctx.imageSmoothingQuality = 'high';
    hctx.drawImage(headImg, 0, 0, hc.width, hc.height);
    if (!isPapuaHead) {
      recolorSkinRegion(hctx, 0, 0, hc.width, hc.height, skinHex, [235, 186, 145], isHeadSkin);
    } else {
      // Keep native rich shading for #6A3E26; adapt smoothly whenever player selects another swatch
      if (skinHex.toLowerCase() !== '#6a3e26') {
        recolorSkinRegion(hctx, 0, 0, hc.width, hc.height, skinHex, [132, 74, 44], isDarkHeadSkin);
      }
    }

    // Apply subtle procedural aging (hair/brow silvering & soft face creases) when the head artwork
    // itself is younger than the character's current life stage (e.g. afro, capped, peci/kacamata 40+, elder 70+).
    const stageRank: Record<AvatarAgeStage, number> = { young: 0, mature: 1, senior: 2, elder: 3 };
    if (stageRank[ageStage] > stageRank[intrinsicStage]) {
      applyProceduralAgeOverlay(hctx, hc.width, hc.height, hMeta, ageStage, {
        isHijab,
        isHat: isHatHead,
        hasPeci: headKey.includes('peci'),
        skipBaseWrinkles: intrinsicStage === 'senior',
      });
    }
  }

  // Match visible neck skin directly to the tinted head's lower face & cast a subtle chin shadow
  const neckSkinRgb: [number, number, number] = hctx
    ? sampleChinSkinRgb(
        hctx,
        faceCenterFracX * hc.width,
        (hMeta.fy + hMeta.fh * 0.78) * hc.height,
        hMeta.fw * 0.14 * hc.width,
        hMeta.fh * 0.09 * hc.height,
        skinHex,
        headSkinPred,
      )
    : hexToRgb(skinHex);

  const [tr, tg, tb] = hexToRgb(skinHex);
  const recoloredBodySkinRef: [number, number, number] = [
    Math.min(255, Math.max(1, tr)),
    Math.min(255, Math.max(1, tg)),
    Math.min(255, Math.max(1, tb)),
  ];
  if (!isHijab) {
    blendNeckSkinWithChinShadow(
      bctx,
      localCx,
      localChinY - 2,
      localChinY + chinDrop,
      localHw * 0.28,
      localHh * 0.30,
      neckSkinRgb,
      recoloredBodySkinRef,
    );
  }

  // Helper to paint a solid contoured neck connector behind the body collar so no seam or gap can ever show
  const drawNeckBridgeBehindBody = () => {
    if (isHijab) return;
    const neckW = Math.max(10, Math.round(hw * 0.30));
    const neckX = hCx - neckW * 0.5;
    const neckTop = chinY + chinDrop - hh * 0.14;
    const neckBot = chinY + chinDrop + hh * 0.14;
    const [nr, ng, nb] = neckSkinRgb;
    const grad = ctx.createLinearGradient(0, neckTop, 0, neckBot);
    grad.addColorStop(0, `rgb(${Math.round(nr * 0.78)}, ${Math.round(ng * 0.75)}, ${Math.round(nb * 0.73)})`);
    grad.addColorStop(0.55, `rgb(${Math.round(nr * 0.90)}, ${Math.round(ng * 0.89)}, ${Math.round(nb * 0.88)})`);
    grad.addColorStop(1, `rgb(${nr}, ${ng}, ${nb})`);

    ctx.save();
    ctx.beginPath();
    ctx.rect(neckX, neckTop, neckW, neckBot - neckTop);
    ctx.fillStyle = grad;
    ctx.fill();
    // Subtle dark vertical contours matching chibi linework
    ctx.strokeStyle = 'rgba(62, 38, 26, 0.85)';
    ctx.lineWidth = Math.max(1.2, Math.min(2.0, bodyW * 0.012));
    ctx.beginPath();
    ctx.moveTo(neckX, neckTop + 2);
    ctx.lineTo(neckX, neckBot);
    ctx.moveTo(neckX + neckW, neckTop + 2);
    ctx.lineTo(neckX + neckW, neckBot);
    ctx.stroke();
    ctx.restore();
  };

  // TRUE 3-LAYER PAPER-DOLL COMPOSITE
  const splitBackHair = BACK_HAIR_HEADS.has(headKey);
  if (splitBackHair && hctx) {
    // 1. BACK HAIR: full lower wavy/long hair flows naturally BEHIND shoulders, lapels & collar!
    ctx.drawImage(hc, drawX, drawY);
    drawNeckBridgeBehindBody();

    // 2. HD UNIFORM BODY: crisp collar, lapels, tie & badges stay 100% visible in front!
    ctx.drawImage(bc, bodyX, bodyY);

    // 3. FRONT HEAD/FACE: upper crown/bangs/eyes + smooth tapered jaw/chin oval
    // so long side locks slip seamlessly behind the collar, hoodie & lapels without flat horizontal cuts
    const faceBottomLocal = faceBottomFracY * hc.height;
    const faceCxLocal = faceCenterFracX * hc.width;
    const cheekCutLocal = Math.max(0, faceBottomLocal - hh * 0.42);
    const jawEllipseRy = hh * 0.36;
    const jawEllipseRx = hMeta.fw * 0.46 * hc.width;
    const jawCy = faceBottomLocal - jawEllipseRy + hh * 0.025;

    ctx.save();
    ctx.beginPath();
    ctx.rect(drawX - 4, drawY - 4, hc.width + 8, cheekCutLocal + 4);
    ctx.ellipse(
      drawX + faceCxLocal,
      drawY + jawCy,
      jawEllipseRx,
      jawEllipseRy,
      0,
      0,
      Math.PI * 2,
    );
    ctx.clip();
    ctx.drawImage(hc, drawX, drawY);
    ctx.restore();
  } else {
    // Non-trailing heads (male, cepuk/sanggul, hijab): neck bridge -> body -> head seamlessly!
    drawNeckBridgeBehindBody();
    ctx.drawImage(bc, bodyX, bodyY);
    if (hctx) {
      ctx.drawImage(hc, drawX, drawY);
    }
  }

  const headTopPx = Math.max(0, drawY + Math.max(0, hMeta.fy - 0.14) * hc.height * (isHatHead ? 0.45 : 0.72));
  const headChinPx = Math.min(H, chinY + chinDrop);

  return {
    canvas,
    dataUrl: canvas.toDataURL('image/webp', 0.92),
    width: W,
    height: H,
    headBounds: {
      centerX: hCx / W,
      topY: headTopPx / H,
      chinY: headChinPx / H,
      headHeight: Math.max(0.12, (headChinPx - headTopPx) / H),
      hasHat: isHatHead,
    },
  };
}
