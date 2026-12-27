import { useId } from 'react';

export function SealEmblem({
  className = 'w-12 h-12',
  animated = false,
}: {
  className?: string;
  animated?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const goldLightId = `${uid}-gl`;
  const goldDarkId = `${uid}-gd`;
  const crimsonId = `${uid}-cr`;
  const sheenClipId = `${uid}-sc`;

  return (
    <svg
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={goldLightId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE99C" />
          <stop offset="48%" stopColor="#E9B03C" />
          <stop offset="100%" stopColor="#B87616" />
        </linearGradient>
        <linearGradient id={goldDarkId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#D69524" />
          <stop offset="100%" stopColor="#8A520B" />
        </linearGradient>
        <linearGradient id={crimsonId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#D14030" />
          <stop offset="55%" stopColor="#A62519" />
          <stop offset="100%" stopColor="#73150D" />
        </linearGradient>
        <clipPath id={sheenClipId}>
          <rect x="0" y="0" width="120" height="120" />
        </clipPath>
      </defs>

      {/* Subtle Nusantara sun-crest rays behind shoulders */}
      <g className={animated ? 'splash-halo-rays' : undefined} opacity="0.9">
        <path
          d="M60 12 L64 26 L56 26 Z M39 18 L47 30 L40 33 Z M81 18 L80 33 L73 30 Z M23 31 L35 39 L30 44 Z M97 31 L90 44 L85 39 Z"
          fill={`url(#${goldLightId})`}
          opacity="0.72"
        />
      </g>

      {/* Fanned geometric tail feathers (lower anchor) */}
      <g className={animated ? 'splash-crest-part' : undefined}>
        <path
          d="M60 76 L72 98 L60 109 L48 98 Z"
          fill={`url(#${goldDarkId})`}
          stroke="#2E1C0E"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <path
          d="M52 78 L42 99 L35 94 L46 74 Z"
          fill={`url(#${goldLightId})`}
          stroke="#2E1C0E"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M68 78 L78 99 L85 94 L74 74 Z"
          fill={`url(#${goldLightId})`}
          stroke="#2E1C0E"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>

      {/* Left sweeping layered Garuda wing */}
      <g
        className={animated ? 'splash-wing-l' : undefined}
        style={{ transformOrigin: '54px 56px' }}
      >
        <path
          d="M50 56 C38 42, 22 29, 7 25 C12 37, 17 44, 29 50 C18 48, 12 46, 9 43 C13 55, 22 61, 35 63 C25 63, 18 61, 14 58 C21 69, 32 74, 48 73 Z"
          fill={`url(#${goldLightId})`}
          stroke="#2E1C0E"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path
          d="M47 59 C36 48, 25 39, 15 35 C22 44, 30 50, 42 54 C31 54, 23 53, 18 51 C25 59, 35 63, 46 64 Z"
          fill={`url(#${goldDarkId})`}
          opacity="0.7"
        />
        {/* Inner shoulder plumage highlight */}
        <path
          d="M49 52 C40 43, 30 35, 20 31"
          fill="none"
          stroke="#FFF5C4"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.8"
        />
      </g>

      {/* Right sweeping layered Garuda wing */}
      <g
        className={animated ? 'splash-wing-r' : undefined}
        style={{ transformOrigin: '66px 56px' }}
      >
        <path
          d="M70 56 C82 42, 98 29, 113 25 C108 37, 103 44, 91 50 C102 48, 108 46, 111 43 C107 55, 98 61, 85 63 C95 63, 102 61, 106 58 C99 69, 88 74, 72 73 Z"
          fill={`url(#${goldLightId})`}
          stroke="#2E1C0E"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        <path
          d="M73 59 C84 48, 95 39, 105 35 C98 44, 90 50, 78 54 C89 54, 97 53, 102 51 C95 59, 85 63, 74 64 Z"
          fill={`url(#${goldDarkId})`}
          opacity="0.7"
        />
        <path
          d="M71 52 C80 43, 90 35, 100 31"
          fill="none"
          stroke="#FFF5C4"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.8"
        />
      </g>

      {/* Stylized Garuda neck, crest plume, and noble profile (distinctive soaring silhouette) */}
      <g className={animated ? 'splash-crest-part' : undefined}>
        <path
          d="M50 48 L52 34 C53 26, 58 22, 63 22 C67 22, 69 24, 71 26 L77 28 C74 30, 72 31, 69 32 L71 48 Z"
          fill={`url(#${goldLightId})`}
          stroke="#2E1C0E"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Swept-back crest plume (distinct modern twist) */}
        <path
          d="M59 23 C55 18, 49 16, 44 17 C49 20, 52 22, 54 26 Z"
          fill={`url(#${goldDarkId})`}
          stroke="#2E1C0E"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Sharp regal eye */}
        <path d="M62 27.5 L66.5 28.5 L63 29.8 Z" fill="#2E1C0E" />
      </g>

      {/* Central Nusantara Crimson & Ivory Shield */}
      <g className={animated ? 'splash-crest-part' : undefined}>
        {/* Outer gold trim */}
        <path
          d="M60 41 L80 49 C80 65, 73 79, 60 88 C47 79, 40 65, 40 49 Z"
          fill={`url(#${goldLightId})`}
          stroke="#2E1C0E"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Deep crimson body */}
        <path
          d="M60 45.2 L76 51.6 C75.8 64.8, 70 76.2, 60 83.4 C50 76.2, 44.2 64.8, 44 51.6 Z"
          fill={`url(#${crimsonId})`}
          stroke="#2E1C0E"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        {/* Subtle ivory inner chevron band (stylized unity line, distinct from official emblem) */}
        <path
          d="M44.5 64 L60 71 L75.5 64 L74.2 68.5 L60 75.5 L45.8 68.5 Z"
          fill="#FFF8E3"
          opacity="0.92"
        />
        {/* 8-point Nusantara Star of Dawn */}
        <path
          d="M60 50 L62.4 56.6 L69.2 55.2 L64.4 60.2 L68.8 65.8 L62 63.6 L60 70 L58 63.6 L51.2 65.8 L55.6 60.2 L50.8 55.2 L57.6 56.6 Z"
          fill="#FFE899"
          stroke="#7A4809"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <circle cx="60" cy="60" r="2.2" fill="#FFFDF4" />
      </g>

      {/* Animated diagonal golden sheen on splash screen */}
      {animated && (
        <g clipPath={`url(#${sheenClipId})`} pointerEvents="none">
          <rect
            x="-45"
            y="0"
            width="28"
            height="120"
            fill="#FFFDF0"
            opacity="0.34"
            transform="skewX(-22)"
            className="splash-sheen-bar"
          />
        </g>
      )}
    </svg>
  );
}

export function StatBar({
  label,
  value,
  max = 100,
  tone = 'crimson',
  displayValue,
}: {
  label: string;
  value: number;
  max?: number;
  tone?: 'crimson' | 'forest' | 'bronze' | 'slate';
  displayValue?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const barColors = {
    crimson: 'bg-[#C43E2F] dark:bg-[#E05A47]',
    forest: 'bg-[#4B9A52] dark:bg-[#5FB867]',
    bronze: 'bg-[#E5A93B] dark:bg-[#F0B94E]',
    slate: 'bg-[#4A89B8] dark:bg-[#65A7D8]',
  };
  return (
    <div className="space-y-1 group">
      <div className="flex items-center justify-between text-xs gap-2">
        <span className="text-[#5A4331] dark:text-[#D2C7E2] font-semibold truncate transition-colors group-hover:text-[#1C130C] dark:group-hover:text-white">
          {label}
        </span>
        <span
          key={Math.round(value)}
          className="px-num px-value-pop text-xs font-bold text-[#2B1D13] dark:text-[#FFFBF0] whitespace-nowrap"
        >
          {displayValue ?? `${Math.round(value)}/${max}`}
        </span>
      </div>
      <div className="h-3 w-full bg-[#EFE2C5] dark:bg-[#1D1924] border-2 border-[#4A3728] dark:border-[#6A5C7E] overflow-hidden relative transition-colors group-hover:border-[#B83224]/70 dark:group-hover:border-[#FFD06B]/70">
        <div
          className={`h-full px-bar-fill ${barColors[tone]}`}
          style={{ width: `${pct}%` }}
        />
        {/* Crisp pixel segment overlay */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent, transparent 8px, rgba(74,55,40,0.22) 8px, rgba(74,55,40,0.22) 10px)',
          }}
        />
      </div>
    </div>
  );
}
