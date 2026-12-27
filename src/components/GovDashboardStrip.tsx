import { useState } from 'react';
import {
  ArrowUpRight,
  Landmark,
  LogOut,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { POLITICAL_LADDER } from '../data/catalog';
import { formatRp } from '../lib/format';
import {
  getPoliticalOfficeResignInfo,
  getWealthSummary,
  resignFromPoliticalOffice,
} from '../lib/gameEngine';
import { ensurePresidencyMeta, getCurrentDynamicPresident } from '../lib/presidencyEngine';
import { GameState } from '../types/game';
import { ConfirmDialog } from './ConfirmDialog';
import { PoliticalLevelIcon } from './PixelItemIcon';

interface GovDashboardStripProps {
  game: GameState;
  onUpdate: (next: GameState, toast?: string) => void;
  onOpenPolitics: (sub?: 'jabatan' | 'pencalonan' | 'istana') => void;
  onOpenWealth: () => void;
  onSound?: (kind: 'click' | 'good' | 'warn' | 'gavel') => void;
}

export function GovDashboardStrip({
  game,
  onUpdate,
  onOpenPolitics,
  onOpenWealth,
  onSound,
}: GovDashboardStripProps) {
  const [confirmResign, setConfirmResign] = useState(false);

  const lvl = game.career.politicalLevel;
  const wealth = getWealthSummary(game);
  const presMeta = ensurePresidencyMeta(game);
  const currentPres = getCurrentDynamicPresident(presMeta);
  const myParty = game.parties.find((p) => p.id === game.career.partyId);
  const resignInfo = getPoliticalOfficeResignInfo(game);

  const officeTitle =
    game.career.ministerialTitle ||
    game.career.politicalTitle ||
    POLITICAL_LADDER[lvl]?.titleId ||
    'Warga Sipil';

  const isElectedOrCabinet = lvl >= 3;
  const termEnd =
    isElectedOrCabinet
      ? (game.career.termEnd ?? (lvl === 8 || lvl === 9 ? presMeta.currentTermEnd : undefined))
      : undefined;
  const termStart =
    termEnd !== undefined
      ? (game.career.termStart ?? Math.max(1900, termEnd - 5))
      : undefined;
  const yearsLeft = termEnd !== undefined ? Math.max(0, termEnd - game.year) : null;
  const termSpan =
    termStart !== undefined && termEnd !== undefined
      ? Math.max(1, termEnd - termStart)
      : 5;
  const elapsedPct =
    termStart !== undefined && termEnd !== undefined
      ? Math.min(100, Math.max(0, Math.round(((game.year - termStart) / termSpan) * 100)))
      : 0;

  const totalElections = game.electionWins + game.electionLosses;
  const approvalTone =
    game.publicApproval >= 65
      ? 'text-[#2F7536] dark:text-[#7BE082]'
      : game.publicApproval >= 40
        ? 'text-[#9E6B15] dark:text-[#FFD06B]'
        : 'text-[#B83224] dark:text-[#FF8A7A]';

  const integrityTone =
    game.ottRisk >= 45
      ? 'text-[#B83224] dark:text-[#FF8A7A]'
      : game.ottRisk >= 20
        ? 'text-[#9E6B15] dark:text-[#FFD06B]'
        : 'text-[#2F7536] dark:text-[#7BE082]';

  const officeMetaParts = [
    `Jenjang ${lvl}/9`,
    myParty ? myParty.shortName : 'Non-Partai',
    game.career.politicalSalary > 0 ? `${formatRp(game.career.politicalSalary)}/thn` : null,
  ].filter(Boolean);

  return (
    <section aria-label="Dasbor Pemerintahan" className="space-y-2 sm:space-y-3 min-w-0">
      {/* Primary Government Status Banner */}
      <div className="px-card overflow-hidden min-w-0">
        <div
          aria-hidden="true"
          className="h-1 sm:h-1.5 w-full bg-gradient-to-r from-[#B83224] via-[#E5A93B] to-[#B83224]"
        />
        <div className="p-2.5 sm:p-4 space-y-2 sm:space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="shrink-0">
                <PoliticalLevelIcon level={lvl} size={40} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-[#6B503B] dark:text-[#CFC3E0] leading-snug">
                  Status Jabatan Saat Ini
                  {lvl >= 9
                    ? ' · Kepala Negara'
                    : lvl === 8
                      ? ' · Kabinet Nasional'
                      : isElectedOrCabinet
                        ? ' · Pejabat Publik'
                        : ''}
                </div>
                <h2 className="font-pixel text-base sm:text-lg font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
                  {officeTitle}
                </h2>
                <div className="text-xs text-[#4A3525] dark:text-[#E3DAF0] px-num mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  {officeMetaParts.map((part, idx) => (
                    <span key={part} className="inline-flex items-center gap-1.5">
                      {idx > 0 && <span aria-hidden="true" className="opacity-50">·</span>}
                      <span>{part}</span>
                    </span>
                  ))}
                  {lvl < 9 && (
                    <>
                      <span aria-hidden="true" className="opacity-50">·</span>
                      <span className="truncate max-w-[200px]">
                        Presiden: {currentPres.name}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onSound?.('click');
                  onOpenPolitics(lvl >= 8 ? 'istana' : lvl >= 1 ? 'jabatan' : 'pencalonan');
                }}
                className="px-btn-primary px-3 py-1.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap min-h-[36px] sm:min-h-[40px] cursor-pointer"
              >
                <Landmark className="w-4 h-4 shrink-0" />
                <span>{lvl >= 8 ? 'Ruang Kabinet' : lvl >= 3 ? 'Kelola Jabatan' : 'Karier Politik'}</span>
              </button>
              {resignInfo.canResign && lvl >= 3 && !game.activeElection && (
                <button
                  type="button"
                  onClick={() => {
                    onSound?.('click');
                    setConfirmResign(true);
                  }}
                  className="px-btn px-2.5 py-1.5 text-xs font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] inline-flex items-center justify-center gap-1.5 whitespace-nowrap min-h-[36px] sm:min-h-[40px] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>{resignInfo.buttonLabel}</span>
                </button>
              )}
            </div>
          </div>

          {termStart !== undefined && termEnd !== undefined && yearsLeft !== null && (
            <div className="pt-2.5 border-t border-[#3E2C1E]/12 dark:border-white/10 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-num">
                <span className="text-[#4A3525] dark:text-[#E3DAF0]">
                  Masa Jabatan <strong className="text-[#1C130C] dark:text-white">{termStart}–{termEnd}</strong>
                </span>
                <span
                  className={`font-bold ${
                    yearsLeft <= 1
                      ? 'text-[#B83224] dark:text-[#FF8A7A]'
                      : 'text-[#6B503B] dark:text-[#FFD06B]'
                  }`}
                >
                  {yearsLeft === 0 ? 'Selesai tahun ini' : `Sisa ${yearsLeft} tahun`}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#EFE2C5] dark:bg-[#352C44] overflow-hidden border border-[#3E2C1E]/15 dark:border-white/10">
                <div
                  className="h-full px-bar-fill"
                  style={{
                    width: `${elapsedPct}%`,
                    backgroundColor: yearsLeft <= 1 ? '#B83224' : '#E5A93B',
                  }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 4-Card Key Government Metrics Grid (2×2 mobile · 4-col desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 items-stretch min-w-0 px-stagger-grid">
        {/* 1. Popularitas & Publik */}
        <button
          type="button"
          onClick={() => {
            onSound?.('click');
            onOpenPolitics('jabatan');
          }}
          className="px-card px-stat-tile group px-2.5 py-2 sm:p-3.5 text-left flex flex-col justify-between gap-1 sm:gap-1.5 min-w-0 cursor-pointer hover:bg-[#FFF8EA] dark:hover:bg-[#30283E]"
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-semibold text-[#5C4432] dark:text-[#CFC3E0]">
              Popularitas
            </span>
            <TrendingUp className="w-3.5 h-3.5 text-[#B83224] dark:text-[#FF8A7A] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <div
            key={game.stats.popularitas}
            className="px-num px-value-pop text-base sm:text-xl font-extrabold text-[#1C130C] dark:text-white leading-none"
          >
            {game.stats.popularitas}
            <span className="text-[11px] sm:text-xs font-semibold text-[#6B503B] dark:text-[#B8ACC9]">/100</span>
          </div>
          <div className={`text-[11px] font-bold px-num ${approvalTone}`}>
            Publik {game.publicApproval}%
          </div>
        </button>

        {/* 2. Keuangan */}
        <button
          type="button"
          onClick={() => {
            onSound?.('click');
            onOpenWealth();
          }}
          className="px-card px-stat-tile group px-2.5 py-2 sm:p-3.5 text-left flex flex-col justify-between gap-1 sm:gap-1.5 min-w-0 cursor-pointer hover:bg-[#FFF8EA] dark:hover:bg-[#30283E]"
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-semibold text-[#5C4432] dark:text-[#CFC3E0]">
              Keuangan
            </span>
            <Wallet className="w-3.5 h-3.5 text-[#2F7536] dark:text-[#7BE082] shrink-0 transition-transform duration-150 group-hover:scale-110" />
          </div>
          <div
            key={Math.round(wealth.cash)}
            className="px-num px-value-pop text-[15px] sm:text-lg font-extrabold text-[#2F7536] dark:text-[#7BE082] leading-tight truncate"
          >
            {formatRp(wealth.cash)}
          </div>
          <div className="text-[11px] font-semibold text-[#4A3525] dark:text-[#E3DAF0] px-num truncate">
            Bersih {formatRp(wealth.netWorth)}
          </div>
        </button>

        {/* 3. Statistik Karir Politik */}
        <button
          type="button"
          onClick={() => {
            onSound?.('click');
            onOpenPolitics('pencalonan');
          }}
          className="px-card px-stat-tile group px-2.5 py-2 sm:p-3.5 text-left flex flex-col justify-between gap-1 sm:gap-1.5 min-w-0 cursor-pointer hover:bg-[#FFF8EA] dark:hover:bg-[#30283E]"
        >
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-semibold text-[#5C4432] dark:text-[#CFC3E0]">
              Karier Politik
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#255D88] dark:text-[#8AC8FA] shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
          <div
            key={`${game.electionWins}-${totalElections}`}
            className="px-num px-value-pop text-base sm:text-xl font-extrabold text-[#1C130C] dark:text-white leading-none"
          >
            {game.electionWins}
            <span className="text-[11px] sm:text-xs font-semibold text-[#6B503B] dark:text-[#B8ACC9]">
              /{totalElections} menang
            </span>
          </div>
          <div className="text-[11px] font-semibold text-[#4A3525] dark:text-[#E3DAF0] px-num">
            Jaringan {game.stats.jaringan}
          </div>
        </button>

        {/* 4. Integritas & Risiko */}
        <div className="px-card px-stat-tile px-2.5 py-2 sm:p-3.5 flex flex-col justify-between gap-1 sm:gap-1.5 min-w-0">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] font-semibold text-[#5C4432] dark:text-[#CFC3E0]">
              Integritas
            </span>
            <ShieldCheck className="w-3.5 h-3.5 text-[#2F7536] dark:text-[#7BE082] shrink-0" />
          </div>
          <div
            key={game.stats.integritas}
            className="px-num px-value-pop text-base sm:text-xl font-extrabold text-[#1C130C] dark:text-white leading-none"
          >
            {game.stats.integritas}
            <span className="text-[11px] sm:text-xs font-semibold text-[#6B503B] dark:text-[#B8ACC9]">/100</span>
          </div>
          <div className={`text-[11px] font-bold px-num ${integrityTone}`}>
            {game.ottRisk >= 45
              ? `Risiko OTT ${game.ottRisk}%`
              : game.ottRisk >= 20
                ? `Waspada OTT ${game.ottRisk}%`
                : `Aman (OTT ${game.ottRisk}%)`}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmResign && resignInfo.canResign}
        title={resignInfo.dialogTitle}
        description={resignInfo.description}
        consequences={resignInfo.consequences}
        danger={resignInfo.danger}
        confirmLabel={`Ya, ${resignInfo.buttonLabel}`}
        onCancel={() => setConfirmResign(false)}
        onConfirm={() => {
          setConfirmResign(false);
          onUpdate(
            resignFromPoliticalOffice(game),
            `Resmi mundur dari ${resignInfo.officeLabel}.`,
          );
          onSound?.('gavel');
        }}
      />
    </section>
  );
}
