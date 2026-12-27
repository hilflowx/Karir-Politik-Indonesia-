import { useEffect, useState } from 'react';
import { getStageForAge, STAGE_LABELS } from '../data/childhood';
import {
  AvatarConfig,
  BureaucracyTrackId,
  GameState,
  Gender,
  OwnedProperty,
  SchoolLevel,
  WorkPathId,
} from '../types/game';
import { HighResPixelAvatar } from './HighResPixelAvatar';
import bgPalaceHd from '../assets/backgrounds/bg_palace.webp';
import bgHallHd from '../assets/backgrounds/bg_hall.webp';
import bgSchoolHd from '../assets/backgrounds/bg_school.webp';
import bgCampusHd from '../assets/backgrounds/bg_campus.webp';
import bgHomeHd from '../assets/backgrounds/bg_home.webp';
import bgCityHd from '../assets/backgrounds/bg_city.webp';

const WAVE_GREETINGS = ['Halo!', 'Semangat!', 'Salam Nusantara!', 'Siap Maju!'];

interface SpriteProps {
  gender: Gender;
  age: number;
  politicalLevel?: number;
  schoolLevel?: SchoolLevel | 'selesai' | 'prasekolah';
  suitColor?: string;
  avatar?: AvatarConfig;
  size?: number;
  variant?: 'full' | 'bust';
  className?: string;
  enableBlink?: boolean;
  ignoreLifeStage?: boolean;
  animate?: boolean;
  phaseOffset?: number;
  waveTrigger?: number;
  workPath?: WorkPathId;
  workJobId?: string | null;
  bureaucracyTrack?: BureaucracyTrackId | null;
  isRetired?: boolean;
  seed?: string;
}

/**
 * High-resolution pixel-art avatar wrapper for full-body (animated pose) and bust portraits.
 */
export function PixelAvatarSprite(props: SpriteProps) {
  return <HighResPixelAvatar {...props} />;
}

interface StageProps {
  game: GameState;
  celebration?: boolean;
  debateMode?: boolean;
  compact?: boolean;
  frameClassName?: string;
  liteMode?: boolean;
}

type BuildingKind =
  | 'family_home'
  | 'kontrakan'
  | 'rumah_sederhana'
  | 'rumah_menengah'
  | 'rumah_besar'
  | 'paud'
  | 'sd'
  | 'smp'
  | 'sma'
  | 'campus'
  | 'city'
  | 'hall'
  | 'palace';

const CONFETTI_COLORS = ['#C43E2F', '#E5A93B', '#4B9A52', '#4A89B8', '#FFFBF0'];

const HOUSE_PRIORITY: Record<string, number> = {
  rumah_besar: 4,
  rumah_menengah: 3,
  rumah_sederhana: 2,
  kontrakan: 1,
};

function getBestOwnedHouse(properties: OwnedProperty[]): 'rumah_besar' | 'rumah_menengah' | 'rumah_sederhana' | 'kontrakan' | null {
  let bestId: 'rumah_besar' | 'rumah_menengah' | 'rumah_sederhana' | 'kontrakan' | null = null;
  let bestRank = 0;
  for (const p of properties) {
    if (p.category !== 'house') continue;
    const rank = HOUSE_PRIORITY[p.catalogId] ?? 0;
    if (rank > bestRank) {
      bestRank = rank;
      bestId = p.catalogId as 'rumah_besar' | 'rumah_menengah' | 'rumah_sederhana' | 'kontrakan';
    }
  }
  return bestId;
}

