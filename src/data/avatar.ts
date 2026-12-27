import {
  AvatarAccessory,
  AvatarConfig,
  AvatarEyeStyle,
  AvatarHairStyle,
  AvatarLayerId,
  AvatarLayers,
  AvatarOutfitStyle,
  Gender,
} from '../types/game';
import { getDefaultPresetForGender, getSelectablePresetsForGender } from './avatarPresets';

/** Fixed compositing stack from back to front. */
export const AVATAR_LAYER_ORDER: readonly AvatarLayerId[] = [
  'badan',
  'baju',
  'kepala',
  'mata',
  'rambut',
  'aksesori',
] as const;

export interface ColorPreset {
  id: string;
  label: string;
  hex: string;
  shadowHex?: string;
  deepShadowHex?: string;
  highlightHex?: string;
}

export const AVATAR_SKIN_TONES: ColorPreset[] = [
  { id: 'cerah', label: 'Cerah', hex: '#F2C7A5', shadowHex: '#D59D77', deepShadowHex: '#AE7653', highlightHex: '#FAE0C8' },
  { id: 'langsat', label: 'Langsat', hex: '#E3AD82', shadowHex: '#C2855C', deepShadowHex: '#96613E', highlightHex: '#F3C8A4' },
  { id: 'sawo', label: 'Sawo Matang', hex: '#CE9265', shadowHex: '#A96E45', deepShadowHex: '#7D4E2E', highlightHex: '#E1AE85' },
  { id: 'cokelat', label: 'Cokelat', hex: '#AD7249', shadowHex: '#885332', deepShadowHex: '#63381E', highlightHex: '#C48A62' },
  { id: 'gelap', label: 'Gelap', hex: '#835133', shadowHex: '#623920', deepShadowHex: '#432512', highlightHex: '#9B6746' },
  { id: 'sawo_gelap', label: 'Cokelat Tua', hex: '#6A3E26', shadowHex: '#4E2B18', deepShadowHex: '#331A0D', highlightHex: '#835133' },
  { id: 'hitam_manis', label: 'Hitam Manis', hex: '#522F1C', shadowHex: '#3A1F11', deepShadowHex: '#241209', highlightHex: '#6A3E26' },
];

export const AVATAR_HAIR_COLORS: ColorPreset[] = [
  { id: 'legam', label: 'Hitam', hex: '#1E2027', shadowHex: '#101218', highlightHex: '#373C48' },
  { id: 'hitam_cokelat', label: 'Espresso', hex: '#2B1F1B', shadowHex: '#19110E', highlightHex: '#4A362E' },
  { id: 'cokelat_tua', label: 'Cokelat', hex: '#4F3323', shadowHex: '#331F14', highlightHex: '#704B36' },
  { id: 'kopi', label: 'Kopi', hex: '#6F4930', shadowHex: '#4B301E', highlightHex: '#926648' },
  { id: 'navy_hijab', label: 'Navy', hex: '#29425E', shadowHex: '#192B3F', highlightHex: '#43658A' },
  { id: 'marun_hijab', label: 'Marun', hex: '#6A2732', shadowHex: '#471820', highlightHex: '#8E3A47' },
  { id: 'perak', label: 'Perak', hex: '#9397A6', shadowHex: '#6B6F7D', highlightHex: '#BFC3D0' },
];

export const AVATAR_OUTFIT_COLORS: ColorPreset[] = [
  { id: 'mu_red', label: 'Merah MU', hex: '#DA291C', shadowHex: '#8F0E15', highlightHex: '#F04A3E' },
  { id: 'persib_blue', label: 'Biru Persib', hex: '#0A51AD', shadowHex: '#063578', highlightHex: '#2B7BE8' },
  { id: 'merah', label: 'Merah Milan', hex: '#B52B2B', shadowHex: '#7D191B', highlightHex: '#D84949' },
  { id: 'marun', label: 'Marun', hex: '#6B2732', shadowHex: '#481820', highlightHex: '#8E3A48' },
  { id: 'navy', label: 'Navy', hex: '#283A52', shadowHex: '#182436', highlightHex: '#415B7C' },
  { id: 'hijau', label: 'Zamrud', hex: '#25523D', shadowHex: '#163526', highlightHex: '#3B785B' },
  { id: 'batik', label: 'Cokelat', hex: '#75492B', shadowHex: '#4E2F1A', highlightHex: '#996441' },
  { id: 'charcoal', label: 'Arang', hex: '#31333B', shadowHex: '#1E1F25', highlightHex: '#4C505C' },
];

