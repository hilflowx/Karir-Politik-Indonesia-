import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Coins,
  Crown,
  Landmark,
  MapPin,
  Maximize2,
  Minimize2,
  Palette,
  Search,
  Shuffle,
  User,
  Users,
} from 'lucide-react';
import {
  AVATAR_SKIN_TONES,
  fromAvatarLayers,
  generateRandomAvatar,
  getHairStylesForGender,
  toAvatarLayers,
} from '../data/avatar';
import {
  AvatarPresetDef,
  getDefaultPresetForGender,
  getPresetById,
  getSelectablePresetsForGender,
} from '../data/avatarPresets';
import { FAMILY_BACKGROUNDS, FAMILY_EDUCATION_PROFILES, generateRandomOfficialName } from '../data/catalog';
import { getProvinceById, getRegencyOptions, PROVINCE_GROUP_META, PROVINCES } from '../data/provinces';
import { RELIGIONS } from '../data/social';
import {
  AvatarConfig,
  AvatarLayers,
  FamilyBackgroundId,
  Gender,
  Language,
  ReligionId,
} from '../types/game';
import { formatRp } from '../lib/format';
import { LayerPreviewThumb } from './avatar/LayerPreviewThumb';
import { PixelAvatarSprite } from './PixelStage';
import { PixelIconBox } from './PixelItemIcon';
import {
  getIslandForRegion,
  IndonesiaIslandMap,
  IslandFilterId,
  provinceMatchesIsland,
} from './IndonesiaIslandMap';

interface CharacterCreatorProps {
  language: Language;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
  onCancel: () => void;
  onConfirm: (data: {
    firstName: string;
    dynastyName: string;
    gender: Gender;
    avatar: AvatarConfig;
    provinceId: number;
    regencyName: string;
    background: FamilyBackgroundId;
    religion?: ReligionId;
  }) => void;
}

const BG_ICON_MAP: Record<FamilyBackgroundId, { bg: string; icon: typeof Users }> = {
  biasa: { bg: '#E6F4E8', icon: Users },
  pedagang: { bg: '#FBE7B5', icon: Coins },
  pns: { bg: '#DCECF9', icon: Landmark },
  dinasti: { bg: '#FCE4DF', icon: Crown },
};

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 > 175;
}

function createInitialIdentity() {
  const initialGender: Gender = 'male';
  const picked = generateRandomOfficialName(initialGender, { formalThreePart: false, provinceId: 12 });
  return {
    gender: initialGender,
    firstName: picked.firstName.slice(0, 32),
    dynastyName: picked.lastName.slice(0, 32),
    avatar: generateRandomAvatar(initialGender),
  };
}

