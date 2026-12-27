import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Flame,
  ScrollText,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  getTierConfig,
  MAX_TIER_PROGRAMS_PER_YEAR,
  TRUST_SANCTION_THRESHOLD,
  TRUST_WARNING_THRESHOLD,
} from '../data/politicalTiers';
import { ensureWorldMeta } from '../lib/gameEngine';
import { ApprovalTrendPoint, GameState } from '../types/game';

interface PolicyImpactSummaryCardProps {
  game: GameState;
  onOpenPolitics: (sub?: 'jabatan' | 'pencalonan' | 'istana') => void;
  onSound?: (kind: 'click' | 'good' | 'warn') => void;
}

type SummaryView = 'ringkasan' | 'program' | 'janji' | 'tren';

function formatDelta(current: number, previous: number | undefined, suffix = ''): {
  text: string;
  positive: boolean;
  neutral: boolean;
} | null {
  if (previous === undefined || !Number.isFinite(previous)) return null;
  const diff = Math.round(current - previous);
  if (diff === 0) return { text: `0${suffix}`, positive: true, neutral: true };
  return {
    text: `${diff > 0 ? `+${diff}` : diff}${suffix}`,
    positive: diff > 0,
    neutral: false,
  };
}

function ApprovalTrustSparkline({
  points,
  compact = false,
}: {
  points: ApprovalTrendPoint[];
  compact?: boolean;
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const safePoints =
    points.length >= 2
      ? points
      : [
          { year: points[0]?.year ?? 0, age: points[0]?.age ?? 0, approval: points[0]?.approval ?? 50, trust: points[0]?.trust ?? 60 },
          { year: (points[0]?.year ?? 0) + 1, age: (points[0]?.age ?? 0) + 1, approval: points[0]?.approval ?? 50, trust: points[0]?.trust ?? 60 },
        ];

  const width = compact ? 76 : 320;
  const height = compact ? 24 : 112;
  const padX = compact ? 3 : 10;
  const padY = compact ? 3 : 12;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  const toX = (i: number) => padX + (i / (safePoints.length - 1)) * plotW;
  const toY = (v: number) => padY + (1 - Math.max(0, Math.min(100, v)) / 100) * plotH;

  const appCoords = safePoints.map((p, i) => `${toX(i).toFixed(1)},${toY(p.approval).toFixed(1)}`);
  const trustCoords = safePoints.map((p, i) => `${toX(i).toFixed(1)},${toY(p.trust).toFixed(1)}`);
  const appArea = [
    `${padX},${(height - padY).toFixed(1)}`,
    ...appCoords,
    `${(width - padX).toFixed(1)},${(height - padY).toFixed(1)}`,
  ].join(' ');

  if (compact) {
    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="shrink-0 rounded bg-[#FFFBF0]/80 dark:bg-[#191421] border border-[#3E2C1E]/18 dark:border-[#6A5C7E]/40"
        aria-hidden="true"
      >
        <polyline fill="none" stroke="#2F7536" strokeWidth="1.8" strokeLinejoin="round" points={appCoords.join(' ')} />
        <polyline fill="none" stroke="#255D88" strokeWidth="1.5" strokeDasharray="3 2" strokeLinejoin="round" points={trustCoords.join(' ')} />
      </svg>
    );
  }

  const activeIdx = hoverIdx !== null && hoverIdx < safePoints.length ? hoverIdx : safePoints.length - 1;
  const activePt = safePoints[activeIdx];

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] px-num">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#2F7536] dark:text-[#7CE085]">
            <span className="w-2.5 h-0.5 bg-[#2F7536] dark:bg-[#7CE085] inline-block" />
            Publik {activePt.approval}%
          </span>
          <span className="inline-flex items-center gap-1.5 font-bold text-[#255D88] dark:text-[#8AC8FA]">
            <span className="w-2.5 h-0.5 border-t-2 border-dashed border-[#255D88] dark:border-[#8AC8FA] inline-block" />
            Kepercayaan {activePt.trust}
          </span>
        </div>
        <span className="text-[#5A4331] dark:text-[#D2C7E2] font-semibold">
          Tahun {activePt.year} ({activePt.age} thn)
        </span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-[112px] rounded-xl bg-[#FFFBF0] dark:bg-[#191421] border border-[#3E2C1E]/20 dark:border-[#6A5C7E]/45"
        role="img"
        aria-label="Grafik tren kepuasan publik dan kepercayaan"
        onMouseLeave={() => setHoverIdx(null)}
      >
        <defs>
          <linearGradient id="approvalAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2F7536" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#2F7536" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal threshold guides (25, 50, 75) */}
        {[25, 50, 75].map((lv) => (
          <line
            key={lv}
            x1={padX}
            y1={toY(lv)}
            x2={width - padX}
            y2={toY(lv)}
            stroke="currentColor"
            className="text-[#3E2C1E]/12 dark:text-white/10"
            strokeDasharray={lv === 25 ? '2 2' : '4 4'}
          />
        ))}

        {/* Vertical guide for active point */}
        <line
          x1={toX(activeIdx)}
          y1={padY}
          x2={toX(activeIdx)}
          y2={height - padY}
          stroke="currentColor"
          className="text-[#B83224]/30 dark:text-[#FFD06B]/30"
          strokeWidth="1"
        />

        <polygon points={appArea} fill="url(#approvalAreaGrad)" />
        <polyline
          fill="none"
          stroke="#2F7536"
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={appCoords.join(' ')}
        />
        <polyline
          fill="none"
          stroke="#255D88"
          strokeWidth="2"
          strokeDasharray="4 3"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={trustCoords.join(' ')}
        />

        {/* Active dots */}
        <circle cx={toX(activeIdx)} cy={toY(activePt.approval)} r="4" fill="#2F7536" stroke="#FFFDF7" strokeWidth="1.5" />
        <circle cx={toX(activeIdx)} cy={toY(activePt.trust)} r="3.6" fill="#255D88" stroke="#FFFDF7" strokeWidth="1.5" />

        {/* Interactive invisible hit columns */}
        {safePoints.map((pt, i) => {
          const xCenter = toX(i);
          const colW = Math.max(10, plotW / safePoints.length);
          return (
            <rect
              key={`${pt.year}-${i}`}
              x={xCenter - colW / 2}
              y={0}
              width={colW}
              height={height}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoverIdx(i)}
              onClick={() => setHoverIdx(i)}
            />
          );
        })}
      </svg>

      <div className="flex items-center justify-between text-[10px] text-[#6C5440] dark:text-[#B8ACC9] px-num">
        <span>{safePoints[0].year}</span>
        <span>Garis putus bawah: batas sanksi kepercayaan (25)</span>
        <span>{safePoints[safePoints.length - 1].year}</span>
      </div>
    </div>
  );
}

