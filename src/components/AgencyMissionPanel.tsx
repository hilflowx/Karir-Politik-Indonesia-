import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import {
  AGENCY_KPI_LABEL,
  AgencyGroup,
  DispatchApproach,
  pickDispatchForYear,
  pickDossierForYear,
} from '../data/agencyMissions';
import { GameState } from '../types/game';
import { effectToneClass, splitEffectHints } from './career/effectHints';

interface AgencyMissionPanelProps {
  game: GameState;
  group: AgencyGroup;
  agencyShortLabel: string;
  dutiesLeft: number;
  dossierOnly?: boolean;
  onUpdate: (next: GameState, toast?: string) => void;
  onSound?: (kind: 'click' | 'good' | 'warn' | 'coin' | 'gavel' | 'fanfare' | 'ott' | 'levelup') => void;
  onNotice?: (text: string) => void;
}

const clamp100 = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

export function AgencyMissionPanel({
  game,
  group,
  agencyShortLabel,
  dutiesLeft,
  dossierOnly = false,
  onUpdate,
  onSound,
  onNotice,
}: AgencyMissionPanelProps) {
  const [mode, setMode] = useState<'none' | 'dispatch' | 'dossier'>('none');
  const [flaggedRows, setFlaggedRows] = useState<number[]>([]);
  const [dossierYearDone, setDossierYearDone] = useState<number | null>(null);
  const [dispatchYearDone, setDispatchYearDone] = useState<number | null>(null);
  const [lastResult, setLastResult] = useState<{
    ok: boolean;
    title: string;
    detail: string;
  } | null>(null);

  const dossier = pickDossierForYear(group, game.year);
  const dispatch = pickDispatchForYear(group, game.year);
  const kpiLabel = AGENCY_KPI_LABEL[group];

  const dossierDone =
    dossierYearDone === game.year ||
    game.log.some((l) => l.year === game.year && l.text.includes(`[Inspeksi ${agencyShortLabel}]`));
  const dispatchDone =
    dispatchYearDone === game.year ||
    game.log.some((l) => l.year === game.year && l.text.includes(`[Operasi ${agencyShortLabel}]`));

  const computeChance = (app: DispatchApproach) => {
    const statVal = game.stats[app.statBonusKey] ?? 50;
    const stressPenalty = (game.career.workStress ?? 25) >= 70 ? -12 : 0;
    return Math.max(
      25,
      Math.min(96, Math.round(app.baseSuccess + (statVal - 50) * 0.35 + stressPenalty)),
    );
  };

  const handleStamp = (approve: boolean) => {
    const isCorrect = approve === dossier.isValid;
    const prevDone = game.career.dutiesYear === game.year ? (game.career.dutiesDoneThisYear ?? 0) : 0;
    const nextPerf = clamp100((game.career.jobPerformance ?? 50) + (isCorrect ? 7 : -6));
    const nextRep = clamp100((game.career.agencyReputation ?? 50) + (isCorrect ? 5 : -4));
    const nextStress = clamp100((game.career.workStress ?? 25) + (isCorrect ? 4 : 9));
    const nextInt = clamp100(game.stats.integritas + (isCorrect ? 3 : -3));
    const nextOtt = clamp100(game.ottRisk + (isCorrect ? -3 : approve ? 5 : 2));

    const summary = isCorrect
      ? `[Inspeksi ${agencyShortLabel}] Tepat! ${dossier.explanation}`
      : `[Inspeksi ${agencyShortLabel}] Keliru. ${dossier.explanation}`;

    setDossierYearDone(game.year);
    setFlaggedRows([]);
    setLastResult({
      ok: isCorrect,
      title: isCorrect
        ? 'Pemeriksaan Tepat (+7 SKP · +5 Reputasi)'
        : 'Teguran Inspektorat (-6 SKP)',
      detail: dossier.explanation,
    });
    setMode('none');
    onSound?.(isCorrect ? 'good' : 'warn');
    onNotice?.(isCorrect ? 'Inspeksi berkas akurat!' : 'Keputusan inspeksi meleset.');

    onUpdate(
      {
        ...game,
        ottRisk: nextOtt,
        stats: { ...game.stats, integritas: nextInt },
        career: {
          ...game.career,
          jobPerformance: nextPerf,
          agencyReputation: nextRep,
          workStress: nextStress,
          dutiesYear: game.year,
          dutiesDoneThisYear: Math.min(3, prevDone + 1),
        },
        log: [
          ...game.log,
          {
            year: game.year,
            age: game.age,
            text: summary,
            type: (isCorrect ? 'good' : 'warn') as 'good' | 'warn',
          },
        ].slice(-100),
      },
      isCorrect ? 'Verifikasi berkas tepat!' : 'Evaluasi inspektorat.',
    );
  };

  const handleDispatch = (app: DispatchApproach) => {
    const chance = computeChance(app);
    const roll = Math.random() * 100;
    const ok = roll <= chance;
    const prevDone = game.career.dutiesYear === game.year ? (game.career.dutiesDoneThisYear ?? 0) : 0;

    const perfD = ok ? app.perfSuccess : -4;
    const repD = ok ? app.repSuccess : -3;
    const satD = ok ? app.satSuccess : -4;

    const nextPerf = clamp100((game.career.jobPerformance ?? 50) + perfD);
    const nextRep = clamp100((game.career.agencyReputation ?? 50) + repD);
    const nextSat = clamp100((game.career.jobSatisfaction ?? 58) + satD);
    const nextStress = clamp100((game.career.workStress ?? 25) + app.stressDelta);
    const nextInt = clamp100(game.stats.integritas + app.integritasDelta);
    const nextOtt = clamp100(game.ottRisk + app.ottDelta);
    const cashGain = ok ? app.cashDelta : 0;

    const summary = `[Operasi ${agencyShortLabel}] ${app.label}: ${
      ok
        ? `Sukses (SKP +${perfD}, Reputasi +${repD})`
        : `Kurang mulus (SKP ${perfD}, Stres +${app.stressDelta})`
    }.`;

    setDispatchYearDone(game.year);
    setLastResult({
      ok,
      title: ok ? `${app.label} Berhasil (${chance}%)` : `${app.label} Dievaluasi (${chance}%)`,
      detail: ok
        ? `SKP +${perfD} · Reputasi +${repD}${cashGain > 0 ? ` · +Rp ${cashGain} jt` : ''}${app.ottDelta > 0 ? ` · Risiko OTT +${app.ottDelta}` : ''}`
        : `SKP ${perfD} · Reputasi ${repD} · Stres +${app.stressDelta}`,
    });
    setMode('none');
    onSound?.(ok ? 'good' : 'warn');
    onNotice?.(ok ? 'Penugasan berhasil!' : 'Hasil penugasan kurang optimal.');

    onUpdate(
      {
        ...game,
        cash: game.cash + cashGain,
        ottRisk: nextOtt,
        stats: { ...game.stats, integritas: nextInt },
        career: {
          ...game.career,
          jobPerformance: nextPerf,
          agencyReputation: nextRep,
          jobSatisfaction: nextSat,
          workStress: nextStress,
          dutiesYear: game.year,
          dutiesDoneThisYear: Math.min(3, prevDone + 1),
        },
        log: [
          ...game.log,
          {
            year: game.year,
            age: game.age,
            text: summary,
            type: (ok ? 'good' : 'warn') as 'good' | 'warn',
          },
        ].slice(-100),
      },
      ok ? 'Penugasan selesai!' : 'Penugasan dievaluasi.',
    );
  };

  const allDone = dossierDone && (dossierOnly || dispatchDone);

  return (
    <div className="space-y-2.5">
      {/* Folder Tab */}
      <div className="flex items-end justify-between gap-2 px-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg border-x-2 border-t-2 border-[#3E2C1E]/35 dark:border-[#8B7BA3]/50 bg-[#EBD9B4] dark:bg-[#3A304A] text-[11px] font-extrabold text-[#2E1F13] dark:text-[#F5EBD6] -mb-[12px] relative z-[2]">
          <FileSearch className="w-3.5 h-3.5 text-[#255D88] dark:text-[#8AC8FA] shrink-0" />
          <span className="whitespace-nowrap">
            {dossierOnly ? `Inspeksi Berkas ${agencyShortLabel}` : `Meja Inspeksi ${agencyShortLabel}`}
          </span>
        </div>
        <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] pb-0.5 truncate max-w-[190px] font-semibold">
          {kpiLabel}
        </div>
      </div>

      {/* Main Inspection Folder */}
      <div
        className={`relative rounded-xl rounded-tl-none border-2 overflow-hidden transition-colors shadow-[2px_2px_0px_rgba(62,44,30,0.2)] dark:shadow-[2px_2px_0px_rgba(14,11,20,0.48)] ${
          allDone
            ? 'border-[#2F7536]/45 dark:border-[#7BE082]/40 bg-[#EBF5EC] dark:bg-[#1E2E22]'
            : 'border-[#3E2C1E]/35 dark:border-[#8B7BA3]/50 bg-[#F4E7C9] dark:bg-[#2B2437]'
        }`}
      >
        <div aria-hidden="true" className="h-1.5 w-full bg-[#3E2C1E]/10 dark:bg-white/10" />

        <div className="p-3 sm:p-4 space-y-3">
          {/* Closed Header Sheet */}
          {mode === 'none' && (
            <div className="rounded-lg border border-[#3E2C1E]/20 dark:border-white/15 bg-[#FFFDF7] dark:bg-[#1F1A2A] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] font-semibold text-[#6A5240] dark:text-[#C4B7D6]">
                  <span className="font-extrabold text-[#1E5480] dark:text-[#8AC8FA]">
                    {dossier.docCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{dossier.unit}</span>
                  <span aria-hidden="true">·</span>
                  <span className="px-num">Sisa kuota {dutiesLeft}/3</span>
                </div>
                <h4 className="font-display text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white leading-snug">
                  {dossierDone ? 'Pemeriksaan berkas tahun ini selesai' : dossier.title}
                </h4>
                <p className="text-[11px] text-[#4A3525] dark:text-[#D9CEE8] leading-snug">
                  {dossierDone
                    ? 'Hasil verifikasi telah dicatat pada laporan tahunan instansi.'
                    : 'Tinjau rincian dokumen dengan teliti, tandai bagian janggal, lalu berikan keputusan sah atau tolak.'}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!dossierOnly && (
                  <button
                    type="button"
                    disabled={dispatchDone || dutiesLeft <= 0}
                    onClick={() => {
                      setMode('dispatch');
                      onSound?.('click');
                    }}
                    className="px-btn px-3 py-2 text-xs font-extrabold bg-[#DCEAF7] dark:bg-[#223047] text-[#1B4261] dark:text-[#A9D6FF] min-h-[42px] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>{dispatchDone ? 'Operasi ✓' : 'Operasi'}</span>
                  </button>
                )}

                {dossierDone ? (
                  <span className="select-none border-2 border-[#2F7536] dark:border-[#7CE085] text-[#1F6A27] dark:text-[#7CE085] px-2.5 py-0.5 rounded text-[10px] font-extrabold tracking-widest uppercase">
                    Diperiksa
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={dutiesLeft <= 0}
                    onClick={() => {
                      setMode('dossier');
                      onSound?.('click');
                    }}
                    className="px-btn-gold px-4 py-2 text-xs font-extrabold min-h-[42px] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 whitespace-nowrap group"
                  >
                    <FileSearch className="w-3.5 h-3.5 shrink-0" />
                    <span>Periksa Berkas</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Last Result Verdict Banner */}
          {lastResult && mode === 'none' && (
            <div
              className={`rounded-lg border p-3 text-xs flex items-start justify-between gap-3 fx-dossier-open ${
                lastResult.ok
                  ? 'bg-[#EEF8EF] dark:bg-[#1B2E20] border-[#4A9455]/45 text-[#1F5A24] dark:text-[#8BE092]'
                  : 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224]/45 text-[#8F2418] dark:text-[#FF9E94]'
              }`}
            >
              <div className="flex items-start gap-2 min-w-0">
                {lastResult.ok ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div className="min-w-0">
                  <div className="font-extrabold">{lastResult.title}</div>
                  <div className="text-[11px] opacity-95 mt-0.5 leading-snug">{lastResult.detail}</div>
                </div>
              </div>
              <span
                className={`hidden sm:inline-block select-none border-2 px-2 py-0.5 rounded text-[9.5px] font-extrabold tracking-widest uppercase shrink-0 fx-stamp-slam ${
                  lastResult.ok
                    ? 'border-[#2F7536] dark:border-[#7CE085] text-[#1F6A27] dark:text-[#7CE085]'
                    : 'border-[#B83224] dark:border-[#FF8C7E] text-[#A6281B] dark:text-[#FF8C7E]'
                }`}
              >
                {lastResult.ok ? 'Tepat' : 'Keliru'}
              </span>
            </div>
          )}

          {/* Interactive Operational Dispatch */}
          {mode === 'dispatch' && !dispatchDone && (
            <div className="space-y-3 fx-dossier-open">
              <div className="rounded-lg border border-[#255D88]/30 bg-[#FFFDF7] dark:bg-[#1E1929] p-3.5 flex items-start justify-between gap-2">
                <div className="space-y-0.5 min-w-0">
                  <div className="text-[10.5px] font-extrabold text-[#1E5480] dark:text-[#8AC8FA]">
                    Instruksi Operasi · {agencyShortLabel}
                  </div>
                  <h5 className="font-display text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug">
                    {dispatch.title}
                  </h5>
                  <p className="text-xs text-[#4A3525] dark:text-[#DFD5EC] leading-relaxed">
                    {dispatch.brief}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMode('none')}
                  aria-label="Tutup instruksi operasi"
                  className="inline-flex items-center gap-1 px-2 py-1 min-h-[34px] rounded-md border border-[#3E2C1E]/25 dark:border-white/20 bg-[#F5ECD7] dark:bg-[#2E2638] text-[11px] font-bold text-[#3E2C1E] dark:text-[#E3DAF0] cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {dispatch.approaches.map((app, idx) => {
                  const chance = computeChance(app);
                  const hints = splitEffectHints(app.tag);
                  return (
                    <button
                      key={app.id}
                      type="button"
                      onClick={() => handleDispatch(app)}
                      className="group rounded-lg border-2 border-[#3E2C1E]/28 dark:border-[#8B7BA3]/45 bg-[#FFFDF7] dark:bg-[#1B1726] hover:border-[#255D88] dark:hover:border-[#8AC8FA] active:scale-[0.985] p-3 text-left flex flex-col justify-between gap-2 cursor-pointer transition-all duration-150"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-[#255D88] dark:bg-[#8AC8FA] text-white dark:text-[#141D28] text-[11px] font-extrabold px-num">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span className="px-num text-xs font-extrabold text-[#1E5480] dark:text-[#8AC8FA]">
                            {chance}%
                          </span>
                        </div>
                        <div className="text-xs font-extrabold text-[#1C130C] dark:text-white leading-snug">
                          {app.label}
                        </div>
                        <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] leading-snug">
                          {app.summary}
                        </div>
                      </div>
                      <div className="pt-1.5 border-t border-[#3E2C1E]/10 dark:border-white/10 flex flex-wrap gap-x-1.5 gap-y-0.5 text-[10px] font-bold px-num">
                        {hints.map((h, hi) => (
                          <span key={h.text} className="inline-flex items-center gap-1">
                            {hi > 0 && <span aria-hidden="true" className="opacity-50">·</span>}
                            <span className={effectToneClass(h.tone)}>{h.text}</span>
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Interactive Document Inspection Mini-Game */}
          {mode === 'dossier' && !dossierDone && (
            <div className="rounded-lg border border-[#3E2C1E]/25 dark:border-white/15 bg-[#FFFDF7] dark:bg-[#1E1929] p-3.5 sm:p-4 space-y-3 shadow-sm fx-dossier-open">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-dashed border-[#3E2C1E]/22 dark:border-white/15">
                <div className="min-w-0 space-y-0.5 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10.5px] font-semibold text-[#6A5240] dark:text-[#C4B7D6] px-num">
                    <span className="font-extrabold text-[#B83224] dark:text-[#FFD06B]">
                      {dossier.docCode}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{dossier.unit}</span>
                  </div>
                  <h5 className="font-display text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white leading-snug">
                    {dossier.title}
                  </h5>
                </div>
                <button
                  type="button"
                  onClick={() => setMode('none')}
                  aria-label="Tutup pemeriksaan berkas"
                  className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[34px] rounded-md border border-[#3E2C1E]/25 dark:border-white/20 bg-[#F5ECD7] dark:bg-[#2E2638] text-[11px] font-bold text-[#3E2C1E] dark:text-[#E3DAF0] cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Tutup</span>
                </button>
              </div>

              <div className="text-[11px] font-semibold text-[#5A4331] dark:text-[#CFC3E0]">
                Ketuk bagian yang tampak janggal untuk menandai ({flaggedRows.length} ditandai).
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {dossier.fields.map((f, idx) => {
                  const marked = flaggedRows.includes(idx);
                  return (
                    <button
                      key={f.label}
                      type="button"
                      onClick={() =>
                        setFlaggedRows((prev) =>
                          prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx],
                        )
                      }
                      className={`rounded-lg px-3 py-2.5 border text-left min-h-[52px] cursor-pointer transition-colors ${
                        marked
                          ? 'bg-[#FFF0CA] dark:bg-[#3A2D1A] border-[#B83224] dark:border-[#FF8C7E]'
                          : 'bg-[#FAF5E8]/75 dark:bg-[#16121F] border-[#3E2C1E]/15 dark:border-white/12 hover:bg-[#EFE2C5]/65 dark:hover:bg-[#2A2236]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[10.5px] font-semibold text-[#6A5240] dark:text-[#C4B7D6]">
                        <span>{f.label}</span>
                        {marked && (
                          <span className="select-none border border-[#B83224] dark:border-[#FF8C7E] text-[#A6281B] dark:text-[#FF8C7E] px-1.5 py-0.5 rounded text-[9.5px] font-extrabold uppercase tracking-wider shrink-0 -rotate-3">
                            Curiga
                          </span>
                        )}
                      </div>
                      <div className="text-xs font-extrabold text-[#1C130C] dark:text-white mt-0.5 leading-snug">
                        {f.value}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleStamp(true)}
                  className="px-btn py-2.5 px-3 bg-[#DCF2DC] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#8BE092] border-[#2F7536] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 min-h-[44px] cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Setujui / Sah</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStamp(false)}
                  className="px-btn py-2.5 px-3 bg-[#FCE4DF] dark:bg-[#3A2226] text-[#8F2418] dark:text-[#FF9E94] border-[#B83224] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 min-h-[44px] cursor-pointer"
                >
                  <XCircle className="w-4 h-4 shrink-0" />
                  <span>Tolak / Audit</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
