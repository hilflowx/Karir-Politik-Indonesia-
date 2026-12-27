import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  ArrowUpDown,
  ArrowUpRight,
  Briefcase,
  Building2,
  Check,
  ChevronDown,
  ChevronUp,
  Cloud,
  Coffee,
  Crown,
  Flame,
  Globe2,
  GraduationCap,
  Hammer,
  History,
  Landmark,
  ListOrdered,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  Receipt,
  Scale,
  Shield,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  UserMinus,
  UserPlus,
  Users,
  Vote,
  Wallet,
  Factory,
  Flag,
  IdCard,
  Save,
  Store,
  Wrench,
  X,
} from 'lucide-react';
import {
  BUREAUCRACY_TRACKS,
  BUSINESS_CATALOG,
  BUSINESS_LEGAL_FORMS,
  BUSINESS_TIER_CONFIG,
  BUSINESS_UPGRADE_CHAINS,
  COLLEGE_SIDE_JOBS,
  INVESTMENT_CATALOG,
  INVESTMENT_PRESETS,
  JOB_CATALOG,
  MAJORS,
  POLITICAL_LADDER,
  PROPERTY_CATALOG,
} from '../../data/catalog';
import { CAREER_CASES_BY_TRACK, CareerCaseItem } from '../../data/careerCases';
import {
  getAgencyMeta,
  getSkpPredicate,
  PNS_TRANSFERABLE_TRACKS,
  REST_DUTY_ITEM,
} from '../../data/careerDuties';
import {
  BUSINESS_TENDERS,
  getBusinessTaxSummary,
  getPrivateKpiPredicate,
  LEGAL_FORM_ORDER,
  PRIVATE_CAREER_RANKS,
  PRIVATE_DUTIES,
  PRIVATE_LEAVE_DUTY,
} from '../../data/privateCareer';
import { STAGE_LABELS } from '../../data/childhood';
import {
  PARTY_LEADERS_MAP,
} from '../../data/indonesiaArchive';
import { ensurePresidencyMeta, getCurrentDynamicPresident } from '../../lib/presidencyEngine';
import {
  getPartyColor,
  getProvinceRealInfo,
  RUNNING_MATE_POOL,
} from '../../data/indonesiaLife';
import {
  acceptCabinetOffer,
  acceptCommandOffer,
  applyAnnualBudget,
  applyEventChoice,
  applyForJob,
  applyInvestmentPreset,
  appointToCabinet,
  BUMN_CLUSTER_TRACKS,
  buyInvestment,
  buyProperty,
  checkBureaucracyEligibility,
  checkJobEligibility,
  computeCoalitionChance,
  computeElectionForecast,
  ensureInvestments,
  ensureMarket,
  enterBureaucracyTrack,
  ensureWorldMeta,
  expandPartyStructure,
  fireBusinessEmployees,
  fixBusinessCompliance,
  foundCustomParty,
  getAsnTransferStatus,
  getBusinessUpgradeInfo,
  getCabinetOffer,
  getCampaignManeuvers,
  getCoalitionSupportPct,
  getCommandOffer,
  getDynastyScrutinyLevel,
  getElectionAgeRequirement,
  getElectionCalendar,
  getFamilyPoliticalSynergy,
  getFundingOptions,
  getLegalRiskStatus,
  getPartyActionsUsedThisYear,
  getPartyActivityIdsUsedThisYear,
  getPlayerEduLabel,
  getPoliticalOfficeResignInfo,
  getPromiseTemplates,
  getTrackCasesLeft,
  getTrackDutiesLeft,
  getWealthSummary,
  hireBusinessEmployees,
  hireLegalDefense,
  injectPartyFunds,
  inviteCoalitionParty,
  joinOrSwitchParty,
  manageBusiness,
  mergeBusinessesIntoHolding,
  openBusinessBranch,
  payVoluntarySettlement,
  performAgencyDuty,
  performCampaignManeuver,
  performPartyActivity,
  performPrivateDuty,
  promoteBureaucracy,
  promotePrivateJob,
  quitSideJob,
  requestPartyRecommendation,
  resignForPolitics,
  resignFromBureaucracy,
  resignFromPoliticalOffice,
  resignPrivateJob,
  resolveCareerCase,
  resolveElection,
  runBusinessTender,
  runCampaignAction,
  runForPartyChairman,
  selectRunningMate,
  sellBusiness,
  sellInvestment,
  sellProperty,
  setPartyDppRole,
  startBusiness,
  startElection,
  takeSideJob,
  transferAsnAgency,
  transferBumnCluster,
  upgradeBusinessLegal,
  upgradeBusinessTier,
} from '../../lib/gameEngine';
import { formatRp } from '../../lib/format';
import {
  BureaucracyTrackId,
  BusinessLegalForm,
  BusinessTier,
  CampaignPromise,
  GameState,
  InvestmentId,
  Language,
  NetWorthPoint,
  PoliticalHistoryEntry,
  UserProfile,
} from '../../types/game';
import { StatBar } from '../SealEmblem';
import { PixelAvatarSprite } from '../PixelStage';
import { PixelIndonesiaMap } from '../PixelIndonesiaMap';
import {
  BureaucracyIcon,
  BusinessPixelIcon,
  InvestmentPixelIcon,
  PemiluBallotIcon,
  PixelIconBox,
  PoliticalLevelIcon,
  PropertyPixelIcon,
  WealthStatIcon,
  WorkPathIcon,
} from '../PixelItemIcon';
import { ChildhoodSchoolFriendsTab } from './ChildhoodTabs';
import { EducationTab } from './LifeTabs';
import { GovernanceWorkbench } from './GovernanceWorkbench';
import { getTierConfig } from '../../data/politicalTiers';
import {
  MAX_PARTY_ACTIONS_PER_YEAR,
  PARTY_ACTIVITIES,
  PARTY_ACTIVITY_CATEGORIES,
  PartyActivityCategory,
} from '../../data/partyActivities';
import {
  PARTY_COLOR_OPTIONS,
  PARTY_DPP_ROLES,
  PARTY_EXPANSION_OPTIONS,
  PARTY_FOUNDING_COST_JT,
  PARTY_IDEOLOGIES,
  PARTY_INJECT_PRESETS_JT,
  PARTY_RANK_LABELS,
  PARTY_VERIFICATION_TARGETS,
} from '../../data/parties';
import type { PartyCouncilType, PartyIdeology } from '../../types/game';
import { PrimaryTabBar, UnderlineSubTabBar } from '../SubMenuBar';
import { ConfirmDialog } from '../ConfirmDialog';
import bgPalaceHd from '../../assets/backgrounds/bg_palace.webp';

const PalaceCabinetTab = lazy(() =>
  import('./PalaceCabinetTab').then((m) => ({ default: m.PalaceCabinetTab })),
);

import type { CareerSubTab, PoliticsSubTab, WealthSubTab, TabProps } from './economyPoliticsTypes';
export type { CareerSubTab, PoliticsSubTab, WealthSubTab, TabProps };

