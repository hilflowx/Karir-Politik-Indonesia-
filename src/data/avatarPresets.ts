import {
  AvatarAccessory,
  AvatarEyeStyle,
  AvatarHairStyle,
  AvatarOutfitStyle,
  BureaucracyTrackId,
  Gender,
  SchoolLevel,
  WorkPathId,
} from '../types/game';
import HEAD_META_RAW from './uniformHeadMeta.json';

export type AvatarPresetCategory = 'casual' | 'streetwear' | 'resmi' | 'putih' | 'batik' | 'anak' | 'profesi' | 'lansia';

export type AvatarAgeTier =
  | 'baby'
  | 'paud'
  | 'sd'
  | 'smp'
  | 'sma'
  | 'young'
  | 'mature'
  | 'midage'
  | 'senior'
  | 'elder';

export interface UniformHeadMeta {
  w: number;
  h: number;
  hx: number;
  hy: number;
  hw: number;
  hh: number;
  hat: number;
}

const HEAD_META = HEAD_META_RAW as Record<string, UniformHeadMeta>;

// Eagerly bundle all sliced lightweight transparent WebP uniforms (~410 KB total for all 252 sprites!)
const UNIFORM_GLOB = import.meta.glob('../assets/avatars/**/*.webp', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const UNIFORM_URLS: Record<string, string> = {};
for (const [filepath, url] of Object.entries(UNIFORM_GLOB)) {
  const m = filepath.match(/avatars\/(pria|wanita)\/[^/]+\/(r\d+_c\d+)\.webp$/);
  if (m) {
    UNIFORM_URLS[`${m[1]}_${m[2]}`] = url;
  }
}

export function getUniformUrl(uniformId: string): string {
  return UNIFORM_URLS[uniformId] ?? UNIFORM_URLS['pria_r3_c16'] ?? Object.values(UNIFORM_URLS)[0] ?? '';
}

/**
 * Clamps extreme outlier head bounding boxes across all 252 uniform sprites so every
 * character head sits proportionally on its neck/collar without tiny-head glitches.
 */
export function normalizeUniformHeadMeta(meta: UniformHeadMeta): UniformHeadMeta {
  const cx = meta.hx + meta.hw * 0.5;
  const rawChinY = meta.hy + meta.hh;
  const isHat = Boolean(meta.hat);

  let minHh: number;
  let maxHh: number;
  let minHw: number;
  let maxHw: number;
  let minChin: number;
  let maxChin: number;

  if (meta.h <= 235) {
    // Baby / toddler bodies (~220px)
    minHh = 0.21;
    maxHh = 0.26;
    minHw = 0.46;
    maxHw = 0.56;
    minChin = 0.22;
    maxChin = 0.285;
  } else if (meta.h <= 285) {
    // PAUD / SD / SMP bodies (~270px)
    minHh = 0.185;
    maxHh = 0.24;
    minHw = 0.44;
    maxHw = 0.55;
    minChin = 0.205;
    maxChin = 0.265;
  } else if (isHat) {
    // Official capped adult bodies (TNI / Polri / Presiden / Dokter)
    minHh = 0.148;
    maxHh = 0.19;
    minHw = 0.39;
    maxHw = 0.47;
    minChin = 0.188;
    maxChin = 0.22;
  } else {
    // Teen / adult / senior bodies (~330px)
    minHh = 0.148;
    maxHh = 0.205;
    minHw = 0.39;
    maxHw = 0.5;
    minChin = 0.162;
    maxChin = 0.238;
  }

  const chinY = Math.max(minChin, Math.min(maxChin, rawChinY));
  const hh = Math.max(minHh, Math.min(maxHh, meta.hh));
  const hw = Math.max(minHw, Math.min(maxHw, meta.hw));
  const hy = Math.max(0.0, chinY - hh);
  const hx = Math.max(0.08, Math.min(0.92 - hw, cx - hw * 0.5));

  return {
    w: meta.w,
    h: meta.h,
    hx: Number(hx.toFixed(4)),
    hy: Number(hy.toFixed(4)),
    hw: Number(hw.toFixed(4)),
    hh: Number(hh.toFixed(4)),
    hat: meta.hat,
  };
}

export function getUniformHeadMeta(uniformId: string): UniformHeadMeta {
  const raw = HEAD_META[uniformId] ?? {
    w: 128,
    h: 330,
    hx: 0.28,
    hy: 0.02,
    hw: 0.44,
    hh: 0.175,
    hat: 0,
  };
  return normalizeUniformHeadMeta(raw);
}

/** Returns all raw uniform head metadata entries (used for audit & tests). */
export function getAllUniformHeadMetaEntries(): Array<[string, UniformHeadMeta]> {
  return Object.entries(HEAD_META);
}

/**
 * Strips duplicate or inconsistent contextual prefixes (e.g. `spouse:`, `child:`)
 * so the same entity always hashes identically across cards, modals, and tabs.
 */
export function normalizeAvatarSeed(rawSeed: string): string {
  return rawSeed
    .trim()
    .replace(/^(spouse|partner|child|member|family):/i, '')
    .toLowerCase();
}

export interface AvatarPresetDef {
  id: string;
  labelId: string;
  labelEn: string;
  hintId: string;
  hintEn: string;
  gender: Gender | 'any';
  category: AvatarPresetCategory;
  ageTier: AvatarAgeTier;
  /** Exact key inside UNIFORM_URLS (e.g. 'pria_r3_c08', 'wanita_r6_c03') */
  uniformId: string;
  /** Source URL (resolved from UNIFORM_URLS) */
  src: string;
  skinTone: string;
  hairColor: string;
  hairStyle: AvatarHairStyle;
  eyeStyle: AvatarEyeStyle;
  outfitStyle: AvatarOutfitStyle;
  outfitColor: string;
  accessory: AvatarAccessory;
  /** Optional hijab fabric hex color when hairStyle === 'hijab' */
  hijabColor?: string;
  /** Optional corner mask (kept for API compatibility) */
  clearRect?: { x: number; y: number; w: number; h: number };
  stripFloorShadow?: boolean;
  bustCrop: {
    topFrac: number;
    heightFrac: number;
    centerXShift?: number;
  };
  eyeCrop: { topFrac: number; heightFrac: number };
  outfitCrop: { topFrac: number; heightFrac: number };
  stageScale?: number;
  lifeStage?: 'baby' | 'paud' | 'sd' | 'smp' | 'sma' | 'adult' | 'official' | 'president';
  isNaturallySenior?: boolean;
  artworkAgeBase?: 'young' | 'mature' | 'midage' | 'senior' | 'elder';
  facialHair?: 'none' | 'mustache' | 'beard';
  hasGlasses?: boolean;
}

function makePreset(
  id: string,
  labelId: string,
  labelEn: string,
  hintId: string,
  hintEn: string,
  gender: Gender,
  category: AvatarPresetCategory,
  ageTier: AvatarAgeTier,
  uniformId: string,
  opts: Partial<AvatarPresetDef> = {},
): AvatarPresetDef {
  const isChild = ageTier === 'baby' || ageTier === 'paud';
  const defaultBust = isChild
    ? { topFrac: -0.06, heightFrac: 0.54 }
    : ageTier === 'sd'
      ? { topFrac: -0.06, heightFrac: 0.48 }
      : { topFrac: -0.06, heightFrac: 0.44 };

  return {
    id,
    labelId,
    labelEn,
    hintId,
    hintEn,
    gender,
    category,
    ageTier,
    uniformId,
    src: getUniformUrl(uniformId),
    skinTone: opts.skinTone ?? '#E3AD82',
    hairColor: opts.hairColor ?? '#1E2027',
    hairStyle: opts.hairStyle ?? (gender === 'female' ? 'panjang' : 'textured_fade'),
    eyeStyle: opts.eyeStyle ?? 'teduh',
    outfitStyle: opts.outfitStyle ?? 'kemeja',
    outfitColor: opts.outfitColor ?? '#2E3A52',
    accessory: opts.accessory ?? 'none',
    hijabColor: opts.hijabColor,
    bustCrop: opts.bustCrop ?? defaultBust,
    eyeCrop: opts.eyeCrop ?? { topFrac: 0.05, heightFrac: 0.14 },
    outfitCrop: opts.outfitCrop ?? { topFrac: 0.24, heightFrac: 0.34 },
    stageScale: opts.stageScale,
    lifeStage: opts.lifeStage ?? 'adult',
    isNaturallySenior: opts.isNaturallySenior,
    artworkAgeBase: opts.artworkAgeBase ?? 'young',
    facialHair: opts.facialHair,
    hasGlasses: opts.hasGlasses,
  };
}

// ── 6 PRIA & 6 WANITA STARTER STYLES ──
export const AVATAR_PRESETS: AvatarPresetDef[] = [
  // PRIA (6): Kasual · Streetwear · Resmi · Baju Putih · Batik · Blazer Zamrud
  makePreset(
    'pria_casual',
    'Kasual',
    'Casual',
    'Kemeja Biru & Celana Abu',
    'Blue Shirt & Grey Trousers',
    'male',
    'casual',
    'young',
    'pria_r5_c02',
    {
      hairStyle: 'belah',
      hairColor: '#1E2027',
      eyeStyle: 'teduh',
      outfitStyle: 'kemeja',
      outfitColor: '#2553A1',
    },
  ),
  makePreset(
    'pria_streetwear',
    'Streetwear',
    'Streetwear',
    'Hoodie Hitam & Jeans',
    'Black Hoodie & Jeans',
    'male',
    'streetwear',
    'young',
    'pria_r3_c08',
    {
      hairStyle: 'textured_fade',
      hairColor: '#1C1E26',
      eyeStyle: 'tajam',
      outfitStyle: 'jaket',
      outfitColor: '#31333B',
    },
  ),
  makePreset(
    'pria_resmi',
    'Resmi',
    'Formal',
    'Jas Navy & Dasi Merah',
    'Navy Suit & Red Tie',
    'male',
    'resmi',
    'young',
    'pria_r3_c16',
    {
      hairStyle: 'belah',
      hairColor: '#1E2027',
      eyeStyle: 'tajam',
      outfitStyle: 'kemeja',
      outfitColor: '#2E3146',
      lifeStage: 'official',
    },
  ),
  makePreset(
    'pria_putih',
    'Baju Putih',
    'White Shirt',
    'Atasan Putih & Celana Abu',
    'Crisp White & Slate',
    'male',
    'putih',
    'young',
    'pria_r5_c04',
    {
      hairStyle: 'pendek',
      hairColor: '#22242C',
      eyeStyle: 'cerah',
      outfitStyle: 'kemeja',
      outfitColor: '#DEDCE5',
    },
  ),
  makePreset(
    'pria_batik',
    'Batik',
    'Batik',
    'Batik & Udeng Nusantara',
    'Batik & Udeng Headband',
    'male',
    'batik',
    'young',
    'pria_r3_c14',
    {
      hairStyle: 'pendek',
      hairColor: '#1E2027',
      eyeStyle: 'teduh',
      outfitStyle: 'batik',
      outfitColor: '#946E4A',
      accessory: 'udeng',
    },
  ),
  makePreset(
    'pria_papua',
    'Blazer Zamrud',
    'Emerald Blazer',
    'Ikal Afro & Blazer',
    'Afro & Blazer',
    'male',
    'casual',
    'young',
    'pria_r3_c05',
    {
      skinTone: '#6A3E26',
      hairStyle: 'afro',
      hairColor: '#1C1E24',
      eyeStyle: 'bulat',
      outfitStyle: 'kemeja',
      outfitColor: '#1E5B42',
    },
  ),

  // WANITA (6 — termasuk varian hijab!): Kasual · Streetwear · Resmi · Baju Putih · Batik · Blazer Toska
  makePreset(
    'wanita_casual',
    'Kasual',
    'Casual',
    'Jaket Denim & Rok Abu',
    'Denim Jacket & Skirt',
    'female',
    'casual',
    'young',
    'wanita_r3_c11',
    {
      hairStyle: 'bergelombang',
      hairColor: '#2B1F1B',
      eyeStyle: 'cerah',
      outfitStyle: 'jaket',
      outfitColor: '#6D829B',
    },
  ),
  makePreset(
    'wanita_streetwear',
    'Streetwear',
    'Streetwear',
    'Hoodie Krem & Rok Gelap',
    'Cream Hoodie & Dark Skirt',
    'female',
    'streetwear',
    'young',
    'wanita_r3_c09',
    {
      hairStyle: 'panjang',
      hairColor: '#1E2027',
      eyeStyle: 'tajam',
      outfitStyle: 'jaket',
      outfitColor: '#E9DBD4',
    },
  ),
  makePreset(
    'wanita_resmi',
    'Resmi',
    'Formal',
    'Blazer Navy & Hijab',
    'Navy Blazer & Hijab',
    'female',
    'resmi',
    'young',
    'wanita_r4_c01',
    {
      hairStyle: 'hijab',
      hairColor: '#262F49',
      hijabColor: '#2E4366',
      eyeStyle: 'teduh',
      outfitStyle: 'kemeja',
      outfitColor: '#262F49',
      lifeStage: 'official',
    },
  ),
  makePreset(
    'wanita_putih',
    'Baju Putih',
    'White Suit',
    'Setelan Putih & Hijab',
    'White Set & Hijab',
    'female',
    'putih',
    'young',
    'wanita_r4_c09',
    {
      hairStyle: 'hijab',
      hairColor: '#6B7280',
      hijabColor: '#CBD5E1',
      eyeStyle: 'cerah',
      outfitStyle: 'kemeja',
      outfitColor: '#D1D2DC',
    },
  ),
  makePreset(
    'wanita_batik',
    'Batik',
    'Batik',
    'Kebaya Teal & Hijab',
    'Teal Kebaya & Hijab',
    'female',
    'batik',
    'young',
    'wanita_r6_c03',
    {
      hairStyle: 'hijab',
      hairColor: '#375A57',
      hijabColor: '#3D615D',
      eyeStyle: 'bulat',
      outfitStyle: 'batik',
      outfitColor: '#495D5C',
    },
  ),
  makePreset(
    'wanita_papua',
    'Blazer Toska',
    'Teal Blazer',
    'Ikal Afro & Blazer',
    'Afro & Blazer',
    'female',
    'casual',
    'young',
    'wanita_r3_c05',
    {
      skinTone: '#6A3E26',
      hairStyle: 'afro',
      hairColor: '#1C1E24',
      eyeStyle: 'bulat',
      outfitStyle: 'kemeja',
      outfitColor: '#1D5E63',
    },
  ),
];

export function getPresetById(id?: string): AvatarPresetDef | undefined {
  if (!id) return undefined;
  return AVATAR_PRESETS.find((p) => p.id === id);
}

/** 6 male presets and 6 female presets in CharacterCreator */
export function getSelectablePresetsForGender(gender: Gender): AvatarPresetDef[] {
  return AVATAR_PRESETS.filter((p) => p.gender === gender);
}

export function getDefaultPresetForGender(gender: Gender): AvatarPresetDef {
  return (
    AVATAR_PRESETS.find((p) => p.id === (gender === 'female' ? 'wanita_casual' : 'pria_casual')) ??
    AVATAR_PRESETS[0]
  );
}

/**
 * Deterministic legacy preset mapper so saved games created before the uniform overhaul
 * seamlessly map to one of the 5 Pria / 5 Wanita styles.
 */
export function inferPresetFromLegacy(
  gender: Gender,
  hairStyle?: AvatarHairStyle,
  outfitStyle?: AvatarOutfitStyle,
  _outfitColor?: string,
  accessory?: AvatarAccessory,
  legacyId?: string,
): AvatarPresetDef {
  const id = (legacyId ?? '').toLowerCase();
  if (gender === 'female') {
    if (id.includes('batik') || id.includes('kebaya') || outfitStyle === 'batik') {
      return getPresetById('wanita_batik')!;
    }
    if (id.includes('putih') || id.includes('white')) {
      return getPresetById('wanita_putih')!;
    }
    if (id.includes('resmi') || id.includes('blazer') || id.includes('official') || accessory === 'bros') {
      return getPresetById('wanita_resmi')!;
    }
    if (id.includes('street') || id.includes('hoodie') || id.includes('bomber') || id.includes('varsity') || outfitStyle === 'jersey') {
      return getPresetById('wanita_streetwear')!;
    }
    if (hairStyle === 'hijab') return getPresetById('wanita_batik')!;
    return getPresetById('wanita_casual')!;
  }

  if (id.includes('batik') || id.includes('koko') || outfitStyle === 'batik') {
    return getPresetById('pria_batik')!;
  }
  if (id.includes('putih') || id.includes('white')) {
    return getPresetById('pria_putih')!;
  }
  if (id.includes('resmi') || id.includes('president') || id.includes('suit') || id.includes('safari') || accessory === 'peci') {
    return getPresetById('pria_resmi')!;
  }
  if (id.includes('street') || id.includes('hoodie') || id.includes('track') || id.includes('jersey') || outfitStyle === 'jersey') {
    return getPresetById('pria_streetwear')!;
  }
  return getPresetById('pria_casual')!;
}

function deterministicHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

function pickFrom<T>(arr: readonly T[], seed: string): T {
  return arr[deterministicHash(seed) % arr.length];
}

// ── COMPLETE UNIFORM POOLS FROM BOTH REFERENCE SHEETS ──────────────────────
const POOLS = {
  male: {
    baby: ['pria_r0_c00', 'pria_r0_c02', 'pria_r0_c03', 'pria_r0_c04', 'pria_r0_c05', 'pria_r0_c06', 'pria_r0_c07', 'pria_r0_c08'],
    toddler: ['pria_r0_c09', 'pria_r0_c10', 'pria_r0_c11', 'pria_r0_c12', 'pria_r0_c13', 'pria_r0_c14', 'pria_r0_c15', 'pria_r0_c16'],
    paud: ['pria_r1_c00', 'pria_r1_c01'],
    sd: ['pria_r1_c04', 'pria_r1_c05', 'pria_r1_c06', 'pria_r1_c11', 'pria_r1_c14'],
    smp: ['pria_r2_c03', 'pria_r2_c04', 'pria_r2_c05', 'pria_r2_c06', 'pria_r2_c08'],
    sma: ['pria_r2_c09', 'pria_r2_c10', 'pria_r2_c00', 'pria_r2_c07'],
    sport: ['pria_r2_c11', 'pria_r2_c12', 'pria_r2_c13', 'pria_r2_c15', 'pria_r2_c17', 'pria_r2_c18'],
    campus: ['pria_r3_c00', 'pria_r3_c01', 'pria_r3_c02', 'pria_r3_c03', 'pria_r3_c04', 'pria_r3_c05', 'pria_r3_c06', 'pria_r3_c07'],
    casual: ['pria_r5_c02', 'pria_r5_c03', 'pria_r3_c10', 'pria_r5_c06'],
    streetwear: ['pria_r3_c08', 'pria_r3_c09'],
    white: ['pria_r5_c04'],
    batik: ['pria_r3_c12', 'pria_r3_c13', 'pria_r3_c14', 'pria_r3_c15', 'pria_r3_c11'],
    suit: ['pria_r3_c16', 'pria_r3_c17', 'pria_r3_c18', 'pria_r4_c00', 'pria_r4_c02'],
    president: ['pria_r4_c07'],
    asnKhaki: ['pria_r4_c13', 'pria_r4_c14'],
    korpri: ['pria_r4_c16'],
    kejaksaan: ['pria_r4_c15', 'pria_r4_c01'],
    yudikatif: ['pria_r4_c01', 'pria_r4_c00', 'pria_r3_c17'],
    diplomat: ['pria_r4_c03', 'pria_r4_c02'],
    tniAd: ['pria_r4_c05', 'pria_r4_c12', 'pria_r4_c17'],
    tniAl: ['pria_r4_c04', 'pria_r4_c06', 'pria_r4_c18'],
    tniAu: ['pria_r4_c08'],
    polri: ['pria_r4_c10', 'pria_r4_c09', 'pria_r4_c11'],
    dokter: ['pria_r5_c10'],
    teknisi: ['pria_r5_c05', 'pria_r5_c08', 'pria_r5_c06'],
    proyek: ['pria_r5_c07'],
    kurir: ['pria_r5_c09'],
    chef: ['pria_r5_c10', 'pria_r5_c04'],
    lansia: ['pria_r5_c11', 'pria_r5_c12', 'pria_r5_c14', 'pria_r5_c15', 'pria_r5_c18'],
    sepuh: ['pria_r5_c13', 'pria_r5_c16', 'pria_r5_c17', 'pria_r5_c12'],
  },
  female: {
    baby: ['wanita_r0_c00', 'wanita_r0_c01', 'wanita_r0_c02', 'wanita_r0_c03', 'wanita_r0_c04', 'wanita_r0_c05', 'wanita_r0_c06'],
    toddler: ['wanita_r0_c07', 'wanita_r0_c08', 'wanita_r0_c09', 'wanita_r0_c10', 'wanita_r0_c11', 'wanita_r0_c12', 'wanita_r0_c13', 'wanita_r0_c14'],
    paud: ['wanita_r1_c00', 'wanita_r1_c01'],
    sd: ['wanita_r1_c04', 'wanita_r1_c05', 'wanita_r1_c06', 'wanita_r1_c08', 'wanita_r1_c12'],
    smp: ['wanita_r1_c07', 'wanita_r1_c09', 'wanita_r1_c10', 'wanita_r1_c11', 'wanita_r1_c13'],
    sma: ['wanita_r2_c00', 'wanita_r2_c01', 'wanita_r2_c02', 'wanita_r2_c04', 'wanita_r2_c05', 'wanita_r2_c06', 'wanita_r2_c07'],
    sport: ['wanita_r2_c11', 'wanita_r2_c12', 'wanita_r2_c13', 'wanita_r2_c15', 'wanita_r2_c17', 'wanita_r2_c18'],
    campus: ['wanita_r3_c00', 'wanita_r3_c01', 'wanita_r3_c02', 'wanita_r3_c03', 'wanita_r3_c04', 'wanita_r3_c05', 'wanita_r3_c06', 'wanita_r3_c07'],
    casual: ['wanita_r3_c11', 'wanita_r3_c10', 'wanita_r3_c15', 'wanita_r3_c08'],
    streetwear: ['wanita_r3_c09', 'wanita_r3_c08'],
    white: ['wanita_r4_c09', 'wanita_r4_c18'],
    batik: ['wanita_r6_c00', 'wanita_r6_c01', 'wanita_r6_c02', 'wanita_r6_c03', 'wanita_r6_c04', 'wanita_r6_c05', 'wanita_r6_c06', 'wanita_r6_c07', 'wanita_r6_c08'],
    suit: ['wanita_r4_c00', 'wanita_r4_c01', 'wanita_r4_c02', 'wanita_r4_c03', 'wanita_r4_c05', 'wanita_r4_c06'],
    president: ['wanita_r4_c09', 'wanita_r4_c00'],
    asnKhaki: ['wanita_r4_c08'],
    korpri: ['wanita_r4_c16'],
    kejaksaan: ['wanita_r4_c14', 'wanita_r4_c15'],
    yudikatif: ['wanita_r4_c04', 'wanita_r4_c05', 'wanita_r4_c07'],
    diplomat: ['wanita_r4_c02', 'wanita_r4_c03'],
    tniAd: ['wanita_r4_c17', 'wanita_r5_c00', 'wanita_r5_c01'],
    tniAl: ['wanita_r4_c11', 'wanita_r5_c02', 'wanita_r5_c03'],
    tniAu: ['wanita_r5_c03', 'wanita_r5_c16'],
    polri: ['wanita_r4_c14', 'wanita_r4_c15', 'wanita_r5_c04', 'wanita_r5_c07'],
    dokter: ['wanita_r5_c08'],
    perawat: ['wanita_r5_c10', 'wanita_r5_c11', 'wanita_r5_c09'],
    teknisi: ['wanita_r5_c13', 'wanita_r5_c14', 'wanita_r5_c21'],
    proyek: ['wanita_r5_c15', 'wanita_r5_c18'],
    kurir: ['wanita_r5_c13', 'wanita_r5_c14'],
    chef: ['wanita_r5_c19', 'wanita_r5_c20'],
    lansia: ['wanita_r6_c09', 'wanita_r6_c10', 'wanita_r6_c11', 'wanita_r6_c12', 'wanita_r6_c13', 'wanita_r6_c14', 'wanita_r6_c15'],
    sepuh: ['wanita_r6_c16', 'wanita_r6_c17', 'wanita_r6_c18', 'wanita_r6_c19', 'wanita_r6_c20'],
  },
} as const;

export function resolveProfessionUniformId(params: {
  gender: Gender;
  workPath?: WorkPathId;
  workJobId?: string | null;
  bureaucracyTrack?: BureaucracyTrackId | null;
  politicalLevel?: number;
  seed?: string;
}): string | null {
  const { gender, workPath, workJobId, bureaucracyTrack, politicalLevel = 0, seed = 'player' } = params;
  const P = gender === 'female' ? POOLS.female : POOLS.male;

  // Highest political offices take top formal precedence
  if (politicalLevel >= 9) return pickFrom(P.president, seed);
  if (politicalLevel >= 6) return pickFrom(P.suit, seed);

  // Bureaucracy / TNI / Polri / Yudikatif tracks
  if (bureaucracyTrack) {
    if (bureaucracyTrack === 'tni_al_aal' || bureaucracyTrack === 'tni_al_bintara') return pickFrom(P.tniAl, seed);
    if (bureaucracyTrack === 'tni_au_aau' || bureaucracyTrack === 'tni_au_bintara') return pickFrom(P.tniAu, seed);
    if (bureaucracyTrack.startsWith('tni_')) return pickFrom(P.tniAd, seed);
    if (bureaucracyTrack.startsWith('polri_') || bureaucracyTrack === 'bin') return pickFrom(P.polri, seed);
    if (bureaucracyTrack === 'kejaksaan') return pickFrom(P.kejaksaan, seed);
    if (
      bureaucracyTrack === 'yudikatif' ||
      bureaucracyTrack === 'mahkamah_agung' ||
      bureaucracyTrack === 'mahkamah_konstitusi' ||
      bureaucracyTrack === 'komisi_yudisial'
    ) {
      return pickFrom(P.yudikatif, seed);
    }
    if (bureaucracyTrack === 'asn_diplomat') return pickFrom(P.diplomat, seed);
    if (bureaucracyTrack === 'asn_guru_nakes') return pickFrom(P.korpri, seed);
    if (bureaucracyTrack === 'pns_daerah' || bureaucracyTrack === 'asn_pppk' || bureaucracyTrack === 'asn_kementerian' || bureaucracyTrack === 'asn_kemenkeu') {
      return pickFrom(P.asnKhaki, seed);
    }
    if (bureaucracyTrack === 'kpk' || bureaucracyTrack === 'bpk' || bureaucracyTrack === 'bawaslu' || bureaucracyTrack === 'ombudsman' || bureaucracyTrack === 'lembaga') {
      return pickFrom(P.suit, seed);
    }
    if (bureaucracyTrack.startsWith('bumn')) {
      return pickFrom(P.suit, seed);
    }
  }

  // Specific work job IDs
  const job = (workJobId ?? '').toLowerCase();
  if (job) {
    if (job.includes('dokter')) return pickFrom(P.dokter, seed);
    if (job.includes('perawat') || job.includes('bidan') || job.includes('nakes')) {
      return gender === 'female' ? pickFrom(POOLS.female.perawat, seed) : pickFrom(POOLS.male.dokter, seed);
    }
    if (job.includes('kurir') || job.includes('ojek')) return pickFrom(P.kurir, seed);
    if (job.includes('insinyur') || job.includes('arsitek') || job.includes('proyek') || job.includes('sipil')) {
      return pickFrom(P.proyek, seed);
    }
    if (job.includes('teknisi') || job.includes('bengkel') || job.includes('gudang') || job.includes('pabrik')) {
      return pickFrom(P.teknisi, seed);
    }
    if (job.includes('tukang_masak') || job.includes('chef') || job.includes('barista')) {
      return pickFrom(P.chef, seed);
    }
    if (job.includes('satpam') || job.includes('keamanan')) return pickFrom(P.polri, seed);
    if (job.includes('advokat') || job.includes('legal') || job.includes('notaris')) return pickFrom(P.yudikatif, seed);
    if (job.includes('guru') || job.includes('dosen') || job.includes('profesor')) {
      return gender === 'female' ? pickFrom(POOLS.female.batik, seed) : pickFrom(POOLS.male.korpri, seed);
    }
    if (job.includes('akuntan') || job.includes('keuangan') || job.includes('manajer') || job.includes('humas')) {
      return pickFrom(P.suit, seed);
    }
    if (job.includes('software') || job.includes('data') || job.includes('jurnalis') || job.includes('kasir') || job.includes('staf')) {
      return pickFrom(P.casual, seed);
    }
    if (job.includes('aktivis')) return pickFrom(P.batik, seed);
  }

  // Broad political / career fallback
  if (politicalLevel >= 4) return pickFrom(P.batik, seed);
  if (workPath === 'pns') return pickFrom(P.asnKhaki, seed);
  if (workPath === 'pengusaha') return pickFrom(P.suit, seed);
  if (workPath === 'lsm') return pickFrom(P.batik, seed);
  if (workPath === 'profesional') return pickFrom(P.suit, seed);
  if (workPath === 'swasta') return pickFrom(P.casual, seed);

  return null;
}

/**
 * Context-aware preset resolver: adapts sprite cleanly across
 * Bayi (0–2), PAUD (3–5), SD (6–12), SMP (13–15), SMA (16–17),
 * Kuliah (18–22), Dewasa / Profesi Aktif, dan Pensiun / Lansia (60–74) / Sepuh (75+).
 */
export function resolveActivePreset(params: {
  gender: Gender;
  age: number;
  politicalLevel?: number;
  schoolLevel?: SchoolLevel | 'selesai' | 'prasekolah';
  presetId?: string;
  hairStyle?: AvatarHairStyle;
  outfitStyle?: AvatarOutfitStyle;
  outfitColor?: string;
  accessory?: AvatarAccessory;
  workPath?: WorkPathId;
  workJobId?: string | null;
  bureaucracyTrack?: BureaucracyTrackId | null;
  isRetired?: boolean;
  ignoreLifeStage?: boolean;
  seed?: string;
}): {
  preset: AvatarPresetDef;
  stageScale: number;
  isSeniorTint: boolean;
  hijabColor?: string;
  showPeciNote?: boolean;
} {
  const {
    gender,
    age,
    politicalLevel = 0,
    schoolLevel = 'prasekolah',
    presetId,
    hairStyle,
    outfitStyle,
    outfitColor,
    accessory,
    workPath,
    workJobId,
    bureaucracyTrack,
    isRetired = false,
    ignoreLifeStage = false,
    seed,
  } = params;

  const isSeniorTint = age >= 60;
  const picked = getPresetById(presetId);
  const chosenPreset =
    picked && picked.gender === gender
      ? picked
      : inferPresetFromLegacy(gender, hairStyle, outfitStyle, outfitColor, accessory, presetId);

  // Use player's chosen style when ignoreLifeStage is active (CharacterCreator main preview)
  if (ignoreLifeStage) {
    return {
      preset: chosenPreset,
      stageScale: 1.0,
      isSeniorTint: false,
      hijabColor: chosenPreset.hijabColor,
    };
  }

  const P = gender === 'female' ? POOLS.female : POOLS.male;
  const hashSeed = seed ?? `${gender}:${presetId ?? chosenPreset.id}`;

  const cloneWithUniform = (
    uniformId: string,
    ageTier: AvatarAgeTier,
    override?: Partial<AvatarPresetDef>,
  ): AvatarPresetDef => {
    const isTiny = ageTier === 'baby' || ageTier === 'paud';
    const bustCrop = isTiny
      ? { topFrac: -0.06, heightFrac: 0.56 }
      : ageTier === 'sd'
        ? { topFrac: -0.06, heightFrac: 0.49 }
        : { topFrac: -0.06, heightFrac: 0.44 };
    return {
      ...chosenPreset,
      ...override,
      ageTier,
      uniformId,
      src: getUniformUrl(uniformId),
      bustCrop: override?.bustCrop ?? bustCrop,
    };
  };

  // Continuous natural posture/height curve from baby (0) to very old (75+)
  const adultScale = age >= 75 ? 0.91 : age >= 60 ? 0.95 : age >= 45 ? 0.985 : 1.0;

  const graduatedSMA =
    schoolLevel === 'Universitas' ||
    schoolLevel === 'S2' ||
    schoolLevel === 'S3' ||
    schoolLevel === 'selesai';

  // 1. Bayi / Balita (0–2 thn)
  if (age <= 2) {
    const uniformId = age <= 1 ? pickFrom(P.baby, hashSeed) : pickFrom(P.toddler, hashSeed);
    const babyScale = age <= 0 ? 0.52 : age === 1 ? 0.58 : 0.65;
    return {
      preset: cloneWithUniform(uniformId, 'baby', { lifeStage: 'baby' }),
      stageScale: babyScale,
      isSeniorTint: false,
    };
  }

  // 2. PAUD / TK (3–5 thn)
  if (schoolLevel === 'PAUD' || (age >= 3 && age <= 5 && schoolLevel === 'prasekolah')) {
    const uniformId = pickFrom(P.paud, hashSeed);
    const paudScale = 0.7 + Math.max(0, Math.min(2, age - 3)) * 0.035;
    return {
      preset: cloneWithUniform(uniformId, 'paud', { lifeStage: 'paud' }),
      stageScale: paudScale,
      isSeniorTint: false,
    };
  }

  // 3. SD Merah-Putih (6–12 thn)
  if (schoolLevel === 'SD' || (age >= 6 && age <= 12 && schoolLevel === 'prasekolah')) {
    const t = Math.max(0, Math.min(1, (age - 6) / 6));
    const uniformId = pickFrom(P.sd, hashSeed);
    return {
      preset: cloneWithUniform(uniformId, 'sd', { lifeStage: 'sd' }),
      stageScale: Number((0.78 + t * 0.09).toFixed(3)),
      isSeniorTint: false,
    };
  }

  // 4. SMP Biru-Putih (13–15 thn)
  if (schoolLevel === 'SMP' || (age >= 13 && age <= 15 && !graduatedSMA && schoolLevel !== 'SMA')) {
    const t = Math.max(0, Math.min(1, (age - 13) / 2));
    const uniformId = pickFrom(P.smp, hashSeed);
    return {
      preset: cloneWithUniform(uniformId, 'smp', { lifeStage: 'smp' }),
      stageScale: Number((0.89 + t * 0.04).toFixed(3)),
      isSeniorTint: false,
    };
  }

  // 5. SMA Abu-Putih (16–17 thn)
  if (schoolLevel === 'SMA' || (age >= 16 && age <= 17 && !graduatedSMA)) {
    const uniformId = pickFrom(P.sma, hashSeed);
    return {
      preset: cloneWithUniform(uniformId, 'sma', { lifeStage: 'sma' }),
      stageScale: age >= 17 ? 0.97 : 0.94,
      isSeniorTint: false,
    };
  }

  // 6. Kuliah (18–22 when actively enrolled in University without active full-time office job)
  if (
    schoolLevel === 'Universitas' &&
    age <= 24 &&
    !workJobId &&
    !bureaucracyTrack &&
    politicalLevel < 4
  ) {
    return {
      preset: cloneWithUniform(pickFrom(P.campus, hashSeed), 'young', { lifeStage: 'adult' }),
      stageScale: 0.99,
      isSeniorTint: false,
      hijabColor: chosenPreset.hijabColor,
    };
  }

  // 7. Pensiun / Sepuh (75+ selalu kembali ke santai/batik/koko/kebaya kecuali Presiden aktif)
  if (age >= 75 || (isRetired && age >= 60)) {
    const isVeryOld = age >= 75;
    const retUniform = isVeryOld
      ? pickFrom(P.sepuh, hashSeed)
      : pickFrom(P.lansia, hashSeed);
    return {
      preset: cloneWithUniform(retUniform, isVeryOld ? 'elder' : 'senior', {
        lifeStage: 'adult',
        artworkAgeBase: isVeryOld ? 'elder' : 'senior',
      }),
      stageScale: adultScale,
      isSeniorTint: true,
      hijabColor: chosenPreset.hairStyle === 'hijab' ? '#6B5A6E' : undefined,
    };
  }

  // 8. Profesi Aktif / Jabatan Politik (mengikuti profesi yang dipilih!)
  const profUniform = resolveProfessionUniformId({
    gender,
    workPath,
    workJobId,
    bureaucracyTrack,
    politicalLevel,
    seed: hashSeed,
  });

  if (profUniform && age < 75) {
    const tier: AvatarAgeTier = age >= 60 ? 'senior' : age >= 45 ? 'midage' : age >= 30 ? 'mature' : 'young';
    return {
      preset: cloneWithUniform(profUniform, tier, {
        lifeStage: politicalLevel >= 7 ? 'president' : politicalLevel >= 4 ? 'official' : 'adult',
      }),
      stageScale: adultScale,
      isSeniorTint,
      hijabColor: chosenPreset.hijabColor,
    };
  }

  // 9. Lansia (60–74) tanpa profesi aktif -> kembali ke batik/koko/kebaya/santai!
  if (age >= 60) {
    return {
      preset: cloneWithUniform(pickFrom(P.lansia, hashSeed), 'senior', {
        lifeStage: 'adult',
        artworkAgeBase: 'senior',
      }),
      stageScale: adultScale,
      isSeniorTint: true,
      hijabColor: chosenPreset.hairStyle === 'hijab' ? '#705C6B' : undefined,
    };
  }

  // 10. Dewasa Muda (18–29), Dewasa Matang (30–44), Paruh Baya (45–59):
  //     tetap tampilkan gaya dasar pilihan pemain (Kasual, Streetwear, Resmi, Baju Putih, Batik)!
  const tier: AvatarAgeTier = age >= 45 ? 'midage' : age >= 30 ? 'mature' : 'young';
  return {
    preset: cloneWithUniform(chosenPreset.uniformId, tier),
    stageScale: adultScale,
    isSeniorTint,
    hijabColor: chosenPreset.hijabColor,
  };
}

export type CharacterAvatarRole =
  | 'parent'
  | 'sibling'
  | 'partner'
  | 'child'
  | 'president'
  | 'minister'
  | 'party_leader'
  | 'rival'
  | 'deputy'
  | 'staff'
  | 'career_rival'
  | 'school_rival'
  | 'teacher'
  | 'business'
  | 'friend';

/**
 * Centralized deterministic avatar resolver for ALL NPCs:
 * Locks face (`headKey`), hair (`hairStyle`, `hairColor`), `skinTone`, base `presetId`,
 * and `accessory` strictly from `(gender, canonicalSeed)` so every character keeps the
 * exact same face and hair across every screen, modal, age change, and office change.
 * Only uniforms/clothing adapt by age and role inside `resolveActivePreset`.
 */
export function pickCharacterAvatarConfig(
  seed: string,
  gender: Gender,
  role: CharacterAvatarRole,
  age: number,
): {
  skinTone: string;
  hairColor: string;
  hairStyle: AvatarHairStyle;
  outfitColor: string;
  accessory: AvatarAccessory;
  presetId: string;
  headKey: string;
} {
  const canonicalSeed = normalizeAvatarSeed(seed);
  const h = deterministicHash(`${gender}:${canonicalSeed}`);
  const skins = ['#F2C7A5', '#E3AD82', '#CE9265', '#AD7249'];
  const skinTone = skins[h % skins.length];

  let presetId: string;
  let hairStyle: AvatarHairStyle;
  let accessory: AvatarAccessory = 'none';
  let headKey: string;
  const isChildSprite = age <= 12 && (role === 'child' || role === 'school_rival' || role === 'sibling' || role === 'friend');

  if (role === 'parent') {
    if (gender === 'male') {
      presetId = ['pria_batik', 'pria_casual', 'pria_putih'][h % 3];
      hairStyle = h % 2 === 0 ? 'belah' : 'pendek';
      if (h % 4 === 0) accessory = 'kacamata';
      else if (h % 6 === 1) accessory = 'peci';
      headKey =
        accessory === 'peci'
          ? 'pria/senior_peci'
          : accessory === 'kacamata'
            ? 'pria/senior_kacamata'
            : h % 2 === 0
              ? 'pria/pejabat_senior'
              : 'pria/guru_pria';
    } else {
      const wearsHijab = h % 2 === 0;
      presetId = wearsHijab
        ? (h % 4 === 0 ? 'wanita_batik' : 'wanita_putih')
        : (h % 3 === 0 ? 'wanita_resmi' : 'wanita_casual');
      hairStyle = wearsHijab ? 'hijab' : 'cepuk';
      if (!wearsHijab && h % 3 === 1) accessory = 'kacamata';
      headKey = wearsHijab
        ? h % 2 === 0
          ? 'wanita/ibu_hijab'
          : 'wanita/mature_hijab'
        : h % 2 === 0
          ? 'wanita/mature_cepuk'
          : 'wanita/guru_wanita';
    }
  } else if (role === 'teacher') {
    if (gender === 'male') {
      presetId = h % 2 === 0 ? 'pria_putih' : 'pria_batik';
      hairStyle = 'belah';
      accessory = 'kacamata';
      headKey = 'pria/guru_pria';
    } else {
      presetId = h % 2 === 0 ? 'wanita_putih' : 'wanita_batik';
      hairStyle = h % 3 === 0 ? 'hijab' : 'cepuk';
      accessory = 'kacamata';
      headKey = h % 3 === 0 ? 'wanita/ibu_hijab' : 'wanita/guru_wanita';
    }
  } else if (role === 'business') {
    if (gender === 'male') {
      presetId = h % 2 === 0 ? 'pria_resmi' : 'pria_batik';
      hairStyle = 'textured_fade';
      headKey = h % 2 === 0 ? 'pria/pengusaha_berewok' : 'pria/pengusaha_muda';
    } else {
      presetId = h % 2 === 0 ? 'wanita_resmi' : 'wanita_casual';
      hairStyle = h % 3 === 0 ? 'hijab' : 'panjang';
      headKey = h % 3 === 0 ? 'wanita/hijab_navy' : 'wanita/pengusaha_wanita';
    }
  } else if (
    role === 'president' ||
    role === 'minister' ||
    role === 'party_leader' ||
    role === 'rival' ||
    role === 'deputy' ||
    role === 'staff'
  ) {
    if (gender === 'male') {
      presetId = ['pria_resmi', 'pria_batik', 'pria_putih'][h % 3];
      hairStyle = (['belah', 'pendek', 'textured_fade'] as const)[h % 3];
      if (role !== 'rival' && role !== 'staff' && h % 4 === 0) accessory = 'peci';
      else if (h % 5 === 0) accessory = 'kacamata';

      if (role === 'rival') {
        headKey = h % 2 === 0 ? 'pria/rival_pria' : 'pria/pejabat_tegas';
      } else if (role === 'staff') {
        headKey = h % 2 === 0 ? 'pria/pengusaha_muda' : 'pria/kacamata';
      } else if (accessory === 'peci') {
        headKey = h % 2 === 0 ? 'pria/peci' : 'pria/senior_peci';
      } else {
        headKey = (['pria/pejabat_tegas', 'pria/pengusaha_berewok', 'pria/pejabat_senior'] as const)[h % 3];
      }
    } else {
      const wearsHijab = h % 2 === 0;
      presetId = wearsHijab
        ? (h % 4 === 0 ? 'wanita_resmi' : 'wanita_batik')
        : (h % 3 === 0 ? 'wanita_resmi' : 'wanita_putih');
      hairStyle = wearsHijab ? 'hijab' : (['panjang', 'cepuk'] as const)[h % 2];
      if (h % 5 === 0) accessory = 'kacamata';

      if (role === 'rival') {
        headKey = wearsHijab ? 'wanita/hijab_terracotta' : 'wanita/rival_wanita';
      } else if (role === 'staff') {
        headKey = wearsHijab ? 'wanita/hijab_navy' : 'wanita/pengusaha_wanita';
      } else if (wearsHijab) {
        headKey = (['wanita/hijab_navy', 'wanita/hijab_teal', 'wanita/mature_hijab'] as const)[h % 3];
      } else {
        headKey = h % 2 === 0 ? 'wanita/pejabat_wanita' : 'wanita/pengusaha_wanita';
      }
    }
  } else if (role === 'partner') {
    if (gender === 'male') {
      presetId = ['pria_casual', 'pria_batik', 'pria_resmi', 'pria_putih', 'pria_streetwear'][h % 5];
      hairStyle = (['belah', 'textured_fade', 'pendek'] as const)[h % 3];
      headKey = (['pria/pengusaha_muda', 'pria/teman_pria', 'pria/fade'] as const)[h % 3];
    } else {
      presetId = ['wanita_casual', 'wanita_batik', 'wanita_resmi', 'wanita_putih', 'wanita_streetwear'][h % 5];
      const wearsHijab = (presetId === 'wanita_batik' || presetId === 'wanita_putih') && h % 2 === 0;
      hairStyle = wearsHijab ? 'hijab' : (['bergelombang', 'panjang'] as const)[h % 2];
      headKey = wearsHijab
        ? 'wanita/teman_hijab'
        : h % 2 === 0
          ? 'wanita/pasangan_wanita'
          : 'wanita/bergelombang';
    }
  } else if (role === 'sibling' || role === 'child' || role === 'career_rival' || role === 'friend') {
    if (gender === 'male') {
      presetId =
        role === 'career_rival'
          ? ['pria_resmi', 'pria_casual', 'pria_batik', 'pria_putih'][h % 4]
          : ['pria_streetwear', 'pria_casual', 'pria_putih', 'pria_batik'][h % 4];
      hairStyle = (['textured_fade', 'pendek', 'belah'] as const)[h % 3];
      headKey = isChildSprite
        ? h % 2 === 0
          ? 'pria/anak_laki_ceria'
          : 'pria/boy_kid'
        : role === 'career_rival'
          ? h % 2 === 0
            ? 'pria/rival_pria'
            : 'pria/pengusaha_muda'
          : h % 2 === 0
            ? 'pria/teman_pria'
            : 'pria/fade';
    } else {
      presetId =
        role === 'career_rival'
          ? ['wanita_resmi', 'wanita_putih', 'wanita_batik', 'wanita_casual'][h % 4]
          : ['wanita_casual', 'wanita_streetwear', 'wanita_batik', 'wanita_putih'][h % 4];
      const wearsHijab = presetId === 'wanita_batik' || presetId === 'wanita_putih';
      hairStyle = wearsHijab ? 'hijab' : (['bergelombang', 'panjang', 'cepuk'] as const)[h % 3];
      headKey = isChildSprite
        ? h % 2 === 0
          ? 'wanita/anak_perempuan_pita'
          : 'wanita/girl_kid'
        : role === 'career_rival'
          ? wearsHijab
            ? 'wanita/hijab_navy'
            : 'wanita/rival_wanita'
          : wearsHijab
            ? 'wanita/teman_hijab'
            : h % 2 === 0
              ? 'wanita/pasangan_wanita'
              : 'wanita/panjang';
    }
  } else {
    // school_rival
    presetId = gender === 'male' ? 'pria_casual' : 'wanita_casual';
    hairStyle = gender === 'male' ? 'pendek' : (['panjang', 'bergelombang'] as const)[h % 2];
    headKey =
      gender === 'male'
        ? isChildSprite
          ? 'pria/anak_laki_ceria'
          : 'pria/rival_pria'
        : isChildSprite
          ? 'wanita/anak_perempuan_pita'
          : 'wanita/rival_wanita';
  }

  const preset = getPresetById(presetId) ?? getDefaultPresetForGender(gender);
  return {
    skinTone,
    // Hair color stays permanently locked to the character's identity (no forced greying)
    hairColor: preset.hairColor,
    hairStyle,
    outfitColor: preset.outfitColor,
    accessory,
    presetId: preset.id,
    headKey,
  };
}
