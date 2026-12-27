import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSearch,
  Gauge,
  HelpCircle,
  ShieldAlert,
  SlidersHorizontal,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  AllocChallenge,
  AuditChallenge,
  DilemmaChallenge,
  DilemmaOption,
  MissionChallenge,
  ProfessionMissionSpec,
  QuizChallenge,
  SpeedChallenge,
  pickChallenge,
} from '../data/professionTypes';
import { GameState } from '../types/game';
import { effectToneClass, splitEffectHints } from './career/effectHints';

interface ProfessionMissionPanelProps {
  game: GameState;
  scope: 'government' | 'private' | 'side';
  spec: ProfessionMissionSpec;
  titleLabel: string;
  dutiesLeft?: number;
  defaultOpen?: boolean;
  onUpdate: (next: GameState, toast?: string) => void;
  onSound?: (kind: 'click' | 'good' | 'warn' | 'coin' | 'gavel' | 'fanfare' | 'ott' | 'levelup') => void;
  onNotice?: (text: string) => void;
}

const clamp100 = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

const KIND_ICON = {
  audit: FileSearch,
  dilemma: ShieldAlert,
  quiz: HelpCircle,
  speed: Zap,
  alloc: SlidersHorizontal,
} as const;

const SCOPE_META = {
  government: {
    tabLabel: 'Misi Dinas',
    actionStart: 'Mulai Misi',
    tabCls:
      'bg-[#EBD9B4] dark:bg-[#3A304A] border-[#3E2C1E]/35 dark:border-[#8B7BA3]/50 text-[#2E1F13] dark:text-[#F5EBD6]',
    bodyCls:
      'border-[#3E2C1E]/40 dark:border-[#8B7BA3]/60 bg-[#F3E5C7] dark:bg-[#2C2538]',
    iconCls: 'text-[#B83224] dark:text-[#FFD06B]',
  },
  private: {
    tabLabel: 'Misi Shift',
    actionStart: 'Mulai Shift',
    tabCls:
      'bg-[#DCEAF7] dark:bg-[#223047] border-[#255D88]/40 dark:border-[#8AC8FA]/45 text-[#1B4261] dark:text-[#A9D6FF]',
    bodyCls:
      'border-[#255D88]/40 dark:border-[#8AC8FA]/45 bg-[#EDF4FA] dark:bg-[#1E2635]',
    iconCls: 'text-[#1E5480] dark:text-[#8AC8FA]',
  },
  side: {
    tabLabel: 'Tugas Sampingan',
    actionStart: 'Ambil Order',
    tabCls:
      'bg-[#F3E6C3] dark:bg-[#362E1F] border-[#9E6B15]/40 dark:border-[#FFD06B]/45 text-[#5E3E08] dark:text-[#FFE099]',
    bodyCls:
      'border-[#9E6B15]/38 dark:border-[#FFD06B]/40 bg-[#F8F0DC] dark:bg-[#28231B]',
    iconCls: 'text-[#8F590A] dark:text-[#FFD06B]',
  },
} as const;

