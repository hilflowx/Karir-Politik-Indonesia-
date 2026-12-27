import { AlertTriangle, ChevronRight, CheckCircle2, Circle, Compass } from 'lucide-react';
import { YearlyGoal } from '../lib/yearlyGoals';

interface YearlyGoalsCardProps {
  goals: YearlyGoal[];
  onSelectGoal: (goal: YearlyGoal) => void;
}

export function YearlyGoalsCard({ goals, onSelectGoal }: YearlyGoalsCardProps) {
  if (goals.length === 0) return null;

  return (
    <section
      aria-label="Panduan target tahunan"
      className="px-card-flat bg-[#FFFBF0] dark:bg-[#231D2E] overflow-hidden"
    >
      <div className="px-3 py-2 flex items-center justify-between gap-2 border-b border-[#EFE2C5] dark:border-[#352C44]">
        <div className="flex items-center gap-1.5 min-w-0">
          <Compass className="w-3.5 h-3.5 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
          <h3 className="text-[11px] font-extrabold text-[#1C130C] dark:text-white truncate">
            Target Tahun Ini
          </h3>
        </div>
        <span className="px-num text-[10px] font-medium text-[#5A4331] dark:text-[#DDD2EC] whitespace-nowrap shrink-0">
          {goals.length} prioritas
        </span>
      </div>

      <div className="divide-y divide-[#EFE2C5] dark:divide-[#352C44]">
        {goals.map((goal) => {
          const isWarning = goal.status === 'warning';
          const isReady = goal.status === 'ready';
          return (
            <button
              key={goal.id}
              type="button"
              onClick={() => onSelectGoal(goal)}
              className="group w-full px-3 py-2 min-h-[44px] flex items-center justify-between gap-2.5 text-left hover:bg-[#F5ECD4]/80 dark:hover:bg-[#2E263D] active:scale-[0.985] transition-all duration-150 cursor-pointer"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  {isWarning ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-[#B83224] dark:text-[#FF9E8E] shrink-0 transition-transform duration-150 group-hover:scale-110" />
                  ) : isReady ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D32] dark:text-[#8BE092] shrink-0 transition-transform duration-150 group-hover:scale-110" />
                  ) : (
                    <Circle className="w-3 h-3 text-[#9E6B15] dark:text-[#FFD06B] shrink-0 transition-transform duration-150 group-hover:scale-110" />
                  )}
                  <span className="text-xs font-bold text-[#1C130C] dark:text-white truncate">
                    {goal.title}
                  </span>
                </div>
                <p className="text-[11px] text-[#5A4331] dark:text-[#DDD2EC] leading-snug pl-5 truncate px-num">
                  {goal.detail}
                </p>
              </div>

              <span
                className={`inline-flex items-center gap-0.5 text-[11px] font-bold whitespace-nowrap shrink-0 ${
                  isWarning
                    ? 'text-[#B83224] dark:text-[#FF9E8E]'
                    : isReady
                      ? 'text-[#2E7D32] dark:text-[#8BE092]'
                      : 'text-[#6B4E16] dark:text-[#FFD06B]'
                }`}
              >
                <span>{goal.ctaLabel}</span>
                <ChevronRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