export function CharacterCreator({
  language,
  isFullscreen = false,
  onToggleFullscreen,
  onCancel,
  onConfirm,
}: CharacterCreatorProps) {
  const [initial] = useState(createInitialIdentity);
  const [step, setStep] = useState(1);
  const [identityTab, setIdentityTab] = useState<'gaya' | 'nama'>('gaya');
  const [previewMode, setPreviewMode] = useState<'full' | 'bust'>('full');
  const [gender, setGender] = useState<Gender>(initial.gender);
  const [firstName, setFirstName] = useState(initial.firstName);
  const [dynastyName, setDynastyName] = useState(initial.dynastyName);
  const [fullName, setFullName] = useState(`${initial.firstName} ${initial.dynastyName}`);
  const [customNameEdited, setCustomNameEdited] = useState(false);
  const [religion, setReligion] = useState<ReligionId>('islam');
  const [avatar, setAvatar] = useState<AvatarConfig>(initial.avatar);

  const activeReligionLabel = useMemo(
    () => RELIGIONS.find((r) => r.id === religion)?.label ?? 'Islam',
    [religion],
  );

  const layers = useMemo(() => toAvatarLayers(avatar, gender), [avatar, gender]);
  const malePresets = useMemo(() => getSelectablePresetsForGender('male'), []);
  const femalePresets = useMemo(() => getSelectablePresetsForGender('female'), []);
  const genderPresets = gender === 'female' ? femalePresets : malePresets;
  const hairOptions = useMemo(() => getHairStylesForGender(gender), [gender]);

  const activePreset = useMemo(
    () => getPresetById(avatar.presetId) ?? getDefaultPresetForGender(gender),
    [avatar.presetId, gender],
  );

  const activeSkinLabel = useMemo(
    () =>
      AVATAR_SKIN_TONES.find((t) => t.hex.toLowerCase() === layers.kulit.toLowerCase())?.label ??
      'Langsat',
    [layers.kulit],
  );

  const [provinceId, setProvinceId] = useState<number>(12); // DKI Jakarta default
  const province = useMemo(() => getProvinceById(provinceId), [provinceId]);
  const regencies = useMemo(() => getRegencyOptions(province), [province]);
  const [regencyName, setRegencyName] = useState<string>(regencies[0] || '');
  const [selectedIsland, setSelectedIsland] = useState<IslandFilterId>(() =>
    getIslandForRegion(getProvinceById(12).region),
  );
  const [regionQuery, setRegionQuery] = useState('');
  const [background, setBackground] = useState<FamilyBackgroundId>('biasa');

  const visibleProvinces = useMemo(() => {
    const q = regionQuery.trim().toLowerCase();
    return PROVINCES.filter((p) => {
      if (!provinceMatchesIsland(p.region, selectedIsland)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.language.toLowerCase().includes(q) ||
        p.cities.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [regionQuery, selectedIsland]);

  const handleSelectIsland = (island: IslandFilterId) => {
    setSelectedIsland(island);
    setRegionQuery('');
    if (!provinceMatchesIsland(province.region, island)) {
      const firstInIsland = PROVINCES.find((p) => provinceMatchesIsland(p.region, island));
      if (firstInIsland) {
        setProvinceId(firstInIsland.id);
        setRegencyName(getRegencyOptions(firstInIsland)[0] || '');
        if (!customNameEdited) {
          handleRandomName(gender, firstInIsland.id);
        }
      }
    }
  };

  const handleProvincePick = (id: number) => {
    setProvinceId(id);
    const p = getProvinceById(id);
    setRegencyName(getRegencyOptions(p)[0] || '');
    setSelectedIsland(getIslandForRegion(p.region));
    if (!customNameEdited) {
      handleRandomName(gender, id);
    }
  };

  const handleGenderChange = (nextGender: Gender) => {
    if (nextGender === gender) return;
    setGender(nextGender);
    if (!customNameEdited) {
      handleRandomName(nextGender, provinceId);
    }
    const nextDefault = getDefaultPresetForGender(nextGender);
    setAvatar((prev) => {
      const current = toAvatarLayers(prev, gender);
      return fromAvatarLayers(
        {
          ...current,
          kulit: current.kulit,
          rambut: nextDefault.hairStyle,
          warnaRambut: nextDefault.hairColor,
          mata: nextDefault.eyeStyle,
          baju: nextDefault.outfitStyle,
          warnaBaju: nextDefault.outfitColor,
          aksesori: nextDefault.accessory,
        },
        nextDefault.id,
      );
    });
  };

  const handleFullNameChange = (value: string) => {
    const clipped = value.slice(0, 65);
    setCustomNameEdited(true);
    setFullName(clipped);
    const parts = clipped.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      setFirstName(parts.slice(0, -1).join(' ').slice(0, 32));
      setDynastyName(parts[parts.length - 1].slice(0, 32));
    } else if (parts.length === 1) {
      setFirstName(parts[0].slice(0, 32));
    } else {
      setFirstName('');
    }
  };

  const handleRandomName = (targetGender: Gender = gender, targetProvinceId: number = provinceId) => {
    const picked = generateRandomOfficialName(targetGender, {
      formalThreePart: false,
      provinceId: targetProvinceId,
    });
    const nextFirst = picked.firstName.slice(0, 32);
    const nextLast = picked.lastName.slice(0, 32);
    setCustomNameEdited(false);
    setFirstName(nextFirst);
    setDynastyName(nextLast);
    setFullName(`${nextFirst} ${nextLast}`);
  };

  const handleRandomAvatar = () => {
    const candidates =
      genderPresets.length > 1
        ? genderPresets.filter((p) => p.id !== avatar.presetId)
        : genderPresets;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    if (chosen) {
      handleSelectPreset(chosen);
    } else {
      setAvatar(generateRandomAvatar(gender));
    }
  };

  const handleSelectPreset = (preset: AvatarPresetDef) => {
    setAvatar(() => {
      return fromAvatarLayers(
        {
          kulit: preset.skinTone,
          rambut: preset.hairStyle,
          warnaRambut: preset.hairColor,
          mata: preset.eyeStyle,
          baju: preset.outfitStyle,
          warnaBaju: preset.outfitColor,
          aksesori: preset.accessory,
        },
        preset.id,
      );
    });
  };

  const updateLayer = (patch: Partial<AvatarLayers>) => {
    setAvatar((prev) => {
      const current = toAvatarLayers(prev, gender);
      return fromAvatarLayers({ ...current, ...patch }, prev.presetId);
    });
  };

  const bgInfo = FAMILY_BACKGROUNDS[background];

  const previewStats = {
    kesehatan: 20 + (province.modifiers.kesehatan ?? 0) + (bgInfo.statBonus.kesehatan ?? 0),
    kecerdasan: 20 + (province.modifiers.kecerdasan ?? 0) + (bgInfo.statBonus.kecerdasan ?? 0),
    karisma: 20 + (province.modifiers.karisma ?? 0) + (bgInfo.statBonus.karisma ?? 0),
    integritas: 20 + (province.modifiers.integritas ?? 0) + (bgInfo.statBonus.integritas ?? 0),
    popularitas: 15 + (province.modifiers.popularitas ?? 0) + (bgInfo.statBonus.popularitas ?? 0),
    jaringan: 15 + (province.modifiers.jaringan ?? 0) + (bgInfo.statBonus.jaringan ?? 0),
  };

  const stepLabels =
    language === 'id'
      ? [
          { full: 'Identitas & Avatar', short: 'Avatar' },
          { full: 'Asal Daerah', short: 'Daerah' },
          { full: 'Keluarga & Mulai', short: 'Keluarga' },
        ]
      : [
          { full: 'Identity & Avatar', short: 'Avatar' },
          { full: 'Origin Region', short: 'Region' },
          { full: 'Family & Start', short: 'Family' },
        ];

  const totalSteps = 3;
  const resolvedFirst = firstName.trim() || initial.firstName;
  const resolvedDynasty = dynastyName.trim() || initial.dynastyName;

  return (
    <div className="min-h-screen px-canvas-bg py-3 sm:py-6 pb-[max(1rem,calc(env(safe-area-inset-bottom)+0.75rem))] sm:pb-16">
      <div className="px-shell">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2 border-b-2 border-[#4A3728] dark:border-[#6A5C7E] pb-2.5 mb-3 sm:mb-4">
          <button
            type="button"
            onClick={onCancel}
            className="px-btn px-3 py-1.5 bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center gap-1.5 font-pixel text-xs font-bold whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C43E2F]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>Menu</span>
          </button>
          <div className="flex items-center gap-2 shrink-0">
            <span className="font-pixel text-xs text-[#705845] dark:text-[#B8ACC9] tabular-nums whitespace-nowrap">
              {language === 'id' ? `Langkah ${step} dari ${totalSteps}` : `Step ${step} of ${totalSteps}`}
            </span>
            {onToggleFullscreen && (
              <button
                type="button"
                onClick={onToggleFullscreen}
                className="px-btn p-1.5 bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[36px] min-w-[36px] flex items-center justify-center shrink-0 cursor-pointer"
                aria-label={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
                title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            )}
          </div>
        </div>

        {/* 3-Step selector bar */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2 mb-3 sm:mb-5">
          {stepLabels.map((lbl, idx) => {
            const num = idx + 1;
            const active = step === num;
            const done = num < step;
            return (
              <button
                key={lbl.full}
                type="button"
                onClick={() => setStep(num)}
                className={`px-btn py-1.5 px-2 sm:px-3.5 font-pixel text-xs font-bold min-h-[36px] flex items-center justify-center sm:justify-start gap-1.5 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C43E2F] ${
                  active
                    ? 'bg-[#C43E2F] text-white'
                    : done
                      ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#3B2A1E] dark:text-[#F7F1E3]'
                      : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#705845] dark:text-[#B8ACC9]'
                }`}
              >
                {done ? (
                  <Check className="w-3.5 h-3.5 shrink-0 text-[#2F7536] dark:text-[#7BE082]" />
                ) : (
                  <span className="shrink-0 tabular-nums">{num}.</span>
                )}
                <span className="sm:hidden truncate">{lbl.short}</span>
                <span className="hidden sm:inline truncate">{lbl.full}</span>
              </button>
            );
          })}
        </div>

        <div className="px-card p-3.5 sm:p-6">
          {/* STEP 1: IDENTITAS & AVATAR */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
                <div>
                  <h2 className="font-pixel text-lg sm:text-xl font-bold text-[#3B2A1E] dark:text-[#F7F1E3] leading-snug text-balance">
                    {language === 'id' ? 'Identitas & Avatar' : 'Identity & Avatar'}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#705845] dark:text-[#B8ACC9] mt-0.5">
                    {language === 'id'
                      ? 'Pilih gaya karakter dan atur nama. Tampilan otomatis menyesuaikan usia & jabatan.'
                      : 'Choose your look and character name. Outfits adapt automatically across life stages.'}
                  </p>
                </div>
                <span className="text-xs text-[#705845] dark:text-[#B8ACC9] tabular-nums whitespace-nowrap shrink-0">
                  {language === 'id'
                    ? `${malePresets.length} Laki-laki · ${femalePresets.length} Perempuan`
                    : `${malePresets.length} Male · ${femalePresets.length} Female`}
                </span>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
                {/* LEFT / MOBILE TOP: Sticky Desktop Preview · Compact Mobile Header */}
                <div className="lg:col-span-4 lg:sticky lg:top-4 min-w-0">
                  <div className="px-bento-tile p-3.5 sm:p-4 lg:p-5 bg-gradient-to-b from-[#FFFDF8] to-[#F3E9D4] dark:from-[#2B2536] dark:to-[#1F1A28] flex flex-row lg:flex-col items-center gap-3.5 sm:gap-4 border-2 border-[#4A3728]/35 dark:border-[#6A5C7E]/60">
                    {/* Avatar frame + Penuh/Potret toggle — shared exact width so borders align flush */}
                    <div className="flex flex-col items-center gap-2 shrink-0 w-[116px] sm:w-[144px] lg:w-full lg:max-w-[228px]">
                      <div
                        className={`w-full bg-gradient-to-b from-[#FFFDF8] to-[#EFE2C5] dark:from-[#2F2840] dark:to-[#1F1A28] border-2 border-[#4A3728] dark:border-[#6A5C7E] rounded-xl flex justify-center overflow-hidden shrink-0 shadow-inner ${
                          previewMode === 'full'
                            ? 'items-end aspect-[3/4] px-2 pt-2.5 pb-1.5 sm:px-2.5 sm:pt-3 sm:pb-2'
                            : 'items-center aspect-square p-2'
                        }`}
                      >
                        <PixelAvatarSprite
                          variant={previewMode}
                          gender={gender}
                          age={24}
                          politicalLevel={0}
                          avatar={avatar}
                          ignoreLifeStage
                          size={previewMode === 'full' ? 288 : 196}
                          className={
                            previewMode === 'full'
                              ? 'w-full h-full min-w-0 min-h-0'
                              : 'w-full h-full rounded-lg'
                          }
                        />
                      </div>

                      <div
                        role="group"
                        aria-label={language === 'id' ? 'Mode pratinjau avatar' : 'Avatar preview mode'}
                        className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[#EFE2C5] dark:bg-[#1E1929] border-2 border-[#4A3728]/35 dark:border-[#6A5C7E]/60 w-full"
                      >
                        <button
                          type="button"
                          onClick={() => setPreviewMode('full')}
                          className={`py-1.5 px-2 rounded-md text-[11px] font-pixel font-bold whitespace-nowrap min-h-[36px] cursor-pointer transition-colors ${
                            previewMode === 'full'
                              ? 'bg-[#C43E2F] text-white'
                              : 'text-[#4A3525] dark:text-[#E3DAF0] hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                        >
                          {language === 'id' ? 'Penuh' : 'Full'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setPreviewMode('bust')}
                          className={`py-1.5 px-2 rounded-md text-[11px] font-pixel font-bold whitespace-nowrap min-h-[36px] cursor-pointer transition-colors ${
                            previewMode === 'bust'
                              ? 'bg-[#C43E2F] text-white'
                              : 'text-[#4A3525] dark:text-[#E3DAF0] hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                        >
                          {language === 'id' ? 'Potret' : 'Bust'}
                        </button>
                      </div>
                    </div>

                    {/* Active identity details + life stage strip */}
                    <div className="flex-1 lg:w-full min-w-0 text-left lg:text-center space-y-2.5 sm:space-y-3">
                      <div className="space-y-0.5">
                        <div className="font-pixel text-sm sm:text-base font-bold text-[#3B2A1E] dark:text-[#F7F1E3] break-words leading-snug">
                          {resolvedFirst} {resolvedDynasty}
                        </div>
                        <div className="text-xs text-[#705845] dark:text-[#B8ACC9]">
                          {gender === 'male' ? 'Laki-laki' : 'Perempuan'}
                          <span aria-hidden="true"> · </span>
                          <span className="font-semibold text-[#3B2A1E] dark:text-[#F7F1E3]">
                            {activeReligionLabel}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-semibold text-[#3B2A1E] dark:text-[#F7F1E3]">
                            {language === 'id' ? activePreset.labelId : activePreset.labelEn}
                          </span>
                        </div>
                        <div className="text-xs text-[#705845] dark:text-[#B8ACC9] truncate">
                          {language === 'id' ? activePreset.hintId : activePreset.hintEn}
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-[#D8C5A0] dark:border-[#493D5B] space-y-2">
                        <div className="text-[11px] text-[#705845] dark:text-[#B8ACC9] leading-snug">
                          {language === 'id'
                            ? 'Otomatis menyesuaikan usia, seragam sekolah, profesi aktif, dan masa pensiun.'
                            : 'Automatically adapts across age, school uniforms, active career, and retirement.'}
                        </div>
                        <div className="grid grid-cols-4 items-end gap-1.5 w-full">
                          {[
                            { label: 'PAUD', age: 4, level: 'PAUD' as const, size: 34, h: 'h-[40px]', phase: 0.3, active: false, ignoreStage: false },
                            { label: 'SD', age: 9, level: 'SD' as const, size: 40, h: 'h-[46px]', phase: 1.8, active: false, ignoreStage: false },
                            { label: 'SMP', age: 14, level: 'SMP' as const, size: 44, h: 'h-[50px]', phase: 3.4, active: false, ignoreStage: false },
                            { label: 'SMA', age: 17, level: 'SMA' as const, size: 48, h: 'h-[54px]', phase: 5.0, active: false, ignoreStage: false },
                          ].map((st) => (
                            <div key={st.label} className="flex flex-col items-center gap-1 min-w-0">
                              <div className={`${st.h} w-full flex items-end justify-center overflow-visible`}>
                                <PixelAvatarSprite
                                  gender={gender}
                                  age={st.age}
                                  schoolLevel={st.level}
                                  avatar={avatar}
                                  size={st.size}
                                  ignoreLifeStage={st.ignoreStage}
                                  animate
                                  phaseOffset={st.phase}
                                />
                              </div>
                              <span className="text-[10px] leading-none font-semibold text-[#705845] dark:text-[#B8ACC9]">
                                {st.label}
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="grid grid-cols-5 items-end gap-1 w-full pt-1.5 border-t border-dashed border-[#D8C5A0]/80 dark:border-[#493D5B]/80">
                          {[
                            { label: '22', age: 22, size: 48, h: 'h-[54px]', phase: 6.2, active: true, ignoreStage: true },
                            { label: '35', age: 35, size: 48, h: 'h-[54px]', phase: 7.4, active: false, ignoreStage: false },
                            { label: '52', age: 52, size: 48, h: 'h-[54px]', phase: 8.6, active: false, ignoreStage: false },
                            { label: '66', age: 66, size: 46, h: 'h-[52px]', phase: 9.8, active: false, ignoreStage: false },
                            { label: '78', age: 78, size: 44, h: 'h-[50px]', phase: 11.0, active: false, ignoreStage: false },
                          ].map((st) => (
                            <div key={st.label} className="flex flex-col items-center gap-1 min-w-0">
                              <div className={`${st.h} w-full flex items-end justify-center overflow-visible`}>
                                <PixelAvatarSprite
                                  gender={gender}
                                  age={st.age}
                                  schoolLevel="selesai"
                                  avatar={avatar}
                                  size={st.size}
                                  ignoreLifeStage={st.ignoreStage}
                                  animate
                                  phaseOffset={st.phase}
                                />
                              </div>
                              <span
                                className={`text-[10px] leading-none tabular-nums ${
                                  st.active
                                    ? 'font-bold text-[#B83224] dark:text-[#FFD06B]'
                                    : 'font-semibold text-[#705845] dark:text-[#B8ACC9]'
                                }`}
                              >
                                {st.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT: Clean Controls (Gaya & Nama) */}
                <div className="lg:col-span-8 space-y-3.5 min-w-0">
                  {/* Top tab bar: Nama (kiri) vs Gaya (kanan) */}
                  <div
                    role="tablist"
                    aria-label={language === 'id' ? 'Menu identitas avatar' : 'Avatar identity menu'}
                    className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EFE2C5] dark:bg-[#1E1929] border-2 border-[#4A3728]/35 dark:border-[#6A5C7E]/60"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={identityTab === 'nama'}
                      onClick={() => setIdentityTab('nama')}
                      className={`py-2 px-3 rounded-lg font-pixel text-xs font-bold inline-flex items-center justify-center gap-2 min-h-[44px] whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C43E2F] ${
                        identityTab === 'nama'
                          ? 'bg-[#C43E2F] text-white shadow-sm'
                          : 'text-[#4A3525] dark:text-[#E3DAF0] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <User className="w-4 h-4 shrink-0" />
                      <span>{language === 'id' ? 'Nama' : 'Name'}</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={identityTab === 'gaya'}
                      onClick={() => setIdentityTab('gaya')}
                      className={`py-2 px-3 rounded-lg font-pixel text-xs font-bold inline-flex items-center justify-center gap-2 min-h-[44px] whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C43E2F] ${
                        identityTab === 'gaya'
                          ? 'bg-[#C43E2F] text-white shadow-sm'
                          : 'text-[#4A3525] dark:text-[#E3DAF0] hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <Palette className="w-4 h-4 shrink-0" />
                      <span>{language === 'id' ? 'Gaya' : 'Style'}</span>
                    </button>
                  </div>

                  {/* TAB 1: PILIH GAYA */}
                  {identityTab === 'gaya' && (
                    <div role="tabpanel" className="space-y-4">
                      {/* Gender Switcher + Randomize Row */}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                        <div className="grid grid-cols-2 gap-1.5 flex-1">
                          {(
                            [
                              {
                                id: 'male' as const,
                                label: language === 'id' ? 'Laki-laki' : 'Male',
                                count: malePresets.length,
                              },
                              {
                                id: 'female' as const,
                                label: language === 'id' ? 'Perempuan' : 'Female',
                                count: femalePresets.length,
                              },
                            ]
                          ).map((opt) => {
                            const selected = gender === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => handleGenderChange(opt.id)}
                                className={`px-btn py-2 px-3 font-pixel text-xs font-bold min-h-[44px] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C43E2F] ${
                                  selected
                                    ? 'bg-[#3B2A1E] dark:bg-[#FFD06B] text-white dark:text-[#1C130C]'
                                    : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#3B2A1E] dark:text-[#F7F1E3]'
                                }`}
                              >
                                {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                                <span>{opt.label}</span>
                                <span className="tabular-nums opacity-75">({opt.count})</span>
                              </button>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={handleRandomAvatar}
                          className="px-btn-gold px-4 py-2 font-pixel text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap min-h-[44px] shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C43E2F]"
                        >
                          <Shuffle className="w-4 h-4 shrink-0" />
                          <span>{language === 'id' ? 'Acak Gaya' : 'Random'}</span>
                        </button>
                      </div>

                      {/* Preset Gallery Grid: 6 Male or 6 Female Starter Styles */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-6 gap-2.5 items-stretch">
                        {genderPresets.map((preset) => {
                          const active = activePreset.id === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => handleSelectPreset(preset)}
                              aria-pressed={active}
                              className={`group h-full rounded-xl p-2 flex flex-col items-center justify-between gap-2 text-center border-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C43E2F] ${
                                active
                                  ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#C43E2F] shadow-sm'
                                  : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#4A3728]/25 dark:border-[#6A5C7E]/50 hover:border-[#4A3728] dark:hover:border-[#B8ACC9]'
                              }`}
                            >
                              <div className="relative w-full">
                                <LayerPreviewThumb
                                  gender={gender}
                                  avatar={avatar}
                                  focusLayer="badan"
                                  presetOverride={preset}
                                  usePresetSkinTone={!active}
                                  fullSilhouette
                                  className="w-full h-[126px] sm:h-[138px]"
                                />
                                {active && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#C43E2F] text-white flex items-center justify-center shadow-sm"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </span>
                                )}
                              </div>
                              <div className="min-w-0 w-full px-0.5 pb-0.5">
                                <div className="text-xs font-bold text-[#3B2A1E] dark:text-[#F7F1E3] truncate leading-tight">
                                  {language === 'id' ? preset.labelId : preset.labelEn}
                                </div>
                                <div className="text-[11px] text-[#705845] dark:text-[#B8ACC9] truncate mt-0.5">
                                  {language === 'id' ? preset.hintId : preset.hintEn}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Compact Hair / Hijab Selector */}
                      <div className="pt-3 border-t border-[#D8C5A0]/80 dark:border-[#493D5B] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                        <div className="text-xs text-[#3B2A1E] dark:text-[#F7F1E3] shrink-0">
                          <span className="font-pixel font-bold">
                            {language === 'id'
                              ? gender === 'female' ? 'Rambut / Hijab' : 'Gaya Rambut'
                              : gender === 'female' ? 'Hair / Hijab' : 'Hairstyle'}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {hairOptions.map((opt) => {
                            const active = layers.rambut === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateLayer({ rambut: opt.id })}
                                aria-pressed={active}
                                className={`py-1.5 px-3 rounded-lg text-xs font-semibold min-h-[36px] border-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C43E2F] ${
                                  active
                                    ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#C43E2F] text-[#3B2A1E] dark:text-[#FFD06B]'
                                    : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#4A3728]/25 dark:border-[#6A5C7E]/50 text-[#574537] dark:text-[#E3DAF0] hover:border-[#4A3728]'
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Skin tone strip */}
                      <div className="pt-3.5 border-t border-[#D8C5A0]/80 dark:border-[#493D5B] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                        <div className="text-xs text-[#3B2A1E] dark:text-[#F7F1E3]">
                          <span className="font-pixel font-bold">
                            {language === 'id' ? 'Nuansa Kulit' : 'Skin Tone'}
                          </span>
                          <span aria-hidden="true" className="mx-1.5 text-[#705845] dark:text-[#B8ACC9]">·</span>
                          <span className="text-[#705845] dark:text-[#B8ACC9]">{activeSkinLabel}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {AVATAR_SKIN_TONES.map((tone) => {
                            const active = layers.kulit.toLowerCase() === tone.hex.toLowerCase();
                            return (
                              <button
                                key={tone.id}
                                type="button"
                                onClick={() => updateLayer({ kulit: tone.hex })}
                                title={tone.label}
                                aria-label={tone.label}
                                aria-pressed={active}
                                className={`w-10 h-10 sm:w-9 sm:h-9 rounded-lg border-2 flex items-center justify-center cursor-pointer transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C43E2F] ${
                                  active
                                    ? 'border-[#C43E2F] ring-2 ring-[#C43E2F]/30'
                                    : 'border-[#4A3728]/60 dark:border-[#6A5C7E]'
                                }`}
                                style={{ backgroundColor: tone.hex }}
                              >
                                {active && (
                                  <Check
                                    className={`w-4 h-4 ${isLightHex(tone.hex) ? 'text-[#2B1D12]' : 'text-white'}`}
                                  />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: NAMA TOKOH */}
                  {identityTab === 'nama' && (
                    <div role="tabpanel" className="px-bento-tile p-4 sm:p-5 space-y-5 border-2 border-[#4A3728]/35 dark:border-[#6A5C7E]/60">
                      <label className="block space-y-1.5">
                        <span className="font-pixel text-xs font-bold text-[#3B2A1E] dark:text-[#F7F1E3] block">
                          {language === 'id' ? 'Nama Lengkap' : 'Full Name'}
                        </span>
                        <input
                          value={fullName}
                          onChange={(e) => handleFullNameChange(e.target.value)}
                          className="w-full px-3.5 py-2.5 text-sm bg-[#FFFBF0] dark:bg-[#1D1924] border-2 border-[#4A3728] dark:border-[#6A5C7E] rounded-lg text-[#3B2A1E] dark:text-[#F7F1E3] focus:outline-none focus:border-[#C43E2F] min-h-[46px]"
                          placeholder={language === 'id' ? 'Nama depan & belakang' : 'First & last name'}
                        />
                        <span className="text-xs text-[#705845] dark:text-[#B8ACC9] block">
                          {language === 'id'
                            ? 'Gunakan minimal 2 kata agar nama keluarga/dinasti tersimpan rapi.'
                            : 'Use two words so your family/dynasty name is recorded properly.'}
                        </span>
                      </label>

                      <div className="space-y-2">
                        <span className="font-pixel text-xs font-bold text-[#3B2A1E] dark:text-[#F7F1E3] block">
                          {language === 'id' ? 'Jenis Kelamin' : 'Gender'}
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-[1fr_1fr_auto] gap-2">
                          {(
                            [
                              { id: 'male' as const, label: language === 'id' ? 'Laki-laki' : 'Male' },
                              { id: 'female' as const, label: language === 'id' ? 'Perempuan' : 'Female' },
                            ]
                          ).map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleGenderChange(opt.id)}
                              className={`px-btn py-2.5 px-3 font-pixel text-xs font-bold min-h-[44px] flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer ${
                                gender === opt.id
                                  ? 'bg-[#C43E2F] text-white'
                                  : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#3B2A1E] dark:text-[#F7F1E3]'
                              }`}
                            >
                              {gender === opt.id && <Check className="w-3.5 h-3.5 shrink-0" />}
                              <span>{opt.label}</span>
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => handleRandomName(gender)}
                            className="col-span-2 sm:col-span-1 px-btn-gold px-4 py-2.5 font-pixel text-xs font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap min-h-[44px] shrink-0 cursor-pointer"
                          >
                            <Shuffle className="w-4 h-4 shrink-0" />
                            <span>{language === 'id' ? 'Acak Nama' : 'Random Name'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-pixel text-xs font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
                            {language === 'id' ? 'Agama / Keyakinan' : 'Religion / Belief'}
                          </span>
                          <span className="text-[11px] font-semibold text-[#705845] dark:text-[#B8ACC9]">
                            {language === 'id' ? 'Tersinkron ke Ibadah' : 'Synced to Worship'}
                          </span>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                          {RELIGIONS.map((r) => {
                            const selected = religion === r.id;
                            return (
                              <button
                                key={r.id}
                                type="button"
                                onClick={() => setReligion(r.id)}
                                aria-pressed={selected}
                                className={`px-btn py-2 px-2.5 text-left min-h-[42px] flex items-center justify-between gap-1.5 cursor-pointer transition-colors ${
                                  selected
                                    ? 'bg-[#C43E2F] text-white border-[#8E2318]'
                                    : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#3B2A1E] dark:text-[#F7F1E3]'
                                }`}
                              >
                                <span className="text-[11.5px] font-bold leading-tight truncate">{r.label}</span>
                                {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                        <p className="text-[11px] text-[#705845] dark:text-[#B8ACC9]">
                          {RELIGIONS.find((r) => r.id === religion)?.description}{' '}
                          {language === 'id'
                            ? 'Bisa disesuaikan kapan saja di tab Sosial → Ibadah.'
                            : 'Can also be adjusted anytime in Social → Worship.'}
                        </p>
                      </div>

                      <div className="flex justify-end pt-3 border-t border-[#D8C5A0]/80 dark:border-[#493D5B]">
                        <button
                          type="button"
                          onClick={() => setIdentityTab('gaya')}
                          className="px-btn px-4 py-2 bg-[#FFFBF0] dark:bg-[#2B2536] font-pixel text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap min-h-[44px] cursor-pointer"
                        >
                          <Palette className="w-4 h-4" />
                          <span>{language === 'id' ? 'Pilih Gaya Avatar' : 'Choose Avatar Style'}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: ASAL DAERAH */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                <div>
                  <h2 className="font-pixel text-lg sm:text-xl font-bold text-[#3B2A1E] dark:text-[#F7F1E3] leading-snug text-balance">
                    {language === 'id' ? 'Asal Daerah' : 'Origin Region'}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#705845] dark:text-[#B8ACC9] mt-0.5">
                    {language === 'id'
                      ? 'Pilih pulau di peta atau cari langsung provinsi dan kota kelahiran.'
                      : 'Pick a region on the map or search your birth province and city.'}
                  </p>
                </div>
                <div className="px-bento-tile px-3 py-2 text-xs inline-flex items-center gap-1.5 self-start sm:self-center max-w-full min-w-0 border-2 border-[#4A3728]/30 dark:border-[#6A5C7E]/60">
                  <MapPin className="w-3.5 h-3.5 text-[#C43E2F] shrink-0" />
                  <strong className="text-[#3B2A1E] dark:text-[#F7F1E3] truncate">
                    {regencyName || regencies[0]}, {province.name}
                  </strong>
                </div>
              </div>

              <IndonesiaIslandMap
                selectedIsland={selectedIsland}
                selectedProvinceId={provinceId}
                onSelectIsland={handleSelectIsland}
                onSelectProvince={handleProvincePick}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch pt-3 border-t-2 border-[#EFE2C5] dark:border-[#362E44]">
                <div className="px-bento-tile p-3.5 h-full flex flex-col gap-2.5 min-w-0 border-2 border-[#4A3728]/35 dark:border-[#6A5C7E]/60">
                  <div className="flex items-center justify-between gap-2 min-h-[20px]">
                    <span className="font-pixel text-xs font-bold text-[#3B2A1E] dark:text-[#F7F1E3] tabular-nums">
                      1. Provinsi ({visibleProvinces.length})
                    </span>
                    <span className="text-xs text-[#705845] dark:text-[#B8ACC9] truncate">
                      {selectedIsland === 'Semua' ? 'Semua wilayah' : selectedIsland}
                    </span>
                  </div>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#705845] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      value={regionQuery}
                      onChange={(e) => setRegionQuery(e.target.value)}
                      placeholder="Cari provinsi atau kota..."
                      className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-[#FFFBF0] dark:bg-[#1D1924] border-2 border-[#4A3728]/50 dark:border-[#6A5C7E] rounded-lg text-[#3B2A1E] dark:text-[#F7F1E3] focus:outline-none focus:border-[#C43E2F] min-h-[44px]"
                    />
                  </div>
                  <div className="space-y-1.5 h-[260px] overflow-y-auto pr-1 flex-1">
                    {visibleProvinces.length === 0 ? (
                      <div className="p-4 text-center text-xs text-[#705845] dark:text-[#B8ACC9]">
                        Tidak ada provinsi yang cocok dengan &ldquo;{regionQuery}&rdquo;.
                      </div>
                    ) : (
                      visibleProvinces.map((p) => {
                        const meta = PROVINCE_GROUP_META[p.group];
                        const selected = p.id === provinceId;
                        return (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => handleProvincePick(p.id)}
                            className={`px-btn w-full px-3 py-2 text-left flex items-center justify-between gap-2 cursor-pointer min-h-[46px] ${
                              selected
                                ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#C43E2F]'
                                : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-[#3B2A1E] dark:text-[#F7F1E3] truncate">
                                {p.name}
                              </div>
                              <div className="text-[11px] text-[#705845] dark:text-[#B8ACC9] truncate">
                                {meta.labelId} · {p.language}
                              </div>
                            </div>
                            {selected && <Check className="w-4 h-4 text-[#C43E2F] shrink-0" />}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>

                <div className="px-bento-tile p-3.5 h-full flex flex-col gap-2.5 min-w-0 border-2 border-[#4A3728]/35 dark:border-[#6A5C7E]/60">
                  <div className="flex items-center justify-between gap-2 min-h-[20px]">
                    <span className="font-pixel text-xs font-bold text-[#3B2A1E] dark:text-[#F7F1E3] truncate">
                      2. Kota / Kabupaten
                    </span>
                    <span className="text-xs text-[#705845] dark:text-[#B8ACC9] tabular-nums shrink-0">
                      {regencies.length} pilihan
                    </span>
                  </div>
                  <div className="px-3 py-2 text-xs sm:text-sm bg-[#FFFBF0] dark:bg-[#1D1924] border-2 border-[#4A3728]/50 dark:border-[#6A5C7E] rounded-lg text-[#574537] dark:text-[#E2D8C8] flex items-center justify-between gap-2 min-h-[44px]">
                    <span className="font-semibold truncate">{province.name}</span>
                    <span className="text-xs text-[#705845] dark:text-[#B8ACC9] shrink-0">
                      {province.language}
                    </span>
                  </div>
                  <div className="space-y-1.5 h-[260px] overflow-y-auto pr-1 flex-1">
                    {regencies.map((reg) => {
                      const selected = regencyName === reg;
                      return (
                        <button
                          key={reg}
                          type="button"
                          onClick={() => setRegencyName(reg)}
                          className={`px-btn w-full px-3 py-2 text-left text-xs min-h-[44px] flex items-center justify-between gap-2 cursor-pointer ${
                            selected
                              ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#C43E2F] font-bold text-[#3B2A1E] dark:text-[#F7F1E3]'
                              : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#574537] dark:text-[#E2D8C8]'
                          }`}
                        >
                          <span className="truncate">{reg}</span>
                          {selected && <Check className="w-4 h-4 text-[#C43E2F] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: KELUARGA & RINGKASAN MULAI */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="font-pixel text-lg sm:text-xl font-bold text-[#3B2A1E] dark:text-[#F7F1E3] leading-snug text-balance">
                  {language === 'id' ? 'Latar Keluarga' : 'Family Background'}
                </h2>
                <p className="text-xs sm:text-sm text-[#705845] dark:text-[#B8ACC9] mt-0.5">
                  {language === 'id'
                    ? 'Pilih kondisi keluarga untuk menentukan modal awal dan statistik dasar.'
                    : 'Choose your family background to set starting funds and base stats.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
                {(Object.keys(FAMILY_BACKGROUNDS) as FamilyBackgroundId[]).map((key) => {
                  const info = FAMILY_BACKGROUNDS[key];
                  const active = background === key;
                  const metaIcon = BG_ICON_MAP[key];
                  const BgIcon = metaIcon.icon;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setBackground(key)}
                      className={`px-btn h-full p-3.5 sm:p-4 text-left flex flex-col justify-between gap-3 cursor-pointer ${
                        active
                          ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#C43E2F]'
                          : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <PixelIconBox bg={metaIcon.bg} size={38}>
                          <BgIcon className="w-4 h-4 text-[#3B2A1E]" />
                        </PixelIconBox>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-pixel text-xs font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
                              {language === 'id' ? info.nameId : info.nameEn}
                            </span>
                            {active && <Check className="w-4 h-4 text-[#C43E2F] shrink-0" />}
                          </div>
                          <p className="text-xs text-[#705845] dark:text-[#B8ACC9] mt-1 leading-relaxed">
                            {language === 'id' ? info.descId : info.descEn}
                          </p>
                          <p className="text-[11px] font-semibold text-[#5A4231] dark:text-[#D8CCE8] mt-1">
                            {language === 'id'
                              ? FAMILY_EDUCATION_PROFILES[key].eduSummaryId
                              : FAMILY_EDUCATION_PROFILES[key].eduSummaryEn}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 pt-2.5 border-t border-[#D8C5A0]/70 dark:border-[#493D5B] text-xs">
                        <span className="text-[#705845] dark:text-[#B8ACC9]">
                          Harta Awal:{' '}
                          <strong className="font-pixel text-[#2F7536] dark:text-[#7BE082] tabular-nums whitespace-nowrap">
                            {formatRp(info.startingCash)}
                          </strong>
                        </span>
                        <span className="text-[#705845] dark:text-[#B8ACC9] tabular-nums whitespace-nowrap">
                          Tekanan:{' '}
                          <strong className="font-pixel text-[#3B2A1E] dark:text-[#F7F1E3]">
                            {info.pressure}
                          </strong>
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="px-bento-tile p-3.5 sm:p-5 space-y-4 border-2 border-[#4A3728]/35 dark:border-[#6A5C7E]/60 overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 sm:gap-4 min-w-0">
                  <div className="w-full sm:w-auto max-w-full bg-[#FFFBF0] dark:bg-[#2B2536] border-2 border-[#4A3728] dark:border-[#6A5C7E] rounded-xl px-2 sm:px-3 py-3 grid grid-cols-4 sm:flex items-end justify-items-center sm:justify-center gap-1.5 sm:gap-2 overflow-hidden shrink-0">
                    {[
                      { label: 'PAUD', age: 4, level: 'PAUD' as const, size: 32, h: 'h-[38px]', phase: 0.4, active: false, ignoreStage: false },
                      { label: 'SD', age: 9, level: 'SD' as const, size: 38, h: 'h-[44px]', phase: 2.0, active: false, ignoreStage: false },
                      { label: 'SMP', age: 14, level: 'SMP' as const, size: 42, h: 'h-[48px]', phase: 3.6, active: false, ignoreStage: false },
                      { label: 'SMA', age: 17, level: 'SMA' as const, size: 46, h: 'h-[52px]', phase: 5.2, active: false, ignoreStage: false },
                      { label: '22', age: 22, level: 'selesai' as const, size: 48, h: 'h-[54px]', phase: 6.8, active: true, ignoreStage: true },
                      { label: '35', age: 35, level: 'selesai' as const, size: 48, h: 'h-[54px]', phase: 8.2, active: false, ignoreStage: false },
                      { label: '52', age: 52, level: 'selesai' as const, size: 48, h: 'h-[54px]', phase: 9.6, active: false, ignoreStage: false },
                      { label: '78', age: 78, level: 'selesai' as const, size: 44, h: 'h-[50px]', phase: 11.0, active: false, ignoreStage: false },
                    ].map((st) => (
                      <div key={st.age} className="flex flex-col items-center gap-1 min-w-0">
                        <div className={`${st.h} flex items-end justify-center overflow-visible`}>
                          <PixelAvatarSprite
                            gender={gender}
                            age={st.age}
                            schoolLevel={st.level}
                            avatar={avatar}
                            size={st.size}
                            ignoreLifeStage={st.ignoreStage}
                            animate
                            phaseOffset={st.phase}
                          />
                        </div>
                        <span
                          className={`text-[10px] leading-none whitespace-nowrap tabular-nums ${
                            st.active
                              ? 'font-bold text-[#B83224] dark:text-[#FFD06B]'
                              : 'font-semibold text-[#705845] dark:text-[#B8ACC9]'
                          }`}
                        >
                          {st.label}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-xs font-bold text-[#C43E2F] dark:text-[#FFD06B]">
                      Ringkasan Tokoh
                    </div>
                    <h3 className="font-pixel text-base sm:text-xl font-bold text-[#3B2A1E] dark:text-[#F7F1E3] break-words">
                      {resolvedFirst} {resolvedDynasty}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#705845] dark:text-[#B8ACC9] leading-relaxed">
                      {gender === 'male' ? 'Laki-laki' : 'Perempuan'} · {activeReligionLabel} · {activePreset.labelId} · {regencyName}, {province.name} · {bgInfo.nameId}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-1.5 sm:gap-2.5 pt-3 border-t border-[#D8C5A0]/70 dark:border-[#493D5B] text-center items-stretch">
                  <div className="bg-[#FFFBF0] dark:bg-[#2B2536] border border-[#4A3728]/25 dark:border-[#6A5C7E]/50 rounded-lg px-2 py-2.5 min-w-0 flex flex-col justify-between gap-0.5">
                    <div className="text-[11px] leading-tight text-[#705845] dark:text-[#B8ACC9]">Harta Awal</div>
                    <div className="font-pixel text-[11.5px] sm:text-sm font-bold text-[#2F7536] dark:text-[#7BE082] tabular-nums whitespace-nowrap">
                      {formatRp(bgInfo.startingCash)}
                    </div>
                  </div>
                  <div className="bg-[#FFFBF0] dark:bg-[#2B2536] border border-[#4A3728]/25 dark:border-[#6A5C7E]/50 rounded-lg px-2 py-2.5 min-w-0 flex flex-col justify-between gap-0.5">
                    <div className="text-[11px] leading-tight text-[#705845] dark:text-[#B8ACC9]">Modal Ekonomi</div>
                    <div className="font-pixel text-[11.5px] sm:text-sm font-bold text-[#3B2A1E] dark:text-[#F7F1E3] tabular-nums">
                      {1 + (province.modifiers.modalEkonomi ?? 0)}
                    </div>
                  </div>
                  <div className="bg-[#FFFBF0] dark:bg-[#2B2536] border border-[#4A3728]/25 dark:border-[#6A5C7E]/50 rounded-lg px-2 py-2.5 min-w-0 flex flex-col justify-between gap-0.5">
                    <div className="text-[11px] leading-tight text-[#705845] dark:text-[#B8ACC9]">Tekanan</div>
                    <div className="font-pixel text-[11.5px] sm:text-sm font-bold text-[#3B2A1E] dark:text-[#F7F1E3] tabular-nums">
                      {bgInfo.pressure}/100
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-[#705845] dark:text-[#B8ACC9]">
                    Perkiraan Statistik Awal
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 items-stretch">
                    {(
                      [
                        ['Kesehatan', previewStats.kesehatan],
                        ['Kecerdasan', previewStats.kecerdasan],
                        ['Karisma', previewStats.karisma],
                        ['Integritas', previewStats.integritas],
                        ['Popularitas', previewStats.popularitas],
                        ['Jaringan', previewStats.jaringan],
                      ] as const
                    ).map(([k, v]) => (
                      <div
                        key={k}
                        className="bg-[#FFFBF0] dark:bg-[#2B2536] border border-[#4A3728]/25 dark:border-[#6A5C7E]/50 rounded-lg py-2 px-2.5 min-w-0 flex sm:flex-col items-center justify-between sm:justify-center gap-1"
                      >
                        <span className="text-[11px] text-[#705845] dark:text-[#B8ACC9] truncate">{k}</span>
                        <span className="font-pixel text-xs font-bold text-[#3B2A1E] dark:text-[#F7F1E3] tabular-nums shrink-0">
                          ~{v}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#705845] dark:text-[#B8ACC9] text-center">
                Seluruh tokoh, jajaran pemerintahan, serta dinamika pemilu dalam permainan ini bersifat fiktif.
              </p>
            </div>
          )}

          {/* Footer actions */}
          <div className="flex items-center justify-between gap-3 pt-3.5 sm:pt-4 mt-4 sm:mt-5 border-t-2 border-[#EFE2C5] dark:border-[#362E44]">
            <button
              type="button"
              onClick={() => (step === 1 ? onCancel() : setStep(step - 1))}
              className="px-btn px-4 py-2.5 font-pixel text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>
                {step === 1
                  ? language === 'id' ? 'Batal' : 'Cancel'
                  : language === 'id' ? 'Kembali' : 'Back'}
              </span>
            </button>

            {step < totalSteps ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="px-btn-primary px-5 py-2.5 font-pixel text-xs font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
              >
                <span>{language === 'id' ? 'Lanjut' : 'Next'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onConfirm({
                    firstName: resolvedFirst,
                    dynastyName: resolvedDynasty,
                    gender,
                    avatar,
                    provinceId,
                    regencyName: regencyName || regencies[0] || '',
                    background,
                    religion,
                  })
                }
                className="px-btn-gold px-6 py-2.5 font-pixel text-xs font-bold whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
              >
                {language === 'id' ? 'Mulai Hidup!' : 'Begin Life!'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