export function ProfessionMissionPanel({
  game,
  scope,
  spec,
  titleLabel,
  dutiesLeft = 1,
  defaultOpen = false,
  onUpdate,
  onSound,
  onNotice,
}: ProfessionMissionPanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [doneYear, setDoneYear] = useState<number | null>(null);
  const [lastResult, setLastResult] = useState<{
    ok: boolean;
    title: string;
    detail: string;
  } | null>(null);

  const challenge = pickChallenge(spec, game.year, scope === 'side' ? 1 : 0);
  const logTag =
    scope === 'government'
      ? `[Misi ${titleLabel}]`
      : scope === 'private'
        ? `[Shift ${titleLabel}]`
        : `[Sampingan ${titleLabel}]`;

  const completedThisYear =
    doneYear === game.year || game.log.some((l) => l.year === game.year && l.text.includes(logTag));

  const blockedByDuties = scope !== 'side' && dutiesLeft <= 0;
  const KindIcon = KIND_ICON[challenge.kind];
  const theme = SCOPE_META[scope];

  const applyOutcome = (params: {
    ok: boolean;
    perfD: number;
    repD?: number;
    satD?: number;
    stressD: number;
    intD?: number;
    ottD?: number;
    cashD?: number;
    statKey?: keyof GameState['stats'];
    statD?: number;
    title: string;
    detail: string;
  }) => {
    const prevDone = game.career.dutiesYear === game.year ? (game.career.dutiesDoneThisYear ?? 0) : 0;
    const nextStats = { ...game.stats };
    if (params.intD) nextStats.integritas = clamp100(nextStats.integritas + params.intD);
    if (params.statKey && params.statD) {
      nextStats[params.statKey] = clamp100((nextStats[params.statKey] ?? 50) + params.statD);
    }
    if (scope === 'side') {
      nextStats.kesehatan = clamp100(nextStats.kesehatan - (params.ok ? 1 : 2));
    }

    const cashGain = params.cashD ?? 0;
    const summary = `${logTag} ${params.title}`;
    setDoneYear(game.year);
    setLastResult({ ok: params.ok, title: params.title, detail: params.detail });
    setOpen(false);
    onSound?.(params.ok ? (cashGain > 0 ? 'coin' : 'good') : 'warn');
    onNotice?.(params.title);

    onUpdate(
      {
        ...game,
        cash: game.cash + cashGain,
        ottRisk: scope === 'government' ? clamp100(game.ottRisk + (params.ottD ?? 0)) : game.ottRisk,
        stats: nextStats,
        career: {
          ...game.career,
          jobPerformance:
            scope === 'side'
              ? game.career.jobPerformance
              : clamp100((game.career.jobPerformance ?? 50) + params.perfD),
          agencyReputation:
            scope === 'government'
              ? clamp100((game.career.agencyReputation ?? 50) + (params.repD ?? 0))
              : game.career.agencyReputation,
          jobSatisfaction:
            scope !== 'side'
              ? clamp100((game.career.jobSatisfaction ?? 58) + (params.satD ?? 0))
              : game.career.jobSatisfaction,
          loyaltyScore:
            scope === 'private'
              ? clamp100((game.career.loyaltyScore ?? 45) + (params.ok ? 4 : -1))
              : game.career.loyaltyScore,
          workStress:
            scope === 'side'
              ? game.career.workStress
              : clamp100((game.career.workStress ?? 25) + params.stressD),
          dutiesYear: scope === 'side' ? game.career.dutiesYear : game.year,
          dutiesDoneThisYear:
            scope === 'side' ? game.career.dutiesDoneThisYear : Math.min(3, prevDone + 1),
        },
        log: [
          ...game.log,
          {
            year: game.year,
            age: game.age,
            text: summary,
            type: (params.ok ? 'good' : 'warn') as 'good' | 'warn',
          },
        ].slice(-100),
      },
      params.ok ? 'Misi selesai!' : 'Evaluasi tugas.',
    );
  };

  return (
    <div className="space-y-2.5">
      {/* Folder Ear Tab + Quiet Metadata */}
      <div className="flex items-end justify-between gap-2 px-1">
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg border-x-2 border-t-2 text-[11px] font-extrabold -mb-[12px] relative z-[2] ${theme.tabCls}`}
        >
          <KindIcon className={`w-3.5 h-3.5 shrink-0 ${theme.iconCls}`} />
          <span className="whitespace-nowrap">
            {theme.tabLabel} · {spec.mechanicLabel}
          </span>
        </div>
        <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] pb-0.5 truncate max-w-[190px] font-semibold">
          {completedThisYear ? `Arsip ${game.year}` : titleLabel}
        </div>
      </div>

      {/* Main Folder Body */}
      <div
        className={`relative rounded-xl rounded-tl-none border-2 overflow-hidden transition-colors duration-200 shadow-[2px_2px_0px_rgba(62,44,30,0.22)] dark:shadow-[2px_2px_0px_rgba(14,11,20,0.48)] ${
          completedThisYear
            ? 'border-[#2F7536]/45 dark:border-[#7BE082]/40 bg-[#EBF5EC] dark:bg-[#1E2E22]'
            : theme.bodyCls
        }`}
      >
        <div aria-hidden="true" className="h-1.5 w-full bg-[#3E2C1E]/10 dark:bg-white/10" />

        <div className="p-3 sm:p-4 space-y-3">
          {/* Header Row inside Paper Strip */}
          {!open && !completedThisYear && (
            <div className="rounded-lg border border-[#3E2C1E]/20 dark:border-white/15 bg-[#FFFDF7] dark:bg-[#1F1A2A] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] font-semibold text-[#6A5240] dark:text-[#C4B7D6]">
                  <span className={`font-extrabold ${theme.iconCls}`}>{titleLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{spec.kpiLabel}</span>
                  {scope !== 'side' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="px-num">Sisa kuota {dutiesLeft}/3</span>
                    </>
                  )}
                </div>
                <h4 className="font-display text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white leading-snug">
                  {challenge.title}
                </h4>
                <p className="text-[11px] text-[#4A3525] dark:text-[#D9CEE8] leading-snug">
                  {blockedByDuties
                    ? 'Kuota tugas tahun ini sudah penuh. Tekan +1 THN untuk menerima misi baru.'
                    : `Selesaikan tantangan ${spec.mechanicLabel.toLowerCase()} ini untuk meningkatkan performa dan reputasi.`}
                </p>
              </div>

              <button
                type="button"
                disabled={blockedByDuties}
                onClick={() => {
                  setOpen(true);
                  onSound?.('click');
                }}
                className="px-btn-primary px-4 py-2.5 text-xs font-extrabold min-h-[42px] inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50 shrink-0 group"
              >
                <KindIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{theme.actionStart}</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          )}

          {/* Active Challenge Sheet */}
          {open && !completedThisYear && (
            <div className="space-y-2.5 fx-dossier-open">
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="text-[11px] font-semibold text-[#5A4331] dark:text-[#D2C7E2] truncate">
                  <strong className="text-[#1C130C] dark:text-white">{titleLabel}</strong>
                  <span aria-hidden="true" className="mx-1.5 opacity-50">·</span>
                  <span>{spec.kpiLabel}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onSound?.('click');
                  }}
                  aria-label="Tutup lembar misi"
                  className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[34px] rounded-md border border-[#3E2C1E]/25 dark:border-white/20 bg-[#FFFDF7]/90 dark:bg-[#221D2E] hover:bg-[#EFE2C5] dark:hover:bg-[#352C44] text-[11px] font-bold text-[#3E2C1E] dark:text-[#E3DAF0] cursor-pointer active:scale-95 transition-transform shrink-0"
                >
                  <X className="w-3.5 h-3.5 shrink-0" />
                  <span>Tutup</span>
                </button>
              </div>

              <ChallengeBody
                challenge={challenge}
                game={game}
                scope={scope}
                bonusStat={spec.bonusStat}
                onFinish={applyOutcome}
              />
            </div>
          )}

          {/* Completed / Evaluated Result Sheet */}
          {completedThisYear && (
            <div className="rounded-lg border border-[#2F7536]/30 dark:border-[#7BE082]/30 bg-[#FFFDF7] dark:bg-[#1E2A22] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 fx-dossier-open">
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                {lastResult && !lastResult.ok ? (
                  <XCircle className="w-4 h-4 text-[#A6281B] dark:text-[#FF8C7E] shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#1F6A27] dark:text-[#7CE085] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 space-y-0.5">
                  <div
                    className={`text-xs sm:text-sm font-extrabold leading-snug ${
                      lastResult && !lastResult.ok
                        ? 'text-[#8F2418] dark:text-[#FF9E8E]'
                        : 'text-[#1C130C] dark:text-white'
                    }`}
                  >
                    {lastResult ? lastResult.title : `${spec.mechanicLabel} Tahun ${game.year} Selesai`}
                  </div>
                  <p className="text-[11px] text-[#3F4D41] dark:text-[#CBE3CE] leading-relaxed">
                    {lastResult
                      ? lastResult.detail
                      : `Target KPI "${spec.kpiLabel}" sudah tercatat. Tekan +1 THN untuk penugasan tahun berikutnya.`}
                  </p>
                </div>
              </div>

              <span
                className={`select-none self-start sm:self-center border-2 px-2.5 py-0.5 rounded text-[10px] font-extrabold tracking-widest uppercase shrink-0 fx-stamp-slam ${
                  lastResult && !lastResult.ok
                    ? 'border-[#B83224] dark:border-[#FF8C7E] text-[#A6281B] dark:text-[#FF8C7E]'
                    : 'border-[#2F7536] dark:border-[#7CE085] text-[#1F6A27] dark:text-[#7CE085]'
                }`}
              >
                {lastResult && !lastResult.ok ? 'Evaluasi' : 'Selesai'}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ChallengeBody({
  challenge,
  game,
  scope,
  bonusStat,
  onFinish,
}: {
  challenge: MissionChallenge;
  game: GameState;
  scope: 'government' | 'private' | 'side';
  bonusStat?: keyof GameState['stats'];
  onFinish: (params: {
    ok: boolean;
    perfD: number;
    repD?: number;
    satD?: number;
    stressD: number;
    intD?: number;
    ottD?: number;
    cashD?: number;
    statKey?: keyof GameState['stats'];
    statD?: number;
    title: string;
    detail: string;
  }) => void;
}) {
  if (challenge.kind === 'audit') {
    return <AuditRunner challenge={challenge} bonusStat={bonusStat} onFinish={onFinish} />;
  }
  if (challenge.kind === 'dilemma') {
    return <DilemmaRunner challenge={challenge} game={game} scope={scope} onFinish={onFinish} />;
  }
  if (challenge.kind === 'quiz') {
    return <QuizRunner challenge={challenge} bonusStat={bonusStat} onFinish={onFinish} />;
  }
  if (challenge.kind === 'speed') {
    return <SpeedRunner challenge={challenge} bonusStat={bonusStat} onFinish={onFinish} />;
  }
  return <AllocRunner challenge={challenge} bonusStat={bonusStat} onFinish={onFinish} />;
}

function AuditRunner({
  challenge,
  bonusStat,
  onFinish,
}: {
  challenge: AuditChallenge;
  bonusStat?: keyof GameState['stats'];
  onFinish: Parameters<typeof ChallengeBody>[0]['onFinish'];
}) {
  const [flagged, setFlagged] = useState<number[]>([]);
  const toggleFlag = (idx: number) => {
    setFlagged((prev) => (prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]));
  };
  const finish = (approve: boolean) => {
    const ok = approve === challenge.isValid;
    onFinish({
      ok,
      perfD: ok ? 7 : -6,
      repD: ok ? 5 : -4,
      satD: ok ? 3 : -3,
      stressD: ok ? 4 : 9,
      intD: ok ? 3 : -3,
      ottD: ok ? -3 : approve ? 5 : 2,
      statKey: ok ? bonusStat : undefined,
      statD: ok ? 1 : 0,
      title: ok ? 'Inspeksi Tepat (+7 KPI)' : 'Audit Meleset (-6 KPI)',
      detail: challenge.explanation,
    });
  };
  return (
    <div className="rounded-lg border border-[#3E2C1E]/25 dark:border-white/15 bg-[#FFFDF7] dark:bg-[#1E1929] p-3.5 sm:p-4 space-y-3 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-dashed border-[#3E2C1E]/22 dark:border-white/15">
        <div className="min-w-0 space-y-0.5 flex-1">
          <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#6A5240] dark:text-[#C4B7D6] px-num">
            <span>{challenge.docCode}</span>
            <span aria-hidden="true">·</span>
            <span>{challenge.unit}</span>
          </div>
          <h5 className="font-display text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white leading-snug">
            {challenge.title}
          </h5>
        </div>
        <ClipboardCheck className="w-4 h-4 text-[#255D88] dark:text-[#8AC8FA] shrink-0 mt-1" />
      </div>

      <div className="text-[11px] font-semibold text-[#5A4331] dark:text-[#CFC3E0]">
        Ketuk baris yang terasa janggal sebagai catatan pemeriksa ({flagged.length} ditandai).
      </div>

      <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/10 rounded-lg border border-[#3E2C1E]/15 dark:border-white/12 bg-[#FAF5E8]/60 dark:bg-[#16121F] overflow-hidden">
        {challenge.fields.map((f, idx) => {
          const isMarked = flagged.includes(idx);
          return (
            <button
              key={f.label}
              type="button"
              onClick={() => toggleFlag(idx)}
              className={`w-full px-3 py-2.5 flex items-center justify-between gap-3 text-left text-xs min-h-[46px] cursor-pointer transition-colors ${
                isMarked
                  ? 'bg-[#FFF0CA] dark:bg-[#3A2D1A]'
                  : 'hover:bg-[#EFE2C5]/45 dark:hover:bg-white/5'
              }`}
            >
              <span className="text-[11px] text-[#5A4331] dark:text-[#CFC3E0] shrink-0">
                {f.label}
              </span>
              <span className="font-extrabold text-right text-[#1C130C] dark:text-white leading-snug flex items-center justify-end gap-2 min-w-0">
                <span className="break-words">{f.value}</span>
                {isMarked && (
                  <span className="select-none border border-[#B83224] dark:border-[#FF8C7E] text-[#A6281B] dark:text-[#FF8C7E] px-1.5 py-0.5 rounded text-[9.5px] font-extrabold uppercase tracking-wider shrink-0 -rotate-3">
                    Curiga
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-0.5">
        <button
          type="button"
          onClick={() => finish(true)}
          className="px-btn py-2.5 px-3 text-xs font-extrabold bg-[#DCF2DC] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#8BE092] border-[#2F7536] min-h-[44px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Setujui / Sah</span>
        </button>
        <button
          type="button"
          onClick={() => finish(false)}
          className="px-btn py-2.5 px-3 text-xs font-extrabold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#8F2418] dark:text-[#FF9E8E] border-[#B83224] min-h-[44px] inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <XCircle className="w-4 h-4 shrink-0" />
          <span>Tolak / Audit</span>
        </button>
      </div>
    </div>
  );
}

function DilemmaRunner({
  challenge,
  game,
  scope,
  onFinish,
}: {
  challenge: DilemmaChallenge;
  game: GameState;
  scope: 'government' | 'private' | 'side';
  onFinish: Parameters<typeof ChallengeBody>[0]['onFinish'];
}) {
  const calcChance = (opt: DilemmaOption) => {
    const sv = game.stats[opt.statKey] ?? 50;
    const pen = scope !== 'side' && (game.career.workStress ?? 25) >= 70 ? -10 : 0;
    return Math.max(25, Math.min(96, Math.round(opt.baseSuccess + (sv - 50) * 0.35 + pen)));
  };

  const pick = (opt: DilemmaOption) => {
    const chance = calcChance(opt);
    const ok = Math.random() * 100 <= chance;
    const cashGain = ok ? (opt.cashOk ?? 0) : 0;
    const perfGain = Math.max(4, Math.round(opt.perfOk * 0.7));
    const repGain = Math.max(3, Math.round(opt.repOk * 0.7));
    onFinish({
      ok,
      perfD: ok ? perfGain : -6,
      repD: ok ? repGain : -4,
      satD: ok ? Math.max(2, opt.satOk - 2) : -4,
      stressD: ok ? opt.stress + 1 : opt.stress + 4,
      intD: opt.integritas ?? 0,
      ottD: opt.ott ?? 0,
      cashD: cashGain,
      statKey: ok ? opt.statKey : undefined,
      statD: ok ? 1 : 0,
      title: ok ? `${opt.label} Berhasil (${chance}%)` : `${opt.label} Dievaluasi (${chance}%)`,
      detail: ok
        ? `KPI +${perfGain}${cashGain > 0 ? ` · Bonus +Rp ${cashGain} jt` : ''}${opt.ott && opt.ott > 0 ? ` · Risiko OTT +${opt.ott}` : ''}`
        : `Hasil belum optimal · Stres +${opt.stress + 4}`,
    });
  };

  return (
    <div className="space-y-3">
      {/* Briefing Sheet */}
      <div className="rounded-lg border border-[#3E2C1E]/22 dark:border-white/15 bg-[#FFFDF7] dark:bg-[#1E1929] p-3.5 space-y-1 shadow-sm">
        <h5 className="font-display text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white leading-snug">
          {challenge.title}
        </h5>
        <p className="text-xs text-[#4A3525] dark:text-[#DFD5EC] leading-relaxed">
          {challenge.brief}
        </p>
      </div>

      {/* Lettered Tactical Choice Cards */}
      <div className="grid grid-cols-1 gap-2">
        {challenge.options.map((opt, idx) => {
          const chance = calcChance(opt);
          const code = String.fromCharCode(65 + idx);
          const rawHint = [
            opt.tag,
            `Stres +${opt.stress}`,
            opt.cashOk ? `+Rp ${opt.cashOk} jt` : '',
            opt.ott && opt.ott > 0 ? `Risiko OTT +${opt.ott}` : '',
          ]
            .filter(Boolean)
            .join(' · ');
          const hints = splitEffectHints(rawHint);
          const barColor =
            chance >= 75 ? 'bg-[#2F7536] dark:bg-[#7CE085]' : chance >= 58 ? 'bg-[#C98A1C] dark:bg-[#FFD06B]' : 'bg-[#B83224] dark:bg-[#FF8C7E]';
          const textColor =
            chance >= 75 ? 'text-[#1F6A27] dark:text-[#7CE085]' : chance >= 58 ? 'text-[#8F590A] dark:text-[#FFD06B]' : 'text-[#A6281B] dark:text-[#FF8C7E]';

          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => pick(opt)}
              className="group w-full rounded-lg border-2 border-[#3E2C1E]/28 dark:border-[#8B7BA3]/45 bg-[#FFFDF7] dark:bg-[#1B1726] hover:border-[#B83224] dark:hover:border-[#FFD06B] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985] p-3 text-left flex flex-col gap-2 min-h-[64px] cursor-pointer transition-all duration-150 shadow-[1.5px_1.5px_0px_rgba(62,44,30,0.16)] dark:shadow-[1.5px_1.5px_0px_rgba(0,0,0,0.36)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#3E2C1E] dark:bg-[#FFD06B] text-[#FFFDF7] dark:text-[#23180A] text-xs font-extrabold px-num shrink-0 mt-0.5 group-hover:bg-[#B83224] dark:group-hover:bg-white transition-colors">
                    {code}
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="text-xs sm:text-[13px] font-extrabold text-[#1C130C] dark:text-white leading-snug">
                      {opt.label}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10.5px] font-bold px-num">
                      {hints.map((h, hi) => (
                        <span key={h.text} className="inline-flex items-center gap-1.5">
                          {hi > 0 && (
                            <span aria-hidden="true" className="text-[#8C7563] dark:text-[#7F7096]">
                              ·
                            </span>
                          )}
                          <span className={effectToneClass(h.tone)}>{h.text}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0 w-14 space-y-1">
                  <div className={`px-num text-xs font-extrabold ${textColor}`}>{chance}%</div>
                  <div className="h-1.5 w-full rounded-full bg-[#EFE2C5] dark:bg-[#352C44] overflow-hidden">
                    <div className={`h-full rounded-full ${barColor}`} style={{ width: `${chance}%` }} />
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function QuizRunner({
  challenge,
  bonusStat,
  onFinish,
}: {
  challenge: QuizChallenge;
  bonusStat?: keyof GameState['stats'];
  onFinish: Parameters<typeof ChallengeBody>[0]['onFinish'];
}) {
  const answer = (idx: number) => {
    const ok = idx === challenge.correctIndex;
    const cashGain = ok ? (challenge.cashBonus ?? 0) : 0;
    onFinish({
      ok,
      perfD: ok ? 7 : -5,
      repD: ok ? 4 : -3,
      satD: ok ? 3 : -3,
      stressD: ok ? 3 : 7,
      cashD: cashGain,
      statKey: ok ? (challenge.statKey ?? bonusStat) : undefined,
      statD: ok ? 1 : 0,
      title: ok
        ? `Jawaban Tepat${cashGain > 0 ? ` (+Rp ${cashGain} jt)` : ' (+7 KPI)'}`
        : 'Perlu Evaluasi (-5 KPI)',
      detail: challenge.explanation,
    });
  };
  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-[#3E2C1E]/22 dark:border-white/15 bg-[#FFFDF7] dark:bg-[#1E1929] p-3.5 space-y-1 shadow-sm">
        <div className="flex items-center gap-1.5 text-[10.5px] font-semibold text-[#6A5240] dark:text-[#C4B7D6]">
          <HelpCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Uji Kompetensi Profesi</span>
        </div>
        <h5 className="font-display text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white leading-snug">
          {challenge.title}
        </h5>
        <p className="text-xs text-[#4A3525] dark:text-[#DFD5EC] leading-relaxed">
          {challenge.prompt}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {challenge.choices.map((c, idx) => (
          <button
            key={c}
            type="button"
            onClick={() => answer(idx)}
            className="group rounded-lg border-2 border-[#3E2C1E]/26 dark:border-[#8B7BA3]/45 bg-[#FFFDF7] dark:bg-[#1B1726] hover:border-[#255D88] dark:hover:border-[#8AC8FA] active:scale-[0.985] px-3 py-2.5 text-left flex items-center gap-2.5 min-h-[48px] cursor-pointer transition-all duration-150 shadow-[1.5px_1.5px_0px_rgba(62,44,30,0.14)] dark:shadow-[1.5px_1.5px_0px_rgba(0,0,0,0.34)]"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#EFE2C5] dark:bg-[#352C44] text-[#2E1F13] dark:text-[#F5EBD6] group-hover:bg-[#255D88] group-hover:text-white dark:group-hover:bg-[#8AC8FA] dark:group-hover:text-[#141D28] text-xs font-extrabold px-num shrink-0 transition-colors">
              {String.fromCharCode(65 + idx)}
            </span>
            <span className="text-xs font-bold text-[#1C130C] dark:text-white leading-snug">
              {c}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

function SpeedRunner({
  challenge,
  bonusStat,
  onFinish,
}: {
  challenge: SpeedChallenge;
  bonusStat?: keyof GameState['stats'];
  onFinish: Parameters<typeof ChallengeBody>[0]['onFinish'];
}) {
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(challenge.seconds);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (done) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(t);
          setDone(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [done]);

  useEffect(() => {
    if (!done) return;
    const ok = score >= 2;
    const cashGain =
      score === 3
        ? (challenge.cashBonus ?? 5)
        : score === 2
          ? Math.round((challenge.cashBonus ?? 5) / 2)
          : 0;
    onFinish({
      ok,
      perfD: score === 3 ? 8 : score === 2 ? 5 : -5,
      repD: score === 3 ? 5 : score === 2 ? 3 : -3,
      satD: ok ? 4 : -3,
      stressD: timeLeft === 0 ? 9 : 4,
      cashD: cashGain,
      statKey: ok ? bonusStat : undefined,
      statD: score === 3 ? 2 : score === 2 ? 1 : 0,
      title: `Skor Shift ${score}/3${cashGain > 0 ? ` (+Rp ${cashGain} jt)` : ''}`,
      detail:
        score === 3
          ? 'Sangat cepat dan akurat! Pelanggan & atasan puas.'
          : score === 2
            ? 'Shift berjalan baik dengan sedikit koreksi.'
            : 'Tempo terlalu lambat atau jawaban kurang tepat.',
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const cur = challenge.orders[Math.min(step, challenge.orders.length - 1)];
  const pct = Math.max(0, Math.min(100, (timeLeft / challenge.seconds) * 100));
  const urgent = timeLeft <= 6;

  const pick = (idx: number) => {
    if (done) return;
    const hit = idx === cur.correctIndex;
    const nextScore = hit ? score + 1 : score;
    setScore(nextScore);
    if (step + 1 >= challenge.orders.length) {
      setDone(true);
    } else {
      setStep(step + 1);
    }
  };

  return (
    <div className="rounded-lg border border-[#3E2C1E]/25 dark:border-white/15 bg-[#FFFDF7] dark:bg-[#1E1929] p-3.5 space-y-3 shadow-sm">
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-dashed border-[#3E2C1E]/20 dark:border-white/15">
        <div className="min-w-0 space-y-1">
          <div className="text-[11px] font-semibold text-[#6A5240] dark:text-[#C4B7D6] flex items-center gap-2">
            <span>{challenge.title}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1" aria-label={`Antrean ${Math.min(step + 1, 3)} dari 3`}>
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className={`inline-block w-2 h-2 rounded-sm ${
                    dot < step
                      ? 'bg-[#2F7536] dark:bg-[#7CE085]'
                      : dot === step
                        ? 'bg-[#B83224] dark:bg-[#FFD06B]'
                        : 'bg-[#DFD2B5] dark:bg-[#3A304A]'
                  }`}
                />
              ))}
            </span>
          </div>
          <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug">
            {cur.prompt}
          </div>
        </div>

        <div
          className={`px-num text-sm font-extrabold inline-flex items-center gap-1 shrink-0 ${
            urgent ? 'text-[#A6281B] dark:text-[#FF8C7E]' : 'text-[#1E5480] dark:text-[#8AC8FA]'
          }`}
        >
          <Clock className="w-4 h-4 shrink-0" />
          <span>{timeLeft}d</span>
        </div>
      </div>

      <div className="h-2 rounded-full bg-[#EFE2C5] dark:bg-[#352C44] overflow-hidden">
        <div
          className={`h-full transition-all duration-300 ${
            urgent ? 'bg-[#B83224] dark:bg-[#FF8C7E]' : 'bg-[#255D88] dark:bg-[#8AC8FA]'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="grid grid-cols-1 gap-2">
        {cur.choices.map((c, idx) => (
          <button
            key={c}
            type="button"
            onClick={() => pick(idx)}
            className="group rounded-lg border-2 border-[#3E2C1E]/25 dark:border-[#8B7BA3]/45 bg-[#FAF5E8]/65 dark:bg-[#16121F] hover:border-[#B83224] dark:hover:border-[#FFD06B] active:scale-[0.985] px-3 py-2.5 text-left flex items-center gap-2.5 min-h-[46px] cursor-pointer transition-all duration-120"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#3E2C1E] dark:bg-[#FFD06B] text-[#FFFDF7] dark:text-[#23180A] text-xs font-extrabold px-num shrink-0 group-hover:bg-[#B83224] dark:group-hover:bg-white transition-colors">
              {String.fromCharCode(65 + idx)}
            </span>
            <span className="text-xs font-extrabold text-[#1C130C] dark:text-white">{c}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function AllocRunner({
  challenge,
  bonusStat,
  onFinish,
}: {
  challenge: AllocChallenge;
  bonusStat?: keyof GameState['stats'];
  onFinish: Parameters<typeof ChallengeBody>[0]['onFinish'];
}) {
  const [vals, setVals] = useState<[number, number, number]>([
    challenge.bands[0].initial,
    challenge.bands[1].initial,
    challenge.bands[2].initial,
  ]);

  const updateIdx = (i: 0 | 1 | 2, raw: number) => {
    const v = Math.max(5, Math.min(80, Math.round(raw)));
    const next: [number, number, number] = [...vals] as [number, number, number];
    const diff = v - next[i];
    next[i] = v;
    const o1 = ((i + 1) % 3) as 0 | 1 | 2;
    const o2 = ((i + 2) % 3) as 0 | 1 | 2;
    next[o1] = Math.max(5, Math.min(80, next[o1] - Math.floor(diff / 2)));
    next[o2] = Math.max(5, Math.min(80, 100 - next[i] - next[o1]));
    if (next[i] + next[o1] + next[o2] !== 100) {
      next[o1] = Math.max(5, 100 - next[i] - next[o2]);
    }
    setVals(next);
  };

  const hits = challenge.bands.filter((b, i) => vals[i] >= b.min && vals[i] <= b.max).length;
  const submit = () => {
    const ok = hits === 3;
    const cashGain = ok ? (challenge.cashBonus ?? 0) : 0;
    onFinish({
      ok,
      perfD: ok ? 8 : hits === 2 ? 3 : -5,
      repD: ok ? 5 : hits === 2 ? 2 : -3,
      satD: ok ? 4 : -1,
      stressD: ok ? 4 : 7,
      cashD: cashGain,
      statKey: ok ? bonusStat : undefined,
      statD: ok ? 2 : 0,
      title: ok
        ? `Alokasi Optimal (${hits}/3 Target)`
        : `Alokasi Kurang Pas (${hits}/3 Target)`,
      detail: challenge.explanation,
    });
  };

  return (
    <div className="rounded-lg border border-[#3E2C1E]/25 dark:border-white/15 bg-[#FFFDF7] dark:bg-[#1E1929] p-3.5 sm:p-4 space-y-3 shadow-sm">
      <div className="flex items-start justify-between gap-2 pb-2 border-b border-dashed border-[#3E2C1E]/20 dark:border-white/15">
        <div className="space-y-0.5 min-w-0">
          <h5 className="font-display text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white leading-snug">
            {challenge.title}
          </h5>
          <p className="text-[11px] text-[#4A3525] dark:text-[#DFD5EC] leading-relaxed">
            {challenge.brief}
          </p>
        </div>
        <Gauge className="w-4 h-4 text-[#255D88] dark:text-[#8AC8FA] shrink-0 mt-0.5" />
      </div>

      <div className="space-y-3">
        {challenge.bands.map((b, i) => {
          const val = vals[i];
          const inBand = val >= b.min && val <= b.max;
          const zoneLeft = ((b.min - 5) / 75) * 100;
          const zoneWidth = ((b.max - b.min) / 75) * 100;
          return (
            <div key={b.label} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-extrabold text-[#1C130C] dark:text-white">{b.label}</span>
                <span
                  className={`px-num text-[11px] font-extrabold ${
                    inBand ? 'text-[#1F6A27] dark:text-[#7CE085]' : 'text-[#8F590A] dark:text-[#FFD06B]'
                  }`}
                >
                  {val}% · target {b.min}–{b.max}% {inBand ? '✓' : ''}
                </span>
              </div>

              {/* Target sweet-spot indicator rail */}
              <div className="relative h-2 rounded-full bg-[#EFE2C5] dark:bg-[#352C44] overflow-hidden">
                <div
                  aria-hidden="true"
                  className={`absolute top-0 bottom-0 transition-colors ${
                    inBand ? 'bg-[#2F7536]/35 dark:bg-[#7CE085]/35' : 'bg-[#E5A93B]/35 dark:bg-[#FFD06B]/30'
                  }`}
                  style={{ left: `${zoneLeft}%`, width: `${zoneWidth}%` }}
                />
                <div
                  className={`absolute top-0 bottom-0 w-1.5 rounded-full -translate-x-1/2 transition-all duration-100 ${
                    inBand ? 'bg-[#1F6A27] dark:bg-[#7CE085]' : 'bg-[#B83224] dark:bg-[#FFD06B]'
                  }`}
                  style={{ left: `${Math.max(0, Math.min(100, ((val - 5) / 75) * 100))}%` }}
                />
              </div>

              <input
                type="range"
                min={5}
                max={80}
                value={val}
                aria-label={`Alokasi ${b.label}`}
                onChange={(e) => updateIdx(i as 0 | 1 | 2, Number(e.target.value))}
                className="w-full accent-[#255D88] dark:accent-[#8AC8FA] cursor-pointer"
              />
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={submit}
        className={`w-full py-2.5 text-xs font-extrabold min-h-[44px] cursor-pointer px-num ${
          hits === 3 ? 'px-btn-gold' : 'px-btn-primary'
        }`}
      >
        Terapkan Alokasi ({hits}/3 Target Optimal)
      </button>
    </div>
  );
}