export const AVATAR_HAIR_STYLES: { id: AvatarHairStyle; label: string; hint: string; gender: Gender }[] = [
  { id: 'pendek', label: 'Ikal Pendek', hint: 'Bertekstur', gender: 'male' },
  { id: 'textured_fade', label: 'Fade', hint: 'Taper Atas', gender: 'male' },
  { id: 'belah', label: 'Belah', hint: 'Rapi', gender: 'male' },
  { id: 'afro', label: 'Ikal Afro', hint: 'Keriting', gender: 'male' },
  { id: 'bergelombang', label: 'Berombak', hint: 'Medium', gender: 'female' },
  { id: 'panjang', label: 'Panjang', hint: 'Terurai', gender: 'female' },
  { id: 'hijab', label: 'Hijab', hint: 'Jilbab', gender: 'female' },
  { id: 'cepuk', label: 'Sanggul', hint: 'Cepol', gender: 'female' },
  { id: 'afro', label: 'Ikal Afro', hint: 'Keriting', gender: 'female' },
];

export const AVATAR_OUTFIT_STYLES: { id: AvatarOutfitStyle; label: string; hint: string }[] = [
  { id: 'jaket', label: 'Jaket', hint: 'Lapis Kaos' },
  { id: 'jersey', label: 'Jersey Strip', hint: 'Klub / Sport' },
  { id: 'kemeja', label: 'Kemeja', hint: 'Rapi/Jas' },
  { id: 'batik', label: 'Batik', hint: 'Nusantara' },
];

export const AVATAR_EYE_STYLES: {
  id: AvatarEyeStyle;
  label: string;
  hint: string;
  irisHex: string;
  glowHex: string;
}[] = [
  { id: 'bulat', label: 'Bulat Hangat', hint: 'Cokelat', irisHex: '#54301D', glowHex: '#85512D' },
  { id: 'teduh', label: 'Teduh Kalem', hint: 'Amber', irisHex: '#634124', glowHex: '#A06D37' },
  { id: 'tajam', label: 'Tegas', hint: 'Espresso', irisHex: '#2C2220', glowHex: '#5A443E' },
  { id: 'cerah', label: 'Besar Cerah', hint: 'Hazel', irisHex: '#684B2A', glowHex: '#A87D44' },
];

export const AVATAR_ACCESSORIES: { id: AvatarAccessory; label: string; gender?: Gender }[] = [
  { id: 'none', label: 'Polos' },
  { id: 'headphone', label: 'Headphone' },
  { id: 'jam', label: 'Jam & Gelang' },
  { id: 'kacamata', label: 'Kacamata' },
  { id: 'peci', label: 'Peci', gender: 'male' },
  { id: 'udeng', label: 'Udeng Batik', gender: 'male' },
  { id: 'bros', label: 'Pin Emas', gender: 'female' },
];

export function getEyeStylePreset(eyeStyle?: AvatarEyeStyle) {
  return AVATAR_EYE_STYLES.find((e) => e.id === eyeStyle) ?? AVATAR_EYE_STYLES[0];
}

/**
 * Normalizes any AvatarConfig (including older saved games) into the canonical
 * layered object `{ kulit, rambut, warnaRambut, mata, baju, warnaBaju, aksesori }`.
 */
