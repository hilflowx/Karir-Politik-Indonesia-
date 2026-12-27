import type { CSSProperties } from 'react';
import { GameState, RivalState } from '../types/game';
import { PixelAvatarSprite } from './PixelStage';
import { pickCharacterAvatarConfig } from '../data/avatarPresets';
import { getFigureDisplayAge } from '../lib/presidencyEngine';
import bgHallHd from '../assets/backgrounds/bg_hall.webp';

export type CrowdIntensity = 'calm' | 'buzz' | 'cheer' | 'roar' | 'tense';

export interface DebateClashEvent {
  seq: number;
  outcome: 'player_win' | 'rival_win' | 'tie';
  playerPush: number;
  rivalPush: number;
  netDelta: number;
  headline: string;
  playerQuote: string;
  rivalQuote: string;
  crowdIntensity: CrowdIntensity;
  crowdShouts: string[];
}

interface DebateArenaStageProps {
  game: GameState;
  rival?: RivalState;
  round: number;
  totalRounds: number;
  momentum: number;
  streak: number;
  debateDone: boolean;
  clash: DebateClashEvent | null;
  playerWaveTrigger: number;
  rivalWaveTrigger: number;
}

const SPARK_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];
const CAM_FLASH_SPOTS = [
  { x: '12%', y: '78%', delay: '0ms' },
  { x: '26%', y: '84%', delay: '90ms' },
  { x: '44%', y: '80%', delay: '160ms' },
  { x: '62%', y: '83%', delay: '60ms' },
  { x: '77%', y: '79%', delay: '140ms' },
  { x: '89%', y: '82%', delay: '220ms' },
];
const STAGE_LIGHT_BARS = [
  { left: '8%', h: '48%', delay: '0ms' },
  { left: '16%', h: '64%', delay: '80ms' },
  { left: '25%', h: '42%', delay: '160ms' },
  { left: '34%', h: '56%', delay: '240ms' },
  { left: '66%', h: '56%', delay: '240ms' },
  { left: '75%', h: '42%', delay: '160ms' },
  { left: '84%', h: '64%', delay: '80ms' },
  { left: '92%', h: '48%', delay: '0ms' },
];
const CROWD_BACK_ROW = Array.from({ length: 18 }, (_, i) => i);
const CROWD_FRONT_ROW = Array.from({ length: 14 }, (_, i) => i);

const CONFETTI_PIECES = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  left: `${5 + ((i * 4.8) % 90)}%`,
  color: ['#FFD06B', '#C43E2F', '#FFFFFF', '#7BE082', '#8AC8FA'][i % 5],
  drift: `${(i % 2 === 0 ? 1 : -1) * (10 + ((i * 7) % 26))}px`,
  rot: `${(i % 2 === 0 ? 1 : -1) * (240 + ((i * 45) % 280))}deg`,
  dur: `${1.5 + (i % 5) * 0.28}s`,
  delay: `${(i % 6) * 0.16}s`,
}));

