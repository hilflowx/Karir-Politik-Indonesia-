import { ArrowRight, CheckCircle2, ClipboardList, Coffee } from 'lucide-react';
import { effectToneClass, splitEffectHints } from './effectHints';

export interface CareerDutyCardItem {
  id: string;
  label: string;
  desc?: string;
  effectHint: string;
  costLabel?: string;
}

interface CareerDutiesDeskProps {
  title: string;
  subtitle: string;
  dutiesLeft: number;
  maxDutiesPerYear?: number;
  duties: CareerDutyCardItem[];
  restDuty: {
    id: string;
    label: string;
    desc?: string;
    effectHint: string;
  };
  accent?: 'gov' | 'private';
  onPerformDuty: (dutyId: string) => void;
  onPerformRest: () => void;
}

/**
 * Unified tactile annual task clipboard ("Agenda Kerja Tahunan") used across
 * all government agencies (ASN, BUMN, TNI, Polri, Lembaga) and private jobs.
 */
export function CareerDutiesDesk({
  title,
  subtitle,
  dutiesLeft,
  maxDutiesPerYear = 3,
  duties,
  restDuty,
  accent = 'gov',
  onPerformDuty,
  onPerformRest,
}: CareerDutiesDeskProps) {
  const doneCount = Math.max(0, Math.min(maxDutiesPerYear, maxDutiesPerYear - dutiesLeft));
  const allDone = dutiesLeft <= 0;
  const restHints = splitEffectHints(restDuty.effectHint);

  const tabTint =
    accent === 'private'
      ? 'bg-[#DCEAF7] dark:bg-[#223047] border-[#255D88]/40 dark:border-[#8AC8FA]/45 text-[#1B4261] dark:text-[#A9D6FF]'
      : 'bg-[#EBD9B4] dark:bg-[#3A304A] border-[#3E2C1E]/35 dark:border-[#8B7BA3]/50 text-[#2E1F13] dark:text-[#F5EBD6]';

  const bodyTint = allDone
    ? 'border-[#2F7536]/45 dark:border-[#7BE082]/40 bg-[#EBF5EC] dark:bg-[#1E2E22]'
    : accent === 'private'
      ? 'border-[#255D88]/40 dark:border-[#8AC8FA]/45 bg-[#EFF5FB] dark:bg-[#1E2635]'
      : 'border-[#3E2C1E]/35 dark:border-[#8B7BA3]/50 bg-[#F4E7C9] dark:bg-[#2B2437]';

  return (
    <div className="space-y-2.5">
      {/* Ear Tab + Unboxed Progress Header */}
      <div className="flex items-end justify-between gap-2 px-1">
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg border-x-2 border-t-2 text-[11px] font-extrabold -mb-[12px] relative z-[2] ${tabTint}`}
        >
          <ClipboardList className="w-3.5 h-3.5 shrink-0" />
          <span className="whitespace-nowrap">{title}</span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-[#5A4331] dark:text-[#D2C7E2] pb-0.5 min-w-0">
          <span className="px-num whitespace-nowrap font-semibold">
            {doneCount}/{maxDutiesPerYear} selesai
          </span>
          <span aria-hidden="true" className="hidden sm:inline opacity-50">
            ·
          </span>
          <span className="hidden sm:inline truncate max-w-[180px] opacity-85">{subtitle}</span>
        </div>
      </div>

      {/* Main Clipboard Body */}
      <div
        className={`relative rounded-xl rounded-tl-none border-2 overflow-hidden shadow-[2px_2px_0px_rgba(62,44,30,0.2)] dark:shadow-[2px_2px_0px_rgba(14,11,20,0.48)] ${bodyTint}`}
      >
        <div aria-hidden="true" className="h-1.5 w-full bg-[#3E2C1E]/10 dark:bg-white/10" />

        <div className="p-3 sm:p-4 space-y-3">
          {/* Top Quota Checklist Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-dashed border-[#3E2C1E]/20 dark:border-white/15">
            <div className="flex items-center gap-2.5 text-[11px] font-bold text-[#3E2C1E] dark:text-[#F5EBD6]">
              <span>Kuota Tahunan:</span>
              <div className="flex items-center gap-2" aria-label={`Kuota tugas terpakai ${doneCount} dari ${maxDutiesPerYear}`}>
                {Array.from({ length: maxDutiesPerYear }).map((_, i) => {
                  const isDone = i < doneCount;
                  return (
                    <span
                      key={i}
                      className={`inline-flex items-center gap-1 px-num ${
                        isDone ? 'text-[#1F6A27] dark:text-[#7CE085]' : 'opacity-70'
                      }`}
                    >
                      <span
                        className={`inline-block w-2.5 h-2.5 rounded-sm border ${
                          isDone
                            ? 'bg-[#2F7536] border-[#1F5623] dark:bg-[#7CE085] dark:border-[#7CE085]'
                            : 'bg-transparent border-[#7D6654] dark:border-[#A494BC]'
                        }`}
                      />
                      <span className="hidden sm:inline text-[10.5px]">{i + 1}</span>
                    </span>
                  );
                })}
              </div>
            </div>

            {allDone ? (
              <span className="select-none border-2 border-[#2F7536] dark:border-[#7CE085] text-[#1F6A27] dark:text-[#7CE085] px-2 py-0.5 rounded text-[10px] font-extrabold tracking-wider uppercase fx-stamp-slam">
                Penuh
              </span>
            ) : (
              <span className="px-num text-[11px] font-bold text-[#5A4331] dark:text-[#D2C7E2]">
                Sisa {dutiesLeft} tindakan
              </span>
            )}
          </div>

          {allDone && (
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1F6A27] dark:text-[#8EE896] bg-[#FFFDF7]/85 dark:bg-[#1A281E] border border-[#2F7536]/30 rounded-lg px-3 py-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                Seluruh kuota tugas tahun ini sudah terpenuhi. Tekan <strong>+1 THN</strong> untuk membuka agenda tahun berikutnya.
              </span>
            </div>
          )}

          {/* Duty Action Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {duties.map((duty, idx) => {
              const hints = splitEffectHints(duty.effectHint);
              return (
                <button
                  key={duty.id}
                  type="button"
                  disabled={allDone}
                  onClick={() => onPerformDuty(duty.id)}
                  className="group relative flex flex-col justify-between gap-2 rounded-lg border-2 border-[#3E2C1E]/25 dark:border-[#8B7BA3]/40 bg-[#FFFDF7] dark:bg-[#1F1A2A] hover:border-[#B83224] dark:hover:border-[#FFD06B] hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985] disabled:opacity-55 disabled:hover:translate-y-0 disabled:hover:border-[#3E2C1E]/25 p-3 text-left min-h-[96px] cursor-pointer transition-all duration-150 shadow-[1.5px_1.5px_0px_rgba(62,44,30,0.16)] dark:shadow-[1.5px_1.5px_0px_rgba(0,0,0,0.38)]"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-num text-[10.5px] font-extrabold text-[#7D6654] dark:text-[#BFAED6] group-hover:text-[#B83224] dark:group-hover:text-[#FFD06B] transition-colors">
                        0{idx + 1}.
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        {duty.costLabel && (
                          <span className="px-num text-[10.5px] font-extrabold text-[#A6281B] dark:text-[#FF8C7E]">
                            {duty.costLabel}
                          </span>
                        )}
                        <ArrowRight className="w-3.5 h-3.5 text-[#7D6654] dark:text-[#BFAED6] opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:text-[#B83224] dark:group-hover:text-[#FFD06B] transition-all" />
                      </div>
                    </div>

                    <div className="text-xs sm:text-[13px] font-extrabold leading-snug text-[#1C130C] dark:text-white">
                      {duty.label}
                    </div>
                    {duty.desc && (
                      <p className="text-[11px] text-[#4A3525] dark:text-[#DDD2EC] leading-snug">
                        {duty.desc}
                      </p>
                    )}
                  </div>

                  {/* Clean unboxed effect readout */}
                  <div className="pt-1.5 border-t border-[#3E2C1E]/10 dark:border-white/10 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10.5px] font-bold px-num">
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
                </button>
              );
            })}
          </div>

          {/* Dedicated Rest / Annual Leave Bar */}
          <button
            type="button"
            disabled={allDone}
            onClick={onPerformRest}
            className="group w-full rounded-lg border border-[#2F7536]/40 dark:border-[#7BE082]/40 bg-[#E6F4E8] dark:bg-[#1C2F22] hover:bg-[#D8EEDC] dark:hover:bg-[#233B2A] active:scale-[0.99] disabled:opacity-55 px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left min-h-[48px] cursor-pointer transition-all duration-150"
          >
            <div className="flex items-start sm:items-center gap-2.5 min-w-0">
              <Coffee className="w-4 h-4 text-[#1F6A27] dark:text-[#7CE085] shrink-0 mt-0.5 sm:mt-0" />
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-[#194D1E] dark:text-[#9BE8A3] leading-snug">
                  {restDuty.label}
                </div>
                {restDuty.desc && (
                  <div className="text-[10.5px] text-[#2F5B33] dark:text-[#C5E4C8] leading-snug">
                    {restDuty.desc}
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10.5px] font-extrabold px-num shrink-0 pl-6 sm:pl-0">
              {restHints.map((h, hi) => (
                <span key={h.text} className="inline-flex items-center gap-1.5">
                  {hi > 0 && (
                    <span aria-hidden="true" className="text-[#5A855E] dark:text-[#6B9B70]">
                      ·
                    </span>
                  )}
                  <span className={effectToneClass(h.tone)}>{h.text}</span>
                </span>
              ))}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
