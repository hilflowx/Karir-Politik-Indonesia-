import { ReactNode, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  FileCheck2,
  Globe2,
  Handshake,
  Home,
  Landmark,
  Loader2,
  MessageSquareHeart,
  MessageSquareText,
  Scale,
  ScrollText,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Target,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { getYearlyPoliticalDocs } from '../../data/politicalDocuments';
import { getOfficeProtocolList, getOfficeProtocolOption } from '../../data/officeProtocols';
import { getOfficeTeamLabel, getOfficeTeamSlots, getDeputyPreferredSpecialties, StaffSpecialty } from '../../data/officeTeamSlots';
import { RUNNING_MATE_POOL } from '../../data/indonesiaLife';
import { PoliticalDocPanel } from '../PoliticalDocPanel';
import { DockSheet } from '../DockSheet';
import { UnderlineSubTabBar } from '../SubMenuBar';
import {
  BILATERAL_ACTIONS,
  BILATERAL_COUNTRIES,
  INTERNATIONAL_SUMMITS,
  LEGISLATIVE_ACTIONS,
  ROLE_GOVERNANCE_META,
  SummitAgendaDef,
} from '../../data/governance';
import {
  getTierConfig,
  MAX_TIER_PROGRAMS_PER_YEAR,
  TRUST_DEFAULT,
  TRUST_SANCTION_THRESHOLD,
  TRUST_WARNING_THRESHOLD,
} from '../../data/politicalTiers';
import {
  applyCustomSummitDiscussion,
  appointDeputy,
  appointTeamMember,
  attendInternationalSummit,
  CITIZEN_ACTIONS,
  clearSanctionBanner,
  CustomSummitDiscussionResult,
  DeputyCandidate,
  dismissDeputy,
  dismissTeamMember,
  ensureGovernanceMeta,
  evaluateCandidateFit,
  executeCampaignPromiseProgram,
  executeCitizenAction,
  executeLegislativeAction,
  executeTierProgram,
  getActiveCommission,
  getAssignedCandidateIds,
  getCommissionsForRole,
  getDeputyCandidates,
  getDeputyTitleForLevel,
  getDynastySummary,
  getEffectiveProgramsForRole,
  getPlayerRoleGovernanceKey,
  getPromiseActionSpec,
  getRelationLabel,
  isFamilyDeputySource,
  MAX_CITIZEN_ACTIONS_PER_YEAR,
  MAX_COMMISSION_ACTIONS_PER_YEAR,
  MAX_DIPLOMACY_ACTIONS_PER_YEAR,
  performBilateralAction,
  selectCommission,
  setLegislatureChamber,
  setOfficeProtocol,
} from '../../lib/governanceEngine';
import { AppointedDeputy, GameState } from '../../types/game';
import { PixelAvatarSprite } from '../PixelStage';
import { pickCharacterAvatarConfig } from '../../data/avatarPresets';
import { getFigureDisplayAge } from '../../lib/presidencyEngine';

interface GovernanceWorkbenchProps {
  game: GameState;
  onUpdate: (next: GameState, toast?: string) => void;
  onSound?: (kind: 'click' | 'good' | 'warn' | 'coin' | 'gavel' | 'fanfare' | 'ott' | 'levelup') => void;
  /** Optional focused view when embedded inside PalaceCabinetTab or Diplomasi tab */
  mode?: 'auto' | 'diplomacy_only' | 'programs_only';
  /** Budget panel injected from PoliticsTab so it lives inside the Anggaran sub-tab */
  budgetSlot?: ReactNode;
}

type JabatanSubTab = 'program' | 'dokumen' | 'warga' | 'tim' | 'anggaran';

const PROG_CAT_LABEL: Record<string, string> = {
  pembangunan: 'Pembangunan',
  pelayanan: 'Pelayanan',
  organisasi: 'Organisasi',
  kebijakan: 'Kebijakan',
  bansos: 'Bansos',
};

export function GovernanceWorkbench({
  game,
  onUpdate,
  onSound,
  mode = 'auto',
  budgetSlot,
}: GovernanceWorkbenchProps) {
  const [jabatanTab, setJabatanTab] = useState<JabatanSubTab>('program');
  const [notice, setNotice] = useState<{ text: string; tone: 'ok' | 'warn' } | null>(null);
  const [expandedCountryId, setExpandedCountryId] = useState<string | null>(null);
  const [deputyPickerOpen, setDeputyPickerOpen] = useState<boolean>(false);
  const [teamSubView, setTeamSubView] = useState<'pejabat' | 'fasilitas'>('pejabat');
  const [teamFilter, setTeamFilter] = useState<'all' | 'cocok' | 'keluarga' | 'kader' | 'rival'>('all');
  const [activeStaffSlotId, setActiveStaffSlotId] = useState<string | null>(null);
  const [commOpen, setCommOpen] = useState<boolean>(false);
  const [activeSummitId, setActiveSummitId] = useState<string | null>(null);
  const [summitSheetTab, setSummitSheetTab] = useState<'agenda' | 'bebas'>('agenda');
  const [g20TrackFilter, setG20TrackFilter] = useState<'all' | 'sherpa' | 'finance'>('all');
  const [customTopic, setCustomTopic] = useState<string>('');
  const [customTargetPartner, setCustomTargetPartner] = useState<string>('all');
  const [customLoading, setCustomLoading] = useState<boolean>(false);
  const [customError, setCustomError] = useState<string | null>(null);
  const [lastDiscussionResult, setLastDiscussionResult] = useState<{
    summitShort: string;
    result: CustomSummitDiscussionResult;
  } | null>(null);

  const lvl = game.career.politicalLevel;
  if (lvl < 1 && mode !== 'diplomacy_only') return null;

  const roleKey = getPlayerRoleGovernanceKey(game);
  const tierCfg = getTierConfig(lvl);
  const gov = ensureGovernanceMeta(game);
  const isPresident = lvl >= 9;

  const trust = typeof gov.trust === 'number' ? Math.max(0, Math.min(100, Math.round(gov.trust))) : TRUST_DEFAULT;
  const trustLow = trust < TRUST_WARNING_THRESHOLD;
  const trustCritical = trust < TRUST_SANCTION_THRESHOLD;
  const delayYears = gov.promotionDelayYears ?? 0;

  const programsLeft = Math.max(0, MAX_TIER_PROGRAMS_PER_YEAR - (gov.programActionsUsed ?? 0));
  const commLeft = Math.max(0, MAX_COMMISSION_ACTIONS_PER_YEAR - (gov.commissionActionsUsed ?? 0));
  const diploLeft = Math.max(0, MAX_DIPLOMACY_ACTIONS_PER_YEAR - (gov.diplomacyActionsUsed ?? 0));
  const citizenLeft = Math.max(0, MAX_CITIZEN_ACTIONS_PER_YEAR - (gov.citizenActionsUsed ?? 0));
  const yearlyDocs = getYearlyPoliticalDocs(game);
  const docsLeft = yearlyDocs.filter((d) => !(gov.resolvedDocIds ?? []).includes(d.id)).length;

  const deputyTitle = getDeputyTitleForLevel(lvl, game.regencyName);
  const currentDeputy = gov.deputy ?? null;
  const allDeputyCandidates = getDeputyCandidates(game);
  const hasUnderageChild = game.family.children.some((c) => c.age < 18);

  const trustBarColor =
    trust >= 60 ? '#2F7536' : trust >= TRUST_WARNING_THRESHOLD ? '#C99B3B' : '#B83224';
  const trustTextColor =
    trust >= 60
      ? 'text-[#225C2A] dark:text-[#7CE085]'
      : trust >= TRUST_WARNING_THRESHOLD
        ? 'text-[#8F5F0D] dark:text-[#FFD06B]'
        : 'text-[#B83224] dark:text-[#FF9E8E]';

  const renderTrustSection = () => (
    <div className="space-y-2.5">
      {/* Sanction Notification Banner (persists until dismissed) */}
      {gov.lastSanctionMessage && (
        <div className="rounded-xl border-2 border-[#B83224] bg-[#FDE4E1] dark:bg-[#3A1E1B] p-3 flex items-start justify-between gap-2.5">
          <div className="flex items-start gap-2 min-w-0">
            <ShieldAlert className="w-4 h-4 text-[#B83224] dark:text-[#FF9E8E] shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed text-[#7D1E16] dark:text-[#FFD0C8] break-words">
              <div className="font-extrabold">
                Catatan Evaluasi{gov.lastSanctionYear ? ` (${gov.lastSanctionYear})` : ''}
              </div>
              <div className="mt-0.5">{gov.lastSanctionMessage}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onUpdate(clearSanctionBanner(game))}
            className="text-[11px] font-bold text-[#7D1E16] dark:text-[#FFD0C8] underline shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Trust Gauge Card */}
      <div
        className={`px-card p-3.5 sm:p-4 space-y-2 ${
          trustLow ? 'border-[#B83224]/60 dark:border-[#FF8A7A]/50' : ''
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            {trustLow ? (
              <AlertTriangle className="w-4 h-4 text-[#B83224] dark:text-[#FF9E8E] shrink-0" />
            ) : (
              <ShieldCheck className="w-4 h-4 text-[#2F7536] dark:text-[#7CE085] shrink-0" />
            )}
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-tight">
                Kepercayaan ({lvl === 8 && game.career.ministerialTitle ? 'Menteri' : tierCfg.shortTitle})
              </div>
              <div className="text-[11px] text-[#5A4231] dark:text-[#D2C7E2] leading-snug break-words">
                Penilai: <strong>{tierCfg.evaluator}</strong>
              </div>
            </div>
          </div>
          <div className={`px-num text-base font-extrabold shrink-0 ${trustTextColor}`}>
            {trust}/100
          </div>
        </div>

        {/* Bar with 25 & 40 markers */}
        <div className="relative h-2.5 w-full rounded-full bg-[#E8DEC8] dark:bg-[#342C42] overflow-hidden border border-[#3E2C1E]/20 dark:border-white/15">
          <div
            className="h-full transition-all duration-200 rounded-full"
            style={{ width: `${trust}%`, backgroundColor: trustBarColor }}
          />
          <span
            className="absolute top-0 bottom-0 w-0.5 bg-[#7D1E16]/70 dark:bg-[#FF8A7A]/80"
            style={{ left: `${TRUST_SANCTION_THRESHOLD}%` }}
            title="Batas sanksi (25)"
          />
          <span
            className="absolute top-0 bottom-0 w-0.5 bg-[#8F5F0D]/60 dark:bg-[#FFD06B]/70"
            style={{ left: `${TRUST_WARNING_THRESHOLD}%` }}
            title="Batas peringatan (40)"
          />
        </div>

        <div className="text-[10.5px] text-[#5A4231] dark:text-[#CFC3E0] leading-snug break-words">
          Batas sanksi &lt; <strong>{TRUST_SANCTION_THRESHOLD}</strong>: {tierCfg.sanctionLabel}
        </div>

        {trustLow && (
          <div
            className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold leading-snug break-words flex items-center gap-1.5 ${
              trustCritical
                ? 'bg-[#FDE4E1] dark:bg-[#3A1E1B] text-[#9E2A22] dark:text-[#FF9E94]'
                : 'bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#7D520F] dark:text-[#FFD06B]'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>
              {trustCritical ? 'Kepercayaan kritis!' : 'Kepercayaan rendah.'}
            </span>
          </div>
        )}

        {delayYears > 0 && lvl === 1 && (
          <div className="rounded-lg px-2.5 py-2 text-[11px] font-bold bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#7D520F] dark:text-[#FFD06B] leading-snug break-words">
            Kenaikan jabatan &amp; pencalonan tertunda {delayYears} tahun akibat sanksi Ketua DPC.
          </div>
        )}

        {/* Active Official Lifestyle / Protocol Quick Strip */}
        {(() => {
          const curProto = getOfficeProtocolOption(lvl, gov.officeProtocol ?? 'biasa');
          return (
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#3E2C1E]/10 dark:border-white/10">
              <div className="text-[10.5px] font-semibold text-[#5A4231] dark:text-[#D2C7E2] truncate">
                Fasilitas: <strong className="text-[#1C130C] dark:text-[#FFD06B]">{curProto.label}</strong> · {curProto.shortEscort}
              </div>
              <button
                type="button"
                onClick={() => {
                  setJabatanTab('tim');
                  setTeamSubView('fasilitas');
                  onSound?.('click');
                }}
                className="text-[10.5px] font-extrabold text-[#B83224] dark:text-[#FFD06B] hover:underline shrink-0 cursor-pointer"
              >
                Atur
              </button>
            </div>
          );
        })()}
      </div>
    </div>
  );

  const renderCampaignPromisesSection = () => {
    const promises = game.worldMeta?.campaignPromises ?? [];
    if (promises.length === 0 || lvl < 3) return null;

    const pendingCount = promises.filter((p) => p.status !== 'selesai' && p.status !== 'gagal').length;

    return (
      <div className="px-card p-3.5 sm:p-4 space-y-3 border-[#C99B3B]/65">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#3E2C1E]/15 dark:border-white/15">
          <div className="flex items-center gap-2 min-w-0">
            <Target className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
            <h3 className="text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
              Program Janji Kampanye
            </h3>
          </div>
          <span className="px-num text-[11px] font-bold text-[#7D520F] dark:text-[#FFD06B] whitespace-nowrap">
            {pendingCount > 0 ? `${pendingCount} berjalan` : 'Semua tuntas'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {promises.map((p) => {
            const spec = getPromiseActionSpec(p);
            const isDone = p.status === 'selesai';
            const isFailed = p.status === 'gagal';
            const ranThisYear = p.lastExecutedYear === game.year;
            const cantAfford = spec.cost > 0 && game.cash < spec.cost;
            const disabled = isDone || isFailed || ranThisYear || programsLeft <= 0 || cantAfford;

            const badgeLabel = isDone
              ? 'Selesai'
              : isFailed
                ? 'Gagal'
                : `${spec.progress}%`;
            const badgeCls = isDone
              ? 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#1F5A24] dark:text-[#8BE092] border-[#4B9A52] dark:border-[#5AB062]'
              : isFailed
                ? 'bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF9E8E] border-[#B83224] dark:border-[#D96B5E]'
                : 'bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#8C5B0B] dark:text-[#FFD06B] border-[#E5A93B] dark:border-[#D9A243]';

            const btnLabel = isDone
              ? 'Janji Tuntas'
              : isFailed
                ? 'Lewat Tenggat'
                : ranThisYear
                  ? 'Selesai Tahun Ini'
                  : programsLeft <= 0
                    ? 'Kuota Habis'
                    : cantAfford
                      ? `Kas Kurang (Rp ${spec.cost} jt)`
                      : `Jalankan (${Math.min(spec.requiredSteps, spec.executedSteps + 1)}/${spec.requiredSteps})`;

            return (
              <div
                key={p.id}
                className={`rounded-xl border p-3 flex flex-col justify-between gap-2 min-w-0 ${
                  isDone
                    ? 'bg-[#EEF8EF] dark:bg-[#1B2E20] border-[#4A9455]/45'
                    : isFailed
                      ? 'bg-[#FDE4E1]/50 dark:bg-[#3A1E1B]/50 border-[#B83224]/35'
                      : 'bg-[#FFFBF0] dark:bg-[#2A2334] border-[#C99B3B]/45'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1 min-w-0">
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EFE2C5] dark:bg-[#352C44] text-[#4A3525] dark:text-[#FFD06B]">
                        {spec.budgetTag}
                      </span>
                      {p.termEnd && !isDone && !isFailed && (
                        <span className="px-num text-[10px] font-semibold text-[#6C5440] dark:text-[#CFC3E0]">
                          s/d {p.termEnd}
                        </span>
                      )}
                    </div>
                    <span className={`px-num text-[10px] font-extrabold px-1.5 py-0.5 rounded border shrink-0 ${badgeCls}`}>
                      {badgeLabel}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
                    {p.title}
                  </div>
                  <div className="text-[10.5px] text-[#5A4231] dark:text-[#D2C7E2] leading-snug">
                    {p.description}
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#E8DEC8] dark:bg-[#3A304A] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${isDone ? 100 : spec.progress}%`,
                        backgroundColor: isDone ? '#2F7536' : isFailed ? '#B83224' : '#C99B3B',
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5 pt-1 border-t border-[#3E2C1E]/10 dark:border-white/10">
                  <div className="text-[10.5px] font-bold text-[#2F7536] dark:text-[#7CE085] leading-snug">
                    {spec.effectHint}
                  </div>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      const res = executeCampaignPromiseProgram(game, p.id);
                      if (res.error) {
                        setNotice({ text: res.error, tone: 'warn' });
                        onSound?.('warn');
                      } else {
                        onUpdate(res.state, res.summary);
                        setNotice({ text: res.summary ?? 'Program janji dijalankan.', tone: 'ok' });
                        onSound?.(res.completed ? 'fanfare' : 'good');
                      }
                    }}
                    className={`w-full px-3 py-2 text-xs font-bold min-h-[38px] cursor-pointer ${
                      isDone
                        ? 'px-btn bg-[#2F7536]/15 text-[#225C2A] dark:text-[#7CE085] cursor-default'
                        : disabled
                          ? 'px-btn opacity-55 bg-[#F3ECE0] dark:bg-[#1F1A26] cursor-not-allowed'
                          : 'px-btn-gold'
                    }`}
                  >
                    {btnLabel}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderTierProgramsSection = () => {
    const effective = getEffectiveProgramsForRole(game);
    const activePromiseCats = new Set(
      (game.worldMeta?.campaignPromises ?? [])
        .filter((p) => p.status !== 'selesai' && p.status !== 'gagal')
        .map((p) => p.category),
    );

    return (
      <div className="space-y-3.5">
        {renderCampaignPromisesSection()}

        <div className="px-card p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/15 dark:border-white/15">
            <div className="space-y-0.5 min-w-0 flex-1">
              <h3 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white flex items-center gap-1.5 leading-snug break-words">
                <Building2 className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
                <span className="break-words">{effective.title}</span>
              </h3>
              <div className="text-[10.5px] font-semibold text-[#6C5440] dark:text-[#CFC3E0]">
                {effective.roleLabel} · {effective.budgetNote}
              </div>
              <div className="text-[10.5px] font-extrabold text-[#9C2A1E] dark:text-[#FFD06B]">
                Fokus {game.year}: {effective.focusLabel}
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <div className="px-num text-[11px] font-extrabold text-[#1C130C] dark:text-white whitespace-nowrap">
                Sisa {programsLeft}/{MAX_TIER_PROGRAMS_PER_YEAR}
              </div>
              <div className="flex items-center gap-1" aria-label={`Sisa ${programsLeft} dari ${MAX_TIER_PROGRAMS_PER_YEAR} program`}>
                {Array.from({ length: MAX_TIER_PROGRAMS_PER_YEAR }).map((_, i) => {
                  const usedSlot = i < MAX_TIER_PROGRAMS_PER_YEAR - programsLeft;
                  return (
                    <span
                      key={i}
                      className={`h-2 w-5 rounded-sm border transition-colors ${
                        usedSlot
                          ? 'bg-[#B83224] dark:bg-[#E5A93B] border-[#3E2C1E]/35 dark:border-white/20'
                          : 'bg-[#E8DEC8] dark:bg-[#352C44] border-[#3E2C1E]/25 dark:border-white/15'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {programsLeft <= 0 && (
            <div className="px-bento-tile px-3 py-1.5 text-[11px] font-semibold text-[#4A3525] dark:text-[#E3DAF0]">
              Kuota tahun ini habis.
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {effective.programs.map((prog) => {
              const doneThisYear = (gov.completedPrograms ?? []).some(
                (c) => c.year === game.year && c.id === prog.id,
              );
              const cantAfford = prog.cost > 0 && game.cash < prog.cost;
              const disabled = doneThisYear || programsLeft <= 0 || cantAfford;
              const helpsPromise = Boolean(prog.promiseCategory && activePromiseCats.has(prog.promiseCategory));

              return (
                <div
                  key={prog.id}
                  className={`rounded-xl border p-3 flex flex-col justify-between gap-2 min-w-0 ${
                    doneThisYear
                      ? 'bg-[#EEF8EF] dark:bg-[#1B2E20] border-[#4A9455]/45'
                      : helpsPromise
                        ? 'bg-[#FFFDF2] dark:bg-[#292330] border-[#C99B3B]/60'
                        : 'bg-[#FFFDF7] dark:bg-[#241E2E] border-[#3E2C1E]/18 dark:border-white/12'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EFE2C5] dark:bg-[#2B2536] text-[#4A3525] dark:text-[#FFD06B]">
                          {prog.budgetTag ?? (PROG_CAT_LABEL[prog.category] ?? prog.category)}
                        </span>
                        {effective.priorityIds.includes(prog.id) && !doneThisYear && (
                          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#FDE4E1] dark:bg-[#3A2226] text-[#9E2A22] dark:text-[#FF9E94]">
                            Prioritas
                          </span>
                        )}
                        {helpsPromise && !doneThisYear && (
                          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#7D520F] dark:text-[#FFD06B]">
                            Dukung Janji
                          </span>
                        )}
                      </div>
                      <span className="px-num text-[10.5px] font-bold text-[#6C5440] dark:text-[#CFC3E0]">
                        {prog.cost > 0 ? `Rp ${prog.cost} jt` : 'Dana Dinas'}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
                      {prog.title}
                    </div>
                  </div>

                  <div className="space-y-2 pt-1.5 border-t border-[#3E2C1E]/10 dark:border-white/10">
                    <div className="text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085] leading-snug break-words">
                      {prog.effectHint}
                    </div>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        const res = executeTierProgram(game, prog.id);
                        if (res.error) {
                          setNotice({ text: res.error, tone: 'warn' });
                          onSound?.('warn');
                        } else {
                          onUpdate(res.state, res.summary);
                          setNotice({ text: res.summary ?? 'Program berhasil dilaksanakan.', tone: 'ok' });
                          onSound?.('good');
                        }
                      }}
                      className={`w-full px-3 py-2 text-xs font-bold min-h-[38px] cursor-pointer ${
                        doneThisYear
                          ? 'px-btn bg-[#2F7536]/15 text-[#225C2A] dark:text-[#7CE085] cursor-default'
                          : disabled
                            ? 'px-btn opacity-55 bg-[#F3ECE0] dark:bg-[#1F1A26] cursor-not-allowed'
                            : 'px-btn-primary'
                      }`}
                    >
                      {doneThisYear
                        ? 'Selesai Tahun Ini'
                        : programsLeft <= 0
                          ? 'Kuota Habis'
                          : cantAfford
                            ? `Kas Kurang (Rp ${prog.cost} jt)`
                            : 'Jalankan'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Collapsible Commission Work for Legislative tiers (3, 5, 7) */}
        {roleKey &&
          (roleKey === 'dprd_kab' || roleKey === 'dprd_prov' || roleKey === 'dpr_ri' || roleKey === 'dpd_ri') &&
          renderLegislativeSection()}
      </div>
    );
  };

  const renderLegislativeSection = () => {
    if (
      !roleKey ||
      (roleKey !== 'dprd_kab' && roleKey !== 'dprd_prov' && roleKey !== 'dpr_ri' && roleKey !== 'dpd_ri')
    ) {
      return null;
    }

    const meta = ROLE_GOVERNANCE_META[roleKey];
    const commissions = getCommissionsForRole(roleKey);
    const activeComm = getActiveCommission(game, roleKey);
    const actions = LEGISLATIVE_ACTIONS[roleKey];
    const isNationalLeg = lvl === 7;

    return (
      <div className="px-card p-3.5 sm:p-4 space-y-3">
        <button
          type="button"
          onClick={() => setCommOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <Scale className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
                Komisi &amp; Sidang {meta.title}
              </div>
              <div className="text-[10.5px] text-[#5A4231] dark:text-[#CFC3E0]">
                {activeComm ? `${activeComm.code}` : 'Komisi'} · Sisa sidang {commLeft}/{MAX_COMMISSION_ACTIONS_PER_YEAR}
              </div>
            </div>
          </div>
          {commOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
        </button>

        {commOpen && (
          <div className="space-y-3 pt-2 border-t border-[#3E2C1E]/15 dark:border-white/15">
            {isNationalLeg && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onUpdate(setLegislatureChamber(game, 'dpr_ri'));
                    onSound?.('click');
                  }}
                  className={`px-btn px-3 py-1.5 text-xs font-bold min-h-[34px] cursor-pointer ${
                    roleKey === 'dpr_ri' ? 'bg-[#B83224] text-white' : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                  }`}
                >
                  DPR RI (13 Komisi)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onUpdate(setLegislatureChamber(game, 'dpd_ri'));
                    onSound?.('click');
                  }}
                  className={`px-btn px-3 py-1.5 text-xs font-bold min-h-[34px] cursor-pointer ${
                    roleKey === 'dpd_ri' ? 'bg-[#B83224] text-white' : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                  }`}
                >
                  DPD RI (4 Komite)
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {commissions.map((c) => {
                const selected = activeComm?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onUpdate(selectCommission(game, c.id));
                      onSound?.('click');
                    }}
                    className={`text-left rounded-xl border p-2.5 cursor-pointer min-w-0 ${
                      selected
                        ? 'bg-[#FFF3CF] dark:bg-[#3A2F18] border-[#C99B3B]'
                        : 'bg-[#FFFDF7] dark:bg-[#241E2E] border-[#3E2C1E]/18 dark:border-white/12'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#9C2A1E] dark:text-[#FFD06B]">{c.code}</span>
                      {selected && (
                        <span className="text-[10px] font-bold text-[#2F7536] dark:text-[#7CE085]">Aktif</span>
                      )}
                    </div>
                    <div className="text-xs font-bold text-[#1C130C] dark:text-white leading-snug break-words mt-0.5">
                      {c.name}
                    </div>
                  </button>
                );
              })}
            </div>

            {activeComm && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-2 border-t border-[#3E2C1E]/12 dark:border-white/12">
                {actions.map((act) => (
                  <div
                    key={act.id}
                    className="rounded-xl border border-[#3E2C1E]/18 dark:border-white/12 bg-[#FFFDF7] dark:bg-[#241E2E] p-3 flex flex-col justify-between gap-2"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
                        {act.title}
                      </div>
                      <div className="text-[10.5px] font-bold text-[#2F7536] dark:text-[#7CE085]">
                        {act.effectHint}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={commLeft <= 0}
                      onClick={() => {
                        const res = executeLegislativeAction(game, act.id);
                        if (res.error) {
                          setNotice({ text: res.error, tone: 'warn' });
                          onSound?.('warn');
                        } else {
                          onUpdate(res.state, res.summary);
                          setNotice({ text: res.summary ?? 'Kegiatan komisi selesai.', tone: 'ok' });
                          onSound?.('gavel');
                        }
                      }}
                      className={`w-full px-3 py-1.5 text-xs font-bold min-h-[36px] cursor-pointer ${
                        commLeft <= 0 ? 'px-btn opacity-50 bg-[#F3ECE0] dark:bg-[#1F1A26]' : 'px-btn-primary'
                      }`}
                    >
                      Sidang
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderCitizenTab = () => (
    <div className="px-card p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#3E2C1E]/15 dark:border-white/15">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquareHeart className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
          <h3 className="text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
            {tierCfg.citizenTitle}
          </h3>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <div
            className="flex items-center gap-1"
            aria-label={`Interaksi warga tersisa ${citizenLeft} dari ${MAX_CITIZEN_ACTIONS_PER_YEAR} kali tahun ini`}
          >
            {Array.from({ length: MAX_CITIZEN_ACTIONS_PER_YEAR }).map((_, idx) => (
              <span
                key={idx}
                className={`w-2.5 h-2.5 rounded-full border transition-colors ${
                  idx < citizenLeft
                    ? 'bg-[#4B9A52] border-[#225C29] dark:bg-[#7BE082] dark:border-[#2E7D32]'
                    : 'bg-transparent border-[#4A3728]/35 dark:border-white/25'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0] px-num whitespace-nowrap">
            {citizenLeft}/{MAX_CITIZEN_ACTIONS_PER_YEAR}
          </span>
        </div>
      </div>

      {citizenLeft <= 0 && (
        <p className="text-[11px] text-[#5A4231] dark:text-[#D2C7E2]">
          Kuota tahun ini habis.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {CITIZEN_ACTIONS.map((act) => {
          const disabled = citizenLeft <= 0 || game.cash < act.cost;
          const trustGain = act.id === 'bantuan_langsung' ? 4 : act.id === 'dialog_warga' ? 3 : 2;
          return (
            <button
              key={act.id}
              type="button"
              disabled={disabled}
              onClick={() => {
                const res = executeCitizenAction(game, act.id);
                if (res.error) {
                  setNotice({ text: res.error, tone: 'warn' });
                  onSound?.('warn');
                } else {
                  onUpdate(res.state, res.summary);
                  setNotice({ text: res.summary ?? act.title, tone: 'ok' });
                  onSound?.('good');
                }
              }}
              className="px-bento-tile p-3 text-left flex flex-col justify-between gap-1.5 hover:border-[#B83224]/50 dark:hover:border-[#FFD06B]/50 transition-colors cursor-pointer disabled:opacity-50 min-w-0"
            >
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-xs font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
                  {act.title}
                </span>
                <span className="px-num text-[10.5px] font-bold px-1.5 py-0.5 rounded bg-[#EFE2C5] dark:bg-[#2B2536] text-[#4A3525] dark:text-[#FFD06B] shrink-0">
                  {citizenLeft <= 0 ? 'Habis' : act.cost > 0 ? `Rp ${act.cost}jt` : 'Gratis'}
                </span>
              </div>
              <div className="text-[11px] font-semibold text-[#2F7536] dark:text-[#7CE085] leading-snug break-words">
                Kepercayaan +{trustGain} · {act.effectHint}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderTeamTab = () => {
    const teamSlots = getOfficeTeamSlots(lvl, game.regencyName, game.career.ministerialTitle);
    const teamTitle = getOfficeTeamLabel(lvl, game.career.ministerialTitle);
    const staffMap = gov.staffTeam ?? {};
    const filledCount = teamSlots.filter((s) => Boolean(staffMap[s.id])).length;
    const deputyPreferred = getDeputyPreferredSpecialties(lvl);
    const activeTier = gov.officeProtocol ?? 'biasa';
    const curProto = getOfficeProtocolOption(lvl, activeTier);
    const dynasty = getDynastySummary(game);

    const isFamilySource = isFamilyDeputySource;

    const sourceTagClass = (src: AppointedDeputy['source']) => {
      if (src === 'anak') return 'bg-[#FFF3CF] text-[#7D520F] dark:bg-[#3A2E1B] dark:text-[#FFD06B]';
      if (src === 'pasangan') return 'bg-[#FCE4DF] text-[#9E2B1E] dark:bg-[#3A2226] dark:text-[#FF9E8E]';
      if (src === 'saudara' || src === 'orang_tua') return 'bg-[#F3E8FF] text-[#6B21A8] dark:bg-[#2F1E3F] dark:text-[#D8B4FE]';
      if (src === 'rival') return 'bg-[#DCECF9] text-[#1E457A] dark:bg-[#1E2E48] dark:text-[#98C2FF]';
      return 'bg-[#DCF2DC] text-[#225C2A] dark:bg-[#1D3522] dark:text-[#8BE696]';
    };

    const fitBadgeClass = (tone: 'best' | 'good' | 'family' | 'warn') => {
      if (tone === 'best') return 'bg-[#DCF2DC] text-[#1F5C27] border-[#9AD29F] dark:bg-[#1B3820] dark:text-[#86E694] dark:border-[#346B3C]';
      if (tone === 'good') return 'bg-[#DCECF9] text-[#1E457A] border-[#9FC4E8] dark:bg-[#1B2F4A] dark:text-[#98C8FF] dark:border-[#355A8A]';
      if (tone === 'family') return 'bg-[#FFF3CF] text-[#7D520F] border-[#E8C97A] dark:bg-[#3B2E18] dark:text-[#FFD06B] dark:border-[#6D5325]';
      return 'bg-[#FDE4E1] text-[#9E2A22] border-[#E7AAA2] dark:bg-[#3A1E1B] dark:text-[#FF9E94] dark:border-[#6E352F]';
    };

    const shortRelTag = (relLabel: string, src: AppointedDeputy['source']) => {
      if (relLabel.startsWith('Paslon')) return 'Paslon';
      if (src === 'anak') return 'Anak';
      if (src === 'pasangan') return 'Pasangan';
      if (src === 'orang_tua') return relLabel.split('·')[0].trim() || 'Orang Tua';
      if (src === 'saudara') return relLabel.split('·')[0].trim() || 'Saudara';
      if (src === 'rival') return 'Rival';
      return 'Profesional';
    };

    const specialtyShort: Record<StaffSpecialty, string> = {
      administrasi: 'Administrasi',
      hukum: 'Hukum',
      keuangan: 'Keuangan',
      teknis: 'Teknis',
      keamanan: 'Keamanan',
      komunikasi: 'Komunikasi',
      politik: 'Politik',
    };

    const findCandidate = (id?: string | null): DeputyCandidate | undefined =>
      id ? allDeputyCandidates.find((c) => c.id === id) : undefined;

    const renderCandidatePicker = (
      preferred: StaffSpecialty[],
      currentHolderId: string | null | undefined,
      excludedIds: Set<string>,
      onPick: (cand: DeputyCandidate) => void,
    ) => {
      const availableCandidates = allDeputyCandidates.filter((c) => !excludedIds.has(c.id));
      const scored = availableCandidates
        .map((cand) => ({ cand, fit: evaluateCandidateFit(cand, preferred) }))
        .sort((a, b) => a.fit.rank - b.fit.rank || a.cand.name.localeCompare(b.cand.name));

      const filtered = scored.filter(({ cand, fit }) => {
        if (teamFilter === 'all') return true;
        if (teamFilter === 'cocok') return preferred.includes(cand.specialty) || fit.tone === 'best';
        if (teamFilter === 'keluarga') return isFamilySource(cand.source);
        if (teamFilter === 'kader') return cand.source === 'kader';
        if (teamFilter === 'rival') return cand.source === 'rival';
        return true;
      });

      const hasAnyFamily = availableCandidates.some((c) => isFamilySource(c.source));
      const hiddenCount = allDeputyCandidates.length - availableCandidates.length;

      return (
        <div className="space-y-2.5 pt-2.5 border-t border-[#3E2C1E]/12 dark:border-white/12">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'cocok', label: 'Cocok' },
                { id: 'keluarga', label: 'Keluarga' },
                { id: 'kader', label: 'Profesional' },
                { id: 'rival', label: 'Rival' },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => {
                  setTeamFilter(chip.id);
                  onSound?.('click');
                }}
                className={`px-2.5 py-1 rounded-lg text-[10.5px] font-extrabold border whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  teamFilter === chip.id
                    ? 'bg-[#255D88] text-white border-[#3E2C1E] dark:bg-[#8AC8FA] dark:text-[#1C130C] dark:border-[#8AC8FA]'
                    : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#4A3525] dark:text-[#E3DAF0] border-[#D8C7A2] dark:border-[#4A3F5D]'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          {hiddenCount > 0 && (
            <p className="text-[10px] text-[#705845] dark:text-[#B8ACC9] leading-snug">
              {hiddenCount} kandidat sudah menjabat di posisi lain dan disembunyikan.
            </p>
          )}

          {teamFilter === 'keluarga' && !hasAnyFamily && (
            <p className="text-[11px] text-[#8F5F0D] dark:text-[#FFD06B] bg-[#FFF3CF]/70 dark:bg-[#3A2E1B]/60 rounded-lg px-2.5 py-2 leading-snug">
              {hasUnderageChild
                ? 'Anggota keluarga dewasa (usia ≥18 tahun) belum tersedia atau sudah menjabat.'
                : 'Belum ada anggota keluarga dewasa yang tersedia untuk posisi ini.'}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {filtered.length === 0 ? (
              <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] col-span-full py-2 text-center">
                Belum ada kandidat tersedia pada kategori ini.
              </p>
            ) : (
              filtered.map(({ cand, fit }) => {
                const isCurrent = currentHolderId === cand.id;
                const isFam = isFamilySource(cand.source);
                const plusMinusNote = isFam
                  ? fit.tone === 'best'
                    ? 'Plus: cocok & loyal · Minus: sorotan dinasti ringan (+2 OTT)'
                    : 'Plus: loyal & solid · Minus: isu dinasti / audit (+4 OTT)'
                  : cand.effectHint;
                return (
                  <div
                    key={cand.id}
                    className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 min-w-0 ${
                      fit.tone === 'best'
                        ? 'border-[#9AD29F] bg-[#F4FBF5] dark:border-[#346B3C] dark:bg-[#1A2D1F]'
                        : 'border-[#E2D4B7] bg-[#FFFDF7] dark:border-[#3E3550] dark:bg-[#272133]'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11.5px] font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
                          {cand.name}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold leading-none ${fitBadgeClass(fit.tone)}`}>
                          {fit.label}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold leading-none ${sourceTagClass(cand.source)}`}>
                          {shortRelTag(cand.relationLabel, cand.source)}
                        </span>
                        <span className="text-[10px] font-semibold text-[#5A4331] dark:text-[#D2C7E2] leading-snug break-words">
                          {cand.specialtyLabel}
                        </span>
                      </div>
                      <div className={`text-[10px] leading-snug ${isFam && fit.tone !== 'best' ? 'text-[#8F4A12] dark:text-[#FFB87A]' : 'text-[#6C5440] dark:text-[#BDB0CE]'}`}>
                        {plusMinusNote}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={isCurrent}
                      onClick={() => onPick(cand)}
                      className="px-btn-primary px-2.5 py-1.5 text-[10.5px] font-bold min-h-[34px] shrink-0 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                      {isCurrent ? 'Aktif' : 'Tunjuk'}
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      );
    };

    const deputyCand = findCandidate(currentDeputy?.id);
    const deputyFit = deputyCand ? evaluateCandidateFit(deputyCand, deputyPreferred) : null;

    return (
      <div className="space-y-3">
        {/* Clean 2-tab segmented toggle */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#EFE2C5]/80 dark:bg-[#231D2E] border border-[#3E2C1E]/15 dark:border-white/10">
          <button
            type="button"
            onClick={() => {
              setTeamSubView('pejabat');
              onSound?.('click');
            }}
            className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-[11.5px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              teamSubView === 'pejabat'
                ? 'bg-[#FFFBF0] dark:bg-[#332A42] text-[#1C130C] dark:text-[#FFD06B] shadow-sm border border-[#3E2C1E]/20 dark:border-[#FFD06B]/40'
                : 'text-[#5A4231] dark:text-[#C5B8D8]'
            }`}
          >
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Pejabat &amp; Wakil</span>
            <span className="px-num text-[10px] opacity-80">
              ({filledCount + (currentDeputy ? 1 : 0)}/{teamSlots.length + 1})
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              setTeamSubView('fasilitas');
              onSound?.('click');
            }}
            className={`min-h-[38px] px-2.5 py-1.5 rounded-lg text-[11.5px] font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
              teamSubView === 'fasilitas'
                ? 'bg-[#FFFBF0] dark:bg-[#332A42] text-[#1C130C] dark:text-[#FFD06B] shadow-sm border border-[#3E2C1E]/20 dark:border-[#FFD06B]/40'
                : 'text-[#5A4231] dark:text-[#C5B8D8]'
            }`}
          >
            <Shield className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Fasilitas &amp; Patwal</span>
            <span className="text-[10px] opacity-80">({curProto.label})</span>
          </button>
        </div>

        {teamSubView === 'pejabat' ? (
          <div className="space-y-3">
            {dynasty.count > 0 && (
              <div
                className={`rounded-xl border-2 px-3 py-2.5 space-y-1 ${
                  dynasty.level === 'rawan'
                    ? 'border-[#B83224] bg-[#FDE4E1] dark:bg-[#3A1E1B] dark:border-[#FF8A7A]'
                    : dynasty.level === 'disorot'
                      ? 'border-[#C99B3B] bg-[#FFF5DC] dark:bg-[#3A2E1B] dark:border-[#FFD06B]'
                      : 'border-[#D8C7A2] bg-[#FFFBF0] dark:bg-[#2B2536] dark:border-[#55496B]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[#1C130C] dark:text-white">
                    <AlertTriangle
                      className={`w-3.5 h-3.5 shrink-0 ${
                        dynasty.level === 'rawan'
                          ? 'text-[#B83224] dark:text-[#FF9E94]'
                          : 'text-[#9A6A10] dark:text-[#FFD06B]'
                      }`}
                    />
                    <span>Sorotan Dinasti: {dynasty.label}</span>
                  </div>
                  <span className="px-num text-[10px] font-extrabold text-[#4A3525] dark:text-[#EAE0F8]">
                    {dynasty.count} kerabat{dynasty.matchedCount > 0 ? ` · ${dynasty.matchedCount} cocok` : ''}
                  </span>
                </div>
                <p className="text-[10px] text-[#4A3525] dark:text-[#D9CEE8] leading-snug">
                  {dynasty.hint}. Peluang diselidiki ~{Math.round(dynasty.investigationChance * 100)}%/thn.
                </p>
              </div>
            )}

            {/* Paslon Aktif Saat Pencalonan (Bupati/Wali Kota, Gubernur, Presiden) */}
            {game.activeElection &&
              (game.activeElection.targetLevel === 4 ||
                game.activeElection.targetLevel === 6 ||
                game.activeElection.targetLevel === 9) &&
              game.activeElection.runningMateName &&
              game.activeElection.runningMateName !== currentDeputy?.name && (() => {
                const el = game.activeElection!;
                const match = RUNNING_MATE_POOL.find((c) => c.name === el.runningMateName);
                const roleLabel =
                  el.targetLevel === 9
                    ? 'Calon Wakil Presiden RI'
                    : el.targetLevel === 6
                      ? 'Calon Wakil Gubernur'
                      : game.regencyName.trim().toLowerCase().startsWith('kota')
                        ? 'Calon Wakil Wali Kota'
                        : 'Calon Wakil Bupati';
                return (
                  <div className="px-card p-3.5 sm:p-4 space-y-2 border-[#4B9A52]/60 bg-[#EEF8EF]/70 dark:bg-[#1B2E20]/70">
                    <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-[#4B9A52]/25">
                      <span className="text-xs font-extrabold text-[#225C2A] dark:text-[#7CE085]">
                        {roleLabel} (Paslon Pemilu)
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#DCF2DC] dark:bg-[#243D28] text-[#225C2A] dark:text-[#8BE696] shrink-0">
                        Aktif
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="bg-[#EFE2C5] dark:bg-[#272133] border border-[#3E2C1E]/35 dark:border-[#6A5C7E]/60 rounded-lg w-10 h-10 overflow-hidden flex items-center justify-center shrink-0">
                        <PixelAvatarSprite
                          variant="bust"
                          gender={match?.gender ?? (game.gender === 'male' ? 'female' : 'male')}
                          age={getFigureDisplayAge(el.runningMateName ?? 'Wakil', game.year, game.worldMeta?.presidency?.politicians)}
                          politicalLevel={Math.max(4, el.targetLevel - 1)}
                          avatar={pickCharacterAvatarConfig(
                            `deputy:${el.runningMateName}`,
                            match?.gender ?? (game.gender === 'male' ? 'female' : 'male'),
                            'deputy',
                            getFigureDisplayAge(el.runningMateName ?? 'Wakil', game.year, game.worldMeta?.presidency?.politicians),
                          )}
                          seed={`deputy:${el.runningMateName}`}
                          size={40}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
                          {el.runningMateName}
                        </div>
                        <div className="text-[10.5px] text-[#4A3525] dark:text-[#D2C7E2] leading-snug break-words">
                          {match ? `${match.provinceName} · ${match.roleLabel}` : el.runningMateProvince ?? el.title}
                        </div>
                        <div className="text-[10px] font-semibold text-[#225C2A] dark:text-[#8BE696]">
                          Otomatis menjabat wakil saat menang pemilu.
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

            {/* Card 1: Wakil / Pendamping Utama */}
            <div className="px-card p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#3E2C1E]/12 dark:border-white/12">
                <div className="flex items-start gap-2 min-w-0">
                  <UserPlus className="w-4 h-4 text-[#255D88] dark:text-[#8AC8FA] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
                      {deputyTitle}
                    </h3>
                    <div className="text-[10.5px] text-[#5A4231] dark:text-[#D2C7E2] leading-snug">
                      Cocok: <strong>{deputyPreferred.map((s) => specialtyShort[s]).join(' / ')}</strong>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const nextOpen = !deputyPickerOpen;
                    setDeputyPickerOpen(nextOpen);
                    if (nextOpen) {
                      setActiveStaffSlotId(null);
                      setTeamFilter('all');
                    }
                    onSound?.('click');
                  }}
                  className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center gap-1 min-h-[34px] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{deputyPickerOpen ? 'Tutup' : currentDeputy ? 'Ganti' : 'Angkat'}</span>
                  {deputyPickerOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>

              {currentDeputy ? (
                <div className="px-bento-tile p-2.5 flex items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <div className="bg-[#EFE2C5] dark:bg-[#272133] border border-[#3E2C1E]/35 dark:border-[#6A5C7E]/60 rounded-lg w-10 h-10 overflow-hidden flex items-center justify-center shrink-0">
                      <PixelAvatarSprite
                        variant="bust"
                        gender={currentDeputy.gender}
                        age={currentDeputy.age}
                        politicalLevel={Math.max(1, lvl - 1)}
                        avatar={pickCharacterAvatarConfig(
                          `deputy:${currentDeputy.name}`,
                          currentDeputy.gender,
                          'deputy',
                          currentDeputy.age,
                        )}
                        seed={`deputy:${currentDeputy.name}`}
                        size={40}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
                          {currentDeputy.name}
                        </span>
                        {deputyFit && (
                          <span className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold leading-none ${fitBadgeClass(deputyFit.tone)}`}>
                            {deputyFit.label}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded leading-none ${sourceTagClass(currentDeputy.source)}`}>
                          {shortRelTag(currentDeputy.relationLabel, currentDeputy.source)}
                        </span>
                        <span className="text-[10px] text-[#5A4331] dark:text-[#D2C7E2] px-num">
                          Sejak {currentDeputy.appointedYear}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const res = dismissDeputy(game);
                      if (res.error) {
                        setNotice({ text: res.error, tone: 'warn' });
                        onSound?.('warn');
                      } else {
                        onUpdate(res.state, res.summary);
                        setNotice({ text: res.summary ?? 'Wakil diberhentikan.', tone: 'warn' });
                        onSound?.('warn');
                      }
                    }}
                    className="px-btn px-2.5 py-1.5 text-[10.5px] font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] min-h-[32px] cursor-pointer shrink-0"
                  >
                    Copot
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[#D8C7A2] dark:border-[#4A3F5D] bg-[#FFFDF7] dark:bg-[#241E2E] px-3 py-2.5 text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                  Belum ada {deputyTitle.toLowerCase()}. Pilih keluarga, rival, atau profesional.
                </div>
              )}

              {deputyPickerOpen &&
                renderCandidatePicker(
                  deputyPreferred,
                  currentDeputy?.id,
                  getAssignedCandidateIds(game, { type: 'deputy' }),
                  (cand) => {
                    const res = appointDeputy(game, cand.id);
                    if (res.error) {
                      setNotice({ text: res.error, tone: 'warn' });
                      onSound?.('warn');
                    } else {
                      onUpdate(res.state, res.summary);
                      setNotice({ text: res.summary ?? `${cand.name} diangkat.`, tone: 'ok' });
                      setDeputyPickerOpen(false);
                      onSound?.('fanfare');
                    }
                  },
                )}
            </div>

            {/* Card 2: Pejabat Inti Multi-Position Roster */}
            <div className="px-card p-3.5 sm:p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#3E2C1E]/12 dark:border-white/12">
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white flex items-center gap-1.5 leading-snug">
                    <Users className="w-4 h-4 text-[#255D88] dark:text-[#8AC8FA] shrink-0" />
                    <span className="break-words">{teamTitle}</span>
                  </h4>
                  <p className="text-[10.5px] text-[#6C5440] dark:text-[#CFC3E0] leading-snug mt-0.5">
                    Tunjuk anak, saudara, pasangan, rival, atau profesional sesuai posisi.
                  </p>
                </div>
                <span className="px-num text-[10.5px] font-extrabold text-[#1C130C] dark:text-[#FFD06B] bg-[#F5ECDA] dark:bg-[#2E2538] border border-[#D8C7A2] dark:border-[#4A3F5D] rounded-lg px-2 py-0.5 shrink-0">
                  {filledCount}/{teamSlots.length}
                </span>
              </div>

              <div className="space-y-2">
                {teamSlots.map((slot) => {
                  const holder = staffMap[slot.id];
                  const isPicking = activeStaffSlotId === slot.id;
                  const holderCand = findCandidate(holder?.id);
                  const holderFit = holderCand ? evaluateCandidateFit(holderCand, slot.preferredSpecialties) : null;

                  return (
                    <div
                      key={slot.id}
                      className={`rounded-xl border overflow-hidden transition-colors ${
                        isPicking
                          ? 'border-[#255D88] dark:border-[#8AC8FA] bg-[#F4F9FD] dark:bg-[#252B3B]'
                          : 'border-[#E2D4B7] dark:border-[#3E3550] bg-[#FFFDF7] dark:bg-[#241E2E]'
                      }`}
                    >
                      <div className="p-2.5 flex items-center justify-between gap-2 min-w-0">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          {holder ? (
                            <div className="bg-[#EFE2C5] dark:bg-[#272133] border border-[#3E2C1E]/30 rounded-lg w-9 h-9 overflow-hidden flex items-center justify-center shrink-0">
                              <PixelAvatarSprite
                                variant="bust"
                                gender={holder.gender}
                                age={holder.age}
                                politicalLevel={Math.max(1, lvl - 1)}
                                avatar={pickCharacterAvatarConfig(
                                  `staff:${holder.name}`,
                                  holder.gender,
                                  'staff',
                                  holder.age,
                                )}
                                seed={`staff:${holder.name}`}
                                size={36}
                                className="w-full h-full"
                              />
                            </div>
                          ) : (
                            <div className="w-9 h-9 rounded-lg border border-dashed border-[#3E2C1E]/30 dark:border-white/25 bg-[#F5ECDA] dark:bg-[#2B2536] flex items-center justify-center shrink-0">
                              <UserPlus className="w-4 h-4 text-[#705845] dark:text-[#B8ACC9]" />
                            </div>
                          )}
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="text-[11.5px] font-extrabold text-[#1C130C] dark:text-white leading-tight break-words">
                              {slot.title}
                            </div>
                            {holder ? (
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="text-[10.5px] font-bold text-[#225C2A] dark:text-[#7CE085] break-words">
                                  {holder.name}
                                </span>
                                {holderFit && (
                                  <span className={`px-1.5 py-0.5 rounded border text-[10px] font-extrabold leading-none ${fitBadgeClass(holderFit.tone)}`}>
                                    {holderFit.label}
                                  </span>
                                )}
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold leading-none ${sourceTagClass(holder.source)}`}>
                                  {shortRelTag(holder.relationLabel, holder.source)}
                                </span>
                              </div>
                            ) : (
                              <div className="text-[10px] text-[#6C5440] dark:text-[#CFC3E0] leading-snug break-words">
                                Kosong · {slot.fitHint}
                              </div>
                            )}
                            <div className="text-[10px] font-semibold text-[#705845] dark:text-[#B8ACC9] leading-snug">
                              {slot.bonusTag} · {slot.shortDesc}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {holder && !isPicking && (
                            <button
                              type="button"
                              onClick={() => {
                                const res = dismissTeamMember(game, slot.id);
                                onUpdate(res.state, res.summary);
                                if (res.summary) setNotice({ text: res.summary, tone: 'ok' });
                                onSound?.('click');
                              }}
                              className="px-btn px-2 py-1 text-[10px] font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] min-h-[32px] cursor-pointer"
                            >
                              Copot
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              const nextSlot = isPicking ? null : slot.id;
                              setActiveStaffSlotId(nextSlot);
                              if (nextSlot) {
                                setDeputyPickerOpen(false);
                                setTeamFilter('all');
                              }
                              onSound?.('click');
                            }}
                            className="px-btn px-2.5 py-1 text-[10.5px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[32px] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                          >
                            <span>{isPicking ? 'Tutup' : holder ? 'Ganti' : 'Pilih'}</span>
                            {isPicking ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>

                      {isPicking && (
                        <div className="px-2.5 pb-2.5">
                          {renderCandidatePicker(
                            slot.preferredSpecialties,
                            holder?.id,
                            getAssignedCandidateIds(game, { type: 'staff', slotId: slot.id }),
                            (cand) => {
                              const res = appointTeamMember(game, slot.id, cand.id);
                              if (res.error) {
                                setNotice({ text: res.error, tone: 'warn' });
                                onSound?.('warn');
                              } else {
                                onUpdate(res.state, res.summary);
                                setNotice({ text: res.summary ?? `${cand.name} ditunjuk.`, tone: 'ok' });
                                setActiveStaffSlotId(null);
                                onSound?.('good');
                              }
                            },
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* Fasilitas & Protokoler View */
          <div className="px-card p-3.5 sm:p-4 space-y-2.5">
            <div className="min-w-0 pb-2 border-b border-[#3E2C1E]/12 dark:border-white/12">
              <h4 className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
                <span>Fasilitas &amp; Protokoler Jabatan</span>
              </h4>
              <p className="text-[10.5px] text-[#6C5440] dark:text-[#CFC3E0] mt-0.5">
                Pilih gaya rumah huni, kendaraan dinas, dan pengawalan/patwal.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {getOfficeProtocolList(lvl).map((opt) => {
                const selected = activeTier === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      const res = setOfficeProtocol(game, opt.id);
                      if (res.error) {
                        setNotice({ text: res.error, tone: 'warn' });
                        onSound?.('warn');
                      } else if (res.summary) {
                        onUpdate(res.state, res.summary);
                        setNotice({ text: res.summary, tone: 'ok' });
                        onSound?.(opt.id === 'atas' ? 'gavel' : 'good');
                      }
                    }}
                    className={`text-left rounded-xl border-2 p-2.5 flex flex-col justify-between gap-2 transition-colors cursor-pointer min-w-0 ${
                      selected
                        ? opt.id === 'atas'
                          ? 'border-[#C99B3B] bg-[#FFF5DC] dark:bg-[#3A2B18] dark:border-[#FFD06B]'
                          : opt.id === 'sederhana'
                            ? 'border-[#2F7536] bg-[#EEF8EF] dark:bg-[#1B2E20] dark:border-[#7CE085]'
                            : 'border-[#B83224] bg-[#FFF8E8] dark:bg-[#2F2638] dark:border-[#FFD06B]'
                        : 'border-[#E2D4B7] dark:border-[#3E3550] bg-[#FFFDF7] dark:bg-[#241E2E]'
                    }`}
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs font-extrabold text-[#1C130C] dark:text-white">
                          {opt.label}
                        </span>
                        {selected && (
                          <span className="px-1.5 py-0.5 rounded bg-[#B83224] dark:bg-[#FFD06B] text-white dark:text-[#1C130C] text-[10px] font-extrabold shrink-0">
                            Aktif
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] font-semibold text-[#705845] dark:text-[#B8ACC9]">
                        {opt.tagline}
                      </div>

                      <div className="space-y-1 pt-1 border-t border-[#3E2C1E]/10 dark:border-white/10 text-[10.5px] text-[#3B2A1E] dark:text-[#EAE0F8]">
                        <div className="flex items-start gap-1.5 min-w-0">
                          <Home className="w-3 h-3 shrink-0 mt-0.5 text-[#705845] dark:text-[#CFC3E0]" />
                          <span className="leading-snug break-words">{opt.house}</span>
                        </div>
                        <div className="flex items-start gap-1.5 min-w-0">
                          <Car className="w-3 h-3 shrink-0 mt-0.5 text-[#705845] dark:text-[#CFC3E0]" />
                          <span className="leading-snug break-words">{opt.vehicle}</span>
                        </div>
                        <div className="flex items-start gap-1.5 min-w-0">
                          <ShieldCheck className="w-3 h-3 shrink-0 mt-0.5 text-[#705845] dark:text-[#CFC3E0]" />
                          <span className="leading-snug break-words">{opt.escort}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-[10px] font-bold text-[#2F7536] dark:text-[#7CE085] pt-1 border-t border-[#3E2C1E]/10 dark:border-white/10 leading-snug">
                      {opt.effectHint}/thn
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderBudgetTab = () => {
    if (budgetSlot) return <div className="space-y-3">{budgetSlot}</div>;
    return (
      <div className="px-card p-4 space-y-2">
        <div className="flex items-center gap-2">
          <Wallet className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
          <h3 className="text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
            {tierCfg.budgetTitle}
          </h3>
        </div>
        <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-relaxed">
          {tierCfg.budgetDesc}
        </p>
        <div className="px-bento-tile p-3 flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#5A4231] dark:text-[#CFC3E0]">Kas Pribadi Saat Ini</span>
          <strong className="px-num font-extrabold text-[#1C130C] dark:text-white">
            Rp {Math.round(game.cash).toLocaleString('id-ID')} jt
          </strong>
        </div>
      </div>
    );
  };

  const renderDiplomacySection = () => {
    if (!isPresident) return null;

    const relations = gov.diplomacyRelations ?? {};
    const avgRelation = Math.round(
      BILATERAL_COUNTRIES.reduce((sum, c) => sum + (relations[c.id] ?? c.baseRelation), 0) /
        BILATERAL_COUNTRIES.length,
    );
    const summitHistory = gov.attendedSummits ?? [];
    const activeSummit = INTERNATIONAL_SUMMITS.find((s) => s.id === activeSummitId) ?? null;

    const openSummitForum = (summitId: string) => {
      setActiveSummitId(summitId);
      setSummitSheetTab('agenda');
      setG20TrackFilter('all');
      setCustomError(null);
      setCustomTargetPartner('all');
      setLastDiscussionResult(null);
      onSound?.('click');
    };

    const handleCustomDiscussion = async () => {
      if (!activeSummit || customLoading || diploLeft <= 0) return;
      const trimmedTopic = customTopic.trim();
      if (trimmedTopic.length < 5) {
        setCustomError('Tuliskan topik atau usulan kerja sama minimal 5 karakter.');
        onSound?.('warn');
        return;
      }

      setCustomLoading(true);
      setCustomError(null);
      setLastDiscussionResult(null);

      try {
        const partnerIds =
          customTargetPartner === 'all'
            ? activeSummit.boostedCountries
            : [customTargetPartner];
        const targetLabel =
          customTargetPartner === 'all'
            ? `Seluruh negara peserta ${activeSummit.shortName}`
            : BILATERAL_COUNTRIES.find((c) => c.id === customTargetPartner)?.name ?? customTargetPartner;

        const resp = await fetch('/api/diplomacy/discuss', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            summitName: activeSummit.name,
            topic: trimmedTopic,
            year: game.year,
            partnerIds,
            targetLabel,
          }),
        });

        const payload = await resp.json().catch(() => null);
        if (!resp.ok || !payload) {
          const message =
            payload && typeof payload.error === 'string'
              ? payload.error
              : 'Pembahasan belum dapat diproses saat ini. Kuota diplomasi Anda tetap aman.';
          setCustomError(message);
          onSound?.('warn');
          return;
        }

        const resultData: CustomSummitDiscussionResult = {
          title: String(payload.title || trimmedTopic.slice(0, 60)),
          diplomaticResponse: String(payload.diplomaticResponse || ''),
          declarationPoint: String(payload.declarationPoint || ''),
          tone:
            payload.tone === 'tegang' || payload.tone === 'hati_hati'
              ? payload.tone
              : 'sepakat',
          partnerIds:
            Array.isArray(payload.partnerIds) && payload.partnerIds.length > 0
              ? payload.partnerIds
              : partnerIds,
          relationDelta: Number(payload.relationDelta ?? 0),
          approvalDelta: Number(payload.approvalDelta ?? 0),
          popularitasDelta: Number(payload.popularitasDelta ?? 0),
          ecoDelta: Number(payload.ecoDelta ?? 0),
          jaringanDelta: Number(payload.jaringanDelta ?? 0),
          integritasDelta: Number(payload.integritasDelta ?? 0),
        };

        const applied = applyCustomSummitDiscussion(game, activeSummit.id, resultData);
        if (applied.error) {
          setCustomError(applied.error);
          onSound?.('warn');
          return;
        }

        setLastDiscussionResult({
          summitShort: activeSummit.shortName,
          result: resultData,
        });
        setCustomTopic('');
        onUpdate(applied.state, applied.summary);
        setNotice({ text: applied.summary ?? 'Pembahasan diplomasi selesai.', tone: resultData.tone === 'tegang' ? 'warn' : 'ok' });
        onSound?.(resultData.tone === 'tegang' ? 'warn' : 'fanfare');
      } catch {
        setCustomError('Koneksi ke server terganggu. Kuota diplomasi Anda tidak terpakai.');
        onSound?.('warn');
      } finally {
        setCustomLoading(false);
      }
    };

    const trackLabelMap: Record<string, string> = {
      sherpa: 'Sherpa Track',
      finance: 'Finance Track',
      bebas: 'Diskusi Bebas',
      umum: 'Agenda Resmi',
    };

    const toneMetaMap: Record<
      CustomSummitDiscussionResult['tone'],
      { label: string; colorClass: string }
    > = {
      sepakat: {
        label: 'Sepakat',
        colorClass: 'text-[#225C2A] dark:text-[#7CE085]',
      },
      hati_hati: {
        label: 'Hati-hati',
        colorClass: 'text-[#8F5F0D] dark:text-[#FFD06B]',
      },
      tegang: {
        label: 'Tegang',
        colorClass: 'text-[#B83224] dark:text-[#FF9E8E]',
      },
    };

    const formatSigned = (val: number, label: string) =>
      val === 0 ? null : `${label} ${val > 0 ? '+' : ''}${val}`;

    return (
      <div className="space-y-4">
        <div className="px-card p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/15 dark:border-white/15">
            <div className="space-y-0.5 min-w-0">
              <h3 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
                <span>KTT Dunia</span>
              </h3>
              <p className="text-[11.5px] text-[#5E4634] dark:text-[#CFC3E0]">
                Pilih agenda resmi atau ajukan topik bebas di forum kepala negara.
              </p>
            </div>
            <div className="flex flex-col items-end gap-0.5 shrink-0">
              <div className="px-num text-xs font-extrabold text-[#1C130C] dark:text-white whitespace-nowrap">
                Sisa kuota: {diploLeft}/{MAX_DIPLOMACY_ACTIONS_PER_YEAR}
              </div>
              <div className="px-num text-[11px] text-[#5E4634] dark:text-[#CFC3E0]">
                Hubungan global: <strong>{avgRelation}/100</strong>
              </div>
            </div>
          </div>

          <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/10">
            {INTERNATIONAL_SUMMITS.map((summit) => {
              const discussedThisYear = summitHistory.filter(
                (a) => a.year === game.year && a.summitId === summit.id,
              ).length;
              return (
                <div
                  key={summit.id}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                        {summit.name}
                      </span>
                      <span className="text-[11px] font-semibold text-[#6C5440] dark:text-[#B9ABC9]">
                        {summit.shortName} · {summit.agendas.length} agenda
                        {discussedThisYear > 0 ? ` · ${discussedThisYear} dibahas thn ini` : ''}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-relaxed">
                      {summit.summary}
                    </p>
                    <div className="text-[11px] font-semibold text-[#2F7536] dark:text-[#7CE085]">
                      {summit.id === 'g20'
                        ? 'Sherpa Track · Finance Track · Diskusi Bebas'
                        : `${summit.focus}`}
                    </div>
                  </div>

                  <div className="shrink-0 sm:pl-2">
                    <button
                      type="button"
                      onClick={() => openSummitForum(summit.id)}
                      className="px-btn w-full sm:w-auto px-4 py-2 text-xs font-bold min-h-[42px] whitespace-nowrap cursor-pointer bg-[#B83224] text-white hover:brightness-105 dark:bg-[#B83224] dark:text-white"
                    >
                      Buka Forum
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Riwayat Deklarasi & Kesepakatan KTT */}
        {summitHistory.length > 0 && (
          <div className="px-card p-4 sm:p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#3E2C1E]/15 dark:border-white/15">
              <h4 className="text-sm font-extrabold text-[#1C130C] dark:text-white flex items-center gap-2">
                <ScrollText className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
                <span>Riwayat Deklarasi &amp; Kesepakatan KTT</span>
              </h4>
              <span className="px-num text-[11px] font-semibold text-[#6C5440] dark:text-[#B9ABC9]">
                {summitHistory.length} catatan
              </span>
            </div>
            <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/10">
              {summitHistory.slice(0, 10).map((entry, idx) => (
                <div
                  key={`${entry.year}-${entry.summitId}-${idx}`}
                  className="py-2.5 first:pt-0.5 last:pb-0.5 space-y-0.5"
                >
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[11px]">
                    <span className="px-num font-extrabold text-[#B83224] dark:text-[#FFD06B]">
                      {entry.year}
                    </span>
                    <span className="font-bold text-[#1C130C] dark:text-white">
                      {entry.title}
                    </span>
                    {entry.track && (
                      <span className="text-[#6C5440] dark:text-[#B9ABC9]">
                        · {trackLabelMap[entry.track] ?? 'Agenda Resmi'}
                      </span>
                    )}
                  </div>
                  {entry.topicTitle && (
                    <div className="text-xs font-bold text-[#3B2A1E] dark:text-[#EAE0F8]">
                      {entry.topicTitle}
                    </div>
                  )}
                  {entry.outcomeSummary && (
                    <p className="text-[11.5px] text-[#5A4231] dark:text-[#CFC3E0] leading-relaxed">
                      {entry.outcomeSummary}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Summit Forum DockSheet */}
        {activeSummit && (() => {
          const isG20 = activeSummit.id === 'g20';
          const filteredAgendas: SummitAgendaDef[] =
            isG20 && g20TrackFilter !== 'all'
              ? activeSummit.agendas.filter((a) => a.track === g20TrackFilter)
              : activeSummit.agendas;

          const partnerChoices = [
            { id: 'all', name: 'Seluruh negara peserta' },
            ...BILATERAL_COUNTRIES.map((c) => ({ id: c.id, name: `${c.name} (${c.region})` })),
          ];

          const quickTopics = isG20
            ? [
                'Kerja sama hilirisasi baterai EV dan transfer teknologi hijau',
                'Akses pembiayaan murah untuk transisi energi dan UMKM digital',
                'Kemitraan ketahanan pangan, pupuk, dan komoditas strategis',
              ]
            : [
                'Perluasan akses ekspor produk unggulan dan UMKM nasional',
                'Perlindungan pekerja migran dan kerja sama pendidikan tinggi',
                'Kolaborasi riset iklim dan bantuan kemanusiaan kawasan',
              ];

          return (
            <DockSheet
              open={Boolean(activeSummit)}
              onClose={() => {
                if (!customLoading) setActiveSummitId(null);
              }}
              ariaLabel={`Forum ${activeSummit.name}`}
            >
              <div className="px-4 py-3 bg-[#F7EED7] dark:bg-[#1E1929] border-b border-[#3E2C1E]/15 dark:border-white/10 flex items-start justify-between gap-2 shrink-0">
                <div className="min-w-0 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h3 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white">
                      {activeSummit.name}
                    </h3>
                    <span className="text-[11px] font-semibold text-[#6C5440] dark:text-[#CFC3E0]">
                      {activeSummit.statusNote}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#5A4331] dark:text-[#D2C7E2] px-num">
                    Sisa kuota diplomasi: <strong>{diploLeft}/{MAX_DIPLOMACY_ACTIONS_PER_YEAR}</strong> · Fokus: {activeSummit.focus}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={customLoading}
                  onClick={() => setActiveSummitId(null)}
                  aria-label="Tutup forum KTT"
                  className="p-2 rounded-lg hover:bg-[#EFE2C5] dark:hover:bg-[#352C44] text-[#4A3525] dark:text-[#E3DAF0] shrink-0 cursor-pointer disabled:opacity-40"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="px-4 bg-[#FFFDF7] dark:bg-[#241E2E] shrink-0">
                <UnderlineSubTabBar
                  ariaLabel="Mode pembahasan forum KTT"
                  activeId={summitSheetTab}
                  onSelect={(tab) => {
                    setSummitSheetTab(tab);
                    setCustomError(null);
                    onSound?.('click');
                  }}
                  items={[
                    { id: 'agenda', label: 'Agenda Resmi', icon: ClipboardList, badge: activeSummit.agendas.length },
                    { id: 'bebas', label: 'Diskusi Bebas', icon: MessageSquareText },
                  ]}
                />
              </div>

              <div className="p-4 overflow-y-auto space-y-3 bg-[#FFFDF7] dark:bg-[#241E2E]">
                {summitSheetTab === 'agenda' ? (
                  <div className="space-y-3">
                    {isG20 && (
                      <UnderlineSubTabBar
                        compact
                        ariaLabel="Filter jalur pembahasan G20"
                        activeId={g20TrackFilter}
                        onSelect={(track) => {
                          setG20TrackFilter(track);
                          onSound?.('click');
                        }}
                        items={[
                          { id: 'all', label: 'Semua', icon: Globe2, badge: activeSummit.agendas.length },
                          {
                            id: 'sherpa',
                            label: 'Sherpa Track',
                            icon: Handshake,
                            badge: activeSummit.agendas.filter((a) => a.track === 'sherpa').length,
                          },
                          {
                            id: 'finance',
                            label: 'Finance Track',
                            icon: Wallet,
                            badge: activeSummit.agendas.filter((a) => a.track === 'finance').length,
                          },
                        ]}
                      />
                    )}

                    <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/10">
                      {filteredAgendas.map((agenda) => {
                        const alreadyDiscussed = summitHistory.some(
                          (a) =>
                            a.year === game.year &&
                            a.summitId === activeSummit.id &&
                            a.topicTitle === agenda.title,
                        );
                        const disabled = alreadyDiscussed || diploLeft <= 0;
                        return (
                          <div
                            key={agenda.id}
                            className="py-3.5 first:pt-1 last:pb-1 space-y-2"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="text-[11px] font-bold text-[#B83224] dark:text-[#FFD06B]">
                                  {agenda.trackLabel}
                                </div>
                                <h4 className="text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug">
                                  {agenda.title}
                                </h4>
                                <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-relaxed">
                                  {agenda.summary}
                                </p>
                                <p className="text-[11.5px] text-[#5A4231] dark:text-[#CFC3E0] leading-snug">
                                  <strong className="text-[#1C130C] dark:text-white">Komitmen:</strong> {agenda.declarationPoint}
                                </p>
                                <div className="text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085]">
                                  {agenda.effectHint}
                                </div>
                              </div>

                              <button
                                type="button"
                                disabled={disabled}
                                onClick={() => {
                                  const res = attendInternationalSummit(game, activeSummit.id, agenda.id);
                                  if (res.error) {
                                    setNotice({ text: res.error, tone: 'warn' });
                                    onSound?.('warn');
                                  } else {
                                    onUpdate(res.state, res.summary);
                                    setNotice({ text: res.summary ?? 'Agenda KTT berhasil disepakati.', tone: 'ok' });
                                    onSound?.('fanfare');
                                  }
                                }}
                                className={`px-btn w-full sm:w-auto px-3.5 py-2 text-xs font-bold min-h-[42px] whitespace-nowrap shrink-0 cursor-pointer ${
                                  alreadyDiscussed
                                    ? 'bg-[#DCF2DC] text-[#225C2A] dark:bg-[#1E3325] dark:text-[#7CE085] cursor-default'
                                    : disabled
                                      ? 'opacity-50 bg-[#EFE6D5] dark:bg-[#1F1A26] text-[#6C5440] dark:text-[#B9ABC9] cursor-not-allowed'
                                      : 'bg-[#B83224] text-white hover:brightness-105'
                                }`}
                              >
                                {alreadyDiscussed
                                  ? 'Sudah Dibahas'
                                  : diploLeft <= 0
                                    ? 'Kuota Habis'
                                    : 'Bahas & Sepakati'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-relaxed">
                      Ajukan isu, inisiatif kerja sama, atau negosiasi apa pun untuk dibahas bersama delegasi {activeSummit.shortName}. Setiap pembahasan yang berhasil akan memakai 1 kuota diplomasi tahunan.
                    </p>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="ktt-partner-select"
                        className="block text-xs font-extrabold text-[#1C130C] dark:text-white"
                      >
                        Mitra Pembahasan
                      </label>
                      <select
                        id="ktt-partner-select"
                        value={customTargetPartner}
                        onChange={(e) => setCustomTargetPartner(e.target.value)}
                        disabled={customLoading}
                        className="w-full rounded-xl border border-[#3E2C1E]/25 dark:border-white/20 bg-[#FBF6EA] dark:bg-[#1D1827] px-3 py-2.5 text-xs font-semibold text-[#1C130C] dark:text-white min-h-[42px]"
                      >
                        {partnerChoices.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="ktt-topic-input"
                        className="block text-xs font-extrabold text-[#1C130C] dark:text-white"
                      >
                        Topik / Usulan Kerja Sama
                      </label>
                      <textarea
                        id="ktt-topic-input"
                        rows={3}
                        maxLength={320}
                        value={customTopic}
                        onChange={(e) => setCustomTopic(e.target.value)}
                        disabled={customLoading || diploLeft <= 0}
                        placeholder="Contoh: Usul pabrik bersama baterai kendaraan listrik, pembukaan pasar ekspor kopi, perlindungan pekerja migran, atau riset energi surya..."
                        className="w-full rounded-xl border border-[#3E2C1E]/25 dark:border-white/20 bg-[#FBF6EA] dark:bg-[#1D1827] px-3 py-2.5 text-xs text-[#1C130C] dark:text-white placeholder:text-[#7D6652] dark:placeholder:text-[#9E90B2] leading-relaxed resize-none"
                      />
                      <div className="flex flex-wrap gap-x-3 gap-y-1 pt-0.5">
                        {quickTopics.map((sample) => (
                          <button
                            key={sample}
                            type="button"
                            disabled={customLoading || diploLeft <= 0}
                            onClick={() => setCustomTopic(sample)}
                            className="text-left text-[11px] font-semibold text-[#B83224] dark:text-[#FFD06B] hover:underline cursor-pointer disabled:opacity-45"
                          >
                            + {sample}
                          </button>
                        ))}
                      </div>
                    </div>

                    {customError && (
                      <div className="rounded-xl border border-[#B83224]/50 bg-[#FDE4E1] dark:bg-[#3A1E1B] px-3.5 py-2.5 text-xs font-semibold text-[#9E2A22] dark:text-[#FFD0C8]">
                        {customError}
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={customLoading || diploLeft <= 0 || customTopic.trim().length < 5}
                      onClick={() => void handleCustomDiscussion()}
                      className="px-btn w-full px-4 py-2.5 text-xs font-extrabold min-h-[44px] inline-flex items-center justify-center gap-2 cursor-pointer bg-[#B83224] text-white disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-105"
                    >
                      {customLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                          <span>Membahas di forum {activeSummit.shortName}...</span>
                        </>
                      ) : diploLeft <= 0 ? (
                        <span>Kuota Diplomasi Tahun Ini Habis</span>
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5 shrink-0" />
                          <span>Ajukan Pembahasan</span>
                        </>
                      )}
                    </button>

                    {lastDiscussionResult && (
                      <div className="rounded-xl border border-[#3E2C1E]/20 dark:border-white/15 bg-[#F5ECD7] dark:bg-[#1E1929] p-3.5 space-y-2">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                            {lastDiscussionResult.result.title}
                          </span>
                          <span className={`text-[11px] font-extrabold ${toneMetaMap[lastDiscussionResult.result.tone].colorClass}`}>
                            {toneMetaMap[lastDiscussionResult.result.tone].label}
                          </span>
                        </div>
                        <p className="text-xs text-[#3B2A1E] dark:text-[#EAE0F8] leading-relaxed">
                          {lastDiscussionResult.result.diplomaticResponse}
                        </p>
                        <div className="pt-2 border-t border-[#3E2C1E]/12 dark:border-white/10 space-y-1">
                          <div className="text-[11.5px] text-[#4A3525] dark:text-[#D2C7E2] leading-snug">
                            <strong className="text-[#1C130C] dark:text-white">Poin deklarasi:</strong>{' '}
                            {lastDiscussionResult.result.declarationPoint}
                          </div>
                          <div className="text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085]">
                            {[
                              formatSigned(lastDiscussionResult.result.ecoDelta, 'Modal Ekon.'),
                              formatSigned(lastDiscussionResult.result.jaringanDelta, 'Jaringan'),
                              formatSigned(lastDiscussionResult.result.approvalDelta, 'Kepuasan'),
                              formatSigned(lastDiscussionResult.result.popularitasDelta, 'Populer'),
                              formatSigned(lastDiscussionResult.result.integritasDelta, 'Integritas'),
                              formatSigned(lastDiscussionResult.result.relationDelta, 'Hub. Mitra'),
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </DockSheet>
          );
        })()}

        <div className="px-card p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#3E2C1E]/15 dark:border-white/15">
            <h4 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white flex items-center gap-2">
              <Handshake className="w-4 h-4 text-[#2F7536] dark:text-[#7CE085] shrink-0" />
              <span>Hubungan Bilateral Negara Mitra</span>
            </h4>
            <span className="text-xs font-bold text-[#1E457A] dark:text-[#98C2FF]">
              Sisa kuota: {diploLeft}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {BILATERAL_COUNTRIES.map((country) => {
              const score = relations[country.id] ?? country.baseRelation;
              const status = getRelationLabel(score);
              const isOpen = expandedCountryId === country.id;
              return (
                <div
                  key={country.id}
                  className="rounded-xl border border-[#3E2C1E]/18 dark:border-white/12 bg-[#FFFDF7] dark:bg-[#241E2E] p-3.5 flex flex-col justify-between gap-2.5"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="inline-flex items-center justify-center w-7 h-5 rounded text-[10px] font-extrabold bg-[#EFE2C5] dark:bg-[#352C44] text-[#3B2A1E] dark:text-[#FFD878] shrink-0">
                          {country.flagCode}
                        </span>
                        <span className="text-sm font-extrabold text-[#1C130C] dark:text-white break-words">
                          {country.name}
                        </span>
                      </div>
                      <span className={`text-[10.5px] font-bold shrink-0 ${status.colorClass}`}>
                        {status.label}
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#E8DEC8] dark:bg-[#342C42] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${score}%`,
                          backgroundColor:
                            score >= 85 ? '#225C2A' : score >= 70 ? '#3E8C49' : score >= 50 ? '#C99B3B' : '#B83224',
                        }}
                      />
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      disabled={diploLeft <= 0 && !isOpen}
                      onClick={() => setExpandedCountryId(isOpen ? null : country.id)}
                      className={`px-btn w-full px-3 py-1.5 text-[11px] font-bold min-h-[34px] cursor-pointer ${
                        isOpen
                          ? 'bg-[#1E457A] text-white'
                          : diploLeft <= 0
                            ? 'opacity-50 bg-[#F3ECE0] dark:bg-[#1F1A26]'
                            : 'bg-[#FFFBF0] dark:bg-[#2F273B] text-[#1C130C] dark:text-[#FFD06B]'
                      }`}
                    >
                      {isOpen ? 'Tutup Pilihan' : 'Jalin Hubungan'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {(() => {
          const activeCountry = BILATERAL_COUNTRIES.find((c) => c.id === expandedCountryId);
          if (!activeCountry) return null;
          const score = relations[activeCountry.id] ?? activeCountry.baseRelation;
          const status = getRelationLabel(score);
          return (
            <DockSheet
              open={Boolean(activeCountry)}
              onClose={() => setExpandedCountryId(null)}
              ariaLabel={`Diplomasi ${activeCountry.name}`}
            >
              <div className="px-4 py-2.5 bg-[#F7EED7] dark:bg-[#1E1929] border-b border-[#3E2C1E]/15 dark:border-white/10 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#DCECF9] dark:bg-[#1E2E3F] flex items-center justify-center shrink-0">
                    <Globe2 className="w-4 h-4 text-[#1E457A] dark:text-[#8EC5F0]" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <h3 className="text-sm font-extrabold truncate text-[#1C130C] dark:text-white">
                        Diplomasi {activeCountry.name}
                      </h3>
                      <span className="px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-[#EFE2C5] dark:bg-[#352C44] text-[#3B2A1E] dark:text-[#FFD878] shrink-0">
                        {activeCountry.flagCode}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] truncate">
                      Skor: {score}/100 · {status.label} · Sisa aksi: {diploLeft}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setExpandedCountryId(null)}
                  aria-label="Tutup panel diplomasi"
                  className="p-1.5 rounded-lg hover:bg-[#EFE2C5] dark:hover:bg-[#352C44] text-[#4A3525] dark:text-[#E3DAF0] shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto space-y-2">
                {BILATERAL_ACTIONS.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    disabled={diploLeft <= 0}
                    onClick={() => {
                      const res = performBilateralAction(game, activeCountry.id, act.id);
                      if (res.error) {
                        setNotice({ text: res.error, tone: 'warn' });
                        onSound?.('warn');
                      } else {
                        onUpdate(res.state, res.summary);
                        setNotice({ text: res.summary ?? 'Hubungan bilateral dipererat.', tone: 'ok' });
                        setExpandedCountryId(null);
                        onSound?.('good');
                      }
                    }}
                    className="w-full text-left rounded-xl border border-[#3E2C1E]/20 dark:border-white/15 bg-[#F7F1E3] dark:bg-[#1E1927] px-3.5 py-2.5 cursor-pointer disabled:opacity-50 hover:bg-[#EFE2C5] dark:hover:bg-[#2C2438] transition-colors"
                  >
                    <div className="text-xs font-extrabold text-[#1C130C] dark:text-white">
                      {act.title}
                    </div>
                    <div className="text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085] mt-0.5">
                      {act.effectHint}
                    </div>
                  </button>
                ))}
              </div>
            </DockSheet>
          );
        })()}
      </div>
    );
  };

  if (mode === 'diplomacy_only') {
    return (
      <div className="space-y-4">
        {notice && (
          <div
            className={`px-card px-4 py-3 text-xs font-bold flex items-center justify-between gap-2 ${
              notice.tone === 'ok'
                ? 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2A5E2E] dark:text-[#7CE085]'
                : 'bg-[#FDE4E1] dark:bg-[#3A1E1B] text-[#9E2A22] dark:text-[#FF9E94]'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="break-words">{notice.text}</span>
            </div>
            <button type="button" onClick={() => setNotice(null)} className="text-[11px] opacity-80 cursor-pointer shrink-0">
              Tutup
            </button>
          </div>
        )}
        {renderDiplomacySection()}
      </div>
    );
  }

  const subTabs: { id: JabatanSubTab; label: string; icon: typeof ClipboardList; badge?: string }[] = [
    { id: 'program', label: 'Program', icon: ClipboardList, badge: `${programsLeft}/${MAX_TIER_PROGRAMS_PER_YEAR}` },
    { id: 'dokumen', label: 'Dokumen', icon: FileCheck2, badge: `${docsLeft}/${yearlyDocs.length}` },
    { id: 'warga', label: 'Warga', icon: MessageSquareHeart, badge: `${citizenLeft}/${MAX_CITIZEN_ACTIONS_PER_YEAR}` },
    { id: 'tim', label: 'Tim', icon: Users },
    { id: 'anggaran', label: 'Anggaran', icon: Wallet },
  ];

  return (
    <div className="space-y-3.5">
      {notice && (
        <div
          className={`px-card px-3.5 py-2.5 text-xs font-bold flex items-start justify-between gap-2 ${
            notice.tone === 'ok'
              ? 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2A5E2E] dark:text-[#7CE085]'
              : 'bg-[#FDE4E1] dark:bg-[#3A1E1B] text-[#9E2A22] dark:text-[#FF9E94]'
          }`}
        >
          <div className="flex items-start gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="break-words">{notice.text}</span>
          </div>
          <button type="button" onClick={() => setNotice(null)} className="text-[11px] opacity-80 cursor-pointer shrink-0">
            Tutup
          </button>
        </div>
      )}

      {/* Trust & Evaluator Card */}
      {renderTrustSection()}

      {/* Clean underline sub-tabs inside Jabatan */}
      <UnderlineSubTabBar
        ariaLabel="Sub-tab Halaman Jabatan"
        activeId={jabatanTab}
        items={subTabs}
        onSelect={(tabId) => {
          setJabatanTab(tabId);
          onSound?.('click');
        }}
      />

      {/* Active Sub-tab Content */}
      {jabatanTab === 'program' && renderTierProgramsSection()}
      {jabatanTab === 'dokumen' && (
        <PoliticalDocPanel game={game} onUpdate={onUpdate} onSound={onSound} />
      )}
      {jabatanTab === 'warga' && renderCitizenTab()}
      {jabatanTab === 'tim' && renderTeamTab()}
      {jabatanTab === 'anggaran' && renderBudgetTab()}

      {/* Brief log of recent actions by this office */}
      {jabatanTab === 'program' && (gov.completedPrograms ?? []).length > 0 && (
        <div className="px-card p-3.5 space-y-2">
          <div className="text-xs font-extrabold text-[#1C130C] dark:text-white flex items-center gap-1.5">
            <Landmark className="w-3.5 h-3.5 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
            <span>Catatan Program Terbaru</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(gov.completedPrograms ?? []).slice(0, 6).map((item, idx) => (
              <span
                key={`${item.year}-${item.id}-${idx}`}
                className="px-2 py-1 rounded-lg bg-[#F5ECDA] dark:bg-[#2A2334] text-[10.5px] font-semibold text-[#3B2A1E] dark:text-[#E3DAF0] break-words"
              >
                {item.year}: {item.title}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
