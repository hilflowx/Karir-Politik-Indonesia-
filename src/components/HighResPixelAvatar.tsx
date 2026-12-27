import { useEffect, useMemo, useState } from 'react';
import { User } from 'lucide-react';
import {
  AvatarConfig,
  BureaucracyTrackId,
  Gender,
  SchoolLevel,
  WorkPathId,
} from '../types/game';
import { resolveActivePreset } from '../data/avatarPresets';
import { AnimatedPixelAvatar } from './avatar/AnimatedPixelAvatar';
import { ProcessedSprite } from './avatar/spriteCutout';
import {
  CompositeAvatarParams,
  getCachedCompositeAvatar,
  getCompositeCacheKey,
  loadCompositeAvatar,
} from './avatar/compositeAvatar';

interface HighResPixelAvatarProps {
  gender: Gender;
  age: number;
  politicalLevel?: number;
  schoolLevel?: SchoolLevel | 'selesai' | 'prasekolah';
  suitColor?: string;
  avatar?: AvatarConfig;
  size?: number;
  variant?: 'full' | 'bust';
  className?: string;
  /** Kept for API compatibility across stage callers. */
  enableBlink?: boolean;
  /** Forces displaying the user's selected base preset without age/uniform override. */
  ignoreLifeStage?: boolean;
  /** Enables real-time articulated pose animation (wave, head tilt, breathing, leg shift). */
  animate?: boolean;
  /** Phase offset in seconds so multiple animated avatars move asynchronously. */
  phaseOffset?: number;
  /** Incrementing trigger that makes the avatar wave cheerfully right away. */
  waveTrigger?: number;
  /** Active career / profession props so adult avatars wear matching uniforms. */
  workPath?: WorkPathId;
  workJobId?: string | null;
  bureaucracyTrack?: BureaucracyTrackId | null;
  isRetired?: boolean;
  /** Optional deterministic seed for consistent NPC/player uniform selection. */
  seed?: string;
}

/**
 * Dynamic Composite Avatar renderer:
 *  - Uses the sliced transparent WebP uniforms from the reference sheets.
 *  - Composites an age-accurate face, skin tone, hair/hijab/peci, glasses & aging lines.
 *  - Automatically adapts across Bayi/PAUD, SD, SMP/SMA, Kuliah, Profesi Aktif, and Pensiun/Sepuh.
 */