export function PoliticsTab({
  game,
  profile,
  onUpdate,
  onSound,
  onOpenMiniGame,
  initialPoliticsSub,
}: TabProps) {
  const [sub, setSub] = useState<PoliticsSubTab>(
    initialPoliticsSub ?? (game.activeElection ? 'pencalonan' : 'peta_partai'),
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [promisedSeats, setPromisedSeats] = useState(1);
  const [budget, setBudget] = useState(game.budget);
  const [partyFilter, setPartyFilter] = useState<'all' | 'lolos' | 'tidak_lolos' | 'akrab'>('all');
  const [coalitionFilter, setCoalitionFilter] = useState<'all' | 'lolos' | 'belum' | 'akrab'>('all');
  const [coalitionSort, setCoalitionSort] = useState<'electability' | 'relation' | 'chance'>('electability');
  const [actionAnim, setActionAnim] = useState<{ key: string; seq: number; label: string; isWarn?: boolean } | null>(null);
  const animTimerRef = useRef<number | null>(null);
  const [partySub, setPartySub] = useState<'peta' | 'aktivitas' | 'struktur' | 'daftar'>('peta');
  const [partyActCat, setPartyActCat] = useState<'all' | PartyActivityCategory>('all');
  const [expandFunding, setExpandFunding] = useState<'party' | 'personal'>('party');
  const [showFoundForm, setShowFoundForm] = useState(false);
  const [newPartyName, setNewPartyName] = useState('');
  const [newPartyShort, setNewPartyShort] = useState('');
  const [newPartyColor, setNewPartyColor] = useState<string>(PARTY_COLOR_OPTIONS[0].hex);
  const [newPartyIdeology, setNewPartyIdeology] = useState<PartyIdeology>('pancasila');
  const [newPartyCouncil, setNewPartyCouncil] = useState<PartyCouncilType>('dewan_pembina');
  const [campaignSub, setCampaignSub] = useState<'aksi' | 'strategi' | 'koalisi'>('aksi');
  const [campaignFunding, setCampaignFunding] = useState<'pribadi' | 'sumbangan' | 'mahar'>('pribadi');
  const [flipTargetPartyId, setFlipTargetPartyId] = useState<string>('');
  const [confirmResignPol, setConfirmResignPol] = useState(false);
  const [confirmReg, setConfirmReg] = useState<{
    lvl: 3 | 4 | 5 | 6 | 7 | 9;
    label: string;
    mode: 'rekomendasi' | 'mahar' | 'independen';
    title: string;
    description: string;
    consequences: string[];
    danger?: boolean;
  } | null>(null);

  useEffect(() => {
    if (initialPoliticsSub) setSub(initialPoliticsSub);
  }, [initialPoliticsSub]);

  useEffect(() => {
    setBudget(game.budget);
  }, [game.year, game.budget]);

  const meta = ensureWorldMeta(game);
  const myParty = game.parties.find((p) => p.id === game.career.partyId);
  const el = game.activeElection;
  const provInfo = getProvinceRealInfo(game.provinceId);
  const BUDGET_KEYS = ['pendidikan', 'kesehatan', 'infrastruktur', 'pertanian', 'bansos'] as const;
  type BudgetKey = (typeof BUDGET_KEYS)[number];
  const BUDGET_MIN = 5;
  const BUDGET_MAX = 60;

  const rebalanceBudget = (
    prev: typeof game.budget,
    changedKey: BudgetKey,
    rawValue: number,
  ): typeof game.budget => {
    const clampedTarget = Math.max(BUDGET_MIN, Math.min(BUDGET_MAX, Math.round(rawValue)));
    const next = { ...prev, [changedKey]: clampedTarget };
    const others = BUDGET_KEYS.filter((k) => k !== changedKey);
    let diff = BUDGET_KEYS.reduce((s, k) => s + next[k], 0) - 100;

    // Distribute surplus/deficit across the other 4 sectors while respecting [BUDGET_MIN, BUDGET_MAX]
    if (diff > 0) {
      // Need to reduce other sectors
      const availableTotal = others.reduce((s, k) => s + Math.max(0, next[k] - BUDGET_MIN), 0);
      if (availableTotal > 0) {
        let reduced = 0;
        const deltas: Record<string, number> = {};
        for (const k of others) {
          const slack = Math.max(0, next[k] - BUDGET_MIN);
          const share = Math.min(slack, Math.floor((diff * slack) / availableTotal));
          deltas[k] = share;
          reduced += share;
        }
        let rem = diff - reduced;
        const sortedBySlack = [...others].sort((a, b) => (next[b] - deltas[b]) - (next[a] - deltas[a]));
        for (const k of sortedBySlack) {
          if (rem <= 0) break;
          const room = next[k] - deltas[k] - BUDGET_MIN;
          if (room > 0) {
            const take = Math.min(room, rem);
            deltas[k] += take;
            rem -= take;
          }
        }
        for (const k of others) {
          next[k] -= deltas[k];
        }
      }
    } else if (diff < 0) {
      // Need to increase other sectors
      const need = -diff;
      const roomTotal = others.reduce((s, k) => s + Math.max(0, BUDGET_MAX - next[k]), 0);
      if (roomTotal > 0) {
        let added = 0;
        const deltas: Record<string, number> = {};
        for (const k of others) {
          const room = Math.max(0, BUDGET_MAX - next[k]);
          const share = Math.min(room, Math.floor((need * room) / roomTotal));
          deltas[k] = share;
          added += share;
        }
        let rem = need - added;
        const sortedByLow = [...others].sort((a, b) => (next[a] + deltas[a]) - (next[b] + deltas[b]));
        for (const k of sortedByLow) {
          if (rem <= 0) break;
          const room = BUDGET_MAX - (next[k] + deltas[k]);
          if (room > 0) {
            const give = Math.min(room, rem);
            deltas[k] += give;
            rem -= give;
          }
        }
        for (const k of others) {
          next[k] += deltas[k];
        }
      }
    }

    // Final exact guard so sum is always strictly 100
    diff = BUDGET_KEYS.reduce((s, k) => s + next[k], 0) - 100;
    if (diff !== 0) {
      for (const k of others) {
        if (diff === 0) break;
        if (diff > 0 && next[k] > BUDGET_MIN) {
          const take = Math.min(next[k] - BUDGET_MIN, diff);
          next[k] -= take;
          diff -= take;
        } else if (diff < 0 && next[k] < BUDGET_MAX) {
          const give = Math.min(BUDGET_MAX - next[k], -diff);
          next[k] += give;
          diff += give;
        }
      }
    }
    return next;
  };

  const BUDGET_META: { key: BudgetKey; label: string; color: string; dot: string }[] = [
    { key: 'pendidikan', label: 'Pendidikan', color: 'bg-[#255D88]', dot: 'bg-[#255D88]' },
    { key: 'kesehatan', label: 'Kesehatan', color: 'bg-[#2F7536]', dot: 'bg-[#2F7536]' },
    { key: 'infrastruktur', label: 'Infrastruktur', color: 'bg-[#C98A1C]', dot: 'bg-[#C98A1C]' },
    { key: 'pertanian', label: 'Pertanian', color: 'bg-[#6F9A3D]', dot: 'bg-[#6F9A3D]' },
    { key: 'bansos', label: 'Bantuan Sosial', color: 'bg-[#B83224]', dot: 'bg-[#B83224]' },
  ];

  const budgetSum =
    budget.pendidikan + budget.kesehatan + budget.infrastruktur + budget.pertanian + budget.bansos;
  const budgetLocked = game.budgetSetYear === game.year;

  const triggerActionAnim = (key: string, label: string, isWarn = false) => {
    const seq = Date.now();
    setActionAnim({ key, seq, label, isWarn });
    if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    animTimerRef.current = window.setTimeout(() => {
      setActionAnim((prev) => (prev?.seq === seq ? null : prev));
    }, 950);
  };

  const sortedParties = [...game.parties].sort((a, b) => b.electability - a.electability);
  const partyLolosCount = game.parties.filter((p) => p.electability >= 4).length;
  const partyBelowCount = game.parties.length - partyLolosCount;
  const partyAkrabCount = game.parties.filter((p) => p.relation >= 60).length;
  const partyRankMap = new Map<string, number>();
  sortedParties.forEach((p, idx) => partyRankMap.set(p.id, idx + 1));

  const filteredParties = sortedParties.filter((p) => {
    if (partyFilter === 'lolos' && p.electability < 4) return false;
    if (partyFilter === 'tidak_lolos' && p.electability >= 4) return false;
    if (partyFilter === 'akrab' && p.relation < 60) return false;
    return true;
  });

  const sortedRivals = [...meta.rivals].sort((a, b) => b.electability - a.electability);
  const presMeta = ensurePresidencyMeta(game);
  const currentPres = getCurrentDynamicPresident(presMeta);
  const currentPresAge = Math.max(1, game.year - currentPres.birthYear);

  const hasRestrictedRole =
    game.career.mustResignToRun ||
    (game.career.bureaucracyTrack !== null && !game.career.resignedFromRestrictedRole);
  const electionCal = getElectionCalendar(game.year, 9);

  const runningMateOptions = el
    ? RUNNING_MATE_POOL.filter((c) => {
        if (el.targetLevel === 9) return true;
        if (el.targetLevel === 6) return c.minLevel <= 6;
        return c.minLevel === 4;
      })
    : [];

  const coalitionSupportPct = el ? getCoalitionSupportPct(game, el) : 0;
  const pilkadaNeedPct = provInfo.pilkadaThresholdPct;

  const polLvl = game.career.politicalLevel;
  const canEditBudget = polLvl === 4 || polLvl === 6 || polLvl >= 9;
  const budgetScopeTitle =
    polLvl >= 9
      ? `APBN Nasional ${game.year}`
      : polLvl === 6
        ? `APBD Provinsi ${game.provinceName} ${game.year}`
        : `APBD ${game.regencyName} ${game.year}`;

  const approvalLabel =
    game.publicApproval >= 75
      ? 'Sangat Baik'
      : game.publicApproval >= 55
        ? 'Baik'
        : game.publicApproval >= 35
          ? 'Cukup'
          : 'Perlu Perhatian';

  const isOfficeSub = sub === 'jabatan' || sub === 'istana' || sub === 'diplomasi';
  const activePrimary: 'peta_partai' | 'pencalonan' | 'jabatan' | 'riwayat' = isOfficeSub
    ? 'jabatan'
    : sub === 'riwayat'
      ? 'riwayat'
      : sub;

  const politicsSubTabs: {
    id: 'peta_partai' | 'pencalonan' | 'jabatan' | 'riwayat';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    target: PoliticsSubTab;
  }[] = [
    { id: 'peta_partai', label: 'Partai', icon: Flag, target: 'peta_partai' },
    { id: 'pencalonan', label: 'Pemilu', icon: Vote, target: 'pencalonan' },
    {
      id: 'jabatan',
      label: 'Jabatan',
      icon: IdCard,
      target: isOfficeSub ? sub : 'jabatan',
    },
    { id: 'riwayat', label: 'Riwayat', icon: History, target: 'riwayat' },
  ];

  const officeSubTabs: { id: PoliticsSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'jabatan', label: 'Tugas', icon: IdCard },
    { id: 'istana', label: 'Kabinet', icon: Users },
    ...(polLvl >= 9 ? [{ id: 'diplomasi' as PoliticsSubTab, label: 'Diplomasi', icon: Globe2 }] : []),
  ];

  const effectiveSub: PoliticsSubTab =
    sub === 'diplomasi' && polLvl < 9 ? 'jabatan' : sub;

  return (
    <div className="space-y-3">
      {game.age < 18 && effectiveSub !== 'istana' && (
        <div className="px-card px-3.5 py-2.5 bg-[#FFF3CF] dark:bg-[#3A2E1B] flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
            Usia {game.age} thn · Partai 17 thn
          </span>
          <span className="text-[11px] font-bold text-[#B83224] dark:text-[#FFD06B] shrink-0">
            Pemilu 21+ thn
          </span>
        </div>
      )}

      {/* Compact Top Tahun Politik Notification with small Istana Negara thumbnail */}
      {effectiveSub !== 'istana' && (
        <div
          className={`px-card p-3 sm:p-3.5 space-y-2.5 ${
            electionCal.isElectionYear
              ? 'border-[#B83224] bg-[#FCEBE6]/70 dark:bg-[#3A2024]'
              : ''
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSub('istana');
                onSound?.('click');
              }}
              title="Buka Istana & Kabinet"
              className="shrink-0 rounded-lg overflow-hidden border-2 border-[#3E2C1E]/40 dark:border-[#8B7BA3]/60 cursor-pointer hover:opacity-90 transition-opacity"
            >
              <img
                src={bgPalaceHd}
                alt="Istana Negara"
                className="w-14 h-12 sm:w-16 sm:h-12 object-cover block"
              />
            </button>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5">
                <span
                  className={`text-xs sm:text-sm font-extrabold leading-tight ${
                    electionCal.isElectionYear
                      ? 'text-[#B83224] dark:text-[#FF9E8E]'
                      : 'text-[#1C130C] dark:text-white'
                  }`}
                >
                  {electionCal.isElectionYear
                    ? `TAHUN PEMILU ${game.year}!`
                    : `Tahun Politik ${game.year} · Pemilu ${electionCal.electionYear}`}
                </span>
                <span className="px-num text-[11px] font-bold text-[#5A4331] dark:text-[#FFD06B] shrink-0">
                  {electionCal.isElectionYear
                    ? 'Pendaftaran dibuka'
                    : `${electionCal.yearsUntil} thn lagi`}
                </span>
              </div>
              <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate mt-0.5">
                Presiden <strong className="text-[#1C130C] dark:text-white">{currentPres.name}</strong>
                {' · '}
                {myParty ? myParty.shortName : 'Independen'}
                {' · '}
                <span className="px-num">Pop. {game.stats.popularitas}%</span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-[#3E2C1E]/12 dark:border-white/12 space-y-1">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">Kepuasan Publik</span>
              <div className="flex items-center gap-2 px-num">
                {game.ottRisk > 0 && (
                  <span className="font-bold text-[#B83224] dark:text-[#FF8A7A]">
                    OTT {game.ottRisk}%
                  </span>
                )}
                <span className="font-extrabold text-[#1C130C] dark:text-white">
                  {Math.round(game.publicApproval)}% · {approvalLabel}
                </span>
              </div>
            </div>
            <div className="h-2 w-full rounded-full bg-[#EFE2C5] dark:bg-[#352C44] overflow-hidden border border-[#3E2C1E]/15 dark:border-white/15">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  game.publicApproval >= 65
                    ? 'bg-[#2F7536] dark:bg-[#5FB867]'
                    : game.publicApproval >= 40
                      ? 'bg-[#E5A93B]'
                      : 'bg-[#B83224]'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, game.publicApproval))}%` }}
              />
            </div>
          </div>
          {(() => {
            const famSyn = getFamilyPoliticalSynergy(game);
            const famScr = getDynastyScrutinyLevel(game);
            const famOppCount = Object.keys(ensureWorldMeta(game).familyOpposition ?? {}).length;
            if (famSyn.count === 0 && famScr.value === 0 && famOppCount === 0) return null;
            return (
              <div className="pt-2 border-t border-[#3E2C1E]/12 dark:border-white/12 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <span className="text-[#4A3525] dark:text-[#E3DAF0] min-w-0">
                  <strong className="text-[#1C130C] dark:text-white">Dinasti Keluarga:</strong>{' '}
                  {famSyn.count > 0 ? `${famSyn.count} pejabat aktif (Kampanye +${famSyn.campaignBoost})` : 'Tidak ada pejabat aktif'}
                  {famOppCount > 0 ? ` · ${famOppCount} oposisi internal` : ''}
                </span>
                <span
                  className={`px-num font-bold whitespace-nowrap shrink-0 ${
                    famScr.tone === 'critical'
                      ? 'text-[#B83224] dark:text-[#FF8A7A]'
                      : famScr.tone === 'high'
                        ? 'text-[#A05A00] dark:text-[#F0BA52]'
                        : 'text-[#2F7536] dark:text-[#7CE085]'
                  }`}
                >
                  Sorotan {famScr.value}% · {famScr.label}
                </span>
              </div>
            );
          })()}
        </div>
      )}

      {/* Unified 2-Level Navigation: L1 Single-Row Swipeable · L2 Clean Underline */}
      <div className="space-y-1.5">
        <PrimaryTabBar
          sticky
          ariaLabel="Submenu Politik"
          activeId={activePrimary}
          items={politicsSubTabs.map((item) => ({
            id: item.id,
            label: item.label,
            icon: item.icon,
          }))}
          onSelect={(id) => {
            const found = politicsSubTabs.find((t) => t.id === id);
            if (!found) return;
            setSub(found.target);
            setNotice(null);
            onSound?.('click');
          }}
        />

        {isOfficeSub && (
          <UnderlineSubTabBar
            ariaLabel="Submenu Jabatan"
            activeId={effectiveSub}
            items={officeSubTabs.map((ot) => ({
              id: ot.id,
              label: ot.label,
              icon: ot.icon,
            }))}
            onSelect={(id) => {
              setSub(id);
              setNotice(null);
              onSound?.('click');
            }}
          />
        )}

        {effectiveSub === 'peta_partai' && (
          <UnderlineSubTabBar
            ariaLabel="Submenu Partai"
            activeId={partySub}
            items={[
              { id: 'peta', label: 'Peta', icon: MapPin },
              { id: 'aktivitas', label: 'Aktivitas', icon: Users },
              { id: 'struktur', label: 'Struktur', icon: Crown },
              { id: 'daftar', label: 'Daftar', badge: sortedParties.length, icon: Flag },
            ]}
            onSelect={(id) => {
              setPartySub(id);
              onSound?.('click');
            }}
          />
        )}
      </div>

      {notice && (
        <div className="px-card px-4 py-3 text-xs font-bold border-[#E5A93B] bg-[#FFF3CF] dark:bg-[#3A2E1B] flex items-center justify-between gap-2">
          <span className="min-w-0">{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[11px] font-semibold opacity-75 hover:opacity-100 shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      {/* SUB 1: PETA INDONESIA & PARTAI */}
      {effectiveSub === 'peta_partai' && (
        <div className="space-y-3">
          {partySub === 'peta' && (
            <PixelIndonesiaMap game={game} onUpdate={onUpdate} onSound={(k) => onSound?.(k)} />
          )}

          {partySub === 'aktivitas' && (() => {
            if (!myParty) {
              return (
                <div className="px-card p-6 text-center space-y-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                      Belum Tergabung Partai
                    </h3>
                    <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2] max-w-sm mx-auto leading-relaxed">
                      {game.age < 17
                        ? 'Minimal usia 17 tahun untuk bergabung dengan partai politik.'
                        : 'Pilih partai di tab Daftar untuk membuka ragam kegiatan kaderisasi, pendidikan politik, dan aksi sosial.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPartySub('daftar');
                      onSound?.('click');
                    }}
                    className="px-btn-primary px-4 py-2 text-xs font-bold min-h-[42px] cursor-pointer"
                  >
                    Lihat Daftar Partai
                  </button>
                </div>
              );
            }

            const usedCount = getPartyActionsUsedThisYear(game);
            const leftCount = Math.max(0, MAX_PARTY_ACTIONS_PER_YEAR - usedCount);
            const usedIds = getPartyActivityIdsUsedThisYear(game);
            const visibleActivities =
              partyActCat === 'all'
                ? PARTY_ACTIVITIES
                : PARTY_ACTIVITIES.filter((a) => a.category === partyActCat);

            return (
              <div className="space-y-3">
                {/* Clean Party Summary Header */}
                <div className="px-card p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3 h-3 rounded-sm shrink-0 border border-[#3E2C1E]/40"
                          style={{ backgroundColor: myParty.colorHex || getPartyColor(myParty.id) }}
                        />
                        <h3 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white truncate">
                          {myParty.name}
                        </h3>
                      </div>
                      <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2]">
                        <span className="font-semibold">
                          {PARTY_RANK_LABELS[game.career.partyRank]?.label ?? game.career.partyRank}
                          {game.career.partyDppRole
                            ? ` (${PARTY_DPP_ROLES.find((r) => r.id === game.career.partyDppRole)?.label ?? ''})`
                            : ''}
                        </span>
                        {' · '}
                        <span className="px-num">Elektabilitas {myParty.electability.toFixed(1)}%</span>
                        {' · '}
                        <span className="px-num">
                          Kas {formatRp(myParty.realCashJt ?? Math.max(500, myParty.treasury * 30))}
                        </span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="px-num text-xs font-extrabold text-[#B83224] dark:text-[#FFD06B]">
                        {leftCount}/{MAX_PARTY_ACTIONS_PER_YEAR} aksi
                      </div>
                      <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">tersisa thn ini</div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#4A3525] dark:text-[#E3DAF0]">Loyalitas Kader</span>
                      <span className="px-num font-bold text-[#1C130C] dark:text-white">
                        {game.career.partyLoyalty}/100
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#EFE2C5] dark:bg-[#352C44] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#B83224] dark:bg-[#FFD06B] transition-all duration-300"
                        style={{ width: `${Math.max(0, Math.min(100, game.career.partyLoyalty))}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Activity List Card with Clean Category Filter */}
                <div className="px-card p-4 space-y-3">
                  <UnderlineSubTabBar
                    compact
                    ariaLabel="Kategori Aktivitas Partai"
                    activeId={partyActCat}
                    items={PARTY_ACTIVITY_CATEGORIES.map((c) => ({
                      id: c.id,
                      label: c.label,
                      icon:
                        c.id === 'organisasi'
                          ? Building2
                          : c.id === 'edukasi'
                            ? GraduationCap
                            : c.id === 'sosial'
                              ? Users
                              : Sparkles,
                    }))}
                    onSelect={(id) => {
                      setPartyActCat(id);
                      onSound?.('click');
                    }}
                  />

                  <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/10">
                    {visibleActivities.map((act) => {
                      const alreadyDone = usedIds.includes(act.id);
                      const cantAfford = act.personalCostJt > 0 && game.cash < act.personalCostJt;
                      const disabled = alreadyDone || leftCount <= 0 || cantAfford;
                      const animKey = `party_act_${act.id}`;
                      const isAnim = actionAnim?.key === animKey;
                      const catLabel =
                        act.category === 'organisasi'
                          ? 'Organisasi'
                          : act.category === 'edukasi'
                            ? 'Edukasi'
                            : 'Sosial & Massa';

                      return (
                        <div
                          key={act.id}
                          className="py-3 first:pt-1 last:pb-0.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <span className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                                {act.name}
                              </span>
                              <span className="text-[11px] text-[#6C5440] dark:text-[#CFC3E0]">
                                {catLabel}
                                {act.personalCostJt > 0 ? ` · Biaya Rp ${act.personalCostJt} jt` : ' · Gratis'}
                              </span>
                            </div>
                            <p className="text-xs text-[#4A3525] dark:text-[#D9CEE8] leading-relaxed">
                              {act.shortDesc}
                            </p>
                            <div
                              className={`text-[11px] font-bold px-num ${
                                act.ottRiskDelta > 0
                                  ? 'text-[#9E4E0A] dark:text-[#FFD06B]'
                                  : 'text-[#2F7536] dark:text-[#7CE085]'
                              }`}
                            >
                              {act.effectHint}
                            </div>
                          </div>

                          <div className="relative shrink-0 sm:w-32">
                            {isAnim && (
                              <span
                                aria-hidden="true"
                                className="animate-float-up pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 z-20 px-2 py-0.5 rounded bg-[#2F7536] text-white text-[10px] font-bold whitespace-nowrap"
                              >
                                Selesai
                              </span>
                            )}
                            <button
                              type="button"
                              disabled={disabled}
                              onClick={() => {
                                const res = performPartyActivity(game, act.id);
                                if (res.error) {
                                  setNotice(res.error);
                                  onSound?.('warn');
                                } else {
                                  triggerActionAnim(animKey, act.name);
                                  onUpdate(res.state, res.summary);
                                  setNotice(res.summary ?? `${act.name} selesai dilaksanakan.`);
                                  onSound?.(act.ottRiskDelta > 0 ? 'warn' : 'good');
                                }
                              }}
                              className={`w-full px-3.5 py-2 text-xs font-bold min-h-[40px] cursor-pointer disabled:opacity-55 ${
                                alreadyDone
                                  ? 'px-btn bg-[#EFE2C5] dark:bg-[#352C44] text-[#5A4331] dark:text-[#CFC3E0]'
                                  : 'px-btn-primary'
                              }`}
                            >
                              {alreadyDone
                                ? 'Sudah Digelar'
                                : cantAfford
                                  ? 'Dana Kurang'
                                  : leftCount <= 0
                                    ? 'Kuota Habis'
                                    : 'Jalankan'}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          {partySub === 'struktur' && (() => {
            const rankInfo = PARTY_RANK_LABELS[game.career.partyRank] ?? PARTY_RANK_LABELS.none;
            const dppRoleDef = game.career.partyDppRole
              ? PARTY_DPP_ROLES.find((r) => r.id === game.career.partyDppRole)
              : undefined;
            const cov = myParty?.coverage ?? {
              dpwPct: myParty?.isPlayerFounded ? 20 : 100,
              dpdPct: myParty?.isPlayerFounded ? 15 : 80,
              dpcPct: myParty?.isPlayerFounded ? 10 : 60,
            };
            const isVerified = myParty
              ? myParty.verified !== false && !myParty.isPlayerFounded
                ? true
                : Boolean(myParty.verified)
              : false;
            const partyCashJt = myParty
              ? myParty.realCashJt ?? Math.max(500, myParty.treasury * 30)
              : 0;
            const canExpand = Boolean(
              myParty &&
                (game.career.partyRank === 'ketum' ||
                  game.career.partyRank === 'pusat' ||
                  myParty.isPlayerFounded),
            );
            const hasBendumDiscount = game.career.partyDppRole === 'bendum';
            const canRunKetum = Boolean(
              myParty &&
                game.career.partyRank === 'pusat' &&
                game.career.partyLoyalty >= 75 &&
                game.stats.jaringan >= 55 &&
                game.cash >= 500,
            );
            const founderFormOpen = !myParty || showFoundForm;

            return (
              <div className="space-y-3">
                {/* Active Party Leadership & Verification Summary */}
                {myParty && (
                  <div className="px-card p-4 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-3 h-3 rounded-sm shrink-0 border border-[#3E2C1E]/40"
                            style={{ backgroundColor: myParty.colorHex || getPartyColor(myParty.id) }}
                          />
                          <h3 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white truncate">
                            {myParty.name}
                          </h3>
                        </div>
                        <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2]">
                          <strong className="text-[#1C130C] dark:text-white">{rankInfo.label}</strong>
                          {dppRoleDef ? ` · ${dppRoleDef.label}` : ''}
                          {' · '}
                          <span>{myParty.councilType === 'dewan_syuro' ? 'Dewan Syuro' : 'Dewan Pembina'}</span>
                          {' · '}
                          <span className={isVerified ? 'text-[#2F7536] dark:text-[#7CE085] font-bold' : 'text-[#9E4E0A] dark:text-[#FFD06B] font-bold'}>
                            {isVerified ? 'Terverifikasi KPU' : 'Verifikasi Bertahap'}
                          </span>
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="px-num text-sm font-extrabold text-[#1C130C] dark:text-white">
                          {formatRp(partyCashJt)}
                        </div>
                        <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">Kas Partai</div>
                      </div>
                    </div>

                    {/* Verification Bars (DPW / DPD / DPC) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#3E2C1E]/10 dark:border-white/10">
                      {[
                        { label: 'DPW (Provinsi)', pct: cov.dpwPct, target: PARTY_VERIFICATION_TARGETS.dpw },
                        { label: 'DPD (Kab/Kota)', pct: cov.dpdPct, target: PARTY_VERIFICATION_TARGETS.dpd },
                        { label: 'DPC (Kecamatan)', pct: cov.dpcPct, target: PARTY_VERIFICATION_TARGETS.dpc },
                      ].map((row) => {
                        const ok = row.pct >= row.target;
                        return (
                          <div key={row.label} className="space-y-1">
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-semibold text-[#4A3525] dark:text-[#E3DAF0]">{row.label}</span>
                              <span className={`px-num font-bold ${ok ? 'text-[#2F7536] dark:text-[#7CE085]' : 'text-[#1C130C] dark:text-white'}`}>
                                {row.pct}%/{row.target}%
                              </span>
                            </div>
                            <div className="h-2 w-full rounded-full bg-[#EFE2C5] dark:bg-[#352C44] overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${ok ? 'bg-[#2F7536] dark:bg-[#7CE085]' : 'bg-[#B83224] dark:bg-[#FFD06B]'}`}
                                style={{ width: `${Math.min(100, row.pct)}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Suntik Dana Partai */}
                    <div className="space-y-1.5 pt-2 border-t border-[#3E2C1E]/10 dark:border-white/10">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-[#1C130C] dark:text-white">Suntik Dana Partai</span>
                        <span className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                          Kas Pribadi: <strong className="px-num text-[#1C130C] dark:text-white">{formatRp(game.cash)}</strong>
                        </span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                        {PARTY_INJECT_PRESETS_JT.map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            disabled={game.cash < amt}
                            onClick={() => {
                              const res = injectPartyFunds(game, amt);
                              if (res.error) {
                                setNotice(res.error);
                                onSound?.('warn');
                              } else {
                                onUpdate(res.state, res.summary);
                                setNotice(res.summary ?? 'Dana berhasil disuntikkan ke kas partai.');
                                onSound?.('good');
                              }
                            }}
                            className="px-btn px-btn-gold px-2 py-1.5 text-[11px] font-bold min-h-[36px] disabled:opacity-45 cursor-pointer px-num whitespace-nowrap"
                          >
                            +{formatRp(amt)}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Jabatan DPP & Munas Ketua Umum */}
                {myParty && (game.career.partyRank === 'pusat' || game.career.partyRank === 'ketum') && (
                  <div className="px-card p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                          Kepengurusan DPP &amp; Munas
                        </h4>
                        <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                          Pilih amanah strategis DPP atau maju sebagai Ketua Umum melalui Munas/Kongres.
                        </p>
                      </div>
                      {game.career.partyRank === 'pusat' && (
                        <button
                          type="button"
                          disabled={!canRunKetum}
                          onClick={() => {
                            const res = runForPartyChairman(game);
                            if (res.error) {
                              setNotice(res.error);
                              onSound?.('warn');
                            } else {
                              onUpdate(res.state, res.summary);
                              setNotice(res.summary ?? 'Hasil Munas telah ditetapkan.');
                              onSound?.(res.won ? 'good' : 'warn');
                            }
                          }}
                          className="px-btn-primary px-3 py-2 text-xs font-bold min-h-[38px] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Maju Ketum · 500 jt
                        </button>
                      )}
                    </div>

                    {game.career.partyRank === 'pusat' && !canRunKetum && (
                      <p className="text-[11px] text-[#6C5440] dark:text-[#CFC3E0]">
                        Syarat Munas Ketum: Loyalitas ≥75 ({game.career.partyLoyalty}), Jaringan ≥55 ({game.stats.jaringan}), Kas ≥Rp 500 jt.
                      </p>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {PARTY_DPP_ROLES.map((roleDef) => {
                        const active = game.career.partyDppRole === roleDef.id;
                        return (
                          <button
                            key={roleDef.id}
                            type="button"
                            disabled={active}
                            onClick={() => {
                              const res = setPartyDppRole(game, roleDef.id);
                              if (res.error) {
                                setNotice(res.error);
                                onSound?.('warn');
                              } else {
                                onUpdate(res.state, res.summary);
                                setNotice(res.summary ?? `Amanah ${roleDef.label} aktif.`);
                                onSound?.('good');
                              }
                            }}
                            className={`text-left p-2.5 rounded-xl border transition-colors cursor-pointer disabled:cursor-default ${
                              active
                                ? 'border-[#B83224] dark:border-[#FFD06B] bg-[#FFF3CF] dark:bg-[#3A2E1B]'
                                : 'border-[#3E2C1E]/15 dark:border-white/12 bg-[#FFFBF0]/80 dark:bg-[#241E30]/75 hover:bg-[#EFE2C5]/50 dark:hover:bg-white/10'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-extrabold text-[#1C130C] dark:text-white">
                                {roleDef.label}
                              </span>
                              {active && <Check className="w-3.5 h-3.5 text-[#2F7536] dark:text-[#7CE085] shrink-0" />}
                            </div>
                            <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 leading-snug">
                              {roleDef.bonusText}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Program Perluasan Partai */}
                {myParty && (
                  <div className="px-card p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                          Perluasan Struktur &amp; Mesin Partai
                        </h4>
                        <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                          {canExpand
                            ? hasBendumDiscount
                              ? 'Diskon Bendahara Umum aktif: hemat 15% biaya ekspansi.'
                              : 'Lengkapi DPW 100%, DPD 75%, DPC 50% agar lolos verifikasi KPU.'
                            : 'Terbuka saat menjabat Pengurus DPP, Ketua Umum, atau pendiri partai.'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 rounded-lg border border-[#3E2C1E]/15 dark:border-white/12 p-0.5 bg-[#FFFBF0] dark:bg-[#241E30]">
                        <button
                          type="button"
                          onClick={() => setExpandFunding('party')}
                          className={`px-2.5 py-1 text-[11px] font-bold rounded-md cursor-pointer whitespace-nowrap ${
                            expandFunding === 'party'
                              ? 'bg-[#B83224] dark:bg-[#FFD06B] text-white dark:text-[#1C130C]'
                              : 'text-[#5A4331] dark:text-[#D2C7E2]'
                          }`}
                        >
                          Kas Partai
                        </button>
                        <button
                          type="button"
                          onClick={() => setExpandFunding('personal')}
                          className={`px-2.5 py-1 text-[11px] font-bold rounded-md cursor-pointer whitespace-nowrap ${
                            expandFunding === 'personal'
                              ? 'bg-[#B83224] dark:bg-[#FFD06B] text-white dark:text-[#1C130C]'
                              : 'text-[#5A4331] dark:text-[#D2C7E2]'
                          }`}
                        >
                          Kas Pribadi
                        </button>
                      </div>
                    </div>

                    <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/10">
                      {PARTY_EXPANSION_OPTIONS.map((opt) => {
                        const cost = hasBendumDiscount ? Math.round(opt.costJt * 0.85) : opt.costJt;
                        const maxReached =
                          (opt.id === 'dpw' && cov.dpwPct >= 100) ||
                          (opt.id === 'dpd' && cov.dpdPct >= 100) ||
                          (opt.id === 'dpc' && cov.dpcPct >= 100);
                        const availCash = expandFunding === 'party' ? partyCashJt : game.cash;
                        const disabled = !canExpand || maxReached || availCash < cost;
                        return (
                          <div
                            key={opt.id}
                            className="py-2.5 first:pt-1 last:pb-0.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                          >
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                                {opt.label}
                              </div>
                              <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] leading-snug">
                                {opt.shortDesc}
                              </p>
                              <div className="text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085] px-num">
                                {opt.effectHint}
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={disabled}
                              onClick={() => {
                                const res = expandPartyStructure(game, opt.id, expandFunding);
                                if (res.error) {
                                  setNotice(res.error);
                                  onSound?.('warn');
                                } else {
                                  onUpdate(res.state, res.summary);
                                  setNotice(res.summary ?? `${opt.label} selesai.`);
                                  onSound?.('good');
                                }
                              }}
                              className="px-btn-primary px-3 py-2 text-xs font-bold min-h-[38px] disabled:opacity-50 cursor-pointer whitespace-nowrap shrink-0 px-num"
                            >
                              {maxReached ? 'Sudah 100%' : `${formatRp(cost)}`}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Dirikan Partai Sendiri (Rp 10 Miliar) */}
                <div className="px-card p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                        Dirikan Partai Politik Sendiri
                      </h4>
                      <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                        Modal awal <strong className="px-num">{formatRp(PARTY_FOUNDING_COST_JT)}</strong> (akta notaris &amp; kantor pusat), lalu verifikasi DPW/DPD/DPC bertahap.
                      </p>
                    </div>
                    {myParty && (
                      <button
                        type="button"
                        onClick={() => setShowFoundForm((v) => !v)}
                        className="px-btn px-3 py-1.5 text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[36px] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {showFoundForm ? 'Tutup Form' : 'Buka Form'}
                      </button>
                    )}
                  </div>

                  {founderFormOpen && (
                    <div className="space-y-3 pt-2 border-t border-[#3E2C1E]/10 dark:border-white/10">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <label className="sm:col-span-2 space-y-1">
                          <span className="text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0]">
                            Nama Resmi Partai
                          </span>
                          <input
                            type="text"
                            value={newPartyName}
                            onChange={(e) => setNewPartyName(e.target.value)}
                            placeholder="Contoh: Partai Karya Nusantara Baru"
                            className="w-full px-3 py-2 text-xs rounded-lg border border-[#3E2C1E]/20 dark:border-white/15 bg-[#FFFBF0] dark:bg-[#241E30] text-[#1C130C] dark:text-white"
                          />
                        </label>
                        <label className="space-y-1">
                          <span className="text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0]">
                            Singkatan
                          </span>
                          <input
                            type="text"
                            value={newPartyShort}
                            onChange={(e) => setNewPartyShort(e.target.value)}
                            placeholder="PKNB"
                            maxLength={20}
                            className="w-full px-3 py-2 text-xs rounded-lg border border-[#3E2C1E]/20 dark:border-white/15 bg-[#FFFBF0] dark:bg-[#241E30] text-[#1C130C] dark:text-white"
                          />
                        </label>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0]">
                          Asas / Ideologi &amp; Dewan Tertinggi
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {PARTY_IDEOLOGIES.map((ide) => (
                            <button
                              key={ide.id}
                              type="button"
                              onClick={() => {
                                setNewPartyIdeology(ide.id);
                                setNewPartyCouncil(ide.defaultCouncil);
                              }}
                              className={`text-left p-2.5 rounded-xl border cursor-pointer ${
                                newPartyIdeology === ide.id
                                  ? 'border-[#B83224] dark:border-[#FFD06B] bg-[#FFF3CF] dark:bg-[#3A2E1B]'
                                  : 'border-[#3E2C1E]/15 dark:border-white/12 bg-[#FFFBF0]/80 dark:bg-[#241E30]/75'
                              }`}
                            >
                              <div className="text-xs font-extrabold text-[#1C130C] dark:text-white">{ide.label}</div>
                              <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5">{ide.desc}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0] mr-1">Warna:</span>
                          {PARTY_COLOR_OPTIONS.map((c) => (
                            <button
                              key={c.hex}
                              type="button"
                              title={c.label}
                              aria-label={c.label}
                              onClick={() => setNewPartyColor(c.hex)}
                              className={`w-6 h-6 rounded-md cursor-pointer border-2 ${
                                newPartyColor === c.hex
                                  ? 'border-[#1C130C] dark:border-white scale-110'
                                  : 'border-transparent'
                              }`}
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>
                        <div className="flex items-center gap-1 rounded-lg border border-[#3E2C1E]/15 dark:border-white/12 p-0.5 bg-[#FFFBF0] dark:bg-[#241E30]">
                          <button
                            type="button"
                            onClick={() => setNewPartyCouncil('dewan_pembina')}
                            className={`px-2.5 py-1 text-[11px] font-bold rounded-md cursor-pointer whitespace-nowrap ${
                              newPartyCouncil === 'dewan_pembina'
                                ? 'bg-[#B83224] dark:bg-[#FFD06B] text-white dark:text-[#1C130C]'
                                : 'text-[#5A4331] dark:text-[#D2C7E2]'
                            }`}
                          >
                            Dewan Pembina
                          </button>
                          <button
                            type="button"
                            onClick={() => setNewPartyCouncil('dewan_syuro')}
                            className={`px-2.5 py-1 text-[11px] font-bold rounded-md cursor-pointer whitespace-nowrap ${
                              newPartyCouncil === 'dewan_syuro'
                                ? 'bg-[#B83224] dark:bg-[#FFD06B] text-white dark:text-[#1C130C]'
                                : 'text-[#5A4331] dark:text-[#D2C7E2]'
                            }`}
                          >
                            Dewan Syuro
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] px-num">
                          Kas Pribadi: <strong className="text-[#1C130C] dark:text-white">{formatRp(game.cash)}</strong>
                          {game.cash < PARTY_FOUNDING_COST_JT && (
                            <span className="text-[#B83224] dark:text-[#FF9E92] font-bold ml-1.5">
                              (Kurang {formatRp(PARTY_FOUNDING_COST_JT - game.cash)})
                            </span>
                          )}
                        </span>
                        <button
                          type="button"
                          disabled={game.age < 17 || game.cash < PARTY_FOUNDING_COST_JT}
                          onClick={() => {
                            const res = foundCustomParty(game, {
                              name: newPartyName,
                              shortName: newPartyShort,
                              colorHex: newPartyColor,
                              ideology: newPartyIdeology,
                              councilType: newPartyCouncil,
                            });
                            if (res.error) {
                              setNotice(res.error);
                              onSound?.('warn');
                            } else {
                              onUpdate(res.state, res.summary);
                              setNotice(res.summary ?? 'Partai baru resmi didirikan.');
                              setNewPartyName('');
                              setNewPartyShort('');
                              setShowFoundForm(false);
                              onSound?.('good');
                            }
                          }}
                          className="px-btn-primary px-4 py-2 text-xs font-bold min-h-[40px] disabled:opacity-50 cursor-pointer whitespace-nowrap px-num"
                        >
                          Dirikan Partai · {formatRp(PARTY_FOUNDING_COST_JT)}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {partySub === 'daftar' && (
            <div className="px-card p-3.5 sm:p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                  Daftar Partai
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] px-num">
                    {partyLolosCount} lolos 4% · Min. 17 thn
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowFoundForm(true);
                      setPartySub('struktur');
                      onSound?.('click');
                    }}
                    className="px-btn px-btn-gold px-2.5 py-1 text-[11px] font-bold min-h-[32px] cursor-pointer whitespace-nowrap"
                  >
                    + Dirikan Partai
                  </button>
                </div>
              </div>

              <UnderlineSubTabBar
                compact
                ariaLabel="Filter partai"
                activeId={partyFilter}
                items={[
                  { id: 'all', label: 'Semua', icon: Flag, badge: game.parties.length },
                  { id: 'lolos', label: 'Lolos 4%', icon: ShieldCheck, badge: partyLolosCount },
                  { id: 'tidak_lolos', label: '< 4%', icon: TrendingDown, badge: partyBelowCount },
                  { id: 'akrab', label: 'Akrab', icon: Users, badge: partyAkrabCount },
                ]}
                onSelect={(id) => {
                  setPartyFilter(id);
                  onSound?.('click');
                }}
              />

              {filteredParties.length === 0 ? (
                <div className="py-6 text-center space-y-2 text-xs text-[#5A4331] dark:text-[#DDD2EC]">
                  <div>Tidak ada partai pada filter ini.</div>
                  <button
                    type="button"
                    onClick={() => setPartyFilter('all')}
                    className="px-btn px-3 py-1.5 text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] cursor-pointer"
                  >
                    Tampilkan Semua
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/10">
                  {filteredParties.map((p) => {
                    const isMine = game.career.partyId === p.id;
                    const inCoalition = Boolean(el?.coalition.some((c) => c.partyId === p.id));
                    const leader = PARTY_LEADERS_MAP[p.id];
                    const rank = partyRankMap.get(p.id) ?? 0;
                    const joinAnimKey = `join_${p.id}`;
                    const isJoinAnim = actionAnim?.key === joinAnimKey;

                    return (
                      <div
                        key={p.id}
                        className={`py-2.5 first:pt-1 last:pb-0.5 flex items-center justify-between gap-2.5 ${
                          isMine ? 'bg-[#FFF5DC]/55 dark:bg-[#3A2B18]/45 -mx-3.5 sm:-mx-4 px-3.5 sm:px-4' : ''
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="px-num text-[11px] font-bold text-[#6C5440] dark:text-[#CFC3E0] w-5 shrink-0">
                              #{rank}
                            </span>
                            <span
                              className="w-2.5 h-2.5 rounded-sm shrink-0 border border-[#3E2C1E]/40"
                              style={{ backgroundColor: p.colorHex || getPartyColor(p.id) }}
                            />
                            <span className="font-extrabold text-sm text-[#1C130C] dark:text-white truncate">
                              {p.shortName}
                            </span>
                            {(isMine || inCoalition) && (
                              <span className="text-[10.5px] font-bold text-[#B83224] dark:text-[#FFD06B] shrink-0">
                                · {isMine ? 'Anda' : 'Koalisi'}
                              </span>
                            )}
                          </div>
                          <div className="pl-6.5 text-[11px] text-[#5A4331] dark:text-[#D2C7E2] px-num truncate mt-0.5">
                            {leader?.chairman ? `${leader.chairman} · ` : ''}
                            Kas {p.treasury} · Hub {p.relation}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className="px-num text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white w-11 text-right">
                            {p.electability.toFixed(1)}%
                          </span>
                          <button
                            key={isJoinAnim ? `${joinAnimKey}-${actionAnim.seq}` : joinAnimKey}
                            type="button"
                            disabled={isMine}
                            onClick={() => {
                              const res = joinOrSwitchParty(game, p.id);
                              if (res.error) {
                                setNotice(res.error);
                                onSound?.('warn');
                              } else {
                                triggerActionAnim(joinAnimKey, `Gabung ${p.shortName}!`);
                                onUpdate(res.state);
                                setNotice(`Resmi bergabung dengan ${p.shortName}.`);
                                onSound?.('good');
                              }
                            }}
                            className={`px-2.5 sm:px-3 py-1.5 text-[11.5px] font-bold min-h-[36px] min-w-[64px] sm:min-w-[76px] cursor-pointer disabled:opacity-65 ${
                              isMine
                                ? 'px-btn bg-[#EFE2C5] dark:bg-[#352C44] text-[#4A3525] dark:text-[#E3DAF0]'
                                : 'px-btn-primary'
                            }`}
                          >
                            {isMine
                              ? 'Aktif'
                              : game.career.partyId
                                ? 'Pindah'
                                : 'Gabung'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* SUB 2: PENCALONAN & KAMPANYE */}
      {effectiveSub === 'pencalonan' && (
        <div className="space-y-4">
          {hasRestrictedRole && (
            <div className="px-card px-3.5 py-2.5 bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224] flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[#8F2418] dark:text-[#FFD06B] flex items-center gap-1.5 min-w-0">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Wajib mundur dari dinas sebelum pemilu.</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onUpdate(resignForPolitics(game), 'Mundur dari aparatur/BUMN.');
                  setNotice('Bebas maju pemilu.');
                  onSound?.('gavel');
                }}
                className="px-btn-primary px-3 py-1.5 text-xs font-bold min-h-[36px] whitespace-nowrap cursor-pointer"
              >
                Mundur
              </button>
            </div>
          )}

          {el ? (() => {
            const forecast = computeElectionForecast(game, el);
            const selectedPromises = el.promises ?? [];
            const miniDebateDone = meta.miniGames.debateDoneElectionId === el.id;
            const miniBlitzDone = meta.miniGames.blitzDoneElectionId === el.id;
            const fieldUsed = el.fieldDone || (el.fieldCount ?? 0) >= 1 ? 1 : 0;
            const adsUsed = el.adsCount ?? (el.adsDone ? 1 : 0);
            const debateUsed = el.debateDone ? 1 : 0;
            const votePctBar = Math.min(100, (forecast.expectedVoteShare / Math.max(1, forecast.winThreshold * 1.4)) * 100);
            const thresholdMarker = Math.min(95, (forecast.winThreshold / Math.max(1, forecast.winThreshold * 1.4)) * 100);
            const needsPilkadaThreshold = (el.targetLevel === 4 || el.targetLevel === 6) && !el.independent;
            const pilkadaShort = needsPilkadaThreshold && coalitionSupportPct < pilkadaNeedPct;
            const fundingMeta = (
              [
                ['pribadi', 'Pribadi', 'Bersih · Risiko KPK 0'],
                ['sumbangan', 'Sumbangan', 'Lebih hemat · Risiko KPK +4'],
                ['mahar', 'Mahar', 'Dana gelap · Risiko KPK +12'],
              ] as const
            );
            const activeFundingInfo = fundingMeta.find((f) => f[0] === campaignFunding) ?? fundingMeta[0];

            return (
              <div className="space-y-3">
                {/* Clean campaign header & survey summary */}
                <div className="px-card p-4 space-y-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[11px] font-semibold text-[#6C5440] dark:text-[#C9BCDD]">
                        Putaran {el.round} · {el.independent ? 'Independen' : 'Partai'} · {el.year}
                      </div>
                      <h3 className="text-base sm:text-lg font-extrabold leading-snug text-[#1C130C] dark:text-white">
                        {el.title}
                      </h3>
                      <div className="text-[11.5px] text-[#5A4331] dark:text-[#D2C7E2]">
                        Wakil: <strong className="text-[#1C130C] dark:text-white">{el.runningMateName ?? 'Belum dipilih'}</strong>
                        {' · '}
                        Janji {selectedPromises.length}/2
                        {' · '}
                        Koalisi {el.coalition.length}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const res = resolveElection(game);
                        if (res.error) {
                          setNotice(res.error);
                          onSound?.('warn');
                          return;
                        }
                        onUpdate(res.state);
                        onSound?.(res.won ? 'good' : 'gavel');
                        setNotice(
                          res.runoff
                            ? `Masuk Putaran Kedua Pilpres! Suara sementara ${res.voteShare}%.`
                            : res.won
                              ? `Selamat! Anda menang dengan ${res.voteShare}% suara!`
                              : `Belum berhasil (${res.voteShare}% suara).`,
                        );
                      }}
                      className="px-btn-primary px-4 py-2 text-xs sm:text-sm font-bold min-h-[42px] whitespace-nowrap cursor-pointer shrink-0"
                    >
                      Coblos Sekarang
                    </button>
                  </div>

                  {/* Single-row numeric KPI strip with hairline dividers */}
                  {el.round === 2 && (
                    <div className="rounded-lg px-3 py-2 bg-[#FFF3CF]/85 dark:bg-[#3A2E1B]/80 border border-[#E5A93B]/60 dark:border-[#FFD06B]/45 flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#5C3A05] dark:text-[#FFE3A0]">
                      <div className="min-w-0">
                        <strong className="text-[#3D2502] dark:text-[#FFF0C2]">Putaran Kedua Head-to-Head</strong>
                        {' · '}
                        {typeof el.runoffFromRound1Vote === 'number' && (
                          <span className="px-num">Putaran I: {el.runoffFromRound1Vote}% · </span>
                        )}
                        Lawan: <strong className="text-[#3D2502] dark:text-[#FFF0C2]">{el.runoffRivalName ?? 'Kandidat Oposisi'}</strong>
                      </div>
                      <span className="text-[10.5px] font-semibold text-[#6E4506] dark:text-[#FFD06B]">
                        Kuota debat, blusukan &amp; manuver dibuka ulang
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-3 divide-x divide-[#3E2C1E]/12 dark:divide-white/12 pt-3 border-t border-[#3E2C1E]/12 dark:border-white/12">
                    <div className="pr-2 sm:pr-3">
                      <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Proyeksi</div>
                      <div className="px-num text-base sm:text-lg font-extrabold text-[#1C130C] dark:text-white">
                        {forecast.expectedVoteShare}%
                      </div>
                      <div className="px-num text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD]">
                        Target ≥{forecast.winThreshold}%
                      </div>
                    </div>
                    <div className="px-2 sm:px-3">
                      <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Peluang</div>
                      <div
                        className={`px-num text-base sm:text-lg font-extrabold ${
                          forecast.winProbability >= 50
                            ? 'text-[#2F7536] dark:text-[#7BE082]'
                            : 'text-[#B83224] dark:text-[#FF8A7A]'
                        }`}
                      >
                        {forecast.winProbability}%
                      </div>
                      <div className="px-num text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD]">
                        Pesaing {forecast.opponentShare}%
                      </div>
                    </div>
                    <div className="pl-2 sm:pl-3">
                      <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Bonus</div>
                      <div className="px-num text-base sm:text-lg font-extrabold text-[#9E6B15] dark:text-[#F0B94E]">
                        +{el.campaignBoost}
                      </div>
                      <div className="px-num text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD]">
                        {forecast.candidateCount} kandidat
                      </div>
                    </div>
                  </div>

                  {/* Clean survey progress bar */}
                  <div className="relative h-2 w-full rounded-full bg-[#EFE2C5] dark:bg-[#1D1924] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${votePctBar}%`,
                        backgroundColor:
                          forecast.expectedVoteShare >= forecast.winThreshold ? '#4B9A52' : '#B83224',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-0 bottom-0 w-0.5 bg-[#1C130C]/60 dark:bg-white/70"
                      style={{ left: `${thresholdMarker}%` }}
                    />
                  </div>

                  {/* MK 60/2024 inline requirement strip for Party Pilkada */}
                  {needsPilkadaThreshold && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#3E2C1E]/12 dark:border-white/12 text-[11.5px]">
                      <span className="text-[#5A4331] dark:text-[#D2C7E2]">
                        Syarat Koalisi Pilkada (MK 60/2024)
                      </span>
                      <span
                        className={`px-num font-extrabold ${
                          pilkadaShort
                            ? 'text-[#B83224] dark:text-[#FF8A7A]'
                            : 'text-[#2F7536] dark:text-[#7BE082]'
                        }`}
                      >
                        {coalitionSupportPct}% / min. {pilkadaNeedPct}% DPT
                      </span>
                    </div>
                  )}
                </div>

                {/* Focused sub-navigation: Aksi / Strategi / Koalisi */}
                <UnderlineSubTabBar
                  ariaLabel="Menu Kampanye"
                  activeId={campaignSub}
                  onSelect={(id) => {
                    setCampaignSub(id);
                    onSound?.('click');
                  }}
                  items={[
                    { id: 'aksi', label: 'Aksi', icon: Megaphone },
                    {
                      id: 'strategi',
                      label: `Strategi`,
                      icon: Sparkles,
                    },
                    {
                      id: 'koalisi',
                      label: `Koalisi (${el.coalition.length})`,
                      icon: Users,
                    },
                  ]}
                />

                {/* SUB-TAB 1: AKSI KAMPANYE */}
                {campaignSub === 'aksi' && (
                  <div className="space-y-3">
                    {/* Panggung & Blusukan Langsung (1x per campaign) */}
                    {onOpenMiniGame && (
                      <div className="px-card p-3.5 sm:p-4 space-y-2.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <h4 className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                            Panggung &amp; Lapangan Langsung
                          </h4>
                          <span className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">
                            Masing-masing 1x per kampanye
                          </span>
                        </div>
                        <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/12">
                          <div className="py-2.5 first:pt-1 flex items-center justify-between gap-3">
                            <div className="min-w-0 flex-1 flex items-center gap-2.5">
                              <Flame className="w-4 h-4 text-[#B83224] dark:text-[#FF8A7A] shrink-0" />
                              <div className="min-w-0">
                                <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white truncate">
                                  Debat Panggung
                                </div>
                                <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] px-num">
                                  3 ronde vs {sortedRivals[0]?.name ?? 'Rival'} · {miniDebateDone ? '1/1' : '0/1'}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={miniDebateDone}
                              onClick={() => onOpenMiniGame('debate')}
                              className={`px-3.5 py-2 text-xs font-bold min-h-[38px] min-w-[88px] whitespace-nowrap inline-flex items-center justify-center gap-1.5 shrink-0 ${
                                miniDebateDone
                                  ? 'px-btn bg-[#DCF2DC] dark:bg-[#1E3325] border-[#4B9A52]/60 text-[#1A4D21] dark:text-[#A9E8AE] cursor-not-allowed opacity-85'
                                  : 'px-btn-primary cursor-pointer'
                              }`}
                            >
                              {miniDebateDone ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  Selesai
                                </>
                              ) : (
                                'Mulai'
                              )}
                            </button>
                          </div>
                          <div className="py-2.5 last:pb-0.5 flex items-center justify-between gap-3">
                            <div className="min-w-0 flex-1 flex items-center gap-2.5">
                              <Megaphone className="w-4 h-4 text-[#9E6B15] dark:text-[#F0B94E] shrink-0" />
                              <div className="min-w-0">
                                <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white truncate">
                                  Blusukan Warga
                                </div>
                                <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] px-num">
                                  15 detik kumpul aspirasi · {miniBlitzDone ? '1/1' : '0/1'}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={miniBlitzDone}
                              onClick={() => onOpenMiniGame('blitz')}
                              className={`px-3.5 py-2 text-xs font-bold min-h-[38px] min-w-[88px] whitespace-nowrap inline-flex items-center justify-center gap-1.5 shrink-0 ${
                                miniBlitzDone
                                  ? 'px-btn bg-[#DCF2DC] dark:bg-[#1E3325] border-[#4B9A52]/60 text-[#1A4D21] dark:text-[#A9E8AE] cursor-not-allowed opacity-85'
                                  : 'px-btn-gold cursor-pointer'
                              }`}
                            >
                              {miniBlitzDone ? (
                                <>
                                  <Check className="w-3.5 h-3.5" />
                                  Selesai
                                </>
                              ) : (
                                'Mulai'
                              )}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Kampanye Resmi: single funding toggle + 3 clean hairline rows */}
                    <div className="px-card p-3.5 sm:p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                            Agenda Kampanye Resmi
                          </h4>
                          <div
                            className={`text-[11px] mt-0.5 ${
                              campaignFunding === 'mahar'
                                ? 'text-[#B83224] dark:text-[#FF8A7A] font-semibold'
                                : campaignFunding === 'sumbangan'
                                  ? 'text-[#8A5B0E] dark:text-[#FFD06B]'
                                  : 'text-[#2F7536] dark:text-[#7BE082]'
                            }`}
                          >
                            Sumber dana: {activeFundingInfo[1]} · {activeFundingInfo[2]}
                          </div>
                        </div>
                        <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#EFE2C5]/75 dark:bg-[#1D1924]">
                          {fundingMeta.map(([id, label]) => {
                            const active = campaignFunding === id;
                            return (
                              <button
                                key={id}
                                type="button"
                                onClick={() => {
                                  setCampaignFunding(id);
                                  onSound?.('click');
                                }}
                                className={`px-2.5 py-1.5 text-[11px] font-bold rounded-md min-h-[32px] whitespace-nowrap cursor-pointer transition-colors ${
                                  active
                                    ? id === 'mahar'
                                      ? 'bg-[#B83224] text-white'
                                      : 'bg-[#FFFDF7] dark:bg-[#352C44] text-[#1C130C] dark:text-white shadow-sm'
                                    : 'text-[#5A4331] dark:text-[#C9BCDD] hover:text-[#1C130C] dark:hover:text-white'
                                }`}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/12">
                        {(
                          [
                            [
                              'lapangan',
                              'Blusukan Lapangan',
                              `${game.regionalLanguage}`,
                              fieldUsed,
                              1,
                            ],
                            [
                              'debat',
                              'Debat Resmi',
                              'Karisma & Cerdas',
                              debateUsed,
                              1,
                            ],
                            [
                              'iklan',
                              'Iklan & Medsos',
                              'Jangkauan nasional',
                              adsUsed,
                              2,
                            ],
                          ] as const
                        ).map(([k, title, desc, used, limit]) => {
                          const maxed = used >= limit;
                          const fundingOpts = getFundingOptions(k);
                          const opt = fundingOpts.find((o) => o.id === campaignFunding) ?? fundingOpts[0];
                          const campKey = `camp_${k}_${opt.id}`;
                          const isCampAnim = actionAnim?.key === campKey;
                          return (
                            <div
                              key={k}
                              className="py-2.5 first:pt-1 last:pb-0.5 flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white truncate">
                                  {title}
                                </div>
                                <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] px-num">
                                  {desc} · {used}/{limit}
                                </div>
                              </div>
                              <button
                                key={isCampAnim ? `${campKey}-${actionAnim.seq}` : campKey}
                                type="button"
                                disabled={maxed}
                                onClick={() => {
                                  const res = runCampaignAction(game, k, opt.id);
                                  if (res.error) {
                                    setNotice(res.error);
                                    onSound?.('warn');
                                  } else {
                                    triggerActionAnim(
                                      campKey,
                                      opt.id === 'mahar' ? 'Risiko!' : 'Berhasil!',
                                      opt.id === 'mahar',
                                    );
                                    onUpdate(res.state);
                                    setNotice(`Kampanye ${title} (${opt.label}) selesai.`);
                                    onSound?.(opt.id === 'pribadi' ? 'good' : 'warn');
                                  }
                                }}
                                className={`relative overflow-visible px-3.5 py-2 text-xs font-bold min-h-[38px] min-w-[96px] whitespace-nowrap inline-flex items-center justify-center gap-1 shrink-0 transition-transform active:scale-[0.96] ${
                                  isCampAnim ? 'animate-visit-pop' : ''
                                } ${
                                  maxed
                                    ? 'px-btn bg-[#DCF2DC] dark:bg-[#1E3325] border-[#4B9A52]/60 text-[#1A4D21] dark:text-[#A9E8AE] cursor-not-allowed opacity-85'
                                    : opt.id === 'mahar'
                                      ? 'px-btn bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224]/50 text-[#8F2418] dark:text-[#FF8A7A] cursor-pointer'
                                      : opt.id === 'sumbangan'
                                        ? 'px-btn bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#B87A14]/50 text-[#6E4506] dark:text-[#FFD06B] cursor-pointer'
                                        : 'px-btn bg-[#FFFBF0] dark:bg-[#2B2536] text-[#1C130C] dark:text-white cursor-pointer'
                                }`}
                              >
                                {isCampAnim && (
                                  <span
                                    aria-hidden="true"
                                    className={`animate-float-up pointer-events-none absolute -top-2.5 right-1 z-20 px-2 py-0.5 rounded-full text-white text-[10px] font-extrabold shadow whitespace-nowrap ${
                                      actionAnim.isWarn ? 'bg-[#B83224]' : 'bg-[#2F7536]'
                                    }`}
                                  >
                                    {actionAnim.label}
                                  </span>
                                )}
                                {maxed ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    Selesai
                                  </>
                                ) : (
                                  <span className="px-num">Rp {opt.cost} jt</span>
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* SUB-TAB 2: STRATEGI (JANJI & CALON WAKIL) */}
                {campaignSub === 'strategi' && (
                  <div className="space-y-3">
                    {(() => {
                      const templates = getPromiseTemplates(game, el.targetLevel);
                      const togglePromise = (tpl: CampaignPromise) => {
                        const exists = selectedPromises.some((p) => p.id === tpl.id);
                        if (exists) {
                          const next = selectedPromises.filter((p) => p.id !== tpl.id);
                          onUpdate({ ...game, activeElection: { ...el, promises: next } });
                        } else {
                          if (selectedPromises.length >= 2) {
                            setNotice('Maksimal 2 janji kampanye per pemilu.');
                            onSound?.('warn');
                            return;
                          }
                          const next = [...selectedPromises, tpl];
                          onUpdate({ ...game, activeElection: { ...el, promises: next } });
                          onSound?.('click');
                        }
                      };
                      return (
                        <div className="px-card p-3.5 sm:p-4 space-y-2.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <h4 className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                              Janji Kampanye
                            </h4>
                            <span className="px-num text-[11px] font-semibold text-[#6C5440] dark:text-[#C9BCDD]">
                              {selectedPromises.length}/2 dipilih
                            </span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {templates.map((tpl) => {
                              const active = selectedPromises.some((p) => p.id === tpl.id);
                              return (
                                <button
                                  key={tpl.id}
                                  type="button"
                                  onClick={() => togglePromise(tpl)}
                                  className={`px-btn p-3 text-left min-h-[44px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                                    active
                                      ? 'bg-[#DCF2DC] dark:bg-[#1E3325] border-[#4B9A52] text-[#1A4D21] dark:text-[#A9E8AE]'
                                      : 'bg-[#FFFDF7] dark:bg-[#2B2536]'
                                  }`}
                                >
                                  <span className="text-xs font-extrabold">{tpl.title}</span>
                                  {active && <Check className="w-4 h-4 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    {(el.targetLevel === 4 || el.targetLevel === 6 || el.targetLevel === 9) && (
                      <div className="px-card p-3.5 sm:p-4 space-y-2.5">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <h4 className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                            Calon Wakil
                          </h4>
                          <span className="text-[11px] font-semibold text-[#2F7536] dark:text-[#7BE082]">
                            {el.runningMateName ?? 'Belum dipilih'}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                          {runningMateOptions.map((cand) => {
                            const selected = el.runningMateName === cand.name;
                            return (
                              <button
                                key={cand.id}
                                type="button"
                                onClick={() => {
                                  const res = selectRunningMate(game, cand.id);
                                  if (res.error) setNotice(res.error);
                                  else {
                                    onUpdate(res.state, `Calon wakil: ${cand.name}`);
                                    setNotice(`Memilih ${cand.name} (${cand.provinceName}) sebagai calon wakil.`);
                                    onSound?.('good');
                                  }
                                }}
                                className={`px-btn p-2.5 text-left min-h-[56px] cursor-pointer ${
                                  selected
                                    ? 'bg-[#DCF2DC] dark:bg-[#1E3325] border-[#4B9A52]'
                                    : 'bg-[#FFFDF7] dark:bg-[#2B2536]'
                                }`}
                              >
                                <div className="flex items-center justify-between gap-1.5">
                                  <span className="text-xs font-extrabold leading-snug truncate">{cand.name}</span>
                                  <span className="px-num text-[11px] font-bold text-[#9E6B15] dark:text-[#F0B94E] shrink-0">
                                    +{cand.boost}
                                  </span>
                                </div>
                                <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] leading-snug mt-0.5 truncate">
                                  {cand.provinceName} · {cand.roleLabel}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* SUB-TAB 3: KOALISI */}
                {campaignSub === 'koalisi' && (
                  <div className="space-y-3">
                    {(() => {
                      const maneuvers = getCampaignManeuvers(el.round);
                      const usedManeuvers = el.maneuversUsed ?? [];
                      const rejectedIds = el.rejectedCoalitionPartyIds ?? [];
                      const rejectedParties = rejectedIds
                        .map((id) => game.parties.find((p) => p.id === id))
                        .filter((p): p is NonNullable<typeof p> => Boolean(p));
                      const activeFlipId =
                        flipTargetPartyId && rejectedIds.includes(flipTargetPartyId)
                          ? flipTargetPartyId
                          : rejectedParties[0]?.id ?? '';
                      return (
                        <div className="px-card p-3.5 sm:p-4 space-y-2">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <h4 className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                              Manuver Koalisi &amp; Oposisi
                            </h4>
                            <span className="px-num text-[11px] font-semibold text-[#6C5440] dark:text-[#C9BCDD]">
                              {usedManeuvers.length}/{maneuvers.length} terpakai
                            </span>
                          </div>
                          <div className="divide-y divide-[#3E2C1E]/10 dark:divide-white/10">
                            {maneuvers.map((mv) => {
                              const alreadyUsed = usedManeuvers.includes(mv.id);
                              const missingCoalition = Boolean(mv.needsCoalition && el.coalition.length === 0);
                              const missingRejected = Boolean(mv.needsRejectedParty && rejectedParties.length === 0);
                              const disabled = alreadyUsed || missingCoalition || missingRejected;
                              return (
                                <div
                                  key={mv.id}
                                  className="py-2.5 first:pt-1 last:pb-0.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                >
                                  <div className="min-w-0 flex-1 space-y-1">
                                    <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                                      {mv.label}
                                    </div>
                                    <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                                      {mv.effectHint}
                                      {missingCoalition && ' · Butuh min. 1 partai koalisi'}
                                      {missingRejected && ' · Belum ada partai penolak'}
                                    </div>
                                    {mv.needsRejectedParty && rejectedParties.length > 0 && !alreadyUsed && (
                                      <select
                                        value={activeFlipId}
                                        onChange={(e) => setFlipTargetPartyId(e.target.value)}
                                        aria-label="Pilih partai penolak untuk dilobi khusus"
                                        className="mt-1 px-2.5 py-1.5 rounded-lg border border-[#3E2C1E]/25 dark:border-white/20 bg-[#FFFBF0] dark:bg-[#231D2E] text-xs font-bold text-[#1C130C] dark:text-white max-w-full sm:max-w-[240px]"
                                      >
                                        {rejectedParties.map((rp) => (
                                          <option key={rp.id} value={rp.id}>
                                            {rp.shortName} (Hub. {rp.relation})
                                          </option>
                                        ))}
                                      </select>
                                    )}
                                  </div>
                                  <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={() => {
                                      const res = performCampaignManeuver(
                                        game,
                                        mv.id,
                                        mv.needsRejectedParty ? activeFlipId : undefined,
                                      );
                                      if (res.error) {
                                        setNotice(res.error);
                                        onSound?.('warn');
                                        return;
                                      }
                                      onUpdate(res.state, res.message);
                                      setNotice(res.message ?? `${mv.label} selesai.`);
                                      onSound?.(res.accepted === false ? 'warn' : 'good');
                                    }}
                                    className={`px-3.5 py-2 text-xs font-bold min-h-[38px] min-w-[96px] whitespace-nowrap inline-flex items-center justify-center gap-1 shrink-0 ${
                                      alreadyUsed
                                        ? 'px-btn bg-[#DCF2DC] dark:bg-[#1E3325] border-[#4B9A52]/60 text-[#1A4D21] dark:text-[#A9E8AE] cursor-not-allowed opacity-85'
                                        : disabled
                                          ? 'px-btn bg-[#F2E9D5] dark:bg-[#252030] text-[#7A6350] dark:text-[#9A8EAD] cursor-not-allowed opacity-70'
                                          : 'px-btn bg-[#FFFBF0] dark:bg-[#2B2536] text-[#1C130C] dark:text-white cursor-pointer'
                                    }`}
                                  >
                                    {alreadyUsed ? (
                                      <>
                                        <Check className="w-3.5 h-3.5" />
                                        Selesai
                                      </>
                                    ) : (
                                      <span className="px-num">Rp {mv.cost} jt</span>
                                    )}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}

                    <div className="px-card p-3.5 sm:p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h4 className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                            Bangun Koalisi
                          </h4>
                          <div className="px-num text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                            {el.coalition.length} partai bergabung · Total {coalitionSupportPct}%
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-[#5A4331] dark:text-[#DDD2EC] font-semibold">Janji kursi</span>
                        {[1, 2, 3].map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setPromisedSeats(s)}
                            className={`px-btn px-2.5 py-1 text-xs font-bold min-h-[32px] min-w-[32px] cursor-pointer transition-all active:scale-[0.95] ${
                              promisedSeats === s ? 'bg-[#B83224] text-white' : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Coalition filter & sort bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#3E2C1E]/12 dark:border-white/12">
                      <div className="flex flex-wrap gap-1.5">
                        {(
                          [
                            ['all', 'Semua'],
                            ['lolos', 'Lolos 4%'],
                            ['belum', 'Belum'],
                            ['akrab', 'Akrab ≥60'],
                          ] as const
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setCoalitionFilter(id)}
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold min-h-[32px] whitespace-nowrap cursor-pointer transition-all active:scale-[0.96] ${
                              coalitionFilter === id
                                ? 'bg-[#B83224] border-[#B83224] text-white'
                                : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#3E2C1E]/25 dark:border-[#6A5C7E]/60 text-[#4A3525] dark:text-[#DDD2EC]'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <ArrowUpDown className="w-3.5 h-3.5 text-[#5A4331] dark:text-[#DDD2EC]" />
                        {(
                          [
                            ['electability', 'Elekt.'],
                            ['relation', 'Hub.'],
                            ['chance', 'Peluang'],
                          ] as const
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setCoalitionSort(id)}
                            className={`px-2 py-1 rounded-lg border text-[11px] font-bold min-h-[30px] whitespace-nowrap cursor-pointer transition-all active:scale-[0.96] ${
                              coalitionSort === id
                                ? 'bg-[#3E2C1E] dark:bg-[#E5A93B] border-[#3E2C1E] dark:border-[#E5A93B] text-white dark:text-[#1C130C]'
                                : 'bg-[#F7EED7]/80 dark:bg-[#231D2E] border-[#3E2C1E]/20 dark:border-[#6A5C7E]/60 text-[#4A3525] dark:text-[#DDD2EC]'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {(() => {
                      const coalitionCandidates = game.parties
                        .filter((p) => p.id !== game.career.partyId)
                        .filter((p) => {
                          const joined = el.coalition.some((c) => c.partyId === p.id);
                          if (coalitionFilter === 'lolos') return p.electability >= 4;
                          if (coalitionFilter === 'belum') return !joined;
                          if (coalitionFilter === 'akrab') return p.relation >= 60;
                          return true;
                        })
                        .sort((a, b) => {
                          if (coalitionSort === 'relation') return b.relation - a.relation;
                          if (coalitionSort === 'chance') {
                            const ca = computeCoalitionChance(game.stats.jaringan, el.candidateElectability, promisedSeats, a.relation);
                            const cb = computeCoalitionChance(game.stats.jaringan, el.candidateElectability, promisedSeats, b.relation);
                            return cb - ca;
                          }
                          return b.electability - a.electability;
                        });
                      if (coalitionCandidates.length === 0) {
                        return (
                          <div className="py-5 text-center text-xs text-[#5A4331] dark:text-[#DDD2EC]">
                            Tidak ada partai pada filter koalisi ini.
                          </div>
                        );
                      }
                      return (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:max-h-72 sm:overflow-y-auto sm:pr-1">
                          {coalitionCandidates.map((p) => {
                            const joined = el.coalition.some((c) => c.partyId === p.id);
                            const rejected = (el.rejectedCoalitionPartyIds ?? []).includes(p.id);
                            const chance = computeCoalitionChance(
                              game.stats.jaringan,
                              el.candidateElectability,
                              promisedSeats,
                              p.relation,
                            );
                            const coalKey = `coal_${p.id}`;
                            const isCoalAnim = actionAnim?.key === coalKey;
                            return (
                              <button
                                key={isCoalAnim ? `${coalKey}-${actionAnim.seq}` : coalKey}
                                type="button"
                                disabled={joined || rejected}
                                onClick={() => {
                                  if (joined || rejected) return;
                                  const res = inviteCoalitionParty(game, p.id, promisedSeats);
                                  if (res.error) {
                                    if (res.state !== game) {
                                      onUpdate(res.state, res.error);
                                    }
                                    setNotice(res.error);
                                    onSound?.('warn');
                                  } else {
                                    triggerActionAnim(
                                      coalKey,
                                      res.accepted ? 'Gabung!' : 'Ditolak',
                                      !res.accepted,
                                    );
                                    const msg = res.accepted
                                      ? `${p.shortName} bergabung ke koalisi!`
                                      : `${p.shortName} menolak ajakan dan tetap pada pendiriannya.`;
                                    onUpdate(res.state, msg);
                                    setNotice(msg);
                                    onSound?.(res.accepted ? 'good' : 'warn');
                                  }
                                }}
                                className={`relative overflow-visible px-btn p-2.5 text-left text-xs min-h-[54px] transition-all disabled:opacity-80 ${
                                  joined || rejected
                                    ? 'cursor-not-allowed'
                                    : 'cursor-pointer active:scale-[0.95]'
                                } ${
                                  isCoalAnim ? 'animate-visit-pop' : ''
                                } ${
                                  joined
                                    ? 'bg-[#DCF2DC] dark:bg-[#1E3325] border-[#4B9A52] text-[#1A4D21] dark:text-[#A9E8AE]'
                                    : rejected
                                      ? 'bg-[#FCE4DF]/75 dark:bg-[#3A1F1D]/70 border-[#B83224]/45 text-[#8E2318] dark:text-[#FFABA0]'
                                      : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                                }`}
                              >
                                {isCoalAnim && (
                                  <span
                                    aria-hidden="true"
                                    className={`animate-float-up pointer-events-none absolute -top-2.5 right-1 z-20 px-1.5 py-0.5 rounded-full text-white text-[10px] font-extrabold shadow whitespace-nowrap ${
                                      actionAnim.isWarn ? 'bg-[#B83224]' : 'bg-[#2F7536]'
                                    }`}
                                  >
                                    {actionAnim.label}
                                  </span>
                                )}
                                <div className="flex items-center justify-between gap-1">
                                  <span className="inline-flex items-center gap-1.5 font-bold truncate">
                                    <span
                                      className="w-2 h-2 rounded-sm shrink-0 border border-[#3E2C1E]/40"
                                      style={{ backgroundColor: p.colorHex || getPartyColor(p.id) }}
                                    />
                                    <span className="truncate">{p.shortName}</span>
                                  </span>
                                  {joined && <Check className="w-3.5 h-3.5 text-[#2F7536] dark:text-[#7CE085] shrink-0" />}
                                  {!joined && rejected && <X className="w-3.5 h-3.5 text-[#B83224] dark:text-[#FF9E92] shrink-0" />}
                                </div>
                                <div className="px-num text-[11px] text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                                  {p.electability.toFixed(1)}% · Hub {p.relation}
                                  {rejected
                                    ? ' · Menolak'
                                    : profile.hasConsultantPack
                                      ? ` · ${chance}%`
                                      : ''}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })()}
                    </div>
                  </div>
                )}
              </div>
            );
          })() : (
            <div className="px-card p-3.5 sm:p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <PemiluBallotIcon size={34} />
                  <h3 className="text-sm sm:text-base font-extrabold truncate">Pemilu &amp; Pilkada</h3>
                </div>
                <span className="text-[11px] font-bold text-[#5A4331] dark:text-[#D2C7E2] shrink-0">
                  Ambang {pilkadaNeedPct}%
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {(
                  [
                    [3, 'DPRD Kab/Kota', false],
                    [4, 'Bupati / Wali Kota', true],
                    [5, 'DPRD Provinsi', false],
                    [6, 'Gubernur', true],
                    [7, 'DPR RI', false],
                    [9, 'Presiden RI', false],
                  ] as const
                ).map(([lvl, label, allowIndep]) => {
                  const minAge = getElectionAgeRequirement(lvl);
                  const hasRec = game.career.recommendedForOfficeLevel === lvl;
                  const canPresByExp = lvl === 9 && (game.career.politicalLevel === 4 || game.career.politicalLevel === 6);
                  const ageOk = game.age >= minAge || canPresByExp;
                  const cal = getElectionCalendar(game.year, lvl);
                  const isOpenYear = cal.yearsUntil === 0;
                  return (
                    <div key={lvl} className="px-bento-tile p-3 flex flex-col justify-between gap-2.5">
                      <div className="flex items-center gap-2.5">
                        <PoliticalLevelIcon level={lvl} size={36} />
                        <div className="min-w-0 flex-1">
                          <div className="font-extrabold text-xs sm:text-sm leading-snug truncate">{label}</div>
                          <div className="text-[10.5px] font-bold mt-0.5 flex flex-wrap gap-x-2">
                            <span className={ageOk ? 'text-[#2F7536] dark:text-[#7BE082]' : 'text-[#B83224] dark:text-[#FF8A7A]'}>
                              {minAge}+ thn
                            </span>
                            <span className="text-[#705845] dark:text-[#B8ACC9]">
                              {isOpenYear ? `${cal.electionYear} (Buka)` : cal.electionYear}
                            </span>
                            {hasRec && <span className="text-[#2F7536] dark:text-[#7BE082]">OK</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmReg({
                              lvl,
                              label,
                              mode: 'rekomendasi',
                              title: `Daftar ${label}`,
                              description: `Jalur partai · Rp 0`,
                              consequences: [
                                `Min. ${minAge} thn · Jadwal ${cal.electionYear}`,
                                'Didukung mesin partai.',
                              ],
                              danger: false,
                            })
                          }
                          className="px-btn-primary px-2.5 py-1.5 text-xs font-bold min-h-[34px] cursor-pointer"
                        >
                          Partai
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmReg({
                              lvl,
                              label,
                              mode: 'mahar',
                              title: `Mahar ${label}`,
                              description: `Biaya Rp 150 jt · Risiko KPK naik.`,
                              consequences: [
                                'Potong kas Rp 150 jt.',
                                'Integritas turun.',
                              ],
                              danger: true,
                            })
                          }
                          className="px-btn px-2.5 py-1.5 text-xs font-bold bg-[#FFF3CF] dark:bg-[#3A2E1B] min-h-[34px] cursor-pointer"
                        >
                          Mahar 150jt
                        </button>
                        {allowIndep && (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmReg({
                                lvl,
                                label,
                                mode: 'independen',
                                title: `Independen ${label}`,
                                description: `Tanpa partai · Rp 50 jt.`,
                                consequences: ['Biaya verifikasi Rp 50 jt.'],
                                danger: false,
                              })
                            }
                            className="px-btn px-2.5 py-1.5 text-xs font-bold bg-[#FFFDF7] dark:bg-[#2B2536] min-h-[34px] cursor-pointer"
                          >
                            Independen
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2.5 border-t border-[#EFE2C5] dark:border-[#362E44] flex flex-wrap justify-between items-center gap-2">
                <span className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">
                  Menteri: DPRD Prov/Gub/DPR RI · Jaringan ≥65
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const res = appointToCabinet(game);
                    if (res.error) {
                      setNotice(res.error);
                      onSound?.('warn');
                    } else {
                      onUpdate(res.state);
                      setNotice('Dilantik jadi Menteri!');
                      onSound?.('gavel');
                    }
                  }}
                  className="px-btn-gold px-3.5 py-2 text-xs font-bold min-h-[38px] cursor-pointer"
                >
                  Ajukan Menteri
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB 3: JABATAN — STATUS -> KEPERCAYAAN & 4 SUB-TAB (PROGRAM, WARGA, TIM, ANGGARAN) -> JENJANG VERTIKAL */}
      {effectiveSub === 'jabatan' && (() => {
        const budgetSlot = canEditBudget ? (
          <div className="px-card p-3.5 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2.5 pb-3 border-b border-[#3E2C1E]/15 dark:border-white/15">
              <div className="space-y-0.5 min-w-0 flex-1">
                <h3 className="text-sm sm:text-base font-extrabold flex items-center gap-2 break-words">
                  {budgetLocked && <Lock className="w-4 h-4 text-[#9E6B15] shrink-0" />}
                  <span>{budgetScopeTitle}</span>
                </h3>
                <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-relaxed">
                  {budgetLocked
                    ? `Anggaran tahun ${game.year} sudah disahkan. Tekan +1 THN untuk menyusun anggaran tahun berikutnya.`
                    : 'Saat satu sektor digeser, sektor lainnya otomatis menyesuaikan agar total selalu tepat 100%.'}
                </p>
              </div>
              <span className="px-num text-sm font-extrabold text-[#2F7536] dark:text-[#7CE085] whitespace-nowrap shrink-0">
                Total {budgetSum}%
              </span>
            </div>

            {!budgetLocked && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setBudget({
                      pendidikan: 20,
                      kesehatan: 20,
                      infrastruktur: 20,
                      pertanian: 20,
                      bansos: 20,
                    })
                  }
                  className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[34px] cursor-pointer whitespace-nowrap"
                >
                  Ratakan 20%
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setBudget({
                      pendidikan: 24,
                      kesehatan: 22,
                      infrastruktur: 18,
                      pertanian: 11,
                      bansos: 25,
                    })
                  }
                  className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#FFF3CF] dark:bg-[#3A2E1B] min-h-[34px] cursor-pointer whitespace-nowrap"
                >
                  Prioritas Rakyat
                </button>
              </div>
            )}

            {/* Visual 100% Stacked Bar */}
            <div className="space-y-2">
              <div className="h-3.5 w-full rounded-md overflow-hidden flex border border-[#3E2C1E]/25 dark:border-white/20">
                {BUDGET_META.map((item) => (
                  <div
                    key={item.key}
                    className={`${item.color} h-full transition-all duration-150`}
                    style={{ width: `${budget[item.key]}%` }}
                    title={`${item.label}: ${budget[item.key]}%`}
                  />
                ))}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">
                {BUDGET_META.map((item) => (
                  <span key={item.key} className="inline-flex items-center gap-1">
                    <span className={`w-2.5 h-2.5 rounded-sm ${item.dot} shrink-0`} />
                    <span>{item.label}</span>
                    <strong className="px-num text-[#1C130C] dark:text-white">{budget[item.key]}%</strong>
                  </span>
                ))}
              </div>
            </div>

            {/* Auto-balancing Sliders */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 pt-1">
              {BUDGET_META.map((item) => (
                <label key={item.key} className="block space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="font-bold text-[#1C130C] dark:text-white">{item.label}</span>
                    <span className="px-num font-extrabold text-[#1C130C] dark:text-white">
                      {budget[item.key]}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={BUDGET_MIN}
                    max={BUDGET_MAX}
                    disabled={budgetLocked}
                    value={budget[item.key]}
                    onChange={(e) => {
                      const nextVal = Number(e.target.value);
                      setBudget((prev) => rebalanceBudget(prev, item.key, nextVal));
                    }}
                    className="w-full accent-[#B83224] cursor-pointer disabled:cursor-not-allowed"
                  />
                </label>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-[#3E2C1E]/12 dark:border-white/12">
              <button
                type="button"
                disabled={budgetLocked || budgetSum !== 100}
                onClick={() => {
                  onUpdate(applyAnnualBudget(game, budget), `${budgetScopeTitle} berhasil ditetapkan.`);
                  setNotice(`${budgetScopeTitle} terkunci & resmi berlaku.`);
                  onSound?.('good');
                }}
                className="px-btn bg-[#2F7536] text-white w-full sm:w-auto px-5 py-2.5 text-xs font-bold min-h-[42px] cursor-pointer disabled:opacity-55"
              >
                {budgetLocked ? 'Sudah Disahkan Tahun Ini' : `Tetapkan ${polLvl >= 9 ? 'APBN' : 'APBD'}`}
              </button>
            </div>
          </div>
        ) : polLvl === 8 || polLvl === 3 || polLvl === 5 || polLvl === 7 ? (
          <div className="px-card p-3.5 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h3 className="text-sm sm:text-base font-extrabold leading-snug break-words">
                  {polLvl >= 7 ? `Ringkasan APBN Nasional ${game.year}` : `Ringkasan APBD ${game.year}`}
                </h3>
                <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5 leading-relaxed">
                  {polLvl >= 1 ? getTierConfig(polLvl).budgetDesc : ''}
                </p>
              </div>
              <span className="px-num text-xs font-bold text-[#4A3525] dark:text-[#E3DAF0] shrink-0">
                Total 100%
              </span>
            </div>
            <div className="h-3 w-full rounded-md overflow-hidden flex border border-[#3E2C1E]/25 dark:border-white/20">
              {BUDGET_META.map((item) => (
                <div
                  key={item.key}
                  className={`${item.color} h-full`}
                  style={{ width: `${game.budget[item.key]}%` }}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#4A3525] dark:text-[#E3DAF0]">
              {BUDGET_META.map((item) => (
                <span key={item.key} className="inline-flex items-center gap-1">
                  <span className={`w-2.5 h-2.5 rounded-sm ${item.dot} shrink-0`} />
                  <span>{item.label}</span>
                  <strong className="px-num text-[#1C130C] dark:text-white">{game.budget[item.key]}%</strong>
                </span>
              ))}
            </div>
          </div>
        ) : undefined;

        return (
          <div className="space-y-3.5">
            {/* Status Jabatan Aktif */}
            {(() => {
              const resignInfo = getPoliticalOfficeResignInfo(game);
              const termEndVal =
                game.career.termEnd ??
                (polLvl === 9 || polLvl === 8 ? presMeta.currentTermEnd : undefined);
              const termStartVal =
                game.career.termStart ??
                (termEndVal ? Math.max(1900, termEndVal - 5) : undefined);
              const yearsLeftVal =
                termEndVal ? Math.max(0, termEndVal - game.year) : null;
              const termSpan =
                termStartVal && termEndVal ? Math.max(1, termEndVal - termStartVal) : 5;
              const termElapsedPct =
                termStartVal && termEndVal
                  ? Math.min(100, Math.max(0, Math.round(((game.year - termStartVal) / termSpan) * 100)))
                  : 0;

              return (
                <div className="px-card p-3.5 sm:p-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <PoliticalLevelIcon level={polLvl} size={44} />
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-semibold text-[#705845] dark:text-[#B8ACC9]">
                          Status Jabatan · Jenjang {polLvl}/9
                        </div>
                        <h3 className="text-sm sm:text-base font-extrabold leading-snug break-words">
                          {game.career.ministerialTitle || game.career.politicalTitle}
                        </h3>
                        <div className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5 px-num break-words">
                          {POLITICAL_LADDER[polLvl]?.salary > 0
                            ? `Tunjangan ${formatRp(POLITICAL_LADDER[polLvl].salary)}/thn`
                            : polLvl === 0
                              ? 'Belum bergabung di partai'
                              : 'Kader aktif'}
                          {termEndVal && yearsLeftVal !== null && polLvl >= 3 && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className={yearsLeftVal <= 1 ? 'font-bold text-[#B83224] dark:text-[#FF8A7A]' : ''}>
                                Sisa {yearsLeftVal} thn (s.d. {termEndVal})
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {!el && polLvl < 9 && (
                        <button
                          type="button"
                          onClick={() => {
                            setSub('pencalonan');
                            onSound?.('click');
                          }}
                          className="px-btn-gold px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[40px] cursor-pointer"
                        >
                          <Vote className="w-4 h-4" />
                          <span>Daftar Pemilu</span>
                        </button>
                      )}
                      {resignInfo.canResign && !el && (
                        <button
                          type="button"
                          onClick={() => setConfirmResignPol(true)}
                          className="px-btn px-3.5 py-2 text-xs font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] whitespace-nowrap shrink-0 inline-flex items-center justify-center gap-1.5 min-h-[40px] cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>{resignInfo.buttonLabel}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {termStartVal && termEndVal && polLvl >= 3 && (
                    <div className="pt-2.5 border-t border-[#3E2C1E]/12 dark:border-white/10 space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-[#4A3525] dark:text-[#E3DAF0] px-num">
                        <span>Periode {termStartVal}–{termEndVal}</span>
                        <span className="font-bold">
                          {yearsLeftVal === 0
                            ? 'Berakhir tahun ini'
                            : `Berakhir dalam ${yearsLeftVal} tahun`}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#EFE2C5] dark:bg-[#352C44] overflow-hidden border border-[#3E2C1E]/15 dark:border-white/10">
                        <div
                          className="h-full transition-all duration-200"
                          style={{
                            width: `${termElapsedPct}%`,
                            backgroundColor: yearsLeftVal !== null && yearsLeftVal <= 1 ? '#B83224' : '#E5A93B',
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Status Janji Kampanye (riwayat saat tidak aktif menjabat; saat menjabat tampil sebagai program di bawah) */}
            {polLvl < 3 && (meta.campaignPromises?.length ?? 0) > 0 && (
              <div className="px-card p-3.5 sm:p-4 space-y-2.5">
                <div className="font-pixel text-[11px] font-bold text-[#1C130C] dark:text-white">
                  Janji Kampanye ({meta.campaignPromises!.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {meta.campaignPromises!.map((p) => {
                    const statusLabel =
                      p.status === 'selesai'
                        ? 'Selesai'
                        : p.status === 'gagal'
                          ? 'Gagal'
                          : p.status === 'berjalan'
                            ? 'Berjalan'
                            : 'Belum Dikerjakan';
                    const statusCls =
                      p.status === 'selesai'
                        ? 'bg-[#DCF2DC] text-[#1F5A24] border-[#4B9A52] dark:bg-[#1E3524] dark:text-[#8BE092] dark:border-[#5AB567]/60'
                        : p.status === 'gagal'
                          ? 'bg-[#FCE4DF] text-[#9E2B1E] border-[#B83224] dark:bg-[#3A2226] dark:text-[#FF9E8E] dark:border-[#C43E2F]/60'
                          : 'bg-[#FFF3CF] text-[#8C5B0B] border-[#E5A93B] dark:bg-[#3A2E1B] dark:text-[#FFD878] dark:border-[#C99B3B]/60';
                    return (
                      <div key={p.id} className="px-card-flat p-2.5 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-extrabold">{p.title}</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${statusCls}`}>
                            {statusLabel}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-[#4A3525] dark:text-[#E3DAF0]">{p.description}</div>
                        <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">
                          Tenggat: {p.termEnd ? `tahun ${p.termEnd}` : 'akhir masa jabatan'}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {polLvl >= 1 ? (
              <GovernanceWorkbench
                game={game}
                onUpdate={onUpdate}
                onSound={onSound}
                mode={polLvl >= 9 ? 'programs_only' : 'auto'}
                budgetSlot={budgetSlot}
              />
            ) : (
              <div className="px-card p-3.5 text-xs text-[#4A3525] dark:text-[#E3DAF0]">
                Gabung partai di tab <strong>Partai</strong> untuk membuka tugas jabatan.
              </div>
            )}
          </div>
        );
      })()}

      {/* SUB 4: RIWAYAT KARIR POLITIK */}
      {effectiveSub === 'riwayat' && (() => {
        const storedHistory: PoliticalHistoryEntry[] = game.career.politicalHistory ?? [];
        const fallbackHistory: PoliticalHistoryEntry[] = storedHistory.length > 0
          ? []
          : [
              ...(myParty
                ? [
                    {
                      id: 'fb_party',
                      year: game.year,
                      age: game.age,
                      kind: 'partai_gabung' as const,
                      title: `Anggota ${myParty.shortName}`,
                      detail: `Saat ini berstatus ${game.career.partyRank} di ${myParty.name}.`,
                      partyId: myParty.id,
                    },
                  ]
                : []),
              ...(game.career.politicalLevel >= 3
                ? [
                    {
                      id: 'fb_office',
                      year: game.career.termStart ?? game.year,
                      age: game.age,
                      kind: (game.career.politicalLevel === 9 ? 'jabat_presiden' : game.career.politicalLevel === 8 ? 'dilantik_menteri' : 'pemilu_menang') as 'jabat_presiden' | 'dilantik_menteri' | 'pemilu_menang',
                      title: game.career.ministerialTitle || game.career.politicalTitle,
                      detail: `Jabatan aktif saat ini${game.career.termEnd ? ` (masa jabatan s.d. ${game.career.termEnd})` : ''}.`,
                      officeLevel: game.career.politicalLevel,
                      partyId: game.career.partyId,
                    },
                  ]
                : []),
            ];
        const items = [...storedHistory, ...fallbackHistory].sort((a, b) => b.year - a.year || b.age - a.age);

        const kindMeta: Record<string, { label: string; cls: string }> = {
          pemilu_menang: { label: 'Menang Pemilu', cls: 'bg-[#DCF2DC] text-[#1F5A24] border-[#4B9A52] dark:bg-[#1E3524] dark:text-[#8BE092] dark:border-[#5AB567]/60' },
          pemilu_kalah: { label: 'Kalah Pemilu', cls: 'bg-[#FCE4DF] text-[#9E2B1E] border-[#B83224] dark:bg-[#3A2226] dark:text-[#FF9E8E] dark:border-[#C43E2F]/60' },
          jabat_presiden: { label: 'Presiden RI', cls: 'bg-[#FFF3CF] text-[#8C5B0B] border-[#E5A93B] dark:bg-[#3A2E1B] dark:text-[#FFD878] dark:border-[#C99B3B]/60' },
          dilantik_menteri: { label: 'Kabinet', cls: 'bg-[#DCECF9] text-[#23486E] border-[#4A89B8] dark:bg-[#1E2E48] dark:text-[#98C2FF] dark:border-[#5E93D6]/60' },
          partai_gabung: { label: 'Gabung Partai', cls: 'bg-[#EDE4F7] text-[#5B2A73] border-[#8B5DA3] dark:bg-[#311F3D] dark:text-[#D5A6EE] dark:border-[#A470C9]/60' },
          partai_pindah: { label: 'Pindah Partai', cls: 'bg-[#FFF3CF] text-[#8C5B0B] border-[#E5A93B] dark:bg-[#3A2E1B] dark:text-[#FFD878] dark:border-[#C99B3B]/60' },
          selesai_jabatan: { label: 'Selesai Tugas', cls: 'bg-[#EFE2C5] text-[#4A3525] border-[#8A735C] dark:bg-[#352C44] dark:text-[#E3DAF0] dark:border-[#6E6185]' },
          reshuffle: { label: 'Reshuffle', cls: 'bg-[#FCE4DF] text-[#9E2B1E] border-[#B83224] dark:bg-[#3A2226] dark:text-[#FF9E8E] dark:border-[#C43E2F]/60' },
          mundur_politik: { label: 'Mundur Dinas', cls: 'bg-[#EFE2C5] text-[#4A3525] border-[#8A735C] dark:bg-[#352C44] dark:text-[#E3DAF0] dark:border-[#6E6185]' },
        };

        const highestEver = Math.max(
          polLvl,
          ...items.map((it) => it.officeLevel ?? 0),
        );

        return (
          <div className="space-y-3.5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="px-card p-3 min-w-0">
                <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Menang Pemilu</div>
                <div className="px-num text-base font-extrabold text-[#2F7536] dark:text-[#7CE085] mt-0.5">
                  {game.electionWins}x
                </div>
              </div>
              <div className="px-card p-3 min-w-0">
                <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Kalah Pemilu</div>
                <div className="px-num text-base font-extrabold text-[#B83224] dark:text-[#FF8A7A] mt-0.5">
                  {game.electionLosses}x
                </div>
              </div>
              <div className="px-card p-3 min-w-0">
                <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Jabatan Puncak</div>
                <div className="text-xs sm:text-sm font-extrabold truncate mt-1">
                  {POLITICAL_LADDER[highestEver]?.titleId ?? 'Warga Sipil'}
                </div>
              </div>
              <div className="px-card p-3 min-w-0">
                <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Total Catatan</div>
                <div className="px-num text-base font-extrabold text-[#255D88] dark:text-[#8AC8FA] mt-0.5">
                  {items.length}
                </div>
              </div>
            </div>

            <div className="px-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B]" />
                  <h3 className="text-sm sm:text-base font-extrabold">Riwayat Karier Politik</h3>
                </div>
                {game.career.formerPresident && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#FFF3CF] text-[#8C5B0B] border border-[#E5A93B] dark:bg-[#3A2E1B] dark:text-[#FFD878] dark:border-[#C99B3B]/60">
                    Mantan Presiden RI
                  </span>
                )}
              </div>

              {items.length === 0 ? (
                <div className="py-5 text-center text-xs text-[#6C5440] dark:text-[#CFC3E0]">
                  Belum ada riwayat politik.
                </div>
              ) : (
                <div className="divide-y divide-[#EFE2C5] dark:divide-[#362E44]">
                  {items.map((item) => {
                    const badge = kindMeta[item.kind] ?? {
                      label: 'Catatan',
                      cls: 'bg-[#EFE2C5] text-[#4A3525] border-[#8A735C] dark:bg-[#352C44] dark:text-[#E3DAF0] dark:border-[#6E6185]',
                    };
                    return (
                      <div key={item.id} className="py-3 flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${badge.cls}`}>
                              {badge.label}
                            </span>
                            <span className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                              {item.title}
                            </span>
                          </div>
                          <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-snug">
                            {item.detail}
                          </p>
                        </div>
                        <div className="px-num text-[11px] font-bold text-[#6C5440] dark:text-[#CFC3E0] shrink-0 sm:text-right">
                          Tahun {item.year} · {item.age} thn
                          {typeof item.voteShare === 'number' ? (
                            <div className="text-[#255D88] dark:text-[#8AC8FA]">{item.voteShare}% suara</div>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {effectiveSub === 'diplomasi' && polLvl >= 9 && (
        <GovernanceWorkbench game={game} onUpdate={onUpdate} onSound={onSound} mode="diplomacy_only" />
      )}

      {/* SUB 5: ISTANA & KABINET (lazy loaded) */}
      {effectiveSub === 'istana' && (
        <Suspense fallback={null}>
          <div className="animate-page-enter">
            <PalaceCabinetTab game={game} onUpdate={onUpdate} onSound={onSound} />
          </div>
        </Suspense>
      )}

      {/* Unified Registration Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(confirmReg)}
        title={confirmReg?.title ?? ''}
        description={confirmReg?.description ?? ''}
        consequences={confirmReg?.consequences ?? []}
        danger={confirmReg?.danger}
        confirmLabel="Ya, Daftar Sekarang"
        onCancel={() => setConfirmReg(null)}
        onConfirm={() => {
          if (!confirmReg) return;
          const { lvl, label, mode } = confirmReg;
          setConfirmReg(null);
          if (mode === 'independen') {
            const elRes = startElection(game, lvl, true);
            if (elRes.error) {
              setNotice(elRes.error);
              onSound?.('warn');
            } else {
              onUpdate(elRes.state);
              setNotice(`Maju ${label} jalur perseorangan (verifikasi Rp 50 jt).`);
              onSound?.('good');
            }
          } else {
            const useMahar = mode === 'mahar';
            const rec = requestPartyRecommendation(game, lvl, useMahar);
            if (rec.error) {
              setNotice(rec.error);
              onSound?.('warn');
              return;
            }
            const elRes = startElection(rec.state, lvl, false);
            if (elRes.error) {
              setNotice(elRes.error);
              onSound?.('warn');
            } else {
              onUpdate(elRes.state);
              setNotice(
                useMahar
                  ? `Maju ${label} via mahar Rp 150 jt (risiko pemeriksaan KPK naik).`
                  : `Maju ${label} lewat rekomendasi resmi partai.`,
              );
              onSound?.(useMahar ? 'warn' : 'good');
            }
          }
        }}
      />

      {/* Political Office Resignation Confirmation Dialog */}
      {(() => {
        const resignInfo = getPoliticalOfficeResignInfo(game);
        return (
          <ConfirmDialog
            open={confirmResignPol && resignInfo.canResign}
            title={resignInfo.dialogTitle}
            description={resignInfo.description}
            consequences={resignInfo.consequences}
            danger={resignInfo.danger}
            confirmLabel={`Ya, ${resignInfo.buttonLabel}`}
            onCancel={() => setConfirmResignPol(false)}
            onConfirm={() => {
              setConfirmResignPol(false);
              onUpdate(
                resignFromPoliticalOffice(game),
                `Resmi mundur dari ${resignInfo.officeLabel}.`,
              );
              setNotice(`Anda telah mengundurkan diri dari ${resignInfo.officeLabel}.`);
              onSound?.('gavel');
            }}
          />
        );
      })()}
    </div>
  );
}

