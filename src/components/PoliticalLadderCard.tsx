import { AlertCircle, Calendar, CheckCircle2, Circle } from 'lucide-react';
import { GameState } from '../types/game';
import {
  getElectionCalendar,
  getNextPoliticalStep,
  POLITICAL_CAREER_LADDER_STEPS,
} from '../lib/gameEngine';
import { formatRp } from '../lib/format';

export function PoliticalLadderCard({ game }: { game: GameState }) {
  const currentLvl = game.career.politicalLevel;
  const nextStep = getNextPoliticalStep(game);
  const pilkadaCal = getElectionCalendar(game.year, 4);
  const nasCal = getElectionCalendar(game.year, 9);
  const stages = [
    { id: 'pendaftaran', label: 'Daftar' },
    { id: 'kampanye', label: 'Kampanye' },
    { id: 'pemungutan_suara', label: 'Coblos' },
    { id: 'hasil', label: 'Hasil' },
  ] as const;
  const activeStage = game.activeElection?.stage ?? nasCal.stage;
  const activeStageIdx = stages.findIndex((s) => s.id === activeStage);

  return (
    <section
      aria-label="Tangga Karier dan Kalender Pemilu"
      className="px-card p-3.5 sm:p-4 space-y-4"
    >
      {/* Visual Political Career Ladder */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#3E2C1E]/12 dark:border-white/10">
          <h4 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
            Tangga Karier Politik
          </h4>
          {game.career.termStart && game.career.termEnd && (
            <span className="px-num text-[11px] font-bold text-[#1E4B78] dark:text-[#9AC9F7]">
              Masa Jabatan {game.career.termStart}–{game.career.termEnd}
            </span>
          )}
        </div>

        <div className="sm:overflow-x-auto pb-1">
          <div className="grid grid-cols-2 gap-1.5 sm:flex sm:items-stretch sm:min-w-max">
            {POLITICAL_CAREER_LADDER_STEPS.map((step, idx) => {
              const isCurrent =
                currentLvl === step.level ||
                (step.level === 4 && currentLvl === 6) ||
                (step.level === 3 && currentLvl === 5);
              const isNext = nextStep.targetLevel === step.level && !isCurrent;
              const isPassed = currentLvl > step.level;

              return (
                <div key={step.level} className="flex items-center gap-1 min-w-0">
                  <div
                    title={`${step.title}: ${step.requirement}`}
                    className={`w-full sm:w-[100px] px-2.5 py-2 rounded-lg border text-center transition-colors min-w-0 ${
                      isCurrent
                        ? 'bg-[#B83224] text-white border-[#8E2419]'
                        : isNext
                          ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#1C130C] dark:text-[#FFD06B] border-[#C99B3B]/70'
                          : isPassed
                            ? 'bg-[#E3F5E4] dark:bg-[#1E3323] text-[#1F5A24] dark:text-[#86E08E] border-[#4B9A52]/60'
                            : 'bg-[#FFFDF7] dark:bg-[#262030] text-[#574537] dark:text-[#D9CEBE] border-[#3E2C1E]/18 dark:border-white/15'
                    }`}
                  >
                    <div className="text-[11px] font-extrabold leading-tight truncate">
                      {step.shortLabel}
                    </div>
                    <div className="text-[10px] mt-0.5 opacity-85 leading-tight">
                      {isCurrent
                        ? 'Menjabat'
                        : isNext
                          ? 'Target'
                          : isPassed
                            ? 'Selesai'
                            : step.isAlternative
                              ? 'Alternatif'
                              : 'Tahap'}
                    </div>
                  </div>
                  {idx < POLITICAL_CAREER_LADDER_STEPS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="hidden sm:block w-2.5 h-px bg-[#3E2C1E]/25 dark:bg-white/25 shrink-0"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Next Step Card + 5-Year Election Calendar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-7 px-bento-tile p-3 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[10.5px] font-semibold text-[#6C5440] dark:text-[#B8ACC9]">
                Langkah Berikutnya
              </div>
              <div className="text-sm font-extrabold text-[#1C130C] dark:text-white leading-tight mt-0.5">
                {nextStep.targetTitle}
              </div>
            </div>
            <span
              className={`text-[11px] font-extrabold shrink-0 whitespace-nowrap ${
                nextStep.eligible
                  ? 'text-[#225C2A] dark:text-[#7CE085]'
                  : 'text-[#8C5B0B] dark:text-[#FFD06B]'
              }`}
            >
              {nextStep.eligible ? 'Memenuhi Syarat' : 'Belum Siap'}
            </span>
          </div>

          <div className="space-y-1 text-[11px]">
            {nextStep.metRequirements.map((r, i) => (
              <div key={`m-${i}`} className="flex items-start gap-1.5 text-[#225C2A] dark:text-[#86E08E]">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{r}</span>
              </div>
            ))}
            {nextStep.unmetRequirements.map((r, i) => (
              <div key={`u-${i}`} className="flex items-start gap-1.5 text-[#9E2B1E] dark:text-[#FF9E8E]">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{r}</span>
              </div>
            ))}
          </div>

          <div className="text-[11px] text-[#574537] dark:text-[#D9CEBE] pt-2 border-t border-[#3E2C1E]/12 dark:border-white/10 space-y-0.5">
            {nextStep.estimatedCost > 0 && (
              <div className="px-num">
                Estimasi biaya: <strong className="text-[#1C130C] dark:text-white">{formatRp(nextStep.estimatedCost)}</strong>
              </div>
            )}
            <div>Risiko: {nextStep.riskSummary}</div>
          </div>
        </div>

        <div className="md:col-span-5 rounded-xl border border-[#1E4B78]/20 dark:border-[#6A8AB5]/30 bg-[#F3F8FD] dark:bg-[#1E2736] p-3 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1E4B78] dark:text-[#9AC9F7]">
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span>Kalender Pemilu 5 Tahunan</span>
          </div>

          <div className="divide-y divide-[#1E4B78]/12 dark:divide-white/10 text-[11px]">
            <div className="py-1.5 flex items-center justify-between gap-2">
              <span className="text-[#3B4C63] dark:text-[#C7D6EA]">Pileg / Pilpres</span>
              <span className="px-num font-extrabold text-[#1C130C] dark:text-white">
                {nasCal.yearsUntil === 0
                  ? `Tahun ini (${nasCal.electionYear})`
                  : `${nasCal.electionYear} · ${nasCal.yearsUntil} thn`}
              </span>
            </div>
            <div className="py-1.5 flex items-center justify-between gap-2">
              <span className="text-[#3B4C63] dark:text-[#C7D6EA]">Pilkada Serentak</span>
              <span className="px-num font-extrabold text-[#1C130C] dark:text-white">
                {pilkadaCal.yearsUntil === 0
                  ? `Tahun ini (${pilkadaCal.electionYear})`
                  : `${pilkadaCal.electionYear} · ${pilkadaCal.yearsUntil} thn`}
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-[#1E4B78]/12 dark:border-white/10 space-y-1.5">
            <div className="text-[10.5px] font-semibold text-[#3B4C63] dark:text-[#C7D6EA]">
              Tahapan: <strong className="text-[#1C130C] dark:text-white">{nasCal.stageLabel}</strong>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {stages.map((st, idx) => {
                const active = idx === activeStageIdx;
                const done = idx < activeStageIdx;
                return (
                  <div
                    key={st.id}
                    className={`flex items-center gap-1 text-[10px] ${
                      active
                        ? 'font-extrabold text-[#B83224] dark:text-[#FFD06B]'
                        : done
                          ? 'font-bold text-[#225C2A] dark:text-[#7CE085]'
                          : 'text-[#574537]/75 dark:text-[#B8ACC9]/75'
                    }`}
                  >
                    <Circle className={`w-2 h-2 shrink-0 ${active || done ? 'fill-current' : ''}`} />
                    <span className="truncate">{st.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
