import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';

interface FxLayerProps {
  /** Lift Back-to-top button cleanly above the bottom dock while in active gameplay. */
  hasBottomDock?: boolean;
  /** Hide floating Back-to-top button on screens with bottom footer bars (e.g. CharacterCreator). */
  hideBackToTop?: boolean;
  /** Changing this key refreshes scroll-reveal observation when switching screen/tab. */
  routeKey?: string;
  /** Lite mode disables custom cursor, card spotlight hover, and decorative motion. */
  liteMode?: boolean;
}

/**
 * Lightweight, zero-dependency interactive effects layer.
 */
export function FxLayer({
  hasBottomDock = false,
  hideBackToTop = false,
  routeKey,
  liteMode = false,
}: FxLayerProps) {
  const [showTop, setShowTop] = useState(false);
  const [isPointerFine, setIsPointerFine] = useState(false);
  const cursorRingRef = useRef<HTMLDivElement | null>(null);
  const cursorDotRef = useRef<HTMLDivElement | null>(null);

  // Detect reduced motion & fine desktop pointer
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

    const sync = () => {
      setIsPointerFine(!liteMode && pointerQuery.matches && !motionQuery.matches);
    };
    sync();

    pointerQuery.addEventListener?.('change', sync);
    motionQuery.addEventListener?.('change', sync);
    return () => {
      pointerQuery.removeEventListener?.('change', sync);
      motionQuery.removeEventListener?.('change', sync);
    };
  }, [liteMode]);

  // Sticky header scroll elevation + Back-to-top button visibility
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => {
      const y = window.scrollY;
      setShowTop(y > 260);
      document.body.classList.toggle('fx-scrolled', y > 12);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.body.classList.remove('fx-scrolled');
    };
  }, [routeKey]);

  // Keep all cards immediately visible without scroll-hide delays
  useEffect(() => {
    const waiting = document.querySelectorAll('.fx-reveal-wait');
    waiting.forEach((node) => {
      node.classList.remove('fx-reveal-wait');
      node.classList.add('fx-reveal-in');
    });
  }, [routeKey]);

  // Desktop pointer effects: Custom cursor, Spotlight card, Tilt card & Magnetic buttons
  useEffect(() => {
    if (!isPointerFine || typeof window === 'undefined') return;

    document.body.classList.add('fx-custom-cursor-active');
    let activeCard: HTMLElement | null = null;
    let activeMagnet: HTMLElement | null = null;
    let ringX = -100;
    let ringY = -100;
    let targetX = -100;
    let targetY = -100;
    let rafId = 0;

    const resetCard = (el: HTMLElement | null) => {
      if (!el) return;
      el.classList.remove('fx-tilting');
      el.style.removeProperty('--fx-rx');
      el.style.removeProperty('--fx-ry');
    };

    const resetMagnet = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty('--fx-mx');
      el.style.removeProperty('--fx-my');
      el.classList.remove('fx-magnet-active');
    };

    const animateRing = () => {
      ringX += (targetX - ringX) * 0.22;
      ringY += (targetY - ringY) * 0.22;
      if (cursorRingRef.current) {
        cursorRingRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0)`;
      }
      rafId = window.requestAnimationFrame(animateRing);
    };
    rafId = window.requestAnimationFrame(animateRing);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;

      const target = e.target as HTMLElement | null;
      const interactive = target?.closest('button, a, [role="button"], input, select, textarea');
      cursorRingRef.current?.classList.toggle('fx-cursor-hover', Boolean(interactive));
      cursorRingRef.current?.classList.add('fx-cursor-visible');
      cursorDotRef.current?.classList.add('fx-cursor-visible');

      // Spotlight hover only (no jumping buttons or dizzying 3D tilt)
      const card = target?.closest('.px-card') as HTMLElement | null;
      if (card !== activeCard) {
        resetCard(activeCard);
        activeCard = card;
      }
      if (card) {
        const cr = card.getBoundingClientRect();
        card.style.setProperty('--fx-x', `${e.clientX - cr.left}px`);
        card.style.setProperty('--fx-y', `${e.clientY - cr.top}px`);
      }
    };

    const onDown = () => {
      cursorRingRef.current?.classList.add('fx-cursor-down');
    };
    const onUp = () => {
      cursorRingRef.current?.classList.remove('fx-cursor-down');
    };
    const onLeave = () => {
      cursorRingRef.current?.classList.remove('fx-cursor-visible');
      cursorDotRef.current?.classList.remove('fx-cursor-visible');
      resetCard(activeCard);
      resetMagnet(activeMagnet);
      activeCard = null;
      activeMagnet = null;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      document.body.classList.remove('fx-custom-cursor-active');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      resetCard(activeCard);
      resetMagnet(activeMagnet);
    };
  }, [isPointerFine]);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Back to Top floating button (bottom-left so it never collides with +1 THN) */}
      {!hideBackToTop && (
        <div
          className={`fixed inset-x-0 z-40 pointer-events-none flex justify-center sm:px-4 transition-all duration-200 ${
            hasBottomDock ? 'fab-above-dock' : 'bottom-5'
          }`}
        >
          <div className="w-full sm:max-w-2xl lg:max-w-3xl flex justify-start px-2.5 sm:px-1">
            <button
              type="button"
              data-fx-magnet="true"
              onClick={handleBackToTop}
              aria-label="Kembali ke atas"
              title="Kembali ke atas"
              tabIndex={showTop ? 0 : -1}
              className={`px-btn bg-[#FFFDF7]/92 dark:bg-[#272133]/92 backdrop-blur-sm text-[#1C130C] dark:text-[#FFD06B] w-9 h-9 rounded-xl shadow-md flex items-center justify-center cursor-pointer transition-all duration-200 ${
                showTop
                  ? 'pointer-events-auto opacity-85 hover:opacity-100 translate-y-0'
                  : 'pointer-events-none opacity-0 translate-y-3'
              }`}
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Custom cursor (desktop pointer only) */}
      {isPointerFine && (
        <>
          <div ref={cursorRingRef} className="fx-cursor-ring" aria-hidden="true" />
          <div ref={cursorDotRef} className="fx-cursor-dot" aria-hidden="true" />
        </>
      )}
    </>
  );
}