export function HighResPixelAvatar({
  gender,
  age,
  politicalLevel = 0,
  schoolLevel = 'prasekolah',
  suitColor,
  avatar,
  size = 96,
  variant = 'full',
  className = '',
  enableBlink = false,
  ignoreLifeStage = false,
  animate = false,
  phaseOffset = 0,
  waveTrigger = 0,
  workPath,
  workJobId,
  bureaucracyTrack,
  isRetired = false,
  seed,
}: HighResPixelAvatarProps) {
  const isBust = variant === 'bust';
  const [failedKey, setFailedKey] = useState<string | null>(null);

  const resolved = useMemo(
    () =>
      resolveActivePreset({
        gender,
        age,
        politicalLevel,
        schoolLevel,
        presetId: avatar?.presetId,
        hairStyle: avatar?.hairStyle ?? avatar?.layers?.rambut,
        outfitStyle: avatar?.outfitStyle ?? avatar?.layers?.baju,
        outfitColor: suitColor ?? avatar?.outfitColor ?? avatar?.layers?.warnaBaju,
        accessory: avatar?.accessory ?? avatar?.layers?.aksesori,
        workPath,
        workJobId,
        bureaucracyTrack,
        isRetired,
        ignoreLifeStage,
        seed,
      }),
    [
      gender,
      age,
      politicalLevel,
      schoolLevel,
      suitColor,
      avatar?.presetId,
      avatar?.hairStyle,
      avatar?.outfitStyle,
      avatar?.outfitColor,
      avatar?.accessory,
      avatar?.layers?.rambut,
      avatar?.layers?.baju,
      avatar?.layers?.warnaBaju,
      avatar?.layers?.aksesori,
      workPath,
      workJobId,
      bureaucracyTrack,
      isRetired,
      ignoreLifeStage,
      seed,
    ],
  );

  const { preset, stageScale } = resolved;

  const compositeParams = useMemo<CompositeAvatarParams>(
    () => ({
      uniformId: preset.uniformId,
      gender,
      age: ignoreLifeStage ? 22 : age,
      skinTone: avatar?.layers?.kulit ?? avatar?.skinTone ?? preset.skinTone,
      hairStyle: avatar?.hairStyle ?? avatar?.layers?.rambut ?? preset.hairStyle,
      hairColor: avatar?.hairColor ?? avatar?.layers?.warnaRambut ?? preset.hairColor,
      hijabColor: resolved.hijabColor ?? preset.hijabColor,
      accessory: avatar?.accessory ?? avatar?.layers?.aksesori ?? preset.accessory,
      facialHair: preset.facialHair,
      seed: seed ?? preset.id,
      headKey: avatar?.headKey,
    }),
    [
      preset.uniformId,
      preset.id,
      preset.skinTone,
      preset.hairStyle,
      preset.hairColor,
      preset.hijabColor,
      preset.accessory,
      preset.facialHair,
      gender,
      age,
      ignoreLifeStage,
      avatar?.layers?.kulit,
      avatar?.skinTone,
      avatar?.hairStyle,
      avatar?.layers?.rambut,
      avatar?.hairColor,
      avatar?.layers?.warnaRambut,
      avatar?.accessory,
      avatar?.layers?.aksesori,
      avatar?.headKey,
      resolved.hijabColor,
      seed,
    ],
  );

  const cacheKey = useMemo(() => getCompositeCacheKey(compositeParams), [compositeParams]);

  const [sprite, setSprite] = useState<ProcessedSprite | null>(() =>
    typeof window !== 'undefined' ? (getCachedCompositeAvatar(cacheKey) ?? null) : null,
  );

  useEffect(() => {
    const hit = getCachedCompositeAvatar(cacheKey);
    if (hit) {
      setSprite(hit);
      setFailedKey((prev) => (prev === cacheKey ? null : prev));
      return;
    }
    let cancelled = false;
    loadCompositeAvatar(compositeParams)
      .then((res) => {
        if (!cancelled) {
          setSprite(res);
          setFailedKey((prev) => (prev === cacheKey ? null : prev));
        }
      })
      .catch(() => {
        if (!cancelled) setFailedKey(cacheKey);
      });

    return () => {
      cancelled = true;
    };
  }, [cacheKey, compositeParams]);

  const hasExplicitSize = /\b(w-|h-)/.test(className);
  const label = `${isBust ? 'Potret' : 'Karakter'} ${preset.labelId} (${gender === 'male' ? 'Laki-laki' : 'Perempuan'}, ${age} thn)`;

  void enableBlink;

  if (failedKey === cacheKey) {
    const placeholderW = isBust ? size : Math.round(size * 0.56);
    return (
      <div
        role="img"
        aria-label={label}
        style={hasExplicitSize ? undefined : { width: placeholderW, height: size }}
        className={`shrink-0 rounded-md bg-[#EFE2C5]/70 dark:bg-[#2B2536] border border-[#3E2C1E]/20 dark:border-[#6A5C7E]/40 flex items-center justify-center text-[#705845] dark:text-[#B8ACC9] ${isBust ? 'aspect-square' : ''} ${className}`}
      >
        <User className="w-1/2 h-1/2 max-w-[28px] max-h-[28px] opacity-65" aria-hidden="true" />
      </div>
    );
  }

  if (!sprite) {
    const placeholderW = isBust ? size : Math.round(size * 0.56);
    return (
      <div
        role="img"
        aria-label={label}
        style={hasExplicitSize ? undefined : { width: placeholderW, height: size }}
        className={`shrink-0 rounded-md bg-[#EFE2C5]/55 dark:bg-[#2B2536]/75 animate-pulse ${isBust ? 'aspect-square' : ''} ${className}`}
      />
    );
  }

  // Bust Portrait: dynamically frame around actual composited headBounds so hair, hats,
  // chins, and uniform collars stay identically balanced inside every square portrait box.
  if (isBust) {
    const isTiny = age <= 5 || preset.lifeStage === 'baby' || preset.lifeStage === 'paud';
    const isChild = !isTiny && (age <= 12 || preset.lifeStage === 'sd');
    const hb = sprite.headBounds;
    const safeHeightFrac = hb
      ? Math.max(
          isTiny ? 0.48 : 0.40,
          Math.min(
            isTiny ? 0.62 : 0.56,
            hb.headHeight * (hb.hasHat ? 1.85 : isTiny ? 1.82 : isChild ? 1.9 : 1.98),
          ),
        )
      : isTiny
        ? 0.56
        : isChild
          ? 0.52
          : 0.48;
    const safeTopFrac = hb
      ? Math.max(0, hb.topY - hb.headHeight * (hb.hasHat ? 0.14 : 0.18))
      : isTiny
        ? 0.025
        : 0.015;
    const centerXFrac = hb ? hb.centerX : 0.5;
    const scalePct = 100 / safeHeightFrac;
    const imgTopPct = -safeTopFrac * scalePct;
    const imgLeftOffsetPct = 50 - centerXFrac * 100;

    return (
      <div
        role="img"
        aria-label={label}
        style={hasExplicitSize ? undefined : { width: size, height: size }}
        className={`relative shrink-0 overflow-hidden select-none aspect-square flex items-start justify-center ${className}`}
      >
        <img
          src={sprite.dataUrl}
          alt={label}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setFailedKey(cacheKey)}
          style={{
            height: `${scalePct}%`,
            width: 'auto',
            maxWidth: 'none',
            position: 'absolute',
            top: `${imgTopPct}%`,
            left: '50%',
            transform: `translateX(${(-50 + imgLeftOffsetPct).toFixed(2)}%)`,
          }}
          className="pointer-events-none select-none"
        />
      </div>
    );
  }

  // Full Body: crisp standing transparent sprite grounded firmly at bottom-center
  const effectiveHeight = Math.max(24, Math.round(size * stageScale));
  const aspect = sprite.width / Math.max(1, sprite.height);
  const displayW = Math.round(effectiveHeight * aspect);
  const shadowW = Math.max(16, Math.round(displayW * 0.42));

  if (animate) {
    const isChild =
      age <= 6 || preset.lifeStage === 'baby' || preset.lifeStage === 'paud';

    return (
      <div
        style={
          hasExplicitSize
            ? undefined
            : {
                width: Math.max(displayW, Math.round(size * 0.44)),
                height: size,
              }
        }
        className={`relative shrink-0 select-none flex items-end justify-center pb-[2px] overflow-visible ${className}`}
      >
        <AnimatedPixelAvatar
          sourceCanvas={sprite.canvas}
          label={label}
          displayWidth={displayW}
          displayHeight={effectiveHeight}
          phaseOffset={phaseOffset}
          waveTrigger={waveTrigger}
          isChild={isChild}
          neckYFrac={sprite.headBounds?.chinY}
          className={hasExplicitSize ? 'max-h-full' : ''}
        />
      </div>
    );
  }

  return (
    <div
      role="img"
      aria-label={label}
      style={
        hasExplicitSize
          ? undefined
          : {
              width: Math.max(displayW, Math.round(size * 0.44)),
              height: size,
            }
      }
      className={`relative shrink-0 select-none flex items-end justify-center pb-[2px] ${className}`}
    >
      <span
        aria-hidden="true"
        style={
          hasExplicitSize
            ? { width: `${Math.min(72, Math.max(38, Math.round(aspect * 96)))}%`, height: '3.5%', minHeight: 4, maxHeight: 8 }
            : { width: shadowW, height: Math.max(4, Math.round(effectiveHeight * 0.045)) }
        }
        className="pointer-events-none absolute bottom-0 rounded-full bg-[#1C1410]/22"
      />
      <img
        src={sprite.dataUrl}
        alt={label}
        referrerPolicy="no-referrer"
        draggable={false}
        onError={() => setFailedKey(cacheKey)}
        style={{
          height: hasExplicitSize ? `${Math.round(stageScale * 100)}%` : effectiveHeight,
          width: hasExplicitSize ? '100%' : 'auto',
          maxWidth: '100%',
          maxHeight: '100%',
        }}
        className="relative z-[1] block object-contain object-bottom pointer-events-none select-none"
      />
    </div>
  );
}
