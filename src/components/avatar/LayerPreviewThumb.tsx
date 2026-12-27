import { useEffect, useMemo, useState } from 'react';
import { AvatarConfig, AvatarLayerId, Gender } from '../../types/game';
import { AvatarPresetDef, getPresetById, resolveActivePreset } from '../../data/avatarPresets';
import { ProcessedSprite } from './spriteCutout';
import {
  CompositeAvatarParams,
  getCachedCompositeAvatar,
  getCompositeCacheKey,
  loadCompositeAvatar,
} from './compositeAvatar';

interface LayerPreviewThumbProps {
  gender: Gender;
  avatar: AvatarConfig;
  focusLayer: AvatarLayerId;
  size?: number;
  /** Optional explicit preset to preview directly (used by the 6+6 style gallery cards) */
  presetOverride?: AvatarPresetDef;
  /** Keep the preset's own default skin tone instead of inheriting active avatar skin tone */
  usePresetSkinTone?: boolean;
  /** Show full-body silhouette fit instead of zoomed feature crop */
  fullSilhouette?: boolean;
  /** Optional class override for responsive preset cards */
  className?: string;
}

/**
 * Composite preview thumbnail matching the dynamic face/hair/hijab uniform renderer.
 */
export function LayerPreviewThumb({
  gender,
  avatar,
  focusLayer,
  size = 44,
  presetOverride,
  usePresetSkinTone = false,
  fullSilhouette = false,
  className = '',
}: LayerPreviewThumbProps) {
  const preset = useMemo(() => {
    if (presetOverride) return presetOverride;
    return (
      getPresetById(avatar.presetId) ??
      resolveActivePreset({
        gender,
        age: 22,
        presetId: avatar.presetId,
        hairStyle: avatar.hairStyle ?? avatar.layers?.rambut,
        outfitStyle: avatar.outfitStyle ?? avatar.layers?.baju,
        outfitColor: avatar.outfitColor ?? avatar.layers?.warnaBaju,
        accessory: avatar.accessory ?? avatar.layers?.aksesori,
        ignoreLifeStage: true,
      }).preset
    );
  }, [presetOverride, gender, avatar]);

  const compositeParams = useMemo<CompositeAvatarParams>(
    () => ({
      uniformId: preset.uniformId,
      gender: preset.gender === 'female' ? 'female' : preset.gender === 'male' ? 'male' : gender,
      age: 22,
      // Keep unselected gallery cards on their own skin tone; only the active character changes live
      skinTone: usePresetSkinTone
        ? preset.skinTone
        : (avatar.layers?.kulit ?? avatar.skinTone ?? preset.skinTone),
      hairStyle: presetOverride ? preset.hairStyle : (avatar.hairStyle ?? avatar.layers?.rambut ?? preset.hairStyle),
      hairColor: presetOverride ? preset.hairColor : (avatar.hairColor ?? avatar.layers?.warnaRambut ?? preset.hairColor),
      hijabColor: preset.hijabColor,
      accessory: presetOverride ? preset.accessory : (avatar.accessory ?? avatar.layers?.aksesori ?? preset.accessory),
      facialHair: preset.facialHair,
      seed: preset.id,
    }),
    [preset, presetOverride, usePresetSkinTone, gender, avatar],
  );

  const cacheKey = useMemo(() => getCompositeCacheKey(compositeParams), [compositeParams]);

  const [sprite, setSprite] = useState<ProcessedSprite | null>(() =>
    typeof window !== 'undefined' ? (getCachedCompositeAvatar(cacheKey) ?? null) : null,
  );

  useEffect(() => {
    const hit = getCachedCompositeAvatar(cacheKey);
    if (hit) {
      setSprite(hit);
      return;
    }
    let cancelled = false;
    loadCompositeAvatar(compositeParams)
      .then((res) => {
        if (!cancelled) setSprite(res);
      })
      .catch(() => {
        // Fallback placeholder styling handles errors cleanly
      });
    return () => {
      cancelled = true;
    };
  }, [cacheKey, compositeParams]);

  const hasCustomSize = /\b(w-|h-)/.test(className);

  if (!sprite) {
    return (
      <div
        style={hasCustomSize ? undefined : { width: size, height: size }}
        className={`shrink-0 rounded-[6px] bg-[#EFE2C5]/70 dark:bg-[#241E30] border border-[#3E2C1E]/15 dark:border-[#6A5C7E]/30 animate-pulse ${className}`}
        aria-hidden="true"
      />
    );
  }

  if (fullSilhouette) {
    return (
      <div
        style={hasCustomSize ? undefined : { width: size, height: size }}
        className={`shrink-0 rounded-[6px] bg-[#FAF4E4] dark:bg-[#1E1929] border border-[#3E2C1E]/15 dark:border-[#6A5C7E]/35 flex items-end justify-center overflow-hidden p-1 ${className}`}
        aria-hidden="true"
      >
        <img
          src={sprite.dataUrl}
          alt=""
          referrerPolicy="no-referrer"
          draggable={false}
          className="w-full h-full max-w-full max-h-full object-contain object-bottom pointer-events-none select-none"
        />
      </div>
    );
  }

  let topFrac = 0.01;
  let heightFrac = 0.42;

  if (focusLayer === 'mata') {
    topFrac = 0.1;
    heightFrac = 0.16;
  } else if (focusLayer === 'baju') {
    topFrac = 0.28;
    heightFrac = 0.38;
  } else if (focusLayer === 'rambut') {
    topFrac = 0.01;
    heightFrac = 0.3;
  } else if (focusLayer === 'aksesori') {
    topFrac = 0.01;
    heightFrac = 0.34;
  }

  const scalePct = 100 / Math.max(0.14, heightFrac);
  const imgTopPct = -topFrac * scalePct;

  return (
    <div
      style={{ width: size, height: size }}
      className="relative shrink-0 rounded-[4px] bg-[#FAF4E4] dark:bg-[#1E1929] border border-[#3E2C1E]/25 dark:border-[#6A5C7E]/45 overflow-hidden"
      aria-hidden="true"
    >
      <img
        src={sprite.dataUrl}
        alt=""
        referrerPolicy="no-referrer"
        draggable={false}
        style={{
          height: `${scalePct}%`,
          width: 'auto',
          maxWidth: 'none',
          position: 'absolute',
          top: `${imgTopPct}%`,
          left: '50%',
          transform: 'translateX(-50%)',
        }}
        className="pointer-events-none select-none"
      />
    </div>
  );
}