export function PixelStage({
  game,
  celebration = false,
  debateMode = false,
  compact = false,
  frameClassName,
  liteMode = false,
}: StageProps) {
  const [waveTrigger, setWaveTrigger] = useState(0);
  const [greeting, setGreeting] = useState<string | null>(null);
  const [isTabHidden, setIsTabHidden] = useState(false);
  const stage = getStageForAge(game.age);
  const stageInfo = STAGE_LABELS[stage];
  const isCrisis = game.ottRisk >= 45 || game.status === 'imprisoned';
  const showCelebration = !liteMode && (celebration || game.career.politicalLevel >= 9);

  useEffect(() => {
    if (!greeting) return;
    const t = window.setTimeout(() => setGreeting(null), 1500);
    return () => window.clearTimeout(t);
  }, [greeting, waveTrigger]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const onVis = () => setIsTabHidden(document.hidden);
    onVis();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const handleAvatarTap = () => {
    setWaveTrigger((n) => n + 1);
    const nextMsg = WAVE_GREETINGS[(waveTrigger + game.age) % WAVE_GREETINGS.length];
    setGreeting(nextMsg);
  };

  const pauseMotion = liteMode || isTabHidden;

  const eduLevel = game.education.currentLevel;
  const ownedHouse = getBestOwnedHouse(game.properties ?? []);

  // Background Priority:
  // 1. Debate mode -> Panggung Debat Nasional
  // 2. Active political duty -> Istana Negara / Kantor Pemerintahan
  // 3. Active education stage -> PAUD / SD / SMP / SMA / Kampus (Universitas/S2/S3)
  // 4. Highest-tier owned house (when free / after buying a house outside active school or duty)
  // 5. Fallback -> Family home (baby) or City landscape
  let sceneName = 'Rumah Keluarga';
  let skyTop = '#7EC0E6';
  let skyBottom = '#C8E8F5';
  let ground = '#78B85C';
  let buildingKind: BuildingKind = 'family_home';

  if (debateMode) {
    sceneName = 'Panggung Debat Nasional';
    skyTop = '#2B2338';
    skyBottom = '#46345C';
    ground = '#3A2838';
    buildingKind = 'hall';
  } else if (game.career.politicalLevel >= 9) {
    sceneName = 'Istana Negara RI';
    skyTop = '#5596CE';
    skyBottom = '#FCE0A2';
    ground = '#4E9448';
    buildingKind = 'palace';
  } else if (game.career.politicalLevel >= 3) {
    sceneName = game.career.politicalLevel >= 6 ? 'Kantor Provinsi / DPR RI' : 'Balai Kota / DPRD';
    skyTop = '#5A9ED4';
    skyBottom = '#D8ECF5';
    ground = '#5D9B52';
    buildingKind = 'hall';
  } else if (eduLevel === 'PAUD' || (game.age >= 3 && game.age <= 5 && eduLevel !== 'selesai')) {
    sceneName = 'Halaman PAUD / TK';
    skyTop = '#79C4EE';
    skyBottom = '#DCF2C2';
    ground = '#6EB854';
    buildingKind = 'paud';
  } else if (eduLevel === 'SD' || (game.age >= 6 && game.age <= 12 && eduLevel === 'prasekolah')) {
    sceneName = 'Sekolah Dasar (SD)';
    skyTop = '#6CB4E4';
    skyBottom = '#CBE8F6';
    ground = '#6DA658';
    buildingKind = 'sd';
  } else if (eduLevel === 'SMP') {
    sceneName = 'Sekolah Menengah (SMP)';
    skyTop = '#63AAD9';
    skyBottom = '#C8E6F5';
    ground = '#65A356';
    buildingKind = 'smp';
  } else if (eduLevel === 'SMA') {
    sceneName = 'Sekolah Atas (SMA)';
    skyTop = '#5EA2D4';
    skyBottom = '#D1E8F7';
    ground = '#5F9E54';
    buildingKind = 'sma';
  } else if (eduLevel === 'Universitas' || eduLevel === 'S2' || eduLevel === 'S3') {
    sceneName = eduLevel === 'Universitas' ? 'Kampus Universitas' : `Kampus Pascasarjana (${eduLevel})`;
    skyTop = '#5A9FD4';
    skyBottom = '#D6ECF8';
    ground = '#56984E';
    buildingKind = 'campus';
  } else if (ownedHouse) {
    if (ownedHouse === 'rumah_besar') {
      sceneName = 'Kediaman Mewah';
      skyTop = '#5C9ED8';
      skyBottom = '#FBE6BE';
      ground = '#509448';
      buildingKind = 'rumah_besar';
    } else if (ownedHouse === 'rumah_menengah') {
      sceneName = 'Rumah Menengah';
      skyTop = '#6BB3E2';
      skyBottom = '#D8EEF9';
      ground = '#64A655';
      buildingKind = 'rumah_menengah';
    } else if (ownedHouse === 'rumah_sederhana') {
      sceneName = 'Rumah Sederhana';
      skyTop = '#77BEE8';
      skyBottom = '#E3F2DE';
      ground = '#72B059';
      buildingKind = 'rumah_sederhana';
    } else {
      sceneName = 'Rumah Kontrakan';
      skyTop = '#7CBDE3';
      skyBottom = '#E4EEDB';
      ground = '#74AA5C';
      buildingKind = 'kontrakan';
    }
  } else if (game.age <= 2) {
    sceneName = 'Rumah Orang Tua';
    skyTop = '#93D2F0';
    skyBottom = '#FDE7B5';
    ground = '#88C466';
    buildingKind = 'family_home';
  } else {
    sceneName = `Kota ${game.regencyName}`;
    skyTop = '#69ACDC';
    skyBottom = '#D7EDF7';
    ground = '#72AD5B';
    buildingKind = 'city';
  }

  const hdBgSrc: string = (() => {
    if (buildingKind === 'palace') return bgPalaceHd;
    if (buildingKind === 'hall') return bgHallHd;
    if (buildingKind === 'campus') return bgCampusHd;
    if (
      buildingKind === 'paud' ||
      buildingKind === 'sd' ||
      buildingKind === 'smp' ||
      buildingKind === 'sma'
    ) {
      return bgSchoolHd;
    }
    if (
      buildingKind === 'family_home' ||
      buildingKind === 'kontrakan' ||
      buildingKind === 'rumah_sederhana' ||
      buildingKind === 'rumah_menengah' ||
      buildingKind === 'rumah_besar'
    ) {
      return bgHomeHd;
    }
    return bgCityHd;
  })();

  const innerStage = (
    <div
      className={`${
        frameClassName ? 'rounded-[6px] overflow-hidden' : 'px-card overflow-hidden'
      } w-full min-w-0`}
    >
      {/* Top scene strip */}
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-2 px-2.5 sm:px-3 py-1.5 sm:py-2 bg-[#EFE2C5] dark:bg-[#352C44] border-b border-[#3E2C1E]/40 sm:border-b-2 sm:border-[#3E2C1E] dark:border-[#8B7BA3] min-w-0">
        <span className="font-pixel text-[11px] sm:text-xs font-bold text-[#1C130C] dark:text-white truncate min-w-0 flex-1">
          {sceneName}
        </span>
        <span className="font-pixel text-[10px] sm:text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate min-w-0 text-right">
          {stageInfo.label} · {game.provinceName}
        </span>
      </div>

      {/* Crisis / OTT Siren bar */}
      {isCrisis && (
        <div className="animate-siren px-3 py-1 text-center font-pixel text-[11px] sm:text-xs font-bold text-white tracking-wide border-b-2 border-[#3E2C1E]">
          {game.status === 'imprisoned'
            ? 'PERINGATAN: OTT KPK — KARIER BERAKHIR'
            : `AWAS RISIKO OTT TINGGI (${game.ottRisk}%)!`}
        </div>
      )}

      {/* Living HD Pixel-Art Diorama Stage */}
      <div
        className={`relative w-full overflow-hidden bg-[#C8E8F5] dark:bg-[#241E2E] ${
          compact ? 'h-[176px] sm:h-52 lg:h-56 xl:h-60' : 'h-[200px] sm:h-64 lg:h-72 xl:h-80'
        }`}
      >
        {/* Crisp HD Pixel-Art Scene Backdrop */}
        <img
          src={hdBgSrc}
          alt={sceneName}
          referrerPolicy="no-referrer"
          draggable={false}
          className={`absolute inset-0 w-full h-full object-cover object-bottom pixelated select-none transition-transform duration-700 ${
            debateMode ? 'brightness-[0.68] saturate-[0.9] contrast-[1.08]' : ''
          }`}
        />

        {/* Atmospheric living overlay: debate spotlights, subtle sunlight motes, & celebration confetti */}
        <svg
          viewBox="0 0 320 140"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none absolute inset-0 w-full h-full pixelated block"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* Subtle sky/horizon glow tint for depth */}
          <defs>
            <linearGradient id="stageFloorShade" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={skyTop} stopOpacity="0" />
              <stop offset="72%" stopColor={ground} stopOpacity="0" />
              <stop offset="100%" stopColor="#1C130C" stopOpacity="0.26" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="320" height="140" fill="url(#stageFloorShade)" />

          {/* Debate spotlights */}
          {debateMode && (
            <>
              <rect x="0" y="0" width="320" height="140" fill="#231636" opacity="0.28" />
              <polygon points="62,0 145,140 28,140" fill="#FFF2B2" opacity="0.22" />
              <polygon points="258,0 292,140 175,140" fill="#FFF2B2" opacity="0.22" />
            </>
          )}

          {/* Soft drifting pixel cloud wisps & sunlit atmosphere motes (pure CSS animation, zero React re-renders) */}
          {!debateMode && !pauseMotion && (
            <>
              <g className="stage-cloud-slow" opacity="0.26">
                <rect x="0" y="15" width="22" height="4" fill="#FFFDF7" />
                <rect x="5" y="12" width="12" height="3" fill="#FFFDF7" />
              </g>
              <g className="stage-cloud-alt" opacity="0.2">
                <rect x="0" y="24" width="16" height="3" fill="#FFFDF7" />
                <rect x="3" y="22" width="9" height="2" fill="#FFFDF7" />
              </g>
            </>
          )}

          {/* Subtle horizon mist blend */}
          <rect x="0" y="0" width="320" height="4" fill={skyBottom} opacity="0.06" />

          {/* Celebration confetti pixels (CSS animated, disabled in liteMode or hidden tab) */}
          {showCelebration &&
            !pauseMotion &&
            Array.from({ length: 14 }).map((_, idx) => (
              <rect
                key={idx}
                x={(idx * 23) % 310}
                y={0}
                width="3.5"
                height="3.5"
                fill={CONFETTI_COLORS[idx % CONFETTI_COLORS.length]}
                className="stage-confetti-fall"
                style={{ animationDelay: `${(idx * 0.35) % 3.2}s` }}
              />
            ))}
        </svg>

        {/* Interactive Living Hero Avatar (tappable to wave!) */}
        <div className="pointer-events-none absolute inset-x-0 bottom-2 flex items-end justify-center z-[2]">
          <button
            type="button"
            onClick={handleAvatarTap}
            title="Ketuk karakter untuk melambai tangan"
            aria-label={`Ketuk ${game.firstName} untuk melambai tangan`}
            className="pointer-events-auto relative flex flex-col items-center cursor-pointer focus:outline-none group"
          >
            {greeting && (
              <span
                key={waveTrigger}
                className="animate-float-up absolute -top-6 left-1/2 -translate-x-1/2 z-20 px-2 py-0.5 rounded-full bg-[#FFFDF7]/95 dark:bg-[#272133]/95 border border-[#3E2C1E] dark:border-[#FFD06B] text-[10px] font-extrabold text-[#1C130C] dark:text-[#FFD06B] shadow whitespace-nowrap"
              >
                {greeting}
              </span>
            )}
            <div className="max-sm:scale-[0.8] origin-bottom flex items-end justify-center">
              <PixelAvatarSprite
                gender={game.gender}
                age={game.age}
                politicalLevel={game.career.politicalLevel}
                schoolLevel={game.education.currentLevel}
                avatar={game.avatar}
                workPath={game.career.workPath}
                workJobId={game.career.workJobId}
                bureaucracyTrack={game.career.bureaucracyTrack}
                isRetired={game.status === 'retired'}
                seed={`${game.firstName}:${game.dynastyName}`}
                size={compact ? 110 : 140}
                animate
                waveTrigger={waveTrigger}
              />
            </div>
            <div className="mt-0.5 px-2 py-0.5 rounded-md bg-[#FFFDF7]/95 dark:bg-[#272133]/95 border border-[#3E2C1E] dark:border-[#8B7BA3] shadow-sm font-pixel text-[10px] font-bold text-[#1C130C] dark:text-[#F7F1E3] whitespace-nowrap group-hover:scale-[1.03] transition-transform">
              {game.firstName} · {game.age} thn
            </div>
          </button>
        </div>
      </div>
    </div>
  );

  if (!frameClassName) return innerStage;

  return <div className={`w-full min-w-0 ${frameClassName}`}>{innerStage}</div>;
}

/* Keeping type imports used cleanly */
export type { BuildingKind };

