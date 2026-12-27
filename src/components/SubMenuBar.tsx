import { type ComponentType, useCallback, useLayoutEffect, useRef, useState } from 'react';

export interface SubMenuItem<T extends string> {
  id: T;
  label: string;
  icon?: ComponentType<{ className?: string }>;
  badge?: string | number;
}

interface PrimaryTabBarProps<T extends string> {
  items: SubMenuItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  ariaLabel: string;
  sticky?: boolean;
}

/**
 * Level-1 horizontal single-row swipeable navigation strip.
 * Keeps every tab on a single line across 360px phones and desktop viewports
 * without wrapping onto multiple stacked rows.
 */
export function PrimaryTabBar<T extends string>({
  items,
  activeId,
  onSelect,
  ariaLabel,
  sticky = false,
}: PrimaryTabBarProps<T>) {
  return (
    <div
      className={`flex flex-nowrap items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar pb-0.5 px-tab-strip ${
        sticky ? 'px-sticky-tabs' : ''
      }`}
      role="tablist"
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(item.id)}
            className={`group px-2.5 sm:px-3.5 py-2 rounded-lg text-[11.5px] sm:text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[40px] sm:min-h-[42px] transition-all duration-150 active:scale-[0.97] cursor-pointer border ${
              active
                ? 'bg-[#B83224] text-white border-[#3E2C1E] shadow-[2px_2px_0px_var(--px-shadow)] dark:bg-[#B83224] dark:text-white dark:border-[#FFD06B]/70'
                : 'bg-[#FFFDF7] dark:bg-[#272133] text-[#3B2A1E] dark:text-[#E3DAF0] border-[#3E2C1E]/18 dark:border-white/12 hover:bg-[#EFE2C5]/75 dark:hover:bg-[#352C44] hover:border-[#3E2C1E]/35 dark:hover:border-white/25'
            }`}
          >
            {Icon && (
              <Icon
                key={active ? `${item.id}-on` : `${item.id}-off`}
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                  active ? 'px-icon-pop' : 'group-hover:scale-110'
                }`}
              />
            )}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={`px-num text-[10.5px] sm:text-[11px] font-bold leading-none ${
                  active ? 'text-white/90' : 'text-[#6C5440] dark:text-[#CFC3E0]'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface UnderlineSubTabBarProps<T extends string> {
  items: SubMenuItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  ariaLabel: string;
  compact?: boolean;
}

/**
 * Level-2 clean underline sub-tab navigation with smooth sliding bottom indicator.
 */
export function UnderlineSubTabBar<T extends string>({
  items,
  activeId,
  onSelect,
  ariaLabel,
  compact = false,
}: UnderlineSubTabBarProps<T>) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const btnRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const measure = useCallback(() => {
    const activeBtn = btnRefs.current[activeId];
    if (!activeBtn) return;
    setIndicator({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      ready: true,
    });
  }, [activeId]);

  useLayoutEffect(() => {
    measure();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => measure());
    ro.observe(container);
    return () => ro.disconnect();
  }, [measure, items.length]);

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-nowrap items-center ${compact ? 'gap-3 sm:gap-4' : 'gap-3.5 sm:gap-5'} border-b border-[#3E2C1E]/18 dark:border-white/15 px-0.5 sm:px-1 overflow-x-auto no-scrollbar`}
      role="tablist"
      aria-label={ariaLabel}
    >
      {items.map((item) => {
        const Icon = item.icon;
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            ref={(el) => {
              btnRefs.current[item.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(item.id)}
            className={`group relative whitespace-nowrap shrink-0 inline-flex items-center gap-1 sm:gap-1.5 transition-colors duration-150 active:scale-[0.97] cursor-pointer ${
              compact ? 'py-2 text-[11.5px] font-bold min-h-[36px]' : 'py-2 sm:py-2.5 text-xs font-bold min-h-[40px] sm:min-h-[42px]'
            } ${
              active
                ? 'text-[#B83224] dark:text-[#FFD06B]'
                : 'text-[#5A4231] dark:text-[#CFC3E0] hover:text-[#1C130C] dark:hover:text-white'
            }`}
          >
            {Icon && (
              <Icon
                key={active ? `${item.id}-on` : `${item.id}-off`}
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 ${
                  active ? 'px-icon-pop' : 'group-hover:scale-110'
                }`}
              />
            )}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span
                className={`px-num text-[10.5px] sm:text-[11px] font-semibold leading-none ${
                  active
                    ? 'text-[#B83224]/85 dark:text-[#FFD06B]/85'
                    : 'text-[#6C5440]/80 dark:text-[#CFC3E0]/75'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        );
      })}
      {indicator.ready && indicator.width > 0 && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-[2.5px] rounded-full bg-[#B83224] dark:bg-[#FFD06B] transition-all duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            width: `${indicator.width}px`,
            transform: `translateX(${indicator.left}px)`,
          }}
        />
      )}
    </div>
  );
}
