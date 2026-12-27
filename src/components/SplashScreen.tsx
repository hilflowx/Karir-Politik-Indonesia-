import { useEffect, useState } from 'react';
import bgPalaceHd from '../assets/backgrounds/bg_palace.webp';
import { SealEmblem } from './SealEmblem';

interface SplashScreenProps {
  onFinish: () => void;
  liteMode?: boolean;
}

const LOADING_PHASES = [
  'Menyiapkan Nusantara...',
  'Menyusun Peta & Lembaga...',
  'Memasuki Halaman Menu...',
];

export function SplashScreen({ onFinish, liteMode = false }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const totalMs = liteMode || prefersReduced ? 650 : 2500;
    const fadeMs = liteMode || prefersReduced ? 200 : 420;
    const start = performance.now();
    let rafId = 0;
    let finishTimer = 0;
    let done = false;

    const tick = (now: number) => {
      if (done) return;
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / totalMs);
      // Smooth ease-out curve so loading bar moves organically
      const eased = 1 - Math.pow(1 - ratio, 2.1);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        done = true;
        setExiting(true);
        finishTimer = window.setTimeout(onFinish, fadeMs);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      done = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(finishTimer);
    };
  }, [liteMode, onFinish]);

  const handleSkip = () => {
    if (exiting) return;
    setProgress(100);
    setExiting(true);
    window.setTimeout(onFinish, 220);
  };

  const phaseText =
    progress < 38
      ? LOADING_PHASES[0]
      : progress < 78
        ? LOADING_PHASES[1]
        : LOADING_PHASES[2];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat Karier Politik Indonesia"
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center overflow-hidden bg-[#1D120D] transition-all duration-400 ease-out ${
        exiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Game-matched atmospheric palace background with slow Ken Burns motion */}
      <img
        src={bgPalaceHd}
        alt=""
        draggable={false}
        className={`absolute inset-0 w-full h-full object-cover object-center pixelated select-none ${
          liteMode ? 'scale-100' : 'splash-kenburns'
        }`}
      />

      {/* Rich Nusantara cream-crimson-gold / deep twilight atmospheric scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#2A1410]/72 via-[#3A1B14]/62 to-[#1C100C]/88 dark:from-[#120D1A]/82 dark:via-[#1F1526]/72 dark:to-[#0C0912]/94"
      />
      {/* Subtle warm radial glow behind the Garuda emblem */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(233,176,60,0.32),rgba(184,50,36,0.12)_38%,transparent_68%)]"
      />

      {/* Centerpiece Logo & Title */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 w-full max-w-sm">
        <div className="relative flex items-center justify-center mb-4">
          {/* Concentric pulsing emblem halo */}
          {!liteMode && (
            <div
              aria-hidden="true"
              className="splash-halo-ring absolute w-40 h-40 sm:w-48 sm:h-48 rounded-full border border-[#FFD66B]/45 bg-[#E9B03C]/10"
            />
          )}
          <div className="relative drop-shadow-[0_10px_28px_rgba(0,0,0,0.55)]">
            <SealEmblem
              className="w-32 h-32 sm:w-40 sm:h-40"
              animated={!liteMode}
            />
          </div>
        </div>

        <div className="splash-fade-up space-y-1.5" style={{ animationDelay: '160ms' }}>
          <div className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#FFD66B]">
            Simulasi Kenegaraan
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#FFFDF7] tracking-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
            Karier Politik Indonesia
          </h1>
          <p className="text-xs sm:text-sm text-[#F5E7CE]/90 font-medium">
            Dari Rakyat Menuju Panggung Nasional
          </p>
        </div>

        {/* Animated loading progress bar */}
        <div
          className="splash-fade-up w-full max-w-[260px] mt-8 space-y-2"
          style={{ animationDelay: '300ms' }}
        >
          <div className="relative h-2.5 w-full rounded-full bg-[#FFFDF7]/18 border border-[#FFD66B]/40 overflow-hidden backdrop-blur-xs">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#B83224] via-[#E5A93B] to-[#FFE799] transition-[width] duration-100 ease-linear relative overflow-hidden"
              style={{ width: `${progress}%` }}
            >
              <span
                aria-hidden="true"
                className="splash-bar-shimmer absolute inset-y-0 w-12 bg-white/45 blur-[2px]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] font-semibold text-[#F5E7CE]/90 px-0.5">
            <span className="truncate">{phaseText}</span>
            <span className="px-num text-[#FFD66B] shrink-0">{progress}%</span>
          </div>
        </div>
      </div>

      {/* Skip control (bottom right, subtle and accessible) */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-5 z-20 px-3.5 py-2 rounded-lg text-xs font-bold text-[#FFF8E3]/90 hover:text-white bg-[#1C100C]/45 hover:bg-[#1C100C]/65 border border-[#FFD66B]/35 backdrop-blur-xs transition-colors cursor-pointer min-h-[38px]"
      >
        Lewati
      </button>
    </div>
  );
}
