import {
  Briefcase,
  Building2,
  GraduationCap,
  HeartHandshake,
  Landmark,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { EventChoice, GameEvent, GameState } from '../types/game';

interface EventMessageSheetProps {
  game: GameState;
  event: GameEvent;
  onChoose: (choice: EventChoice) => void;
  onDismiss?: () => void;
}

function getSenderMeta(event: GameEvent, game: GameState): {
  sender: string;
  roleLabel: string;
  badgeBg: string;
  icon: React.ComponentType<{ className?: string }>;
} {
  const jobLabel =
    game.career.ministerialTitle ||
    (game.career.politicalLevel >= 1 ? game.career.politicalTitle : '') ||
    (game.career.bureaucracyTrack ? game.career.workTitle : '') ||
    (game.career.workPath !== 'none' ? game.career.workTitle : 'Warga');

  switch (event.category) {
    case 'career':
      return {
        sender: 'Situasi Kerja',
        roleLabel: jobLabel,
        badgeBg: 'bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#8F5F0D] dark:text-[#FFD06B]',
        icon: Briefcase,
      };
    case 'policy':
      return {
        sender: 'Dilema Jabatan',
        roleLabel: jobLabel,
        badgeBg: 'bg-[#DCECF9] dark:bg-[#1E2B3A] text-[#23486E] dark:text-[#8EC5F0]',
        icon: Landmark,
      };
    case 'party':
      return {
        sender: 'Dinamika Partai',
        roleLabel: game.career.partyRank !== 'none' ? `Kader ${game.career.partyRank}` : 'Politik',
        badgeBg: 'bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A]',
        icon: Building2,
      };
    case 'crisis':
      return {
        sender: 'Kabar Mendadak',
        roleLabel: game.provinceName,
        badgeBg: 'bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A]',
        icon: ShieldAlert,
      };
    case 'childhood':
    case 'education':
      return {
        sender: 'Sekolah & Rumah',
        roleLabel:
          game.education.currentLevel !== 'prasekolah' &&
          game.education.currentLevel !== 'selesai'
            ? game.education.currentLevel
            : 'Masa Kecil',
        badgeBg: 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2A5E2E] dark:text-[#7CE085]',
        icon: GraduationCap,
      };
    case 'family':
      return {
        sender: 'Kejadian Keluarga',
        roleLabel: 'Rumah Tangga',
        badgeBg: 'bg-[#EDE4F7] dark:bg-[#2F243F] text-[#5B3A88] dark:text-[#C7A6F5]',
        icon: HeartHandshake,
      };
    default:
      return {
        sender: 'Kejadian Tahun Ini',
        roleLabel: jobLabel,
        badgeBg: 'bg-[#EFE2C5] dark:bg-[#352C44] text-[#4A3525] dark:text-[#FFD06B]',
        icon: Sparkles,
      };
  }
}

export function EventMessageSheet({
  game,
  event,
  onChoose,
}: EventMessageSheetProps) {
  const meta = getSenderMeta(event, game);
  const Icon = meta.icon;

  return (
    <div
      className="fixed inset-x-0 top-0 event-above-dock z-[45] bg-black/48 backdrop-blur-[2px] flex items-end justify-center px-2 sm:px-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={event.title}
    >
      <div
        className="fx-sheet-from-dock bg-[#FFFDF7] dark:bg-[#272133] border-2 border-b-0 border-[#3E2C1E] dark:border-[#8B7BA3] w-full sm:max-w-lg max-h-[calc(100dvh-108px)] sm:max-h-[calc(100dvh-132px)] rounded-t-2xl rounded-b-none shadow-[0_-10px_32px_rgba(28,19,12,0.28)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top drag bar */}
        <div className="pt-2 pb-1 flex justify-center shrink-0">
          <span className="w-10 h-1 rounded-full bg-[#3E2C1E]/25 dark:bg-white/25" />
        </div>

        {/* Event header */}
        <div className="px-3 py-2.5 sm:px-4 sm:py-3 flex items-center justify-between gap-2 border-b border-[#EFE2C5] sm:border-b-2 dark:border-[#362E44] bg-[#F7EED7] dark:bg-[#1E1929]">
          <div className="flex items-center gap-2 min-w-0">
            <span className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border border-[#3E2C1E]/25 dark:border-[#8B7BA3]/40 flex items-center justify-center shrink-0 ${meta.badgeBg}`}>
              <Icon className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#1C130C] dark:text-white truncate">
                {meta.sender}
              </div>
              <div className="px-num text-[11px] text-[#5A4331] dark:text-[#D2C7E2] truncate">
                {meta.roleLabel} · {event.year} ({event.age} thn)
              </div>
            </div>
          </div>
          <span className="px-num text-[10px] font-extrabold px-2 py-0.5 sm:py-1 rounded-lg bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#8F5F0D] dark:text-[#FFD06B] border border-[#E5A93B]/60 shrink-0">
            Pilih 1
          </span>
        </div>

        {/* Message body & choices */}
        <div className="p-3 sm:p-5 space-y-2.5 sm:space-y-3.5 flex-1 min-h-0 overflow-y-auto">
          <div className="rounded-2xl rounded-tl-sm bg-[#EFE2C5]/65 dark:bg-[#1E1929] border border-[#3E2C1E]/20 sm:border-2 dark:border-[#6A5C7E]/45 p-2.5 sm:p-3.5 space-y-1">
            <h2 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white leading-snug">
              {event.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#3E2C1E] dark:text-[#E3DAF0] leading-relaxed">
              {event.description}
            </p>
          </div>

          <div className="text-[11px] font-bold text-[#5A4331] dark:text-[#D2C7E2]">
            Pilih jawabanmu:
          </div>

          <div className="space-y-1.5 sm:space-y-2">
            {event.choices.map((choice) => {
              const isRisky = Boolean(choice.dirtyFundDelta || (choice.ottRiskDelta && choice.ottRiskDelta > 0));
              return (
                <button
                  key={choice.id}
                  type="button"
                  onClick={() => onChoose(choice)}
                  className={`px-btn w-full p-2.5 sm:p-3.5 text-left rounded-xl min-h-[42px] sm:min-h-[48px] cursor-pointer space-y-0.5 sm:space-y-1 ${
                    isRisky
                      ? 'bg-[#FCE4DF]/70 dark:bg-[#3A2226] hover:bg-[#FCE4DF] dark:hover:bg-[#49292E]'
                      : 'bg-[#FFFBF0] dark:bg-[#2B2536] hover:bg-[#DCF2DC]/60 dark:hover:bg-[#1E3325]'
                  }`}
                >
                  <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug">
                    {choice.label}
                  </div>
                  <div className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-snug">
                    {choice.summary}
                  </div>
                  {choice.effectHint && (
                    <div
                      className={`text-[11px] font-bold pt-0.5 ${
                        isRisky
                          ? 'text-[#9E2B1E] dark:text-[#FF8A7A]'
                          : 'text-[#2F7536] dark:text-[#7CE085]'
                      }`}
                    >
                      {choice.effectHint}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