export function toAvatarLayers(avatar?: AvatarConfig, gender: Gender = 'male'): AvatarLayers {
  const isFemale = gender === 'female';
  const raw = avatar?.layers;
  const hairStyle = raw?.rambut ?? avatar?.hairStyle ?? (isFemale ? 'panjang' : 'pendek');
  const accessory = raw?.aksesori ?? avatar?.accessory ?? 'none';
  return {
    kulit: raw?.kulit ?? avatar?.skinTone ?? '#E3AD82',
    rambut: hairStyle,
    warnaRambut: raw?.warnaRambut ?? avatar?.hairColor ?? AVATAR_HAIR_COLORS[0].hex,
    mata: raw?.mata ?? avatar?.eyeStyle ?? 'bulat',
    baju: raw?.baju ?? avatar?.outfitStyle ?? (isFemale ? 'kemeja' : 'jersey'),
    warnaBaju: raw?.warnaBaju ?? avatar?.outfitColor ?? AVATAR_OUTFIT_COLORS[isFemale ? 2 : 1].hex,
    aksesori: hairStyle === 'hijab' && accessory === 'peci' ? 'none' : accessory,
  };
}

/**
 * Builds a complete AvatarConfig with synchronized legacy fields + canonical `layers` object.
 */
export function fromAvatarLayers(layers: AvatarLayers, presetId?: string): AvatarConfig {
  const safeAccessory =
    layers.rambut === 'hijab' && layers.aksesori === 'peci' ? 'none' : layers.aksesori;
  const normalized: AvatarLayers = { ...layers, aksesori: safeAccessory };
  return {
    skinTone: normalized.kulit,
    hairColor: normalized.warnaRambut,
    hairStyle: normalized.rambut,
    eyeStyle: normalized.mata,
    outfitStyle: normalized.baju,
    outfitColor: normalized.warnaBaju,
    accessory: normalized.aksesori,
    layers: normalized,
    ...(presetId ? { presetId } : {}),
  };
}

export function getHairStylesForGender(gender: Gender) {
  return AVATAR_HAIR_STYLES.filter((h) => h.gender === gender);
}

export function getAccessoriesForGender(gender: Gender) {
  return AVATAR_ACCESSORIES.filter((a) => !a.gender || a.gender === gender);
}

export function getSkinPalette(skinHex?: string) {
  const found = AVATAR_SKIN_TONES.find((s) => s.hex.toLowerCase() === (skinHex ?? '').toLowerCase());
  return {
    base: found?.hex ?? '#E3AD82',
    shadow: found?.shadowHex ?? '#C2855C',
    deep: found?.deepShadowHex ?? '#96613E',
    highlight: found?.highlightHex ?? '#F3C8A4',
  };
}

export function getSkinShadow(skinHex: string): string {
  return getSkinPalette(skinHex).shadow;
}

export function getColorShade(hex: string | undefined, fallback: ColorPreset) {
  const found =
    AVATAR_HAIR_COLORS.find((c) => c.hex.toLowerCase() === (hex ?? '').toLowerCase()) ??
    AVATAR_OUTFIT_COLORS.find((c) => c.hex.toLowerCase() === (hex ?? '').toLowerCase());
  return {
    base: found?.hex ?? hex ?? fallback.hex,
    shadow: found?.shadowHex ?? fallback.shadowHex ?? '#1A1A22',
    highlight: found?.highlightHex ?? fallback.highlightHex ?? '#5A5E6C',
  };
}

export function generateRandomAvatar(gender: Gender): AvatarConfig {
  const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
  const pool = getSelectablePresetsForGender(gender).filter((p) => p.category !== 'anak');
  const chosen = pool.length > 0 ? pick(pool) : getDefaultPresetForGender(gender);

  const layers: AvatarLayers = {
    kulit: chosen.skinTone,
    rambut: chosen.hairStyle,
    warnaRambut: chosen.hairColor,
    mata: chosen.eyeStyle,
    baju: chosen.outfitStyle,
    warnaBaju: chosen.outfitColor,
    aksesori: chosen.accessory,
  };

  return fromAvatarLayers(layers, chosen.id);
}
