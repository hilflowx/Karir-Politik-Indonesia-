import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  GraduationCap,
  Megaphone,
  Radio,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { PublicActionCategory, PublicActionDef } from '../data/social';
import type { GameState } from '../types/game';
import type { SoundKind } from '../lib/sound';
import { PixelAvatarSprite } from './PixelStage';

export type PublicActionOutcome = 'damai_viral' | 'berhasil' | 'memanas';

export interface PublicActionDeltaItem {
  label: string;
  text: string;
  positive: boolean;
}

interface PublicActionSceneModalProps {
  open: boolean;
  game: GameState;
  action: PublicActionDef | null;
  outcome: PublicActionOutcome;
  summary: string;
  deltas: PublicActionDeltaItem[];
  onSound?: (kind: SoundKind) => void;
  onClose: () => void;
}

interface FloatingEffect {
  id: number;
  text: string;
  xPct: number;
  rotDeg: number;
}

interface RingEffect {
  id: number;
  color: string;
}

const SLOGANS_BY_CATEGORY: Record<PublicActionCategory, string[]> = {
  mahasiswa: [
    'HIDUP MAHASISWA!',
    'KAWAL KEBIJAKAN!',
    'SUARA RAKYAT!',
    'PENDIDIKAN ADIL!',
    'REFORMASI!',
  ],
  kritik: [
    'BUKA DATA!',
    'TRANSPARANSI!',
    'SOROTAN PUBLIK!',
    'EVALUASI KEBIJAKAN!',
    'OPINI VIRAL!',
  ],
  aksi_sipil: [
    'SOLIDARITAS!',
    'GERAK BERSAMA!',
    'KAWAL BERSAMA!',
    'ASPIRASI WARGA!',
    'GOTONG ROYONG!',
  ],
};

const PLACARD_WORDS: Record<PublicActionCategory, string[]> = {
  mahasiswa: ['UKT', 'RUU', 'AKSI', 'ADIL'],
  kritik: ['DATA', 'OPINI', 'AUDIT', 'SUARA'],
  aksi_sipil: ['WARGA', 'PEDULI', 'BERSAMA', 'DAMAI'],
};

const SPARK_SEEDS = [
  { left: 10, drift: -18, delay: 0, dur: 2.0, color: '#FFD06B' },
  { left: 22, drift: 14, delay: 0.35, dur: 1.8, color: '#7BE082' },
  { left: 36, drift: -10, delay: 0.65, dur: 2.1, color: '#FFFFFF' },
  { left: 50, drift: 18, delay: 0.15, dur: 1.7, color: '#FFD06B' },
  { left: 64, drift: -16, delay: 0.5, dur: 2.2, color: '#7BE082' },
  { left: 78, drift: 12, delay: 0.25, dur: 1.9, color: '#FF9E92' },
  { left: 88, drift: -14, delay: 0.8, dur: 2.0, color: '#FFD06B' },
  { left: 42, drift: 22, delay: 0.9, dur: 1.85, color: '#8AC8FA' },
];

const CROWD_FIGURES = [
  { left: 6, height: 42, shirt: '#3B82F6', delay: 0.0, dur: 1.15, placardIdx: 0 },
  { left: 14, height: 48, shirt: '#D97706', delay: 0.18, dur: 1.32, placardIdx: -1 },
  { left: 22, height: 44, shirt: '#10B981', delay: 0.08, dur: 1.22, placardIdx: 1 },
  { left: 30, height: 50, shirt: '#B83224', delay: 0.26, dur: 1.28, placardIdx: -1 },
  { left: 70, height: 46, shirt: '#255D88', delay: 0.12, dur: 1.25, placardIdx: -1 },
  { left: 78, height: 51, shirt: '#E5A93B', delay: 0.22, dur: 1.18, placardIdx: 2 },
  { left: 86, height: 43, shirt: '#6366F1', delay: 0.05, dur: 1.34, placardIdx: -1 },
  { left: 93, height: 47, shirt: '#B83224', delay: 0.3, dur: 1.2, placardIdx: 3 },
];