export function DebateArenaStage({
  game,
  rival,
  round,
  totalRounds,
  momentum,
  streak,
  debateDone,
  clash,
  playerWaveTrigger,
  rivalWaveTrigger,
}: DebateArenaStageProps) {
  const playerWon = debateDone && momentum >= 50;
  const playerLead = momentum >= 50;
  const rivalMomentum = 100 - momentum;
  const seq = clash?.seq ?? 0;

  const isPlayerAttacking = clash?.outcome === 'player_win';
  const isRivalAttacking = clash?.outcome === 'rival_win';
  const isTie = clash?.outcome === 'tie';

  const intensity: CrowdIntensity = playerWon
    ? 'roar'
    : clash?.crowdIntensity ?? (streak >= 2 ? 'buzz' : 'calm');

  const isCrowdExcited = intensity === 'cheer' || intensity === 'roar';
  const isCrowdRoaring = intensity === 'roar';
  const isCrowdTense = intensity === 'tense';

  const leftSpotOpacity = playerWon ? 0.92 : isCrowdRoaring && isPlayerAttacking ? 0.85 : playerLead ? 0.65 : 0.34;
  const rightSpotOpacity = !debateDone && !playerLead ? (isRivalAttacking ? 0.82 : 0.66) : 0.32;

  const arenaShakeClass = clash ? 'debate-arena-shake' : '';
  const playerAnimClass = clash
    ? isPlayerAttacking
      ? 'debate-lunge-right'
      : isRivalAttacking
        ? 'debate-hit-left'
        : 'debate-lunge-right'
    : '';
  const rivalAnimClass = clash
    ? isRivalAttacking
      ? 'debate-lunge-left'
      : isPlayerAttacking
        ? 'debate-hit-right'
        : 'debate-lunge-left'
    : '';

  const clashColor = isRivalAttacking
    ? '#60A5FA'
    : isTie
      ? '#FFD06B'
      : '#FF7866';
  const burstBorder = isRivalAttacking
    ? 'border-[#60A5FA]'
    : 'border-[#FFD06B]';

  const rivalShortName = rival?.name.split(' ')[0] ?? 'Rival';

  const shoutPositions = ['18%', '50%', '82%'];

  return (
    <div
      className={`relative rounded-xl overflow-hidden border-2 border-[#3E2C1E] dark:border-[#8B7BA3] shadow-[0_6px_18px_rgba(20,12,28,0.45)] bg-[#1A1426] text-[#FFFDF7] ${arenaShakeClass}`}
    >
      {/* 1. HD Pixel-Art Debate Hall Backdrop */}
      <img
        src={bgHallHd}
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full object-cover object-center pixelated contrast-[1.12] transition-[filter] duration-500 pointer-events-none select-none ${
          isCrowdRoaring
            ? 'brightness-[0.62] saturate-[1.22]'
            : isCrowdExcited
              ? 'brightness-[0.54] saturate-[1.12]'
              : 'brightness-[0.44] saturate-[0.95]'
        }`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#171124]/85 via-[#211830]/42 to-[#120C1A]/95 pointer-events-none"
      />

      {/* Dynamic Hall Ambient Pulse on Point Surge */}
      {(isCrowdExcited || isCrowdTense) && (
        <div
          key={`hallglow-${seq}-${playerWon ? 'w' : 'c'}`}
          aria-hidden="true"
          style={{
            background: isCrowdTense
              ? 'radial-gradient(circle at 75% 60%, rgba(59,130,246,0.38), transparent 65%)'
              : isCrowdRoaring
                ? 'radial-gradient(circle at 50% 65%, rgba(255,208,107,0.42), rgba(196,62,47,0.22) 45%, transparent 72%)'
                : 'radial-gradient(circle at 30% 65%, rgba(255,158,142,0.35), transparent 65%)',
          }}
          className="debate-hall-glow absolute inset-0 pointer-events-none"
        />
      )}

      {/* Vertical Equalizer Broadcast Wall Lights (react to crowd energy) */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-7 top-14 pointer-events-none overflow-hidden">
        {STAGE_LIGHT_BARS.map((bar, idx) => {
          const isLeftHalf = idx < 4;
          const barColor = isLeftHalf
            ? isCrowdRoaring
              ? 'from-[#FFD06B]/75 via-[#FF7866]/55 to-transparent'
              : 'from-[#FF7866]/55 via-[#E5A93B]/35 to-transparent'
            : isRivalAttacking
              ? 'from-[#60A5FA]/75 via-[#38BDF8]/45 to-transparent'
              : 'from-[#3B82F6]/45 via-[#60A5FA]/25 to-transparent';
          return (
            <span
              key={`lb-${idx}-${seq}`}
              style={
                {
                  left: bar.left,
                  height: bar.h,
                  '--lb-delay': bar.delay,
                } as CSSProperties
              }
              className={`absolute bottom-0 w-2 sm:w-2.5 -translate-x-1/2 rounded-t-sm bg-gradient-to-t ${barColor} ${
                isCrowdExcited || isCrowdTense || clash
                  ? 'debate-lightbar-surge'
                  : 'debate-lightbar-idle'
              }`}
            />
          );
        })}
      </div>

      {/* 2. Sweeping Dynamic Broadcast Spotlights */}
      <div
        aria-hidden="true"
        style={{ opacity: leftSpotOpacity }}
        className="debate-spot-left absolute -top-10 left-[8%] w-36 h-[155%] bg-gradient-to-b from-[#FF8C66]/72 via-[#E5A93B]/22 to-transparent blur-[1px] pointer-events-none transition-opacity duration-500"
      />
      <div
        aria-hidden="true"
        style={{ opacity: rightSpotOpacity }}
        className="debate-spot-right absolute -top-10 right-[8%] w-36 h-[155%] bg-gradient-to-b from-[#60A5FA]/72 via-[#38BDF8]/20 to-transparent blur-[1px] pointer-events-none transition-opacity duration-500"
      />

      {/* 3. Full-Arena Impact Flash on Clash */}
      {clash && (
        <div
          key={`flash-${seq}`}
          aria-hidden="true"
          style={{
            background: isRivalAttacking
              ? 'radial-gradient(circle at 60% 50%, rgba(96,165,250,0.44), transparent 68%)'
              : isCrowdRoaring
                ? 'radial-gradient(circle at 46% 50%, rgba(255,226,140,0.58), rgba(255,120,102,0.22) 45%, transparent 72%)'
                : 'radial-gradient(circle at 40% 50%, rgba(255,208,107,0.42), transparent 68%)',
          }}
          className="debate-clash-flash absolute inset-0 pointer-events-none z-20"
        />
      )}

      {/* 4. Victory Confetti Rain */}
      {playerWon && (
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden pointer-events-none z-30">
          {CONFETTI_PIECES.map((piece) => (
            <span
              key={piece.id}
              style={
                {
                  left: piece.left,
                  top: 0,
                  backgroundColor: piece.color,
                  '--cf-drift': piece.drift,
                  '--cf-rot': piece.rot,
                  '--cf-dur': piece.dur,
                  '--cf-delay': piece.delay,
                } as CSSProperties
              }
              className="debate-confetti absolute w-2 h-2 rounded-[1px]"
            />
          ))}
        </div>
      )}

      {/* 5. Top Broadcast HUD */}
      <div className="relative z-10 px-3 pt-2.5 flex items-center justify-between gap-2 text-[11px] font-bold">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[#FFD06B] tracking-wide whitespace-nowrap">
            {debateDone
              ? 'Hasil Akhir'
              : `Ronde ${Math.min(round + 1, totalRounds)}/${totalRounds}`}
          </span>
          {!debateDone && (
            <span className="inline-flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: totalRounds }, (_, i) => (
                <span
                  key={i}
                  className={`w-2 h-1.5 rounded-full transition-colors ${
                    i < round
                      ? 'bg-[#7CE085]'
                      : i === round
                        ? 'bg-[#FFD06B]'
                        : 'bg-white/25'
                  }`}
                />
              ))}
            </span>
          )}
        </div>
        {streak >= 2 && !debateDone ? (
          <span className="text-[#FFE28C] font-extrabold whitespace-nowrap">
            Unggul ×{streak}
          </span>
        ) : isCrowdRoaring && !debateDone ? (
          <span className="text-[#FFE28C] font-extrabold whitespace-nowrap">
            Sorak Bergemuruh
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-white/85 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF5A4E] animate-pulse" aria-hidden="true" />
            <span>Siaran Langsung</span>
          </span>
        )}
      </div>

      {/* 6. Tug-of-War Momentum Meter */}
      <div className="relative z-10 px-3 pt-2 pb-1">
        <div className="flex items-center justify-between text-[11px] font-extrabold tabular-nums mb-1">
          <span className="text-[#FF9E8E] truncate max-w-[44%]">
            {game.firstName} · {momentum}%
          </span>
          <span className="text-[#93C5FD] truncate max-w-[44%] text-right">
            {rivalMomentum}% · {rivalShortName}
          </span>
        </div>
        <div className="relative h-3 w-full bg-[#101827] border border-[#FFF8E7]/75 rounded-full overflow-hidden flex shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]">
          <div
            className="h-full bg-gradient-to-r from-[#B83224] via-[#DC4C38] to-[#F59E0B] transition-transform duration-500 origin-left"
            style={{
              width: '100%',
              transform: `scaleX(${Math.max(0.04, Math.min(0.96, momentum / 100))})`,
            }}
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#2563EB]/92 pointer-events-none"
            style={{
              clipPath: `inset(0 0 0 ${momentum}%)`,
            }}
          />
          <span
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-1/2 w-[2px] -translate-x-1/2 bg-white/65 pointer-events-none"
          />
          <span
            aria-hidden="true"
            style={{ left: `${momentum}%` }}
            className="debate-divider-spark absolute -top-1 bottom-[-4px] w-2 rounded-full bg-[#FFF7CD] shadow-[0_0_10px_#FFD06B,0_0_18px_#FF7866] pointer-events-none transition-[left] duration-500"
          />
        </div>
      </div>

      {/* Dedicated Quote Band so speech bubbles never cover HUD or VS */}
      <div className="relative z-20 px-3 pt-2 min-h-[34px] flex items-center justify-between gap-2">
        {clash ? (
          <>
            <div
              key={`pbub-${seq}`}
              className={`debate-bubble-in max-w-[48%] rounded-lg px-2 py-1 text-[10px] font-bold leading-tight text-center border shadow-[0_3px_10px_rgba(0,0,0,0.4)] truncate ${
                isPlayerAttacking
                  ? 'bg-[#FFF3CF] text-[#3E2C1E] border-[#E5A93B]'
                  : 'bg-[#2B2133]/92 text-white/90 border-white/25'
              }`}
              title={clash.playerQuote}
            >
              “{clash.playerQuote}”
            </div>
            <div
              key={`rbub-${seq}`}
              className={`debate-bubble-in max-w-[48%] rounded-lg px-2 py-1 text-[10px] font-bold leading-tight text-center border shadow-[0_3px_10px_rgba(0,0,0,0.4)] truncate ${
                isRivalAttacking
                  ? 'bg-[#DBEAFE] text-[#1E3A5F] border-[#3B82F6]'
                  : 'bg-[#2B2133]/92 text-white/90 border-white/25'
              }`}
              title={clash.rivalQuote}
            >
              “{clash.rivalQuote}”
            </div>
          </>
        ) : (
          <div className="w-full text-center text-[10.5px] font-semibold text-white/70">
            {debateDone
              ? 'Pernyataan penutup telah dibacakan'
              : 'Pilih strategi argumen Anda untuk menekan panggung'}
          </div>
        )}
      </div>

      {/* 7. Combatants Arena Row */}
      <div className="relative z-10 px-2 sm:px-4 pt-2 pb-9 min-h-[144px] sm:min-h-[160px] flex items-end justify-between gap-1">
        {/* Player Side */}
        <div className="relative flex flex-col items-center w-[40%] max-w-[140px]">

          <div className={`relative flex flex-col items-center ${playerAnimClass}`}>
            {playerWon && (
              <span
                aria-hidden="true"
                className="absolute -inset-2 rounded-full bg-[#FFD06B]/32 blur-md pointer-events-none"
              />
            )}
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
              size={64}
              animate
              waveTrigger={playerWaveTrigger}
              phaseOffset={0}
            />
            <div className="relative -mt-1 w-20 sm:w-24 h-7 rounded-t-md bg-gradient-to-b from-[#B83224] to-[#6E1A14] border-2 border-[#FFD06B]/90 shadow-[0_3px_0_rgba(0,0,0,0.5)] flex items-center justify-center">
              <span className="text-[10px] font-extrabold text-[#FFFDF7] truncate px-1.5">
                {game.firstName}
              </span>
              <span
                aria-hidden="true"
                className="absolute -top-2.5 right-2.5 w-1.5 h-3 bg-[#CBD5E1] rounded-full rotate-12"
              />
            </div>
          </div>
        </div>

        {/* Center Clash VFX Zone */}
        <div className="relative flex-1 h-28 flex items-center justify-center pointer-events-none">
          {!clash && !debateDone && (
            <div className="flex flex-col items-center gap-0.5 select-none">
              <span className="text-lg sm:text-xl font-extrabold tracking-tight text-[#FFD06B] drop-shadow-[0_2px_6px_rgba(0,0,0,0.85)]">
                VS
              </span>
              <span className="text-[10px] font-bold text-white/65">
                Adu Argumen
              </span>
            </div>
          )}

          {clash && (
            <div key={`vfx-${seq}`} className="relative w-full h-full flex items-center justify-center">
              <span
                aria-hidden="true"
                style={{
                  backgroundColor: clashColor,
                  boxShadow: `0 0 18px ${clashColor}`,
                }}
                className={`absolute w-5 h-5 rounded-full border-2 border-white ${
                  isRivalAttacking ? 'debate-proj-left' : 'debate-proj-right'
                }`}
              />

              <span
                aria-hidden="true"
                className={`debate-clash-ring absolute left-1/2 top-1/2 w-12 h-12 rounded-full border-[3px] ${burstBorder}`}
              />
              {isCrowdRoaring && (
                <span
                  aria-hidden="true"
                  style={{ animationDelay: '90ms' }}
                  className="debate-clash-ring absolute left-1/2 top-1/2 w-16 h-16 rounded-full border-2 border-[#FF7866]"
                />
              )}

              {SPARK_ANGLES.map((deg, idx) => (
                <span
                  key={deg}
                  aria-hidden="true"
                  style={
                    {
                      backgroundColor: idx % 2 === 0 ? '#FFF7CD' : clashColor,
                      '--sp-ang': `${deg}deg`,
                      '--sp-dist': `${(isCrowdRoaring ? 52 : 40) + (idx % 3) * 14}px`,
                    } as CSSProperties
                  }
                  className="debate-spark-particle absolute left-1/2 top-1/2 w-2.5 h-1 rounded-full"
                />
              ))}

              <div className="debate-callout-pop absolute left-1/2 top-1/3 z-40 whitespace-nowrap text-center">
                <div
                  style={{
                    color: isRivalAttacking ? '#93C5FD' : '#FFE28C',
                    textShadow: '0 2px 0 #1A1426, 0 4px 12px rgba(0,0,0,0.9)',
                  }}
                  className="text-sm sm:text-base font-extrabold tracking-tight"
                >
                  {clash.headline}
                </div>
                <div className="text-[11px] font-extrabold tabular-nums text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  {clash.netDelta >= 0 ? `+${clash.netDelta}` : clash.netDelta} Momentum
                </div>
              </div>
            </div>
          )}

          {debateDone && (
            <div className="text-center select-none">
              <div className="text-sm sm:text-base font-extrabold text-[#FFD06B] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                {playerWon ? 'UNGGUL!' : 'KETAT!'}
              </div>
              <div className="text-[11px] font-bold tabular-nums text-white/85">
                {momentum}% – {rivalMomentum}%
              </div>
            </div>
          )}
        </div>

        {/* Rival Side */}
        <div className="relative flex flex-col items-center w-[40%] max-w-[140px]">

          <div className={`relative flex flex-col items-center ${rivalAnimClass}`}>
            <div className="-scale-x-100">
              {(() => {
                const rivalGender = rival?.gender ?? 'male';
                const rivalAge = rival
                  ? getFigureDisplayAge(rival.name, game.year, game.worldMeta?.presidency?.politicians)
                  : Math.min(82, 42 + Math.max(0, game.year - 2026));
                return (
                  <PixelAvatarSprite
                    gender={rivalGender}
                    age={rivalAge}
                    politicalLevel={4}
                    suitColor={rival?.suitColor ?? '#2E5A88'}
                    avatar={pickCharacterAvatarConfig(`rival:${rival?.name ?? 'lawan'}`, rivalGender, 'rival', rivalAge)}
                    seed={`rival:${rival?.name ?? 'lawan'}`}
                    size={64}
                    animate
                    waveTrigger={rivalWaveTrigger}
                    phaseOffset={1.3}
                  />
                );
              })()}
            </div>
            <div className="relative -mt-1 w-20 sm:w-24 h-7 rounded-t-md bg-gradient-to-b from-[#2563EB] to-[#172F66] border-2 border-[#93C5FD]/90 shadow-[0_3px_0_rgba(0,0,0,0.5)] flex items-center justify-center">
              <span className="text-[10px] font-extrabold text-[#FFFDF7] truncate px-1.5">
                {rivalShortName}
              </span>
              <span
                aria-hidden="true"
                className="absolute -top-2.5 left-2.5 w-1.5 h-3 bg-[#CBD5E1] rounded-full -rotate-12"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 8. Floating Dynamic Audience Reactions */}
      {clash && clash.crowdShouts.length > 0 && (
        <div
          key={`shouts-${seq}`}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-7 pointer-events-none z-30"
        >
          {clash.crowdShouts.slice(0, 3).map((text, idx) => (
            <span
              key={idx}
              style={
                {
                  left: shoutPositions[idx % shoutPositions.length],
                  '--cs-delay': `${idx * 110}ms`,
                  color: isRivalAttacking ? '#BFDBFE' : '#FFE28C',
                  textShadow: '0 2px 0 #0C0813, 0 3px 8px rgba(0,0,0,0.85)',
                } as CSSProperties
              }
              className="debate-crowd-shout absolute bottom-0 text-[10px] font-extrabold whitespace-nowrap"
            >
              {text}
            </span>
          ))}
        </div>
      )}

      {/* 9. Dual-Row Reactive Audience Silhouette with Wave, Cheering Hands & Supporter Glowsticks */}
      {/* Back Row (distant hall seating) */}
      <div
        key={`backrow-${seq}-${playerWon ? 'w' : 'i'}`}
        aria-hidden="true"
        className="absolute bottom-3 left-0 right-0 h-5 flex items-end justify-around px-1 pointer-events-none z-[11] opacity-85"
      >
        {CROWD_BACK_ROW.map((idx) => {
          const isLeftSupporter = idx < 9;
          const waveDelay = isRivalAttacking
            ? `${(CROWD_BACK_ROW.length - 1 - idx) * 28}ms`
            : `${idx * 28}ms`;
          const showStick =
            playerWon ||
            (isCrowdRoaring && (isLeftSupporter || idx % 2 === 0)) ||
            (isCrowdExcited && isLeftSupporter && idx % 2 === 0) ||
            (isCrowdTense && !isLeftSupporter && idx % 2 === 0);

          const stickColor = isLeftSupporter
            ? idx % 3 === 0
              ? 'bg-[#FFD06B]'
              : 'bg-[#FF6B57]'
            : 'bg-[#60A5FA]';

          return (
            <span
              key={idx}
              style={{ '--cw-delay': waveDelay } as CSSProperties}
              className={`relative flex flex-col items-center ${
                isCrowdRoaring || isCrowdExcited
                  ? 'debate-crowd-wave'
                  : isCrowdTense
                    ? 'debate-crowd-tense'
                    : 'debate-crowd-idle'
              }`}
            >
              {showStick && (
                <span
                  style={{ '--fw-delay': `${(idx % 5) * 70}ms` } as CSSProperties}
                  className={`debate-flag-wave absolute -top-3 w-1 h-3 rounded-full ${stickColor} shadow-[0_0_6px_currentColor]`}
                />
              )}
              <span
                style={{ height: `${idx % 3 === 0 ? 11 : 9}px` }}
                className="w-3 rounded-t-full bg-[#1C152B]/90"
              />
            </span>
          );
        })}
      </div>

      {/* Foreground Row (larger crisp silhouettes + raised hands) */}
      <div
        key={`frontrow-${seq}-${playerWon ? 'w' : 'i'}`}
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-6 flex items-end justify-around px-1.5 pointer-events-none z-[14]"
      >
        {CROWD_FRONT_ROW.map((idx) => {
          const isLeftHalf = idx < 7;
          const waveDelay = isRivalAttacking
            ? `${(CROWD_FRONT_ROW.length - 1 - idx) * 35}ms`
            : `${idx * 35}ms`;
          const raisedHands =
            playerWon ||
            isCrowdRoaring ||
            (isCrowdExcited && isLeftHalf) ||
            (isCrowdTense && !isLeftHalf && idx % 2 === 0);

          const miniFlag =
            (isCrowdRoaring && idx % 3 === 1) || (playerWon && idx % 2 === 0);

          return (
            <span
              key={idx}
              style={{ '--cw-delay': waveDelay } as CSSProperties}
              className={`relative flex flex-col items-center ${
                isCrowdRoaring || isCrowdExcited
                  ? 'debate-crowd-wave'
                  : isCrowdTense
                    ? 'debate-crowd-tense'
                    : clash
                      ? 'debate-crowd-cheer'
                      : 'debate-crowd-idle'
              }`}
            >
              {raisedHands && (
                <>
                  <span className="absolute -top-2 -left-0.5 w-1 h-2.5 rounded-full bg-[#0C0813] -rotate-20" />
                  <span className="absolute -top-2 -right-0.5 w-1 h-2.5 rounded-full bg-[#0C0813] rotate-20" />
                </>
              )}
              {miniFlag && (
                <span
                  style={{ '--fw-delay': `${(idx % 4) * 65}ms` } as CSSProperties}
                  className={`debate-flag-wave absolute -top-4 ${
                    isLeftHalf ? 'bg-[#C43E2F]' : 'bg-[#FFD06B]'
                  } w-2.5 h-1.5 rounded-[1px] border border-white/60`}
                />
              )}
              <span
                style={{ height: `${idx % 3 === 0 ? 15 : idx % 2 === 0 ? 13 : 11}px` }}
                className="w-4 rounded-t-full bg-[#0C0813] border-t border-white/10"
              />
            </span>
          );
        })}
      </div>

      {/* Camera flash pops during impact / victory */}
      {(clash || playerWon) && (
        <div
          key={`cams-${seq}-${playerWon ? 'w' : 'c'}`}
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none z-20"
        >
          {CAM_FLASH_SPOTS.slice(0, isCrowdRoaring || playerWon ? 6 : 3).map((spot, i) => (
            <span
              key={i}
              style={{
                left: spot.x,
                top: spot.y,
                animationDelay: spot.delay,
              }}
              className="debate-cam-flash absolute w-5 h-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/95 blur-[2px]"
            />
          ))}
        </div>
      )}
    </div>
  );
}