export function PolicyImpactSummaryCard({
  game,
  onOpenPolitics,
  onSound,
}: PolicyImpactSummaryCardProps) {
  const [view, setView] = useState<SummaryView>('ringkasan');
  // Compact by default so mobile Panggung stays clean and scannable
  const [expanded, setExpanded] = useState(false);

  const meta = ensureWorldMeta(game);
  const gov = meta.governance;
  const lvl = game.career.politicalLevel;
  const completedPrograms = gov?.completedPrograms ?? [];
  const promises = meta.campaignPromises ?? [];

  if (lvl < 1 && !game.activeElection && completedPrograms.length === 0 && promises.length === 0) {
    return null;
  }

  const tierCfg = getTierConfig(Math.max(1, Math.min(9, lvl || 1)));
  const trust = Math.max(0, Math.min(100, Math.round(gov?.trust ?? 60)));
  const isTrustCritical = trust < TRUST_SANCTION_THRESHOLD;
  const isTrustWarning = trust < TRUST_WARNING_THRESHOLD;

  const progUsed = gov?.programActionsYear === game.year ? (gov.programActionsUsed ?? 0) : 0;
  const citUsed = gov?.citizenActionsYear === game.year ? (gov.citizenActionsUsed ?? 0) : 0;
  const prev = meta.prevYearSnapshot;

  const trendPoints: ApprovalTrendPoint[] = [
    ...(meta.approvalHistory && meta.approvalHistory.length > 0 ? meta.approvalHistory : []),
  ];
  const lastPt = trendPoints[trendPoints.length - 1];
  if (!lastPt || lastPt.year !== game.year) {
    trendPoints.push({
      year: game.year,
      age: game.age,
      approval: game.publicApproval,
      trust,
    });
  } else {
    trendPoints[trendPoints.length - 1] = {
      year: game.year,
      age: game.age,
      approval: game.publicApproval,
      trust,
    };
  }

  const approvalDelta = formatDelta(game.publicApproval, prev?.publicApproval, '%');
  const integrityDelta = formatDelta(game.stats.integritas, prev?.integrity);
  const jaringanDelta = formatDelta(game.stats.jaringan, prev?.jaringan);

  const recentPrograms = [...completedPrograms].reverse().slice(0, 6);
  const programsThisYear = completedPrograms.filter((p) => p.year === game.year);
  const recentSanction =
    gov?.lastSanctionMessage &&
    gov.lastSanctionYear !== undefined &&
    game.year - gov.lastSanctionYear <= 1
      ? gov.lastSanctionMessage
      : null;

  const rawLastYear = (meta.lastYearEvents ?? []).filter((line) => line.trim().length > 0);
  const fallbackLogs = [...game.log]
    .reverse()
    .filter((entry) => entry.year >= game.year - 1 && entry.type !== 'info')
    .slice(0, 3)
    .map((entry) => entry.text);
  const highlights = (rawLastYear.length > 0 ? rawLastYear : fallbackLogs).slice(0, 3);

  const trustStatusLabel = isTrustCritical
    ? 'Kritis'
    : isTrustWarning
      ? 'Waspada'
      : 'Aman';
  const trustToneCls = isTrustCritical
    ? 'text-[#B83224] dark:text-[#FF8A7A]'
    : isTrustWarning
      ? 'text-[#9E6B15] dark:text-[#FFD06B]'
      : 'text-[#2F7536] dark:text-[#7CE085]';
  const trustBarBg = isTrustCritical
    ? 'bg-[#B83224]'
    : isTrustWarning
      ? 'bg-[#E5A93B]'
      : 'bg-[#2F7536]';

  const activeEl = game.activeElection;
  const elStepsDone = activeEl
    ? [activeEl.debateDone, activeEl.fieldDone, activeEl.adsDone].filter(Boolean).length
    : 0;

  const metrics = [
    {
      id: 'approval',
      label: 'Kepuasan Publik',
      value: `${game.publicApproval}%`,
      numKey: game.publicApproval,
      delta: approvalDelta,
      sub: game.publicApproval >= 60 ? 'Dukungan kuat' : game.publicApproval >= 40 ? 'Perlu ditingkatkan' : 'Rawan kritik',
      barPct: game.publicApproval,
      barColor: game.publicApproval >= 60 ? 'bg-[#2F7536]' : game.publicApproval >= 40 ? 'bg-[#E5A93B]' : 'bg-[#B83224]',
    },
    {
      id: 'trust',
      label: 'Kepercayaan',
      value: `${trust}/100`,
      numKey: trust,
      delta: null,
      sub: `${trustStatusLabel} · ${tierCfg.evaluator}`,
      barPct: trust,
      barColor: trustBarBg,
    },
    {
      id: 'integrity',
      label: 'Integritas',
      value: `${game.stats.integritas}`,
      numKey: game.stats.integritas,
      delta: integrityDelta,
      sub: `Risiko OTT ${game.ottRisk}%`,
      barPct: game.stats.integritas,
      barColor: game.ottRisk >= 45 ? 'bg-[#B83224]' : game.ottRisk >= 20 ? 'bg-[#E5A93B]' : 'bg-[#255D88]',
    },
    {
      id: 'jaringan',
      label: 'Jaringan & Pop.',
      value: `${game.stats.jaringan}`,
      numKey: game.stats.jaringan,
      delta: jaringanDelta,
      sub: `Populer ${game.stats.popularitas}/100`,
      barPct: game.stats.jaringan,
      barColor: 'bg-[#6B46A8] dark:bg-[#9F7AEA]',
    },
  ];

  const tabs: { id: SummaryView; label: string; count?: number }[] = [
    { id: 'ringkasan', label: 'Ringkasan' },
    { id: 'tren', label: 'Tren' },
    { id: 'program', label: 'Program', count: programsThisYear.length },
    { id: 'janji', label: 'Janji', count: promises.length },
  ];

  return (
    <section
      aria-label="Ringkasan Dampak Kebijakan Publik"
      className="px-card overflow-hidden min-w-0"
    >
      {/* Compact Header Strip (click anywhere to expand/collapse) */}
      <button
        type="button"
        onClick={() => {
          setExpanded((v) => !v);
          onSound?.('click');
        }}
        aria-expanded={expanded}
        className="w-full px-3 py-2.5 sm:px-4 sm:py-3 bg-[#F7EED7] dark:bg-[#1E1929] hover:bg-[#EFE2C5]/80 dark:hover:bg-[#272035] transition-colors flex items-center justify-between gap-2.5 text-left cursor-pointer"
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div className="w-8 h-8 rounded-lg bg-[#255D88] dark:bg-[#3A7DB0] text-white border border-[#3E2C1E]/30 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <h3 className="font-pixel text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-tight">
                Dampak Kebijakan
              </h3>
              {(isTrustCritical || recentSanction || isTrustWarning) && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-[#B83224] dark:text-[#FF8A7A]">
                  <AlertTriangle className="w-3 h-3" />
                  {trustStatusLabel}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#5A4331] dark:text-[#D2C7E2] px-num mt-0.5">
              <span>
                Publik <strong className="text-[#2F7536] dark:text-[#7CE085]">{game.publicApproval}%</strong>
              </span>
              <span>·</span>
              <span>
                Percaya <strong className={trustToneCls}>{trust}</strong>
              </span>
              <span>·</span>
              <span>Prog {progUsed}/{MAX_TIER_PROGRAMS_PER_YEAR}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!expanded && (
            <div className="hidden xs:block sm:block">
              <ApprovalTrustSparkline points={trendPoints} compact />
            </div>
          )}
          <span className="px-btn px-2 py-1 text-[11px] font-bold bg-[#FFFDF7] dark:bg-[#31283F] inline-flex items-center gap-1 min-h-[30px]">
            <span className="hidden sm:inline">{expanded ? 'Tutup' : 'Detail'}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </span>
        </div>
      </button>

      {expanded && (
        <div className="px-tab-panel p-3 sm:p-4 border-t border-[#EFE2C5] dark:border-[#362E44] space-y-3">
          {/* Active Election Pulse Strip */}
          {activeEl && (
            <div className="rounded-xl border border-[#C43E2F]/45 bg-[#FCE4DF]/75 dark:bg-[#3A2226] px-3 py-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start gap-2 min-w-0 flex-1">
                <Flame className="w-4 h-4 text-[#B83224] dark:text-[#FF8A7A] shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[#7D1D14] dark:text-[#FFD06B] truncate">
                    Pemilu Aktif: {activeEl.title}
                  </div>
                  <div className="px-num text-[11px] text-[#5A2922] dark:text-[#F5DCD8]">
                    Tahap kampanye {elStepsDone}/3 · Boost +{activeEl.campaignBoost}% · Target {activeEl.winThreshold}%
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  onSound?.('click');
                  onOpenPolitics('pencalonan');
                }}
                className="px-btn-primary px-2.5 py-1 text-[11px] font-bold inline-flex items-center gap-1 min-h-[32px] cursor-pointer shrink-0"
              >
                <span>Kampanye</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Sanction / Low Trust Alert */}
          {(recentSanction || isTrustWarning) && (
            <div
              className={`rounded-xl border px-3 py-2 flex items-start gap-2 text-[11px] leading-snug ${
                isTrustCritical || recentSanction
                  ? 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224]/45 text-[#8F2418] dark:text-[#FF9E8E]'
                  : 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#E5A93B]/60 text-[#6F4606] dark:text-[#FFD06B]'
              }`}
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <strong className="font-extrabold">
                  {recentSanction ? 'Evaluasi Terakhir: ' : isTrustCritical ? 'Bahaya Sanksi: ' : 'Peringatan Kepercayaan: '}
                </strong>
                <span>
                  {recentSanction ??
                    `Skor di bawah ${isTrustCritical ? TRUST_SANCTION_THRESHOLD : TRUST_WARNING_THRESHOLD}. Risiko: ${tierCfg.sanctionLabel}.`}
                </span>
              </div>
            </div>
          )}

          {/* 4-Tab Switcher */}
          <div
            role="tablist"
            aria-label="Tampilan evaluasi kebijakan"
            className="grid grid-cols-4 gap-1 bg-[#EFE2C5]/65 dark:bg-[#191421] p-1 rounded-xl"
          >
            {tabs.map((tab) => {
              const active = view === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setView(tab.id);
                    onSound?.('click');
                  }}
                  className={`py-1.5 px-1.5 rounded-lg text-[10.5px] sm:text-[11px] font-extrabold transition-all duration-150 cursor-pointer flex items-center justify-center gap-0.5 min-h-[34px] active:scale-[0.97] min-w-0 ${
                    active
                      ? 'bg-[#FFFDF7] dark:bg-[#352C44] text-[#1C130C] dark:text-white shadow-[0_2px_0_rgba(62,44,30,0.18)] border border-[#3E2C1E]/20 dark:border-[#8B7BA3]/50'
                      : 'text-[#5A4331] dark:text-[#CFC3E0] hover:text-[#1C130C] dark:hover:text-white'
                  }`}
                >
                  <span className="truncate">{tab.label}</span>
                  {typeof tab.count === 'number' && (
                    <span className="px-num text-[9.5px] opacity-80 shrink-0">({tab.count})</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* VIEW 1: RINGKASAN */}
          {view === 'ringkasan' && (
            <div key="ringkasan" className="px-tab-panel space-y-3">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 px-stagger-grid">
                {metrics.map((m) => (
                  <div
                    key={m.id}
                    className="px-bento-tile px-stat-tile p-2.5 flex flex-col justify-between gap-1.5 min-w-0"
                  >
                    <div className="flex items-center justify-between gap-1 min-w-0">
                      <span className="text-[10.5px] font-bold text-[#5C4432] dark:text-[#CFC3E0] truncate">
                        {m.label}
                      </span>
                      {m.delta && !m.delta.neutral && (
                        <span
                          key={m.delta.text}
                          className={`px-num px-value-pop inline-flex items-center gap-0.5 text-[10px] font-extrabold shrink-0 ${
                            m.delta.positive
                              ? 'text-[#2F7536] dark:text-[#7CE085]'
                              : 'text-[#B83224] dark:text-[#FF8A7A]'
                          }`}
                        >
                          {m.delta.positive ? (
                            <TrendingUp className="w-2.5 h-2.5" />
                          ) : (
                            <TrendingDown className="w-2.5 h-2.5" />
                          )}
                          {m.delta.text}
                        </span>
                      )}
                    </div>
                    <div
                      key={m.numKey}
                      className="px-num px-value-pop text-base sm:text-lg font-extrabold text-[#1C130C] dark:text-white leading-none"
                    >
                      {m.value}
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#EFE2C5] dark:bg-[#1D1924] overflow-hidden">
                      <div
                        className={`h-full rounded-full px-bar-fill ${m.barColor}`}
                        style={{ width: `${Math.max(0, Math.min(100, m.barPct))}%` }}
                      />
                    </div>
                    <div className="text-[10px] font-semibold text-[#5A4331] dark:text-[#D2C7E2] truncate px-num">
                      {m.sub}
                    </div>
                  </div>
                ))}
              </div>

              {highlights.length > 0 && (
                <div className="px-bento-tile p-2.5 space-y-1.5">
                  <div className="text-[10.5px] font-extrabold text-[#4A3525] dark:text-[#E3DAF0] flex items-center gap-1.5">
                    <ScrollText className="w-3.5 h-3.5 text-[#255D88] dark:text-[#8AC8FA]" />
                    <span>Sorotan Keputusan Terakhir</span>
                  </div>
                  <ul className="space-y-1 text-[11px] text-[#3E2C1E] dark:text-[#E9E0F7] leading-snug">
                    {highlights.map((line, i) => (
                      <li key={`${i}-${line.slice(0, 12)}`} className="flex items-start gap-1.5 min-w-0">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#B83224] dark:bg-[#FFD06B] shrink-0" />
                        <span className="min-w-0 break-words">{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-[#5A4331] dark:text-[#D2C7E2] px-num">
                  <span>
                    Program:{' '}
                    <strong className="text-[#1C130C] dark:text-white">
                      {progUsed}/{MAX_TIER_PROGRAMS_PER_YEAR}
                    </strong>
                  </span>
                  <span>
                    Warga:{' '}
                    <strong className="text-[#1C130C] dark:text-white">{citUsed}/3</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSound?.('click');
                    onOpenPolitics(lvl >= 8 ? 'istana' : 'jabatan');
                  }}
                  className="px-btn-primary px-3 py-1.5 text-[11px] font-bold inline-flex items-center gap-1.5 min-h-[34px] cursor-pointer group"
                >
                  <span>Kelola Kebijakan</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
              </div>
            </div>
          )}

          {/* VIEW 2: TREN (Approval & Trust Dual-Line Sparkline) */}
          {view === 'tren' && (
            <div key="tren" className="px-tab-panel space-y-2.5">
              <ApprovalTrustSparkline points={trendPoints} />
            </div>
          )}

          {/* VIEW 3: PROGRAM */}
          {view === 'program' && (
            <div key="program" className="px-tab-panel space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                <span>
                  Kuota tahun {game.year}:{' '}
                  <strong className="px-num text-[#1C130C] dark:text-white">
                    {Math.max(0, MAX_TIER_PROGRAMS_PER_YEAR - progUsed)} tersisa
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onSound?.('click');
                    onOpenPolitics(lvl >= 8 ? 'istana' : 'jabatan');
                  }}
                  className="text-[#255D88] dark:text-[#8AC8FA] font-extrabold inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <span>Jalankan Program</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              {recentPrograms.length === 0 ? (
                <div className="px-bento-tile p-3.5 text-center space-y-1">
                  <div className="text-xs font-extrabold text-[#1C130C] dark:text-white">
                    Belum ada program tercatat
                  </div>
                  <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                    Eksekusi program di menu Politik → Jabatan untuk menaikkan kepercayaan dan kepuasan publik.
                  </p>
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {recentPrograms.map((prog, idx) => {
                    const isThisYear = prog.year === game.year;
                    return (
                      <li
                        key={`${prog.id}-${prog.year}-${idx}`}
                        className="px-bento-tile px-3 py-2 flex items-center justify-between gap-2.5 min-w-0"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${
                              isThisYear
                                ? 'text-[#2F7536] dark:text-[#7CE085]'
                                : 'text-[#8A735C] dark:text-[#B8ACC9]'
                            }`}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#1C130C] dark:text-white truncate">
                              {prog.title}
                            </div>
                            <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] truncate">
                              {prog.roleKey}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`px-num text-[10.5px] font-bold shrink-0 ${
                            isThisYear
                              ? 'text-[#2F7536] dark:text-[#7CE085]'
                              : 'text-[#6C5440] dark:text-[#B8ACC9]'
                          }`}
                        >
                          {isThisYear ? 'Tahun ini' : prog.year}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}

          {/* VIEW 4: JANJI KAMPANYE */}
          {view === 'janji' && (
            <div key="janji" className="px-tab-panel space-y-2">
              {promises.length === 0 ? (
                <div className="px-bento-tile p-3.5 text-center space-y-1">
                  <ShieldCheck className="w-5 h-5 mx-auto text-[#255D88] dark:text-[#8AC8FA] opacity-80" />
                  <div className="text-xs font-extrabold text-[#1C130C] dark:text-white">
                    Belum ada janji kampanye aktif
                  </div>
                  <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                    Janji kampanye akan muncul dan dievaluasi otomatis setelah Anda memenangkan pemilihan umum.
                  </p>
                </div>
              ) : (
                <ul className="space-y-2">
                  {promises.slice(0, 5).map((pr) => {
                    const pct = Math.max(0, Math.min(100, Math.round(pr.progress ?? 0)));
                    const isDone = pr.status === 'selesai';
                    const isFail = pr.status === 'gagal';
                    const statusLabel = isDone
                      ? 'Tercapai'
                      : isFail
                        ? 'Gagal'
                        : pr.status === 'belum_dikerjakan'
                          ? 'Belum mulai'
                          : `${pct}%`;
                    const statusCls = isDone
                      ? 'text-[#2F7536] dark:text-[#7CE085]'
                      : isFail
                        ? 'text-[#B83224] dark:text-[#FF8A7A]'
                        : 'text-[#9E6B15] dark:text-[#FFD06B]';
                    const barColor = isDone
                      ? 'bg-[#2F7536]'
                      : isFail
                        ? 'bg-[#B83224]'
                        : 'bg-[#E5A93B]';
                    return (
                      <li key={pr.id} className="px-bento-tile p-2.5 space-y-1.5 min-w-0">
                        <div className="flex items-start justify-between gap-2 min-w-0">
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
                              {pr.title}
                            </div>
                            <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] capitalize">
                              Bidang {pr.category}
                              {pr.termEnd ? ` · s.d. ${pr.termEnd}` : ''}
                            </div>
                          </div>
                          <span className={`px-num text-[11px] font-extrabold shrink-0 ${statusCls}`}>
                            {statusLabel}
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#EFE2C5] dark:bg-[#1D1924] overflow-hidden">
                          <div
                            className={`h-full rounded-full px-bar-fill ${barColor}`}
                            style={{ width: `${isDone ? 100 : pct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