export function PublicActionSceneModal({
  open,
  game,
  action,
  outcome,
  summary,
  deltas,
  onSound,
  onClose,
}: PublicActionSceneModalProps) {
  const [phase, setPhase] = useState<'rally' | 'result'>('rally');
  const [momentum, setMomentum] = useState(14);
  const [tapCount, setTapCount] = useState(0);
  const [bumpKey, setBumpKey] = useState(0);
  const [crowdJumpKey, setCrowdJumpKey] = useState(0);
  const [slogans, setSlogans] = useState<FloatingEffect[]>([]);
  const [rings, setRings] = useState<RingEffect[]>([]);
  const [flashes, setFlashes] = useState<{ id: number; left: number; top: number }[]>([]);
  const idRef = useRef(1);
  const playedRevealRef = useRef(false);
  const revealTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open || !action) return;
    setPhase('rally');
    setMomentum(14);
    setTapCount(0);
    setBumpKey(0);
    setCrowdJumpKey(0);
    setSlogans([]);
    setRings([]);
    setFlashes([]);
    playedRevealRef.current = false;
    return () => {
      if (revealTimerRef.current) {
        window.clearTimeout(revealTimerRef.current);
        revealTimerRef.current = null;
      }
    };
  }, [open, action?.id]);

  useEffect(() => {
    if (!open || phase !== 'result' || playedRevealRef.current) return;
    playedRevealRef.current = true;
    onSound?.(outcome === 'memanas' ? 'warn' : 'good');
  }, [open, phase, outcome, onSound]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !action) return null;

  const category = action.category;
  const isResult = phase === 'result';

  const stageGradient =
    category === 'mahasiswa'
      ? 'linear-gradient(180deg, #271E36 0%, #5B2E2B 52%, #C97D38 100%)'
      : category === 'kritik'
        ? 'linear-gradient(180deg, #101B2D 0%, #1F3B5C 58%, #345A7C 100%)'
        : 'linear-gradient(180deg, #17342E 0%, #265947 56%, #B4914A 100%)';

  const primaryBtnLabel =
    category === 'mahasiswa'
      ? 'Orasi Sekarang!'
      : category === 'kritik'
        ? 'Gaungkan Kritik!'
        : 'Ajak Warga!';

  const categoryBadgeLabel =
    category === 'mahasiswa'
      ? 'Aksi Kampus & Jalanan'
      : category === 'kritik'
        ? 'Sorotan & Kritik Kebijakan'
        : 'Gerakan Masyarakat Sipil';

  const CategoryIcon =
    category === 'mahasiswa' ? GraduationCap : category === 'kritik' ? Radio : Users;

  const outcomeMeta =
    outcome === 'damai_viral'
      ? {
          title: 'Viral & Damai',
          subtitle: 'Pesan publik menggema luas tanpa kericuhan.',
          accent: '#7CE085',
          titleClass: 'text-[#2F7536] dark:text-[#7CE085]',
          Icon: Sparkles,
        }
      : outcome === 'memanas'
        ? {
            title: 'Situasi Memanas',
            subtitle: 'Aksi mendapat perhatian besar disertai sorotan & gesekan.',
            accent: '#FF7866',
            titleClass: 'text-[#B83224] dark:text-[#FF9E92]',
            Icon: AlertTriangle,
          }
        : {
            title: 'Tertib & Terdengar',
            subtitle: 'Aspirasi tersampaikan dengan rapi dan bermartabat.',
            accent: '#8AC8FA',
            titleClass: 'text-[#255D88] dark:text-[#8AC8FA]',
            Icon: CheckCircle2,
          };

  const triggerPulse = () => {
    if (phase === 'result') return;
    const nextId = idRef.current++;
    const nextTap = tapCount + 1;
    const nextMomentum = Math.min(100, momentum + 29);

    const list = SLOGANS_BY_CATEGORY[category];
    const sloganText = list[(nextTap - 1) % list.length];
    const xPct = 28 + ((nextTap * 23) % 44);
    const rotDeg = ((nextTap % 2 === 0 ? 1 : -1) * (3 + (nextTap % 4)));

    setTapCount(nextTap);
    setMomentum(nextMomentum);
    setBumpKey((k) => k + 1);
    setCrowdJumpKey((k) => k + 1);
    onSound?.('click');

    setSlogans((prev) => [...prev.slice(-3), { id: nextId, text: sloganText, xPct, rotDeg }]);
    setRings((prev) => [
      ...prev.slice(-2),
      {
        id: nextId,
        color:
          category === 'mahasiswa'
            ? '#FFD06B'
            : category === 'kritik'
              ? '#8AC8FA'
              : '#7CE085',
      },
    ]);

    if (category === 'kritik' || nextTap % 2 === 0) {
      setFlashes((prev) => [
        ...prev.slice(-2),
        {
          id: nextId,
          left: 16 + ((nextTap * 29) % 68),
          top: 18 + ((nextTap * 19) % 34),
        },
      ]);
    }

    if (nextMomentum >= 100) {
      if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = window.setTimeout(() => {
        setPhase('result');
      }, 420);
    }
  };

  const skipToResult = () => {
    if (revealTimerRef.current) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    setMomentum(100);
    setPhase('result');
  };

  const placards = PLACARD_WORDS[category];
  const OutcomeIcon = outcomeMeta.Icon;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Aksi Publik: ${action.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-center-pop px-card w-full max-w-lg overflow-hidden bg-[#FFFDF7] dark:bg-[#272133]">
        {/* Header bar */}
        <div className="flex items-start justify-between gap-2.5 px-4 py-3 border-b-2 border-[#3E2C1E]/18 dark:border-white/12">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#6C5440] dark:text-[#CFC3E0]">
              <CategoryIcon className="w-3.5 h-3.5 shrink-0 text-[#B83224] dark:text-[#FFD06B]" />
              <span className="truncate">{categoryBadgeLabel}</span>
            </div>
            <h3 className="text-sm sm:text-base font-extrabold leading-snug text-[#1C130C] dark:text-white truncate">
              {action.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup adegan aksi publik"
            className="px-btn p-1.5 bg-[#FFFBF0] dark:bg-[#352C44] text-[#1C130C] dark:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Animated Stage */}
        <div
          key={isResult && outcome === 'memanas' ? 'result-shake' : `stage-${bumpKey}`}
          className={`relative h-[230px] sm:h-[256px] w-full overflow-hidden select-none ${
            isResult && outcome === 'memanas'
              ? 'px-scene-shake'
              : bumpKey > 0
                ? 'px-scene-bump'
                : ''
          }`}
          style={{ background: stageGradient }}
        >
          {/* Ambient glow layer */}
          {isResult && outcome === 'memanas' && (
            <div className="absolute inset-0 pointer-events-none px-siren-flash z-10" />
          )}
          {isResult && outcome === 'damai_viral' && (
            <div
              className="absolute inset-0 pointer-events-none z-10"
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, rgba(255, 208, 107, 0.34), rgba(123, 224, 130, 0.14) 55%, transparent 78%)',
              }}
            />
          )}

          {/* Subtle pixel grid texture */}
          <div
            className="absolute inset-0 opacity-[0.07] pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(to right, #FFFFFF 1px, transparent 1px), linear-gradient(to bottom, #FFFFFF 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          />

          {/* Background Architecture Silhouette */}
          {category === 'mahasiswa' && (
            <div className="absolute bottom-[40px] left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none opacity-45">
              {/* DPR/Parliament style dome */}
              <div className="w-28 h-10 rounded-t-full bg-[#1C130C] border-t-2 border-[#FFD06B]/40" />
              <div className="w-44 h-14 bg-[#1C130C] flex items-end justify-around px-3">
                {[0, 1, 2, 3, 4, 5].map((col) => (
                  <div key={col} className="w-3 h-11 bg-[#2D213A]" />
                ))}
              </div>
              <div className="w-56 h-3 bg-[#150E09]" />
            </div>
          )}

          {category === 'kritik' && (
            <div className="absolute bottom-[40px] left-1/2 -translate-x-1/2 flex items-end gap-4 pointer-events-none opacity-40">
              <div className="w-14 h-20 bg-[#0D1522] border-t border-white/20" />
              <div className="w-20 h-28 bg-[#0A111D] border-t border-[#8AC8FA]/40 flex flex-col items-center pt-2 gap-1.5">
                <div className="w-12 h-2 bg-[#8AC8FA]/50" />
                <div className="w-12 h-2 bg-[#FFD06B]/35" />
                <div className="w-8 h-2 bg-white/25" />
              </div>
              <div className="w-16 h-16 bg-[#0D1522] border-t border-white/20" />
            </div>
          )}

          {category === 'aksi_sipil' && (
            <div className="absolute bottom-[40px] left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none opacity-40">
              <div className="w-2.5 h-16 bg-[#0E241E]" />
              <div className="w-20 h-8 bg-[#0E241E] rounded-t-sm" />
              <div className="w-56 h-3 bg-[#091814]" />
            </div>
          )}

          {/* Rising celebration / solidarity sparks */}
          {(category === 'aksi_sipil' || (isResult && outcome === 'damai_viral') || momentum >= 70) && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
              {SPARK_SEEDS.map((sp, i) => (
                <span
                  key={i}
                  className="px-spark-rise absolute bottom-8 w-2 h-2 rounded-[2px]"
                  style={
                    {
                      left: `${sp.left}%`,
                      backgroundColor: sp.color,
                      '--pk-drift': `${sp.drift}px`,
                      '--pk-delay': `${sp.delay}s`,
                      '--pk-dur': `${sp.dur}s`,
                    } as CSSProperties
                  }
                />
              ))}
            </div>
          )}

          {/* Camera / media flashes */}
          {flashes.map((f) => (
            <div
              key={f.id}
              className="px-cam-flash absolute z-20 pointer-events-none -translate-x-1/2 -translate-y-1/2"
              style={{ left: `${f.left}%`, top: `${f.top}%` }}
            >
              <div className="w-16 h-16 rounded-full bg-white/90 blur-[2px] flex items-center justify-center">
                <Camera className="w-5 h-5 text-[#1C130C]/50" />
              </div>
            </div>
          ))}

          {/* Expanding sound / broadcast pulse rings */}
          {rings.map((ring) => (
            <div
              key={ring.id}
              className="px-sound-ring absolute left-1/2 top-[52%] w-24 h-24 rounded-full pointer-events-none z-10"
              style={{
                border: `3px solid ${ring.color}`,
                boxShadow: `0 0 18px ${ring.color}`,
              }}
            />
          ))}

          {/* Crowd silhouettes with bouncing motion & waving placards */}
          <div className="absolute inset-x-0 bottom-[26px] h-20 pointer-events-none z-10">
            {CROWD_FIGURES.map((fig, idx) => (
              <div
                key={`${idx}-${crowdJumpKey}`}
                className={`absolute bottom-0 flex flex-col items-center ${
                  crowdJumpKey > 0 ? 'px-crowd-jump' : 'px-crowd-bounce'
                }`}
                style={
                  {
                    left: `${fig.left}%`,
                    transform: 'translateX(-50%)',
                    '--cb-delay': `${fig.delay}s`,
                    '--cb-dur': `${fig.dur}s`,
                  } as CSSProperties
                }
              >
                {fig.placardIdx >= 0 && (
                  <div
                    className="px-banner-wave mb-0.5 flex flex-col items-center"
                    style={{ '--bw-delay': `${idx * 0.2}s` } as CSSProperties}
                  >
                    <div className="px-1.5 py-0.5 bg-[#FFFDF7] border border-[#1C130C] text-[9px] font-black text-[#1C130C] shadow-xs whitespace-nowrap leading-none">
                      {placards[fig.placardIdx]}
                    </div>
                    <div className="w-[2px] h-3.5 bg-[#3E2C1E]" />
                  </div>
                )}
                <div className="w-4 h-4 rounded-full bg-[#1C130C] border border-white/25" />
                <div
                  className="w-6 rounded-t-[4px] border border-[#1C130C]/60"
                  style={{ height: `${Math.round(fig.height * 0.56)}px`, backgroundColor: fig.shirt }}
                />
              </div>
            ))}
          </div>

          {/* Center Foreground: Player's actual Pixel Avatar + Banner / Podium */}
          <div className="absolute bottom-[20px] left-1/2 -translate-x-1/2 flex flex-col items-center z-20 pointer-events-none">
            <div className="relative flex items-end justify-center">
              {category !== 'kritik' && (
                <div
                  className="px-banner-wave mr-[-6px] mb-10 flex flex-col items-center"
                  style={{ '--bw-delay': '0.1s' } as CSSProperties}
                >
                  <div className="px-2 py-1 bg-[#B83224] border-2 border-[#FFFDF7] text-[9px] font-black text-white shadow-sm whitespace-nowrap tracking-wide">
                    {category === 'mahasiswa' ? 'SUARA KAMPUS' : 'AKSI DAMAI'}
                  </div>
                  <div className="w-[3px] h-11 bg-[#FFE3A6] border border-[#3E2C1E]" />
                </div>
              )}

              <div
                className={crowdJumpKey > 0 ? 'px-crowd-jump' : ''}
                key={`hero-${crowdJumpKey}`}
                style={{ '--cb-delay': '0s' } as CSSProperties}
              >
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
                  variant="full"
                  size={108}
                  animate
                  waveTrigger={tapCount}
                />
              </div>

              {category === 'kritik' && (
                <div className="ml-[-8px] mb-12 w-7 h-7 rounded-full bg-[#FFD06B] border-2 border-[#1C130C] flex items-center justify-center shadow-sm px-icon-pop">
                  <Megaphone className="w-3.5 h-3.5 text-[#1C130C]" />
                </div>
              )}
            </div>
            {/* Wooden platform / street curb */}
            <div className="w-28 h-2.5 rounded-sm bg-[#3E2C1E] border border-[#FFD06B]/60 shadow-md" />
          </div>

          {/* Ground asphalt / plaza strip */}
          <div className="absolute inset-x-0 bottom-0 h-[28px] bg-[#1C1612] border-t-2 border-white/15 z-10 flex items-center justify-between px-3">
            <span className="text-[10px] font-bold text-[#FFE3A6] truncate">
              {game.firstName} {game.dynastyName} · {game.age} thn
            </span>
            <span className="px-num text-[10px] font-bold text-white/85 shrink-0">
              {isResult ? outcomeMeta.title : `Momentum ${momentum}%`}
            </span>
          </div>

          {/* Floating slogans spawned on every tap */}
          {slogans.map((sl) => (
            <div
              key={sl.id}
              className="px-slogan-pop absolute top-[22%] z-30 pointer-events-none px-2.5 py-1 bg-[#FFFDF7] text-[#1C130C] border-2 border-[#1C130C] shadow-[2px_2px_0px_#1C130C] text-[11px] font-black tracking-wide whitespace-nowrap"
              style={
                {
                  left: `${sl.xPct}%`,
                  '--sl-rot': `${sl.rotDeg}deg`,
                } as CSSProperties
              }
            >
              {sl.text}
            </div>
          ))}
        </div>

        {/* Lower Interactive Controls / Outcome Reveal */}
        <div className="p-4 space-y-3.5">
          {!isResult ? (
            <>
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#4A3525] dark:text-[#E3DAF0]">
                    Gelombang Aspirasi
                  </span>
                  <span className="px-num font-extrabold text-[#B83224] dark:text-[#FFD06B]">
                    {momentum}%
                  </span>
                </div>
                <div className="h-3 w-full rounded-full bg-[#EFE2C5] dark:bg-[#1A1622] border border-[#3E2C1E]/25 dark:border-white/15 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-200 px-bar-fill"
                    style={{
                      width: `${momentum}%`,
                      backgroundColor:
                        category === 'mahasiswa'
                          ? '#B83224'
                          : category === 'kritik'
                            ? '#255D88'
                            : '#2F7536',
                    }}
                  />
                </div>
                <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] leading-snug">
                  Ketuk tombol untuk menggerakkan massa dan menguatkan gema tuntutan Anda.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={momentum >= 100}
                  onClick={triggerPulse}
                  className="px-btn-primary flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-extrabold min-h-[44px] cursor-pointer disabled:opacity-65"
                >
                  <Megaphone className="w-4 h-4 shrink-0" />
                  <span>{momentum >= 100 ? 'Menyimpulkan Hasil...' : primaryBtnLabel}</span>
                </button>
                <button
                  type="button"
                  onClick={skipToResult}
                  className="px-btn px-3 py-2.5 text-xs font-bold bg-[#FFFBF0] dark:bg-[#352C44] text-[#4A3525] dark:text-[#E3DAF0] min-h-[44px] cursor-pointer shrink-0 whitespace-nowrap"
                >
                  Lihat Hasil
                </button>
              </div>
            </>
          ) : (
            <div className="px-panel-in space-y-3">
              <div className="flex items-start gap-2.5 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/12">
                <div
                  className="w-9 h-9 rounded-lg border-2 border-[#3E2C1E] dark:border-white/25 flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${outcomeMeta.accent}33` }}
                >
                  <OutcomeIcon className={`w-5 h-5 ${outcomeMeta.titleClass}`} />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className={`text-sm sm:text-base font-extrabold leading-tight ${outcomeMeta.titleClass}`}>
                    {outcomeMeta.title}
                  </div>
                  <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] leading-snug">
                    {outcomeMeta.subtitle}
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-[13px] text-[#1C130C] dark:text-[#F4EEFF] leading-relaxed">
                {summary}
              </p>

              {deltas.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {deltas.map((d) => (
                    <div
                      key={d.label}
                      className="px-bento-tile px-2.5 py-2 space-y-0.5"
                    >
                      <div className="text-[10.5px] font-semibold text-[#6C5440] dark:text-[#CFC3E0] truncate">
                        {d.label}
                      </div>
                      <div
                        className={`px-num text-xs sm:text-sm font-extrabold ${
                          d.positive
                            ? 'text-[#2F7536] dark:text-[#7CE085]'
                            : 'text-[#B83224] dark:text-[#FF9E92]'
                        }`}
                      >
                        {d.text}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                className="px-btn-primary w-full px-4 py-2.5 text-sm font-extrabold min-h-[44px] cursor-pointer"
              >
                Selesai &amp; Kembali
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
