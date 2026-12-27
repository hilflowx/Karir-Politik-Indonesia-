import { type ComponentType, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  ArrowUpRight,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Crown,
  Globe2,
  GraduationCap,
  Hammer,
  History,
  Landmark,
  ListOrdered,
  Lock,
  LogOut,
  MapPin,
  Pencil,
  Receipt,
  Scale,
  Search,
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
import { CareerCaseDossier } from '../CareerCaseDossier';
import { CareerDutiesDesk } from '../career/CareerDutiesDesk';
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
  checkBureaucracyPromotion,
  checkJobEligibility,
  computeCoalitionChance,
  computeElectionWinProbability,
  ensureInvestments,
  ensureMarket,
  enterBureaucracyTrack,
  ensureWorldMeta,
  fireBusinessEmployees,
  fixBusinessCompliance,
  getAsnTransferStatus,
  getBureaucracyPromotionRequirement,
  getBusinessUpgradeInfo,
  getCabinetOffer,
  getCoalitionSupportPct,
  getCommandOffer,
  getElectionAgeRequirement,
  getLegalRiskStatus,
  getPlayerEduLabel,
  getTrackCasesLeft,
  getTrackDutiesLeft,
  getWealthSummary,
  hireBusinessEmployees,
  hireLegalDefense,
  inviteCoalitionParty,
  joinOrSwitchParty,
  manageBusiness,
  mergeBusinessesIntoHolding,
  openBusinessBranch,
  payVoluntarySettlement,
  performAgencyDuty,
  performPartyActivity,
  performPrivateDuty,
  promoteBureaucracy,
  promotePrivateJob,
  quitSideJob,
  renameBusiness,
  requestPartyRecommendation,
  resignFromBureaucracy,
  resignPrivateJob,
  resolveCareerCase,
  resolveElection,
  runBusinessTender,
  runCampaignAction,
  selectRunningMate,
  sellBusiness,
  sellInvestment,
  sellProperty,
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
  GameState,
  InvestmentId,
  Language,
  NetWorthPoint,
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
  PropertyPixelIcon,
  WealthStatIcon,
  WorkPathIcon,
} from '../PixelItemIcon';
import { AgencyMissionPanel } from '../AgencyMissionPanel';
import { ProfessionMissionPanel } from '../ProfessionMissionPanel';
import {
  getGovMissionSpec,
  getJobMissionSpec,
  getSideJobMissionSpec,
} from '../../data/professionMissions';
import { ChildhoodSchoolFriendsTab } from './ChildhoodTabs';
import { EducationTab } from './LifeTabs';
import { GovernanceWorkbench } from './GovernanceWorkbench';
import { PalaceCabinetTab } from './PalaceCabinetTab';
import { getTierConfig } from '../../data/politicalTiers';
import { DockSheet } from '../DockSheet';
import { PrimaryTabBar, UnderlineSubTabBar } from '../SubMenuBar';

import type { CareerSubTab, PoliticsSubTab, WealthSubTab, TabProps } from './economyPoliticsTypes';
export type { CareerSubTab, PoliticsSubTab, WealthSubTab, TabProps };

export function CareerTab({
  game,
  language,
  onUpdate,
  onSound,
  onAdvanceYear,
  onGoToEvents,
  initialCareerSub,
}: TabProps) {
  const defaultSub: CareerSubTab =
    initialCareerSub ??
    (game.age < 18 || game.education.currentLevel !== 'selesai' ? 'pendidikan' : 'pekerjaan');

  const [sub, setSub] = useState<CareerSubTab>(defaultSub);
  const [notice, setNotice] = useState<string | null>(null);
  const [bizTier, setBizTier] = useState<BusinessTier>('kecil');
  const [selectedMergeIds, setSelectedMergeIds] = useState<string[]>([]);
  const [holdingName, setHoldingName] = useState('');
  const [activeCase, setActiveCase] = useState<CareerCaseItem | null>(null);
  const [govWorkTab, setGovWorkTab] = useState<'misi' | 'kasus' | 'tugas'>('misi');
  const [privWorkTab, setPrivWorkTab] = useState<'misi' | 'tugas'>('misi');
  const [lastCaseResult, setLastCaseResult] = useState<{ title: string; summary: string } | null>(null);
  const [showMutasiPanel, setShowMutasiPanel] = useState(false);
  const [confirmResign, setConfirmResign] = useState(false);
  const [confirmPrivateResign, setConfirmPrivateResign] = useState(false);
  const [careerLadderModalTrack, setCareerLadderModalTrack] = useState<BureaucracyTrackId | null>(null);
  const [expandedBizUid, setExpandedBizUid] = useState<string | null>(null);
  const [confirmSellBizUid, setConfirmSellBizUid] = useState<string | null>(null);
  const [renamingBizUid, setRenamingBizUid] = useState<string | null>(null);
  const [renameBizDraft, setRenameBizDraft] = useState('');
  const [showLegalDefensePanel, setShowLegalDefensePanel] = useState(false);
  const [showBrowseJobs, setShowBrowseJobs] = useState(false);
  const [jobView, setJobView] = useState<'cocok' | 'semua'>(
    game.education.graduatedUniversity ? 'cocok' : 'semua',
  );
  const isCurrentlyInCollege =
    game.education.currentLevel === 'Universitas' ||
    game.education.currentLevel === 'S2' ||
    game.education.currentLevel === 'S3';
  const [jobSubTab, setJobSubTab] = useState<'keahlian' | 'umum' | 'sampingan' | 'slip'>(
    game.education.graduatedUniversity
      ? 'keahlian'
      : isCurrentlyInCollege && !game.career.workJobId
        ? 'sampingan'
        : 'umum',
  );
  const [bizSubTab, setBizSubTab] = useState<'milikku' | 'buka'>(
    game.businesses.length > 0 ? 'milikku' : 'buka',
  );
  const [tniSubTab, setTniSubTab] = useState<'tni_ad' | 'tni_al' | 'tni_au' | 'polri'>(() => {
    const br = game.career.bureaucracyTrack
      ? BUREAUCRACY_TRACKS[game.career.bureaucracyTrack].branch
      : undefined;
    if (br === 'tni_al' || br === 'tni_au' || br === 'polri') return br;
    return 'tni_ad';
  });
  const [asnSubTab, setAsnSubTab] = useState<'umum' | 'khusus'>(
    game.career.bureaucracyTrack === 'asn_kemenkeu' ||
      game.career.bureaucracyTrack === 'asn_diplomat' ||
      game.career.bureaucracyTrack === 'asn_guru_nakes'
      ? 'khusus'
      : 'umum',
  );
  const [bumnSubTab, setBumnSubTab] = useState<'utama' | 'strategis'>(
    game.career.bureaucracyTrack === 'bumn_infra' ||
      game.career.bureaucracyTrack === 'bumn_industri' ||
      game.career.bureaucracyTrack === 'bumn_pangan' ||
      game.career.bureaucracyTrack === 'bumn_wisata'
      ? 'strategis'
      : 'utama',
  );
  const [lembagaSubTab, setLembagaSubTab] = useState<'hukum' | 'pengawas'>(
    game.career.bureaucracyTrack === 'bin' ||
      game.career.bureaucracyTrack === 'lembaga' ||
      game.career.bureaucracyTrack === 'kpk' ||
      game.career.bureaucracyTrack === 'bpk' ||
      game.career.bureaucracyTrack === 'bawaslu' ||
      game.career.bureaucracyTrack === 'ombudsman'
      ? 'pengawas'
      : 'hukum',
  );

  useEffect(() => {
    if (initialCareerSub) {
      setSub(initialCareerSub);
    }
  }, [initialCareerSub]);

  const ch = ensureWorldMeta(game).childhood;
  const isMinor = game.age < 18;
  const w = getWealthSummary(game);
  const provInfo = getProvinceRealInfo(game.provinceId);
  const activeTrack = game.career.bureaucracyTrack
    ? BUREAUCRACY_TRACKS[game.career.bureaucracyTrack]
    : null;
  const activeAgencyMeta = game.career.bureaucracyTrack
    ? getAgencyMeta(game.career.bureaucracyTrack)
    : null;

  useEffect(() => {
    if (activeTrack && !initialCareerSub) {
      setSub(activeTrack.group);
    }
  }, [activeTrack?.group, initialCareerSub]);

  const stateSubTabs: { id: CareerSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'asn', label: 'ASN', icon: Building2 },
    { id: 'bumn', label: 'BUMN', icon: Factory },
    { id: 'tni_polri', label: 'Hankam', icon: Shield },
    { id: 'hukum_lembaga', label: 'Lembaga', icon: Scale },
  ];

  const isStateSub = sub === 'asn' || sub === 'bumn' || sub === 'tni_polri' || sub === 'hukum_lembaga';
  const activePrimary: 'pendidikan' | 'pekerjaan' | 'usaha' | 'negara' | 'riwayat' =
    isStateSub ? 'negara' : sub;

  const primaryTabs: {
    id: 'pendidikan' | 'pekerjaan' | 'usaha' | 'negara' | 'riwayat';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    target: CareerSubTab;
    badge?: number;
  }[] = [
    { id: 'pendidikan', label: 'Sekolah', icon: GraduationCap, target: 'pendidikan' },
    { id: 'pekerjaan', label: 'Kerja', icon: Briefcase, target: 'pekerjaan' },
    { id: 'usaha', label: 'Usaha', icon: Store, target: 'usaha' },
    {
      id: 'negara',
      label: activeTrack ? (activeAgencyMeta?.shortLabel ?? 'Dinas') : 'Dinas',
      icon: Landmark,
      target: activeTrack ? activeTrack.group : (isStateSub ? sub : 'asn'),
    },
    {
      id: 'riwayat',
      label: 'Riwayat',
      icon: History,
      target: 'riwayat',
      badge: (game.career.serviceHistory?.length ?? 0) > 0 ? game.career.serviceHistory!.length : undefined,
    },
  ];

  const renderUnderlineSubNav = <T extends string>(
    ariaLabel: string,
    items: { id: T; label: string; icon?: ComponentType<{ className?: string }>; badge?: number | string }[],
    activeId: T,
    onSelect: (id: T) => void,
  ) => (
    <UnderlineSubTabBar
      compact
      ariaLabel={ariaLabel}
      activeId={activeId}
      items={items}
      onSelect={(id) => {
        onSelect(id);
        onSound?.('click');
      }}
    />
  );

  const renderTrackCards = (
    groupKey: 'tni_polri' | 'hukum_lembaga' | 'asn' | 'bumn',
    title: string,
    desc: string,
    branchFilter?: 'tni_ad' | 'tni_al' | 'tni_au' | 'polri',
    onlyTrackIds?: BureaucracyTrackId[],
  ) => {
    const trackIds = (Object.keys(BUREAUCRACY_TRACKS) as BureaucracyTrackId[]).filter((tid) => {
      const tr = BUREAUCRACY_TRACKS[tid];
      if (tr.group !== groupKey) return false;
      if (branchFilter && tr.branch !== branchFilter) {
        // Keep legacy combined TNI track visible only if the player is currently on it
        const isLegacyActive =
          branchFilter === 'tni_ad' &&
          tr.legacyOnly &&
          game.career.bureaucracyTrack === tid;
        if (!isLegacyActive) return false;
      }
      if (onlyTrackIds && !onlyTrackIds.includes(tid)) return false;
      if (tr.legacyOnly && game.career.bureaucracyTrack !== tid) return false;
      return true;
    });
    const activeInGroup = Boolean(
      game.career.bureaucracyTrack && trackIds.includes(game.career.bureaucracyTrack),
    );

    // Focused single-institution workspace when actively serving in this group (e.g. ONLY BIN)
    if (activeInGroup && game.career.bureaucracyTrack) {
      const trackId = game.career.bureaucracyTrack;
      const tr = BUREAUCRACY_TRACKS[trackId];
      const meta = getAgencyMeta(trackId);
      const currentIdx = game.career.bureaucracyRankIndex;
      const sat = game.career.jobSatisfaction ?? 58;
      const perf = game.career.jobPerformance ?? 48;
      const stress = game.career.workStress ?? 22;
      const rep = game.career.agencyReputation ?? 48;
      const tenure = game.career.tenureYears ?? game.career.yearsInJob ?? 0;
      const skpPred = getSkpPredicate(perf);
      const dutiesLeft = getTrackDutiesLeft(game);
      const casesLeft = getTrackCasesLeft(game);
      const resolvedIds =
        game.career.casesYear === game.year ? (game.career.casesResolvedIds ?? []) : [];
      const pool = CAREER_CASES_BY_TRACK[trackId];
      const available = pool.filter((c) => !resolvedIds.includes(c.id));
      const displayCase =
        activeCase && activeCase.track === trackId && !resolvedIds.includes(activeCase.id)
          ? activeCase
          : null;
      const transfer = getAsnTransferStatus(game);
      const commandOffer = getCommandOffer(game);
      const cabinetOffer = getCabinetOffer(game);
      const isBumnActive = BUMN_CLUSTER_TRACKS.includes(trackId) || trackId === 'bumn';
      const promoCheck = checkBureaucracyPromotion(game);
      const isTopRank = promoCheck.isTopRank;

      const statusBars = [
        { label: 'Kepuasan Kerja', val: sat, color: sat >= 65 ? 'bg-[#4B9A52]' : sat >= 40 ? 'bg-[#E5A93B]' : 'bg-[#B83224]' },
        { label: `Kinerja / SKP (${skpPred.label})`, val: perf, color: perf >= 70 ? 'bg-[#2E5A88]' : perf >= 50 ? 'bg-[#E5A93B]' : 'bg-[#B83224]' },
        { label: 'Beban Kerja / Stres', val: stress, color: stress >= 75 ? 'bg-[#B83224]' : stress >= 50 ? 'bg-[#E5A93B]' : 'bg-[#4B9A52]' },
        { label: meta.reputationLabel, val: rep, color: 'bg-[#7A52A3]' },
      ];

      return (
        <div className="space-y-3">
          {/* Active Institution Header + Status Bars */}
          <div className="px-card p-4 sm:p-5 space-y-3.5 border-[#B83224]/50">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <BureaucracyIcon track={trackId} size={40} />
                <div className="min-w-0">
                  <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#B83224] dark:text-[#FFD06B]">
                    Instansi Aktif · {meta.shortLabel}
                  </div>
                  <h3 className="text-sm sm:text-base font-extrabold leading-snug">
                    {tr.labelId}
                  </h3>
                  <div className="text-xs font-bold text-[#3E2C1E] dark:text-[#F7F1E3] mt-0.5">
                    {tr.ranks[currentIdx]}
                  </div>
                  {game.career.commandAssignment && (
                    <div className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FFF3CF] dark:bg-[#3A2E1B] border border-[#E5A93B]/60 text-[10.5px] font-extrabold text-[#7D520F] dark:text-[#FFD06B]">
                      <Crown className="w-3 h-3 shrink-0" />
                      <span>
                        {game.career.commandAssignment}
                        {game.career.commandScope ? ` · ${game.career.commandScope}` : ''}
                      </span>
                    </div>
                  )}
                  <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 px-num">
                    Masa pangkat: {promoCheck.rankYears} thn · Pengabdian: {tenure} thn
                  </div>
                </div>
              </div>

              {!isTopRank && (
                <button
                  type="button"
                  disabled={!promoCheck.ok}
                  onClick={() => {
                    const res = promoteBureaucracy(game);
                    if (res.error) {
                      setNotice(res.error);
                      onSound?.('warn');
                    } else {
                      setNotice('Kenaikan pangkat berhasil!');
                      onUpdate(res.state, 'Promosi jabatan berhasil!');
                      onSound?.('good');
                    }
                  }}
                  className={`w-full sm:w-auto px-4 py-2 text-xs font-bold min-h-[44px] whitespace-nowrap cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                    promoCheck.ok
                      ? 'px-btn-gold'
                      : 'px-btn bg-[#EFE2C5] dark:bg-[#352C44] text-[#5A4331] dark:text-[#CFC3E0]'
                  }`}
                >
                  {promoCheck.ok ? 'Ajukan Naik Pangkat →' : 'Belum Memenuhi Syarat'}
                </button>
              )}
            </div>

            {!isTopRank && promoCheck.req && (
              <div className="px-bento-tile p-2.5 text-[11px] space-y-0.5">
                <div className="font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
                  Berikutnya: {promoCheck.nextRank}
                </div>
                {promoCheck.ok ? (
                  <div className="text-[#2F7536] dark:text-[#7BE082] font-semibold">
                    Siap naik pangkat.
                  </div>
                ) : (
                  <div className="text-[#8F2418] dark:text-[#FFD06B] leading-snug px-num">
                    Kurang: {promoCheck.missing.join(' · ')}
                  </div>
                )}
              </div>
            )}

            {/* 4 Compact Career Status Bars (2x2 on mobile to save screen height) */}
            <div className="grid grid-cols-2 gap-x-3 gap-y-2 pt-2 border-t border-[#3E2C1E]/12 dark:border-white/10">
              {statusBars.map((sb) => (
                <div key={sb.label} className="space-y-1 min-w-0">
                  <div className="flex items-center justify-between gap-1 text-[10.5px] sm:text-[11px] font-bold">
                    <span className="text-[#4A3525] dark:text-[#E3DAF0] truncate">{sb.label}</span>
                    <span className="px-num text-[#1C130C] dark:text-white shrink-0">{sb.val}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EFE2C5] dark:bg-[#352C44] overflow-hidden border border-[#3E2C1E]/15 dark:border-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${sb.color}`}
                      style={{ width: `${Math.max(0, Math.min(100, sb.val))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Jenjang Karir compact strip (semua jalur Hankam, Lembaga, ASN & BUMN buka di modal) */}
            <div className="border-t border-[#3E2C1E]/12 dark:border-white/10 pt-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] text-[#4A3525] dark:text-[#CFC3E0]">
                <strong className="text-[#1C130C] dark:text-white">Jenjang Karir {meta.shortLabel}:</strong>{' '}
                Posisi {currentIdx + 1} dari {tr.ranks.length}
              </div>
              <button
                type="button"
                onClick={() => {
                  setCareerLadderModalTrack(trackId);
                  onSound?.('click');
                }}
                className="px-btn px-3 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center gap-1.5 min-h-[34px] cursor-pointer"
              >
                <ListOrdered className="w-3.5 h-3.5 shrink-0" />
                <span>Lihat Jenjang</span>
              </button>
            </div>
          </div>

          {/* Mobile-first 3-tab Government Workspace: Misi · Kasus · Tugas */}
          {renderUnderlineSubNav(
            'Ruang Kerja Instansi',
            [
              { id: 'misi', label: 'Misi', icon: Sparkles },
              { id: 'kasus', label: 'Kasus', icon: Scale, badge: `${casesLeft}/2` },
              { id: 'tugas', label: 'Tugas', icon: ListOrdered, badge: `${dutiesLeft}/3` },
            ],
            govWorkTab,
            (id) => setGovWorkTab(id),
          )}

          {/* TAB 1: MISI KHUSUS INSTANSI + CEK BERKAS */}
          {govWorkTab === 'misi' && (
            <div className="space-y-3 px-tab-panel">
              {(() => {
                const govSpec = getGovMissionSpec(trackId);
                if (!govSpec) return null;
                return (
                  <ProfessionMissionPanel
                    game={game}
                    scope="government"
                    spec={govSpec}
                    titleLabel={meta.shortLabel}
                    dutiesLeft={dutiesLeft}
                    defaultOpen
                    onUpdate={onUpdate}
                    onSound={onSound}
                    onNotice={setNotice}
                  />
                );
              })()}
              <AgencyMissionPanel
                game={game}
                group={tr.group}
                agencyShortLabel={meta.shortLabel}
                dutiesLeft={dutiesLeft}
                dossierOnly
                onUpdate={onUpdate}
                onSound={onSound}
                onNotice={setNotice}
              />
            </div>
          )}

          {/* TAB 2: KASUS & DILEMA (Interactive Agency Case Dossier) */}
          {govWorkTab === 'kasus' && (
            <div className="px-tab-panel">
              <CareerCaseDossier
                agencyShortLabel={meta.shortLabel}
                legalBasis={meta.legalBasis}
                year={game.year}
                casesLeft={casesLeft}
                maxCasesPerYear={2}
                hasAvailableCases={available.length > 0}
                displayCase={displayCase}
                lastCaseResult={lastCaseResult}
                onOpenNext={() => {
                  const next = available[Math.floor(Math.random() * available.length)];
                  if (!next) return;
                  setActiveCase(next);
                  setLastCaseResult(null);
                  onSound?.('click');
                }}
                onCloseCase={() => {
                  setActiveCase(null);
                  onSound?.('click');
                }}
                onChoose={(caseItem, chItem) => {
                  const res = resolveCareerCase(game, caseItem.id, chItem.id);
                  if (res.error) {
                    setNotice(res.error);
                    onSound?.('warn');
                  } else {
                    const sum = res.summary ?? 'Keputusan tercatat.';
                    setActiveCase(null);
                    setLastCaseResult({ title: caseItem.title, summary: sum });
                    setNotice(`${caseItem.title}: ${sum}`);
                    onUpdate(res.state, `Kasus selesai: ${chItem.label}`);
                    onSound?.('good');
                  }
                }}
              />
            </div>
          )}

          {/* TAB 3: TUGAS RUTIN INSTANSI (3/tahun) */}
          {govWorkTab === 'tugas' && (
            <div className="px-tab-panel">
              <CareerDutiesDesk
                title={`Tugas Rutin ${meta.shortLabel}`}
                subtitle={meta.legalBasis}
                dutiesLeft={dutiesLeft}
                maxDutiesPerYear={3}
                accent="gov"
                duties={meta.duties.map((duty) => ({
                  id: duty.id,
                  label: duty.label,
                  desc: duty.desc,
                  effectHint: duty.effectHint,
                }))}
                restDuty={{
                  id: REST_DUTY_ITEM.id,
                  label: REST_DUTY_ITEM.label,
                  desc: REST_DUTY_ITEM.desc,
                  effectHint: REST_DUTY_ITEM.effectHint,
                }}
                onPerformDuty={(dutyId) => {
                  const duty = meta.duties.find((d) => d.id === dutyId);
                  if (!duty) return;
                  const res = performAgencyDuty(game, duty.id);
                  if (res.error) {
                    setNotice(res.error);
                    onSound?.('warn');
                  } else {
                    setNotice(`${duty.label}: ${res.summary}`);
                    onUpdate(res.state, `${duty.label} selesai!`);
                    onSound?.('good');
                  }
                }}
                onPerformRest={() => {
                  const res = performAgencyDuty(game, REST_DUTY_ITEM.id);
                  if (res.error) {
                    setNotice(res.error);
                    onSound?.('warn');
                  } else {
                    setNotice(`${REST_DUTY_ITEM.label}: ${res.summary}`);
                    onUpdate(res.state, 'Cuti selesai — stres berkurang!');
                    onSound?.('good');
                  }
                }}
              />
            </div>
          )}

          {/* Tawaran Penugasan Wilayah / Pimpinan (Kapolsek, Kapolres, Kapolda, Kapolri, Dandim, Pangdam, Kejari, Kajati, Kepala BINDA, Dirut BUMN, dll.) */}
          {commandOffer && (
            <div className="px-card p-4 border-[#E5A93B] bg-[#FFF8E3] dark:bg-[#3A2E1B] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <PixelIconBox bg="#FBE7B5" size={38}>
                  <ShieldCheck className="w-5 h-5 text-[#9E6B15]" />
                </PixelIconBox>
                <div className="min-w-0">
                  <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#9E6B15] dark:text-[#FFD06B]">
                    Tawaran Jabatan · {commandOffer.scope}
                  </div>
                  <div className="text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug">
                    {commandOffer.title}
                  </div>
                  <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] px-num">
                    Tunjangan +{formatRp(commandOffer.salaryBonus)}/thn · Reputasi &amp; kepuasan naik
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const res = acceptCommandOffer(game);
                  if (res.error) {
                    setNotice(res.error);
                    onSound?.('warn');
                  } else {
                    setNotice(`Dilantik sebagai ${commandOffer.title}!`);
                    onUpdate(res.state, `Pelantikan: ${commandOffer.title}!`);
                    onSound?.('levelup');
                  }
                }}
                className="px-btn-gold px-4 py-2 text-xs font-extrabold whitespace-nowrap min-h-[40px] cursor-pointer shrink-0"
              >
                Terima Pelantikan →
              </button>
            </div>
          )}

          {/* Tawaran Presiden: Ditarik Masuk Kabinet (Menteri) dari Lembaga, ASN, BUMN, TNI, Polri */}
          {cabinetOffer && (
            <div
              className={`px-card p-4 space-y-2.5 ${
                cabinetOffer.eligible
                  ? 'border-[#B83224] bg-[#FCE4DF]/75 dark:bg-[#3A2226]'
                  : 'bg-[#FFFDF7] dark:bg-[#272133]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <PixelIconBox bg={cabinetOffer.eligible ? '#FBE7B5' : '#EDE4F7'} size={36}>
                    <Crown className={`w-4 h-4 ${cabinetOffer.eligible ? 'text-[#B83224]' : 'text-[#5B3E8C]'}`} />
                  </PixelIconBox>
                  <div className="min-w-0">
                    <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#B83224] dark:text-[#FFD06B]">
                      {cabinetOffer.eligible ? 'Panggilan Istana · Tawaran Aktif' : 'Jalur Ditarik Jadi Menteri'}
                    </div>
                    <div className="text-xs sm:text-sm font-extrabold leading-snug">
                      {cabinetOffer.ministryTitle}
                    </div>
                    <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] leading-snug">
                      {cabinetOffer.eligible
                        ? `Presiden menarik Anda dari ${cabinetOffer.sourceLabel} untuk mengisi kursi Kabinet!`
                        : `Syarat belum terpenuhi: ${cabinetOffer.missing.join(' · ')}`}
                    </div>
                  </div>
                </div>
                {cabinetOffer.eligible && (
                  <button
                    type="button"
                    onClick={() => {
                      const res = acceptCabinetOffer(game);
                      if (res.error) {
                        setNotice(res.error);
                        onSound?.('warn');
                      } else {
                        setNotice(`Dilantik menjadi ${cabinetOffer.ministryTitle}! Cek menu Politik → Istana.`);
                        onUpdate(res.state, `Resmi jadi ${cabinetOffer.ministryTitle}!`);
                        onSound?.('fanfare');
                      }
                    }}
                    className="px-btn-primary px-4 py-2 text-xs font-extrabold whitespace-nowrap min-h-[40px] cursor-pointer shrink-0"
                  >
                    Terima Kursi Menteri →
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Real Indonesian Mutasi ASN (UU No. 20/2023), BUMN Rotation & Resignation */}
          <div className="px-card p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <div className="text-xs sm:text-sm font-extrabold flex items-center gap-1.5">
                  <ArrowRightLeft className="w-4 h-4 text-[#2E5A88] dark:text-[#8EC5F0] shrink-0" />
                  <span>{transfer.isPns ? 'Mutasi ASN' : 'Pindah / Mundur'}</span>
                </div>
              </div>
            </div>

            {transfer.isPns && (
              <div className="space-y-2">
                <div className="grid grid-cols-3 gap-1.5 text-[10.5px] font-bold px-num">
                  <div
                    className={`p-2 rounded-lg border text-center ${
                      transfer.currentTenure >= transfer.minTenure
                        ? 'bg-[#E6F4E8] dark:bg-[#1E3524] border-[#4B9A52] text-[#1E5623] dark:text-[#8BE092]'
                        : 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#E5A93B] text-[#7D520F] dark:text-[#FFD06B]'
                    }`}
                  >
                    Masa Kerja: {transfer.currentTenure}/{transfer.minTenure} thn
                  </div>
                  <div
                    className={`p-2 rounded-lg border text-center ${
                      transfer.currentSkp >= transfer.minSkp
                        ? 'bg-[#E6F4E8] dark:bg-[#1E3524] border-[#4B9A52] text-[#1E5623] dark:text-[#8BE092]'
                        : 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#E5A93B] text-[#7D520F] dark:text-[#FFD06B]'
                    }`}
                  >
                    SKP: {transfer.currentSkp}/{transfer.minSkp}
                  </div>
                  <div
                    className={`p-2 rounded-lg border text-center ${
                      transfer.currentIntegrity >= transfer.minIntegrity
                        ? 'bg-[#E6F4E8] dark:bg-[#1E3524] border-[#4B9A52] text-[#1E5623] dark:text-[#8BE092]'
                        : 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224] text-[#9E2B1E] dark:text-[#FF8A7A]'
                    }`}
                  >
                    Integritas: {transfer.currentIntegrity}/{transfer.minIntegrity}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setShowMutasiPanel((v) => !v)}
                  className="px-btn w-full py-2 px-3 text-xs font-bold bg-[#DCECF9]/80 dark:bg-[#1E2B3A] text-[#23486E] dark:text-[#8EC5F0] inline-flex items-center justify-between min-h-[40px] cursor-pointer"
                >
                  <span>Ajukan Mutasi Instansi PNS</span>
                  {showMutasiPanel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showMutasiPanel && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {PNS_TRANSFERABLE_TRACKS.filter((tid) => tid !== trackId).map((targetId) => {
                      const target = BUREAUCRACY_TRACKS[targetId];
                      const targetElig = checkBureaucracyEligibility(game, targetId);
                      const disabled = !transfer.eligible || !targetElig.ok;
                      return (
                        <button
                          key={targetId}
                          type="button"
                          disabled={disabled}
                          onClick={() => {
                            const res = transferAsnAgency(game, targetId);
                            if (res.error) {
                              setNotice(res.error);
                              onSound?.('warn');
                            } else {
                              setShowMutasiPanel(false);
                              setNotice(`SK Mutasi BKN terbit! Pindah ke ${target.labelId}.`);
                              onUpdate(res.state, `Mutasi ke ${target.labelId} berhasil!`);
                              onSound?.('levelup');
                            }
                          }}
                          className="px-btn p-2.5 text-left bg-[#FFFBF0] dark:bg-[#2B2536] hover:bg-[#DCF2DC]/60 disabled:opacity-55 cursor-pointer space-y-0.5"
                        >
                          <div className="text-xs font-extrabold">{target.labelId}</div>
                          <div className="text-[10.5px] text-[#5A4331] dark:text-[#CFC3E0]">
                            {!transfer.eligible
                              ? 'Syarat mutasi belum terpenuhi'
                              : !targetElig.ok
                                ? `Syarat: ${targetElig.reasons.slice(0, 2).join(', ')}`
                                : 'Klik untuk terbitkan Pertek BKN & pindah'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {isBumnActive && (
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setShowMutasiPanel((v) => !v)}
                  className="px-btn w-full py-2 px-3 text-xs font-bold bg-[#DCECF9]/80 dark:bg-[#1E2B3A] text-[#23486E] dark:text-[#8EC5F0] inline-flex items-center justify-between min-h-[40px] cursor-pointer"
                >
                  <span>Rotasi / Pro-Hire Klaster BUMN (Min. 2 thn · Kinerja ≥70 · Jar. ≥40)</span>
                  {showMutasiPanel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {showMutasiPanel && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {BUMN_CLUSTER_TRACKS.filter((tid) => tid !== trackId).map((targetId) => {
                      const target = BUREAUCRACY_TRACKS[targetId];
                      const canRotate = tenure >= 2 && perf >= 70 && game.stats.jaringan >= 40;
                      return (
                        <button
                          key={targetId}
                          type="button"
                          disabled={!canRotate}
                          onClick={() => {
                            const res = transferBumnCluster(game, targetId);
                            if (res.error) {
                              setNotice(res.error);
                              onSound?.('warn');
                            } else {
                              setShowMutasiPanel(false);
                              setNotice(`Berhasil rotasi ke ${target.labelId}!`);
                              onUpdate(res.state, `Rotasi ke ${target.labelId} berhasil!`);
                              onSound?.('levelup');
                            }
                          }}
                          className="px-btn p-2.5 text-left bg-[#FFFBF0] dark:bg-[#2B2536] hover:bg-[#DCF2DC]/60 disabled:opacity-55 cursor-pointer space-y-0.5"
                        >
                          <div className="text-xs font-extrabold">{target.labelId}</div>
                          <div className="text-[10.5px] text-[#5A4331] dark:text-[#CFC3E0]">
                            {canRotate ? 'Klik untuk rotasi eksekutif (+5% gaji)' : 'Belum memenuhi syarat rotasi'}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-[#3E2C1E]/12 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
              {!confirmResign ? (
                <button
                  type="button"
                  onClick={() => setConfirmResign(true)}
                  className="px-btn px-3.5 py-2 text-xs font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] inline-flex items-center gap-1.5 min-h-[38px] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Mengundurkan Diri dari {meta.shortLabel}</span>
                </button>
              ) : (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-[#9E2B1E] dark:text-[#FF8A7A]">
                    Yakin mundur dari {meta.shortLabel}?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmResign(false);
                      onUpdate(resignFromBureaucracy(game), `Resmi mundur dari ${meta.shortLabel}.`);
                      setNotice('Anda telah mengundurkan diri dan kini bebas memilih jalur baru.');
                      onSound?.('gavel');
                    }}
                    className="px-btn-primary px-3 py-1.5 text-xs font-bold min-h-[36px] cursor-pointer"
                  >
                    Ya, Mundur
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResign(false)}
                    className="px-btn px-3 py-1.5 text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[36px] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="px-card p-4 space-y-3">
        <div className="pb-2 border-b border-[#3E2C1E]/12 dark:border-white/10">
          <h3 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white">{title}</h3>
          {desc && <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2] mt-0.5">{desc}</p>}
        </div>

        <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/10">
          {trackIds.map((tid) => {
            const tr = BUREAUCRACY_TRACKS[tid];
            const active = game.career.bureaucracyTrack === tid;
            const currentIdx = active ? game.career.bureaucracyRankIndex : -1;
            const elig = checkBureaucracyEligibility(game, tid);
            const blocked = !active && (isMinor || !elig.ok || Boolean(tr.legacyOnly));
            return (
              <div
                key={tid}
                className={`py-3 first:pt-1 last:pb-0.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                  active ? 'bg-[#FFF5DC]/55 dark:bg-[#3A2B18]/45 -mx-4 px-4' : ''
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <BureaucracyIcon track={tid} size={32} />
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-sm font-extrabold leading-snug text-[#1C130C] dark:text-white">
                      {tr.labelId}
                    </div>
                    <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] leading-snug">
                      {active ? (
                        <span className="font-bold text-[#B83224] dark:text-[#FFD06B]">
                          Aktif · {tr.ranks[currentIdx]}
                        </span>
                      ) : (
                        <>
                          <span
                            className={`font-bold ${
                              elig.ok
                                ? 'text-[#2F7536] dark:text-[#7CE085]'
                                : 'text-[#B83224] dark:text-[#FF9E8E]'
                            }`}
                          >
                            {elig.ok ? 'Siap daftar' : `Kurang: ${elig.reasons.slice(0, 2).join(', ')}`}
                          </span>
                          {' · '}
                          <span>{tr.reqs.summary}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-10 sm:pl-0 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setCareerLadderModalTrack(tid);
                      onSound?.('click');
                    }}
                    className="px-btn px-3 py-2 text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center justify-center gap-1 min-h-[38px] whitespace-nowrap cursor-pointer"
                  >
                    <ListOrdered className="w-3.5 h-3.5 shrink-0" />
                    <span>Jenjang</span>
                  </button>

                  <button
                    type="button"
                    disabled={blocked}
                    onClick={() => {
                      const res = enterBureaucracyTrack(game, tid);
                      if (res.error) {
                        setNotice(res.error);
                        onSound?.('warn');
                      } else {
                        setNotice(`Masuk ${tr.labelId}.`);
                        onUpdate(res.state, `Masuk ${tr.labelId}.`);
                        onSound?.('good');
                      }
                    }}
                    className={`px-4 py-2 text-xs font-bold min-h-[38px] min-w-[84px] cursor-pointer disabled:opacity-55 ${
                      active
                        ? 'px-btn bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2F7536] dark:text-[#7BE082]'
                        : 'px-btn-primary'
                    }`}
                  >
                    {active ? 'Aktif' : isMinor ? '18+' : !elig.ok ? 'Terkunci' : 'Daftar'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">

      {/* Unified 2-Level Career Navigation */}
      <div className="space-y-1.5">
        <PrimaryTabBar
          sticky
          ariaLabel="Submenu Karier"
          activeId={activePrimary}
          items={primaryTabs.map((item) => ({
            id: item.id,
            label: item.label,
            icon: item.icon,
            badge: item.badge,
          }))}
          onSelect={(id) => {
            const found = primaryTabs.find((t) => t.id === id);
            if (!found) return;
            setSub(found.target);
            setNotice(null);
            onSound?.('click');
          }}
        />

        {isStateSub && !activeTrack && (
          <UnderlineSubTabBar
            ariaLabel="Submenu Sektor Pemerintah"
            activeId={sub}
            items={stateSubTabs.map((st) => ({
              id: st.id,
              label: st.label,
              icon: st.icon,
            }))}
            onSelect={(id) => {
              setSub(id);
              setNotice(null);
              onSound?.('click');
            }}
          />
        )}
      </div>

      {notice && (
        <div className="px-card px-4 py-3 text-xs font-bold border-[#E5A93B] bg-[#FFF3CF] dark:bg-[#3A2E1B]">
          {notice}
        </div>
      )}

      {/* Compact Legal / Audit / KPK Alert Strip (only shown when risk is elevated) */}
      {(() => {
        const legal = getLegalRiskStatus(game);
        if (legal.level === 'aman') return null;
        const isHigh = legal.level === 'tinggi';
        return (
          <div
            className={`px-card overflow-hidden border-2 ${
              isHigh
                ? 'border-[#B83224] bg-[#FCE4DF] dark:bg-[#3A2226]'
                : 'border-[#E5A93B] bg-[#FFF3CF] dark:bg-[#3A2E1B]'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setShowLegalDefensePanel((v) => !v);
                onSound?.('click');
              }}
              className="w-full px-3.5 py-2.5 min-h-[48px] flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 ${
                    isHigh ? 'text-[#B83224] dark:text-[#FF8A7A]' : 'text-[#A66A08] dark:text-[#FFD06B]'
                  }`}
                />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold leading-tight">
                    Risiko Hukum: {legal.label}
                  </div>
                  <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">
                    Indeks KPK {legal.ottRisk}
                    {legal.dirtyFunds > 0 ? ` · Dana tak resmi ${formatRp(legal.dirtyFunds)}` : ''}
                    {legal.lowComplianceBiz.length > 0 ? ` · ${legal.lowComplianceBiz.length} usaha rawan pajak` : ''}
                  </div>
                </div>
              </div>
              {showLegalDefensePanel ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </button>
            {showLegalDefensePanel && (
              <div className="px-3.5 pb-3 pt-1 border-t border-black/10 dark:border-white/10 space-y-2">
                <p className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] leading-snug">
                  Kendalikan risiko sebelum terkena audit BPK, denda pajak, atau OTT KPK.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const res = hireLegalDefense(game);
                      if (res.error) {
                        setNotice(res.error);
                        onSound?.('warn');
                      } else {
                        onUpdate(res.state, 'Tim kuasa hukum aktif mendampingi.');
                        setNotice('Kuasa hukum disewa. Risiko audit & KPK turun -18.');
                        onSound?.('good');
                      }
                    }}
                    className="px-btn px-3 py-2 text-xs font-bold bg-[#FFFDF7] dark:bg-[#272133] min-h-[42px] cursor-pointer"
                  >
                    Sewa Pengacara ({formatRp(legal.defenseCost)})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = payVoluntarySettlement(game);
                      if (res.error) {
                        setNotice(res.error);
                        onSound?.('warn');
                      } else {
                        onUpdate(res.state, 'Klarifikasi sukarela & pengembalian selesai.');
                        setNotice('Temuan diklarifikasi & dana tak resmi dibersihkan (+4 Integritas).');
                        onSound?.('good');
                      }
                    }}
                    className="px-btn-primary px-3 py-2 text-xs font-bold min-h-[42px] cursor-pointer"
                  >
                    Klarifikasi & Denda ({formatRp(legal.settlementCost)})
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {isMinor && sub !== 'pendidikan' && (
        <div className="px-card px-3.5 py-2.5 bg-[#FFF3CF] dark:bg-[#3A2E1B] flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
            Masih di rumah orang tua · Fokus sekolah
          </span>
          <span className="text-[11px] font-bold text-[#B83224] dark:text-[#FFD06B] shrink-0">
            Buka 18 thn
          </span>
        </div>
      )}

      {/* SUB 1: PENDIDIKAN */}
      {sub === 'pendidikan' &&
        (isMinor ? (
          <ChildhoodSchoolFriendsTab
            game={game}
            onUpdate={onUpdate}
            onSound={(k) => onSound?.(k)}
          />
        ) : (
          <EducationTab
            game={game}
            language={language}
            onUpdate={onUpdate}
            onAdvanceYear={onAdvanceYear ?? (() => {})}
            onGoToEvents={onGoToEvents ?? (() => {})}
          />
        ))}

      {/* SUB 2: PEKERJAAN UMUM & KERJA SAMPINGAN */}
      {sub === 'pekerjaan' && (() => {
        const isInCollege =
          game.education.currentLevel === 'Universitas' ||
          game.education.currentLevel === 'S2' ||
          game.education.currentLevel === 'S3';
        const playerMajorObj = game.education.majorId
          ? MAJORS.find((m) => m.id === game.education.majorId) ?? null
          : null;
        const playerEduLabel = getPlayerEduLabel(game);
        const officeJobsAll = JOB_CATALOG.filter((j) => j.category === 'kantoran');
        const generalJobs = JOB_CATALOG.filter((j) => j.category === 'umum');
        const matchingOfficeJobs = officeJobsAll.filter((j) => checkJobEligibility(game, j).majorMatches);
        const visibleOfficeJobs =
          jobView === 'cocok'
            ? matchingOfficeJobs.length > 0
              ? matchingOfficeJobs
              : officeJobsAll
            : officeJobsAll;
        const blockedByBureaucracy = Boolean(
          game.career.bureaucracyTrack && !game.career.resignedFromRestrictedRole,
        );
        const activeSideJob = game.career.sideJobId
          ? COLLEGE_SIDE_JOBS.find((j) => j.id === game.career.sideJobId) ?? null
          : null;
        const sideJobBlockedByRole = Boolean(
          game.career.bureaucracyTrack || game.career.politicalLevel >= 3,
        );

        const sideJobSection = (
          <div className="px-card p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-[#E5A93B] shrink-0" />
                <div className="min-w-0">
                  <h3 className="text-sm sm:text-base font-extrabold">
                    {isInCollege ? 'Sampingan Mahasiswa' : 'Kerja Sampingan'}
                  </h3>
                </div>
              </div>
              {activeSideJob && (
                <button
                  type="button"
                  onClick={() => {
                    onUpdate(quitSideJob(game), `Berhenti dari ${activeSideJob.nameId}.`);
                    setNotice(`Berhenti dari ${activeSideJob.nameId}.`);
                    onSound?.('click');
                  }}
                  className="px-btn px-3 py-1.5 text-xs font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#B83224] dark:text-[#FF9E8E] min-h-[38px] whitespace-nowrap cursor-pointer"
                >
                  Berhenti ({activeSideJob.nameId})
                </button>
              )}
            </div>

            {sideJobBlockedByRole && (
              <div className="text-xs text-[#8F2418] dark:text-[#FFD06B] bg-[#FCE4DF] dark:bg-[#3A2226] border border-[#B83224]/40 rounded-lg px-3 py-2">
                Tidak tersedia saat aktif sebagai aparatur negara (Hankam, Lembaga, ASN, atau BUMN) atau pejabat publik.
              </div>
            )}

            {activeSideJob && !sideJobBlockedByRole && (() => {
              const sideSpec = getSideJobMissionSpec(activeSideJob.id);
              if (!sideSpec) return null;
              return (
                <ProfessionMissionPanel
                  game={game}
                  scope="side"
                  spec={sideSpec}
                  titleLabel={activeSideJob.nameId}
                  onUpdate={onUpdate}
                  onSound={onSound}
                  onNotice={setNotice}
                />
              );
            })()}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {COLLEGE_SIDE_JOBS.map((job) => {
                const active = game.career.sideJobId === job.id;
                const collegeLocked = Boolean(job.collegeOnly && !isInCollege);
                const disabled = isMinor || sideJobBlockedByRole || collegeLocked || active;
                return (
                  <div
                    key={job.id}
                    className={`px-card-flat p-3.5 flex flex-col justify-between gap-2.5 ${
                      active ? 'bg-[#DCF2DC]/60 dark:bg-[#1E3325] border-[#2F7536]' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs sm:text-sm font-extrabold leading-snug">{job.nameId}</div>
                        {active && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-[#2F7536] text-white shrink-0">
                            Aktif
                          </span>
                        )}
                      </div>
                      <div className="px-num text-xs font-bold text-[#2F7536] dark:text-[#7BE082] mt-1">
                        +{formatRp(job.salary)}/thn
                      </div>
                      <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                        {job.bonusLabel}
                      </div>
                      <div className="text-[11px] font-bold text-[#9E6B15] dark:text-[#F0B94E] mt-1">
                        {job.reqNote}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        const res = takeSideJob(game, job.id);
                        if (res.error) {
                          setNotice(res.error);
                          onSound?.('warn');
                        } else {
                          onUpdate(res.state, `Ambil kerja sampingan: ${job.nameId}.`);
                          setNotice(`Aktif bekerja sampingan sebagai ${job.nameId} (+${formatRp(job.salary)}/thn).`);
                          onSound?.('good');
                        }
                      }}
                      className={`px-btn w-full py-2 text-xs font-bold min-h-[38px] cursor-pointer disabled:opacity-55 ${
                        active ? 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2F7536] dark:text-[#7BE082]' : 'px-btn-primary'
                      }`}
                    >
                      {active ? 'Sedang Dijalani' : collegeLocked ? 'Khusus Mahasiswa' : 'Ambil Sampingan'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        );

        const activePrivateJob =
          !game.career.bureaucracyTrack && game.career.workJobId
            ? JOB_CATALOG.find((j) => j.id === game.career.workJobId) ?? null
            : null;
        const privRankIdx = game.career.privateRankIndex ?? 0;
        const privRankCfg = PRIVATE_CAREER_RANKS[privRankIdx] ?? PRIVATE_CAREER_RANKS[0];
        const nextPrivRank = PRIVATE_CAREER_RANKS[privRankIdx + 1] ?? null;
        const privTenure = game.career.tenureYears ?? game.career.yearsInJob ?? 0;
        const privSat = game.career.jobSatisfaction ?? 58;
        const privPerf = game.career.jobPerformance ?? 48;
        const privStress = game.career.workStress ?? 22;
        const privLoyalty = game.career.loyaltyScore ?? 45;
        const privDutiesLeft = getTrackDutiesLeft(game);
        const privKpiPred = getPrivateKpiPredicate(privPerf);
        const privContract = game.career.contractType ?? 'PKWT';
        const estThr = Math.round(game.career.workSalary / 12);

        const effectiveJobSub: 'keahlian' | 'umum' | 'sampingan' | 'slip' =
          isMinor && jobSubTab === 'slip' ? 'umum' : jobSubTab;

        return (
          <div className="space-y-3">
            {/* Focused Active Private Job Workspace */}
            {activePrivateJob && (
              <div className="px-card p-3.5 sm:p-4 space-y-3">
                <div className="flex items-start justify-between gap-2.5 border-b-2 border-[#EFE2C5] dark:border-[#362E44] pb-2.5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-sm sm:text-base font-extrabold leading-tight">
                        {game.career.workTitle}
                      </h3>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                          privContract === 'PKWTT'
                            ? 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2F7536] dark:text-[#7BE082]'
                            : 'bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#8F5F0D] dark:text-[#FFD06B]'
                        }`}
                      >
                        {privContract === 'PKWTT' ? 'Tetap (PKWTT)' : 'Kontrak (PKWT)'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                      {privRankCfg.label} · {privTenure} thn · Est. THR <strong className="px-num">{formatRp(estThr)}</strong> · BPJS aktif
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="px-num text-xs sm:text-sm font-extrabold text-[#2F7536] dark:text-[#7BE082]">
                      {formatRp(game.career.workSalary)}
                    </div>
                    <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">/ tahun</div>
                  </div>
                </div>

                {/* 4 Status Bars */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2">
                  {[
                    { label: 'Kepuasan Kerja', val: privSat, color: privSat >= 65 ? 'bg-[#4B9A52]' : privSat >= 40 ? 'bg-[#E5A93B]' : 'bg-[#B83224]' },
                    { label: `Kinerja / KPI (${privKpiPred.label})`, val: privPerf, color: privPerf >= 70 ? 'bg-[#2E5A88]' : privPerf >= 50 ? 'bg-[#E5A93B]' : 'bg-[#B83224]' },
                    { label: 'Beban Kerja / Stres', val: privStress, color: privStress >= 75 ? 'bg-[#B83224]' : privStress >= 50 ? 'bg-[#E5A93B]' : 'bg-[#4B9A52]' },
                    { label: 'Loyalitas Perusahaan', val: privLoyalty, color: 'bg-[#7A52A3]' },
                  ].map((bar) => (
                    <div key={bar.label} className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-bold">
                        <span>{bar.label}</span>
                        <span className="px-num">{bar.val}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#EFE2C5] dark:bg-[#362E44] overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${bar.color}`} style={{ width: `${bar.val}%` }} />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Jenjang Karir & Promosi */}
                <div className="px-card-flat p-2.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold">
                      Jenjang: {privRankCfg.label} ({privRankIdx + 1}/{PRIVATE_CAREER_RANKS.length})
                    </div>
                    <div className="text-[10px] text-[#5A4331] dark:text-[#D2C7E2]">
                      {nextPrivRank
                        ? `Target ${nextPrivRank.label}: ${nextPrivRank.minYears} thn · KPI ≥${nextPrivRank.minPerf} · Cerdas ≥${nextPrivRank.minSmart} · Jaringan ≥${nextPrivRank.minNet}`
                        : 'Sudah berada di puncak jenjang perusahaan.'}
                    </div>
                  </div>
                  {nextPrivRank && (
                    <button
                      type="button"
                      onClick={() => {
                        const res = promotePrivateJob(game);
                        if (res.error) {
                          setNotice(res.error);
                          onSound?.('warn');
                        } else {
                          onUpdate(res.state, `Promosi menjadi ${res.nextTitle}!`);
                          setNotice(`Selamat! Naik jabatan menjadi ${res.nextTitle}.`);
                          onSound?.('fanfare');
                        }
                      }}
                      className="px-btn-primary px-3 py-1.5 text-[11px] font-bold min-h-[38px] whitespace-nowrap cursor-pointer"
                    >
                      Ajukan Promosi
                    </button>
                  )}
                </div>

                {/* Unified Private Job Workspace Tabs: Misi · Tugas */}
                {(() => {
                  const jobSpec = getJobMissionSpec(activePrivateJob.id);
                  const effectivePrivTab: 'misi' | 'tugas' = jobSpec ? privWorkTab : 'tugas';
                  return (
                    <div className="space-y-3 pt-1">
                      {jobSpec &&
                        renderUnderlineSubNav(
                          'Ruang Kerja Profesi',
                          [
                            { id: 'misi', label: 'Misi Shift', icon: Briefcase },
                            { id: 'tugas', label: 'Tugas Kerja', icon: ListOrdered, badge: `${privDutiesLeft}/3` },
                          ],
                          effectivePrivTab,
                          (id) => setPrivWorkTab(id),
                        )}

                      {effectivePrivTab === 'misi' && jobSpec && (
                        <div className="px-tab-panel">
                          <ProfessionMissionPanel
                            game={game}
                            scope="private"
                            spec={jobSpec}
                            titleLabel={activePrivateJob.nameId}
                            dutiesLeft={privDutiesLeft}
                            defaultOpen
                            onUpdate={onUpdate}
                            onSound={onSound}
                            onNotice={setNotice}
                          />
                        </div>
                      )}

                      {effectivePrivTab === 'tugas' && (
                        <div className="px-tab-panel">
                          <CareerDutiesDesk
                            title="Tugas Kerja Tahunan"
                            subtitle={`${privContract === 'PKWTT' ? 'Tetap (PKWTT)' : 'Kontrak (PKWT)'} · ${privRankCfg.label}`}
                            dutiesLeft={privDutiesLeft}
                            maxDutiesPerYear={3}
                            accent="private"
                            duties={PRIVATE_DUTIES.map((d) => ({
                              id: d.id,
                              label: d.label,
                              effectHint: d.shortTag,
                              costLabel: d.cost > 0 ? `-${formatRp(d.cost)}` : undefined,
                            }))}
                            restDuty={{
                              id: PRIVATE_LEAVE_DUTY.id,
                              label: PRIVATE_LEAVE_DUTY.label,
                              desc: 'Pulihkan kesehatan dan kurangi stres kerja.',
                              effectHint: PRIVATE_LEAVE_DUTY.shortTag,
                            }}
                            onPerformDuty={(dutyId) => {
                              const res = performPrivateDuty(game, dutyId);
                              if (res.error) {
                                setNotice(res.error);
                                onSound?.('warn');
                              } else {
                                onUpdate(res.state, res.summary);
                                setNotice(res.summary ?? 'Aktivitas kerja selesai.');
                                onSound?.('good');
                              }
                            }}
                            onPerformRest={() => {
                              const res = performPrivateDuty(game, PRIVATE_LEAVE_DUTY.id);
                              if (res.error) {
                                setNotice(res.error);
                                onSound?.('warn');
                              } else {
                                onUpdate(res.state, res.summary);
                                setNotice(res.summary ?? 'Cuti tahunan diambil.');
                                onSound?.('good');
                              }
                            }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Compact Bottom Controls: Toggle Browse Jobs & Resign */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EFE2C5] dark:border-[#362E44]">
                  <button
                    type="button"
                    onClick={() => {
                      setShowBrowseJobs((v) => !v);
                      onSound?.('click');
                    }}
                    className="px-btn px-3 py-1.5 text-[11px] font-bold bg-[#FFFDF7] dark:bg-[#272133] min-h-[38px] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                    {showBrowseJobs ? 'Tutup Lowongan' : 'Lowongan & Slip Gaji'}
                  </button>
                  {confirmPrivateResign ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onUpdate(resignPrivateJob(game), 'Resmi resign dari pekerjaan.');
                          setConfirmPrivateResign(false);
                          setShowBrowseJobs(true);
                          setNotice('Berhasil resign dari pekerjaan sebelumnya.');
                          onSound?.('click');
                        }}
                        className="px-btn px-3 py-1.5 text-[11px] font-bold bg-[#B83224] text-white min-h-[38px] cursor-pointer"
                      >
                        Ya, Resign
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmPrivateResign(false)}
                        className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#FFFDF7] dark:bg-[#272133] min-h-[38px] cursor-pointer"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmPrivateResign(true)}
                      className="px-btn px-3 py-1.5 text-[11px] font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#B83224] dark:text-[#FF8A7A] min-h-[38px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Resign
                    </button>
                  )}
                </div>
              </div>
            )}

            {(!activePrivateJob || showBrowseJobs) && (
            <>
            {renderUnderlineSubNav(
              'Submenu Kerja',
              [
                { id: 'keahlian', label: 'Keahlian', icon: GraduationCap, badge: matchingOfficeJobs.length > 0 ? matchingOfficeJobs.length : undefined },
                { id: 'umum', label: 'Umum', icon: Briefcase, badge: generalJobs.length },
                { id: 'sampingan', label: 'Sampingan', icon: Hammer },
                ...(!isMinor ? [{ id: 'slip' as const, label: 'Slip Gaji', icon: Receipt }] : []),
              ],
              effectiveJobSub,
              (id) => setJobSubTab(id),
            )}

            {/* Slip Gaji Tahunan RI */}
            {!isMinor && effectiveJobSub === 'slip' && (
              <div className="px-card p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#EFE2C5] dark:border-[#362E44] pb-2.5">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-[#2F7536] dark:text-[#7BE082]" />
                    <h3 className="text-sm font-extrabold">Slip Gaji Tahunan RI (BPJS & PPh 21)</h3>
                  </div>
                  <span className="text-xs font-bold text-[#4A3525] dark:text-[#E3DAF0]">
                    {w.vsUmpLabel}
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                  <div className="px-card-flat p-2.5">
                    <div className="text-[#4A3525] dark:text-[#E3DAF0]">Gaji Kotor</div>
                    <div className="px-num text-sm font-extrabold mt-0.5">{formatRp(w.grossSalary)}</div>
                  </div>
                  <div className="px-card-flat p-2.5">
                    <div className="text-[#4A3525] dark:text-[#E3DAF0]">BPJS Kes. (1%)</div>
                    <div className="px-num text-sm font-bold text-[#B83224] dark:text-[#FF8A7A] mt-0.5">
                      -{formatRp(w.bpjsKes)}
                    </div>
                  </div>
                  <div className="px-card-flat p-2.5">
                    <div className="text-[#4A3525] dark:text-[#E3DAF0]">BPJS TK (3%)</div>
                    <div className="px-num text-sm font-bold text-[#B83224] dark:text-[#FF8A7A] mt-0.5">
                      -{formatRp(w.bpjsTk)}
                    </div>
                  </div>
                  <div className="px-card-flat p-2.5">
                    <div className="text-[#4A3525] dark:text-[#E3DAF0]">PPh 21</div>
                    <div className="px-num text-sm font-bold text-[#B83224] dark:text-[#FF8A7A] mt-0.5">
                      -{formatRp(w.pph21)}
                    </div>
                  </div>
                  <div className="px-card-flat p-2.5 col-span-2 sm:col-span-1 bg-[#DCF2DC]/60 dark:bg-[#1E3325]">
                    <div className="text-[#2F7536] dark:text-[#7BE082] font-bold">Gaji Bersih</div>
                    <div className="px-num text-sm font-extrabold text-[#2F7536] dark:text-[#7BE082] mt-0.5">
                      {formatRp(w.netSalary)}
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">
                  Acuan UMP {provInfo.capital} ({game.provinceName}): <strong className="px-num">Rp {provInfo.umpJutaPerTahun} jt/thn</strong>. PTKP otomatis menyesuaikan status nikah & jumlah anak.
                  {activeSideJob && (
                    <span> · Termasuk kerja sampingan: <strong>{activeSideJob.nameId}</strong> (+{formatRp(activeSideJob.salary)}/thn).</span>
                  )}
                </p>
              </div>
            )}

            {/* Kerja Sampingan / Mahasiswa */}
            {effectiveJobSub === 'sampingan' && sideJobSection}

            {/* Pekerjaan Kantoran & Profesi Sesuai Pendidikan & Jurusan */}
            {effectiveJobSub === 'keahlian' && (
            <div className="px-card p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-[#5B3E8C] dark:text-[#C4A8F0] shrink-0" />
                    <h3 className="text-sm sm:text-base font-extrabold">
                      Kerja Keahlian
                    </h3>
                  </div>
                  <p className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                    {playerEduLabel}
                    {playerMajorObj ? <> · {playerMajorObj.nameId}</> : null}
                  </p>
                </div>
                <div className="flex gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setJobView('cocok');
                      onSound?.('click');
                    }}
                    className={`px-btn px-3 py-1.5 text-[11px] font-bold min-h-[36px] cursor-pointer ${
                      jobView === 'cocok'
                        ? 'bg-[#5B3E8C] text-white'
                        : 'bg-[#FFFDF7] dark:bg-[#272133] text-[#1C130C] dark:text-white'
                    }`}
                  >
                    Cocok Jurusan ({matchingOfficeJobs.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setJobView('semua');
                      onSound?.('click');
                    }}
                    className={`px-btn px-3 py-1.5 text-[11px] font-bold min-h-[36px] cursor-pointer ${
                      jobView === 'semua'
                        ? 'bg-[#5B3E8C] text-white'
                        : 'bg-[#FFFDF7] dark:bg-[#272133] text-[#1C130C] dark:text-white'
                    }`}
                  >
                    Semua ({officeJobsAll.length})
                  </button>
                </div>
              </div>

              {blockedByBureaucracy && (
                <div className="text-xs text-[#8F2418] dark:text-[#FFD06B] bg-[#FCE4DF] dark:bg-[#3A2226] border border-[#B83224]/40 rounded-lg px-3 py-2">
                  Anda sedang aktif sebagai aparatur negara / BUMN. Mundur dulu jika ingin pindah ke pekerjaan umum atau swasta.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {visibleOfficeJobs.map((job) => {
                  const elig = checkJobEligibility(game, job);
                  const active =
                    game.career.workJobId === job.id && !game.career.bureaucracyTrack;
                  const majorNames = job.reqMajors?.length
                    ? job.reqMajors
                        .map((id) => MAJORS.find((m) => m.id === id)?.nameId ?? id)
                        .join(', ')
                    : 'Semua jurusan';
                  const disabled = isMinor || blockedByBureaucracy || active || !elig.ok;
                  return (
                    <div
                      key={job.id}
                      className={`px-card-flat p-3 flex flex-col justify-between gap-2 ${
                        active
                          ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#B83224]'
                          : elig.ok && job.reqMajors?.length
                          ? 'bg-[#F4FBF4] dark:bg-[#1E2E24] border-[#2F7536]/50'
                          : ''
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <WorkPathIcon path={job.workPath} size={28} />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="flex items-start justify-between gap-1.5">
                            <div className="text-xs sm:text-sm font-extrabold leading-tight">
                              {job.nameId}
                            </div>
                            {active && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-[#B83224] text-white shrink-0">
                                Aktif
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] leading-tight line-clamp-1">
                            {job.desc}
                          </div>
                          <div className="text-[11px] font-bold text-[#2F7536] dark:text-[#7BE082] leading-tight">
                            <span className="px-num">{formatRp(job.salary)}/thn</span>
                            <span className="font-normal text-[#5A4231] dark:text-[#CFC3E0]">
                              {' '}· Min. {job.minEdu} · {majorNames}
                            </span>
                          </div>
                          {!active && !elig.ok && (
                            <div className="text-[10.5px] font-bold text-[#B83224] dark:text-[#FF9E8E] truncate">
                              Perlu: {elig.reasons.join(' · ')}
                            </div>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          const res = applyForJob(game, job.id);
                          if (res.error) {
                            setNotice(res.error);
                            onSound?.('warn');
                          } else {
                            onUpdate(res.state, `Bekerja sebagai ${job.nameId}.`);
                            setNotice(`Resmi bekerja sebagai ${job.nameId} (${formatRp(job.salary)}/thn).`);
                            onSound?.('good');
                          }
                        }}
                        className={`px-btn w-full py-2 text-xs font-bold min-h-[38px] cursor-pointer disabled:opacity-55 ${
                          active
                            ? 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2F7536] dark:text-[#7BE082]'
                            : 'px-btn-primary'
                        }`}
                      >
                        {active
                          ? 'Sedang Dijalani'
                          : !elig.ok
                          ? 'Syarat Belum Terpenuhi'
                          : 'Lamar Pekerjaan'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
            )}

            {/* Pekerjaan Umum (terbuka kapan saja tanpa wajib kuliah) */}
            {effectiveJobSub === 'umum' && (
            <div className="px-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#4A89B8]" />
                <h3 className="text-sm sm:text-base font-extrabold">
                  Kerja Umum
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {generalJobs.map((job) => {
                  const elig = checkJobEligibility(game, job);
                  const active =
                    game.career.workJobId === job.id && !game.career.bureaucracyTrack;
                  const disabled = isMinor || blockedByBureaucracy || active || !elig.ok;
                  return (
                    <div
                      key={job.id}
                      className={`px-card-flat p-3 flex flex-col justify-between gap-2 ${
                        active ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#B83224]' : ''
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <WorkPathIcon path={job.workPath} size={28} />
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="text-xs sm:text-sm font-extrabold leading-tight">
                            {job.nameId}
                          </div>
                          <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] leading-tight line-clamp-1">
                            {job.desc}
                          </div>
                          <div className="text-[11px] font-bold text-[#2F7536] dark:text-[#7BE082] leading-tight">
                            <span className="px-num">{formatRp(job.salary)}/thn</span>
                            <span className="font-normal text-[#5A4231] dark:text-[#CFC3E0]">
                              {' '}· Min. {job.minEdu}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                          const res = applyForJob(game, job.id);
                          if (res.error) {
                            setNotice(res.error);
                            onSound?.('warn');
                          } else {
                            onUpdate(res.state, `Bekerja sebagai ${job.nameId}.`);
                            setNotice(`Resmi bekerja sebagai ${job.nameId} (${formatRp(job.salary)}/thn).`);
                            onSound?.('good');
                          }
                        }}
                        className={`px-btn w-full py-2 text-xs font-bold min-h-[38px] cursor-pointer disabled:opacity-55 ${
                          active
                            ? 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2F7536] dark:text-[#7BE082]'
                            : 'px-btn-primary'
                        }`}
                      >
                        {active ? 'Sedang Dijalani' : !elig.ok ? `Perlu ${elig.reasons.join(' · ')}` : 'Lamar Kerja'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
            )}
            </>
            )}
          </div>
        );
      })()}

      {/* SUB 3: USAHA PRIBADI */}
      {sub === 'usaha' && (() => {
        const totalEmployees = game.businesses.reduce(
          (sum, b) => sum + (b.employees ?? BUSINESS_TIER_CONFIG[b.tier].startEmployees),
          0,
        );
        const totalBizCapital = game.businesses.reduce((sum, b) => sum + b.capital, 0);
        const totalBizProfit = game.businesses.reduce((sum, b) => sum + b.annualProfit, 0);

        const effectiveBizSub: 'milikku' | 'buka' =
          game.businesses.length === 0 ? 'buka' : bizSubTab;

        return (
          <div className="space-y-3">
            {renderUnderlineSubNav(
              'Submenu Usaha',
              [
                { id: 'milikku', label: 'Milikku', icon: Store, badge: game.businesses.length },
                { id: 'buka', label: 'Buka Baru', icon: Factory },
              ],
              effectiveBizSub,
              (id) => setBizSubTab(id),
            )}

            {/* 1. USAHA YANG SUDAH DIBANGUN */}
            {effectiveBizSub === 'milikku' && game.businesses.length > 0 && (
              <div className="px-card p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-[#C43E2F]" />
                    Usaha Saya
                  </h3>
                </div>

                {/* Compact KPI summary */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="px-card-flat p-2.5">
                    <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">Usaha & Tim</div>
                    <div className="px-num text-sm font-extrabold">{game.businesses.length} unit · {totalEmployees} org</div>
                  </div>
                  <div className="px-card-flat p-2.5">
                    <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">Total Modal</div>
                    <div className="px-num text-sm font-extrabold">{formatRp(totalBizCapital)}</div>
                  </div>
                  <div className="px-card-flat p-2.5 bg-[#DCF2DC]/60 dark:bg-[#1E3325]">
                    <div className="text-[10px] text-[#2F7536] dark:text-[#7BE082] font-bold">Laba Kotor/thn</div>
                    <div className="px-num text-sm font-extrabold text-[#2F7536] dark:text-[#7BE082]">
                      +{formatRp(totalBizProfit)}
                    </div>
                  </div>
                  <div className="px-card-flat p-2.5">
                    <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">Est. Pajak/thn</div>
                    <div className="px-num text-sm font-extrabold text-[#B83224] dark:text-[#FF8A7A]">
                      -{formatRp(game.businesses.reduce((s, b) => s + getBusinessTaxSummary(b.annualProfit, b.legalForm ?? 'umkm').estimatedTax, 0))}
                    </div>
                  </div>
                </div>

                {/* Mobile-first Collapsible Accordion Business Cards */}
                <div className="space-y-2.5">
                  {game.businesses.map((b) => {
                    const form: BusinessLegalForm = b.legalForm ?? 'umkm';
                    const formMeta = BUSINESS_LEGAL_FORMS[form];
                    const upgradeTargets = (['pt_perorangan', 'cv', 'pt'] as const).filter(
                      (t) => LEGAL_FORM_ORDER.indexOf(t) > LEGAL_FORM_ORDER.indexOf(form),
                    );
                    const isPickedForMerge = selectedMergeIds.includes(b.uid);
                    const tierCfg = BUSINESS_TIER_CONFIG[b.tier];
                    const empCount = b.employees ?? tierCfg.startEmployees;
                    const upgradeInfo = getBusinessUpgradeInfo(b);
                    const managedThisYear = b.managedYear === game.year;
                    const tenderedThisYear = b.tenderYear === game.year;
                    const isExpanded = expandedBizUid === b.uid;
                    const rep = b.reputation ?? 65;
                    const morale = b.morale ?? 70;
                    const comp = b.compliance ?? (b.nibRegistered ? 80 : 62);
                    const branches = b.branchCount ?? 1;
                    const taxInfo = getBusinessTaxSummary(b.annualProfit, form);
                    const branchCost = Math.max(25, Math.round(b.capital * 0.35));
                    const compCost = b.tier === 'besar' ? 18 : b.tier === 'menengah' ? 10 : 4;
                    const estSale = Math.max(
                      Math.round(b.capital * 0.5),
                      Math.round(b.annualProfit * 2.2 * (0.8 + (rep / 100) * 0.5)),
                    );

                    return (
                      <div key={b.uid} className="px-card-flat overflow-hidden">
                        {/* Collapsed Header Row (tap to expand) */}
                        <div className="flex items-center gap-2 px-3 py-2.5 min-h-[60px]">
                          <button
                            type="button"
                            onClick={() => {
                              setExpandedBizUid(isExpanded ? null : b.uid);
                              setConfirmSellBizUid(null);
                              onSound?.('click');
                            }}
                            className="flex items-center gap-2.5 flex-1 min-w-0 text-left cursor-pointer"
                          >
                            <BusinessPixelIcon name={b.name} tier={b.tier} size={32} />
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-extrabold text-xs sm:text-sm leading-tight truncate">
                                  {b.name}
                                </span>
                                {(b.crisisNote || comp < 50) && (
                                  <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#B83224] dark:text-[#FF8A7A]">
                                    Perlu Audit
                                  </span>
                                )}
                              </div>
                              <div className="text-[10px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 flex flex-wrap items-center gap-x-1.5">
                                <span className="font-bold">{formMeta.short}</span>
                                <span>·</span>
                                <span>{branches} cab</span>
                                <span>·</span>
                                <span className="px-num font-bold text-[#2F7536] dark:text-[#7BE082]">
                                  +{formatRp(b.annualProfit)}/thn
                                </span>
                                {b.lastReturnPct !== undefined && (
                                  <span className={b.lastReturnPct >= 0 ? 'text-[#2F7536] dark:text-[#7CE085]' : 'text-[#B83224] dark:text-[#FF9E94]'}>
                                    ({b.lastReturnPct >= 0 ? `+${b.lastReturnPct}%` : `${b.lastReturnPct}%`})
                                  </span>
                                )}
                              </div>
                              {form === 'holding' && (
                                <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9] mt-0.5 truncate">
                                  {b.holdingUnits && b.holdingUnits.length > 0
                                    ? `Bidang: ${b.holdingUnits.map((u) => u.name).join(', ')}`
                                    : `${b.subsidiaryCount ?? 1} unit usaha gabungan`}
                                </div>
                              )}
                            </div>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 shrink-0 text-[#705845] dark:text-[#B8ACC9]" />
                            ) : (
                              <ChevronDown className="w-4 h-4 shrink-0 text-[#705845] dark:text-[#B8ACC9]" />
                            )}
                          </button>
                          {game.businesses.length >= 2 && (
                            <label className="flex items-center gap-1 text-[10px] font-bold cursor-pointer shrink-0 pl-1 border-l border-[#3E2C1E]/10 dark:border-white/10">
                              <input
                                type="checkbox"
                                checked={isPickedForMerge}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedMergeIds((prev) => [...prev, b.uid]);
                                  } else {
                                    setSelectedMergeIds((prev) => prev.filter((id) => id !== b.uid));
                                  }
                                }}
                                className="w-4 h-4 accent-[#B83224]"
                              />
                              <span className="hidden sm:inline">Gabung</span>
                            </label>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Business Management DockSheet (slides up from top edge of bottom navigation bar) */}
                {(() => {
                  const b = game.businesses.find((x) => x.uid === expandedBizUid);
                  if (!b) return null;
                  const form: BusinessLegalForm = b.legalForm ?? 'umkm';
                  const formMeta = BUSINESS_LEGAL_FORMS[form];
                  const upgradeTargets = (['pt_perorangan', 'cv', 'pt'] as const).filter(
                    (t) => LEGAL_FORM_ORDER.indexOf(t) > LEGAL_FORM_ORDER.indexOf(form),
                  );
                  const tierCfg = BUSINESS_TIER_CONFIG[b.tier];
                  const empCount = b.employees ?? tierCfg.startEmployees;
                  const upgradeInfo = getBusinessUpgradeInfo(b);
                  const managedThisYear = b.managedYear === game.year;
                  const tenderedThisYear = b.tenderYear === game.year;
                  const rep = b.reputation ?? 65;
                  const morale = b.morale ?? 70;
                  const comp = b.compliance ?? (b.nibRegistered ? 80 : 62);
                  const branches = b.branchCount ?? 1;
                  const taxInfo = getBusinessTaxSummary(b.annualProfit, form);
                  const branchCost = Math.max(25, Math.round(b.capital * 0.35));
                  const compCost = b.tier === 'besar' ? 18 : b.tier === 'menengah' ? 10 : 4;
                  const estSale = Math.max(
                    Math.round(b.capital * 0.5),
                    Math.round(b.annualProfit * 2.2 * (0.8 + (rep / 100) * 0.5)),
                  );
                  return (
                    <DockSheet
                      open
                      ariaLabel={`Kelola ${b.name}`}
                      onClose={() => {
                        setExpandedBizUid(null);
                        setConfirmSellBizUid(null);
                        setRenamingBizUid(null);
                      }}
                      maxWidthClass="sm:max-w-xl"
                      zIndexClass="z-[48]"
                    >
                      <div className="px-3 py-2.5 sm:px-4 sm:py-3 border-b border-[#EFE2C5] sm:border-b-2 dark:border-[#362E44] bg-[#F7EED7] dark:bg-[#1E1929] flex items-center justify-between gap-2.5 shrink-0">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <BusinessPixelIcon name={b.name} tier={b.tier} size={32} />
                          <div className="min-w-0">
                            <h3 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white leading-tight truncate">
                              {b.name}
                            </h3>
                            <div className="px-num text-[11px] font-bold text-[#5A4331] dark:text-[#D2C7E2] truncate">
                              {formMeta.short} · {branches} cab · +{formatRp(b.annualProfit)}/thn
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setExpandedBizUid(null);
                            setConfirmSellBizUid(null);
                            setRenamingBizUid(null);
                          }}
                          className="px-btn p-1.5 bg-[#FFFBF0] dark:bg-[#352C44] min-h-[34px] min-w-[34px] flex items-center justify-center shrink-0 cursor-pointer"
                          aria-label="Tutup panel usaha"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="p-3.5 sm:p-4 overflow-y-auto flex-1 min-h-0 space-y-3">
                            {/* Ganti Nama Holding / Usaha */}
                            {renamingBizUid === b.uid ? (
                              <div className="flex flex-col sm:flex-row gap-1.5">
                                <input
                                  type="text"
                                  value={renameBizDraft}
                                  onChange={(e) => setRenameBizDraft(e.target.value)}
                                  maxLength={60}
                                  placeholder={b.legalForm === 'holding' ? 'Nama holding baru...' : 'Nama usaha baru...'}
                                  className="flex-1 px-2.5 py-1.5 rounded-lg border-2 border-[#3E2C1E]/30 dark:border-[#8B7BA3] bg-[#FFFDF7] dark:bg-[#191522] text-xs font-semibold min-h-[38px]"
                                />
                                <div className="flex gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = renameBusiness(game, b.uid, renameBizDraft);
                                      if (res.error) {
                                        setNotice(res.error);
                                        onSound?.('warn');
                                      } else {
                                        setRenamingBizUid(null);
                                        setRenameBizDraft('');
                                        onUpdate(res.state, 'Nama berhasil diperbarui!');
                                        setNotice(`Nama ${b.legalForm === 'holding' ? 'holding' : 'usaha'} berhasil diubah.`);
                                        onSound?.('good');
                                      }
                                    }}
                                    className="px-btn-primary px-3 py-1.5 text-[11px] font-bold min-h-[38px] cursor-pointer"
                                  >
                                    Simpan
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRenamingBizUid(null);
                                      setRenameBizDraft('');
                                    }}
                                    className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[38px] cursor-pointer"
                                  >
                                    Batal
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-[#5A4331] dark:text-[#D2C7E2] truncate">
                                  {b.legalForm === 'holding'
                                    ? `PT Holding · ${b.holdingUnits?.length || b.subsidiaryCount || 1} Unit Usaha`
                                    : b.categoryLabel}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRenamingBizUid(b.uid);
                                    setRenameBizDraft(
                                      b.legalForm === 'holding'
                                        ? b.name.replace(/^PT\s+/i, '').replace(/\s+Holding$/i, '')
                                        : b.name,
                                    );
                                    onSound?.('click');
                                  }}
                                  className="px-btn px-2.5 py-1 text-[10.5px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center gap-1 min-h-[32px] shrink-0 cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3 shrink-0" />
                                  <span>{b.legalForm === 'holding' ? 'Ganti Nama Holding' : 'Ganti Nama'}</span>
                                </button>
                              </div>
                            )}

                            {/* Daftar Bidang & Unit di Dalam PT Holding */}
                            {form === 'holding' && (
                              <div className="rounded-lg border border-[#3E2C1E]/15 dark:border-white/10 bg-[#FFFDF7] dark:bg-[#231D2D] p-2.5 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-[10.5px] font-extrabold text-[#3E2C1E] dark:text-[#F0E6FF]">
                                    Isi Holding &amp; Bidang Usaha
                                  </span>
                                  <span className="text-[10px] font-bold text-[#705845] dark:text-[#B8ACC9]">
                                    {b.holdingUnits?.length || b.subsidiaryCount || 1} unit
                                  </span>
                                </div>
                                {b.holdingUnits && b.holdingUnits.length > 0 ? (
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                    {b.holdingUnits.map((unit, idx) => (
                                      <div
                                        key={`${b.uid}_unit_${idx}_${unit.name}`}
                                        className="flex items-center gap-2 rounded-md border border-[#3E2C1E]/10 dark:border-white/10 bg-[#FFFBF0] dark:bg-[#2B2536] px-2 py-1.5 min-w-0"
                                      >
                                        <BusinessPixelIcon name={unit.name} tier={unit.tier} size={24} />
                                        <div className="min-w-0 flex-1">
                                          <div className="text-[11px] font-extrabold leading-tight truncate text-[#1C130C] dark:text-white">
                                            {unit.name}
                                          </div>
                                          <div className="text-[10px] text-[#5A4331] dark:text-[#D2C7E2] truncate">
                                            {unit.categoryLabel}
                                            {unit.branchCount ? ` · ${unit.branchCount} cab` : ''}
                                            {typeof unit.annualProfit === 'number'
                                              ? ` · +${formatRp(unit.annualProfit)}/thn`
                                              : ''}
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2]">
                                    Holding ini berisi {b.subsidiaryCount ?? 1} unit usaha gabungan (detail bidang belum tercatat pada merger lama).
                                  </p>
                                )}
                              </div>
                            )}

                            {/* Health Bars + Tax Info */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              {[
                                { label: 'Reputasi Pasar', val: rep, color: rep >= 65 ? 'bg-[#4B9A52]' : rep >= 45 ? 'bg-[#E5A93B]' : 'bg-[#B83224]' },
                                { label: 'Moral Tim', val: morale, color: morale >= 65 ? 'bg-[#2E5A88]' : morale >= 45 ? 'bg-[#E5A93B]' : 'bg-[#B83224]' },
                                { label: 'Kepatuhan Pajak', val: comp, color: comp >= 70 ? 'bg-[#7A52A3]' : comp >= 50 ? 'bg-[#E5A93B]' : 'bg-[#B83224]' },
                              ].map((bar) => (
                                <div key={bar.label} className="space-y-0.5">
                                  <div className="flex justify-between text-[10px] font-bold">
                                    <span>{bar.label}</span>
                                    <span className="px-num">{bar.val}%</span>
                                  </div>
                                  <div className="h-1.5 rounded-full bg-[#EFE2C5] dark:bg-[#362E44] overflow-hidden">
                                    <div className={`h-full rounded-full ${bar.color}`} style={{ width: `${bar.val}%` }} />
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] bg-[#FFFDF7] dark:bg-[#231D2D] rounded-lg px-2.5 py-2 border border-[#3E2C1E]/10 dark:border-white/10">
                              <span>
                                <strong>{taxInfo.regimeLabel}</strong> · {taxInfo.rateLabel} · Est. -{formatRp(taxInfo.estimatedTax)}/thn
                              </span>
                              {(comp < 85 || b.crisisNote) && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = fixBusinessCompliance(game, b.uid);
                                    if (res.error) {
                                      setNotice(res.error);
                                      onSound?.('warn');
                                    } else {
                                      onUpdate(res.state, `Pajak & NIB ${b.name} dirapikan.`);
                                      setNotice(`Pajak, SPT, & NIB OSS ${b.name} rapi (+22 Kepatuhan).`);
                                      onSound?.('good');
                                    }
                                  }}
                                  className="px-btn px-2 py-1 text-[10px] font-bold bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2F7536] dark:text-[#7BE082] cursor-pointer"
                                >
                                  Rapikan Pajak ({formatRp(compCost)})
                                </button>
                              )}
                            </div>

                            {b.crisisNote && (
                              <div className="text-[11px] font-bold text-[#8F2418] dark:text-[#FF9E94] bg-[#FCE4DF] dark:bg-[#3A2226] rounded-lg px-2.5 py-1.5">
                                {b.crisisNote}
                              </div>
                            )}

                            {/* Tim & Karyawan */}
                            <div className="space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                                <span className="font-bold inline-flex items-center gap-1">
                                  <Users className="w-3.5 h-3.5" /> Tim ({empCount}/{tierCfg.maxEmployees})
                                </span>
                                <span className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">
                                  +{formatRp(tierCfg.profitPerEmployee)}/thn per orang
                                </span>
                              </div>
                              <div className="grid grid-cols-3 gap-1.5">
                                <button
                                  type="button"
                                  disabled={empCount <= 1}
                                  onClick={() => {
                                    const res = fireBusinessEmployees(game, b.uid, 1);
                                    if (res.error) {
                                      setNotice(res.error);
                                      onSound?.('warn');
                                    } else {
                                      onUpdate(res.state);
                                      setNotice(`Mengurangi 1 karyawan di ${b.name}.`);
                                      onSound?.('click');
                                    }
                                  }}
                                  className="px-btn px-1.5 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[40px] cursor-pointer disabled:opacity-45"
                                >
                                  -1 Org
                                </button>
                                <button
                                  type="button"
                                  disabled={empCount >= tierCfg.maxEmployees}
                                  onClick={() => {
                                    const res = hireBusinessEmployees(game, b.uid, 1);
                                    if (res.error) {
                                      setNotice(res.error);
                                      onSound?.('warn');
                                    } else {
                                      onUpdate(res.state);
                                      setNotice(`Rekrut 1 karyawan di ${b.name}.`);
                                      onSound?.('good');
                                    }
                                  }}
                                  className="px-btn px-1.5 py-1.5 text-[11px] font-bold bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2A5E2E] dark:text-[#7CE085] min-h-[40px] cursor-pointer disabled:opacity-45"
                                >
                                  +1 ({formatRp(tierCfg.hireCost)})
                                </button>
                                <button
                                  type="button"
                                  disabled={empCount >= tierCfg.maxEmployees}
                                  onClick={() => {
                                    const res = hireBusinessEmployees(game, b.uid, 5);
                                    if (res.error) {
                                      setNotice(res.error);
                                      onSound?.('warn');
                                    } else {
                                      onUpdate(res.state);
                                      setNotice(`Rekrut tim baru di ${b.name}.`);
                                      onSound?.('good');
                                    }
                                  }}
                                  className="px-btn px-1.5 py-1.5 text-[11px] font-bold bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2A5E2E] dark:text-[#7CE085] min-h-[40px] cursor-pointer disabled:opacity-45"
                                >
                                  +5 ({formatRp(Math.min(5, tierCfg.maxEmployees - empCount) * tierCfg.hireCost)})
                                </button>
                              </div>
                            </div>

                            {/* Kelola Usaha (1x/thn) */}
                            <div className="rounded-lg border border-[#3E2C1E]/18 dark:border-white/12 bg-[#FAF4E5]/70 dark:bg-[#1B1726] p-3 space-y-2">
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="font-extrabold inline-flex items-center gap-1.5 text-[#1C130C] dark:text-white">
                                  <Wrench className="w-3.5 h-3.5 text-[#8F590A] dark:text-[#FFD06B]" />
                                  <span>Agenda Kelola Usaha · 1×/thn</span>
                                </span>
                                {managedThisYear && (
                                  <span className="select-none border border-[#2F7536] dark:border-[#7CE085] text-[#1F6A27] dark:text-[#7CE085] px-1.5 py-0.5 rounded text-[10.5px] font-extrabold uppercase tracking-wider">
                                    Selesai
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-3 gap-2">
                                <button
                                  type="button"
                                  disabled={managedThisYear}
                                  onClick={() => {
                                    const res = manageBusiness(game, b.uid, 'promosi');
                                    if (res.error) { setNotice(res.error); onSound?.('warn'); }
                                    else { onUpdate(res.state, res.summary); setNotice(res.summary ?? 'Promosi berhasil.'); onSound?.('good'); }
                                  }}
                                  className="rounded-lg border-2 border-[#3E2C1E]/22 dark:border-[#8B7BA3]/40 bg-[#FFFDF7] dark:bg-[#262033] hover:border-[#B83224] dark:hover:border-[#FFD06B] active:scale-[0.98] px-2 py-2 text-center min-h-[48px] cursor-pointer disabled:opacity-45 transition-all"
                                >
                                  <div className="text-[11px] font-extrabold text-[#1C130C] dark:text-white">Promosi</div>
                                  <div className="px-num text-[10px] font-bold text-[#A6281B] dark:text-[#FF8C7E]">{formatRp(tierCfg.managePromoCost)}</div>
                                </button>
                                <button
                                  type="button"
                                  disabled={managedThisYear}
                                  onClick={() => {
                                    const res = manageBusiness(game, b.uid, 'efisiensi');
                                    if (res.error) { setNotice(res.error); onSound?.('warn'); }
                                    else { onUpdate(res.state, res.summary); setNotice(res.summary ?? 'Efisiensi berhasil.'); onSound?.('good'); }
                                  }}
                                  className="rounded-lg border-2 border-[#3E2C1E]/22 dark:border-[#8B7BA3]/40 bg-[#FFFDF7] dark:bg-[#262033] hover:border-[#2F7536] dark:hover:border-[#7CE085] active:scale-[0.98] px-2 py-2 text-center min-h-[48px] cursor-pointer disabled:opacity-45 transition-all"
                                >
                                  <div className="text-[11px] font-extrabold text-[#1C130C] dark:text-white">Efisiensi</div>
                                  <div className="text-[10px] font-bold text-[#1F6A27] dark:text-[#7CE085]">Gratis</div>
                                </button>
                                <button
                                  type="button"
                                  disabled={managedThisYear}
                                  onClick={() => {
                                    const res = manageBusiness(game, b.uid, 'kualitas');
                                    if (res.error) { setNotice(res.error); onSound?.('warn'); }
                                    else { onUpdate(res.state, res.summary); setNotice(res.summary ?? 'Kualitas naik.'); onSound?.('good'); }
                                  }}
                                  className="rounded-lg border-2 border-[#3E2C1E]/22 dark:border-[#8B7BA3]/40 bg-[#FFFDF7] dark:bg-[#262033] hover:border-[#255D88] dark:hover:border-[#8AC8FA] active:scale-[0.98] px-2 py-2 text-center min-h-[48px] cursor-pointer disabled:opacity-45 transition-all"
                                >
                                  <div className="text-[11px] font-extrabold text-[#1C130C] dark:text-white">Kualitas</div>
                                  <div className="px-num text-[10px] font-bold text-[#A6281B] dark:text-[#FF8C7E]">{formatRp(tierCfg.manageQualityCost)}</div>
                                </button>
                              </div>
                            </div>

                            {/* Tender & Proyek LPSE / Swasta (1x/thn) */}
                            <div className="rounded-lg border border-[#3E2C1E]/18 dark:border-white/12 bg-[#FAF4E5]/70 dark:bg-[#1B1726] p-3 space-y-2">
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="font-extrabold text-[#1C130C] dark:text-white">
                                  Berkas Tender &amp; Proyek · 1×/thn
                                </span>
                                {tenderedThisYear && (
                                  <span className="select-none border border-[#2F7536] dark:border-[#7CE085] text-[#1F6A27] dark:text-[#7CE085] px-1.5 py-0.5 rounded text-[10.5px] font-extrabold uppercase tracking-wider">
                                    Terdaftar
                                  </span>
                                )}
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {BUSINESS_TENDERS.map((t, idx) => {
                                  const legalOk = LEGAL_FORM_ORDER.indexOf(form) >= LEGAL_FORM_ORDER.indexOf(t.minLegal);
                                  const compOk = comp >= t.reqCompliance;
                                  return (
                                    <button
                                      key={t.id}
                                      type="button"
                                      disabled={tenderedThisYear || !legalOk || !compOk}
                                      onClick={() => {
                                        const res = runBusinessTender(game, b.uid, t.id);
                                        if (res.error) { setNotice(res.error); onSound?.('warn'); }
                                        else {
                                          onUpdate(res.state, res.summary);
                                          setNotice(res.summary ?? 'Hasil tender keluar.');
                                          onSound?.(res.won ? 'fanfare' : 'warn');
                                        }
                                      }}
                                      className="rounded-lg border-2 border-[#3E2C1E]/22 dark:border-[#8B7BA3]/40 bg-[#FFFDF7] dark:bg-[#262033] hover:border-[#B83224] dark:hover:border-[#FFD06B] active:scale-[0.985] px-3 py-2.5 text-left min-h-[58px] cursor-pointer disabled:opacity-45 transition-all space-y-1"
                                    >
                                      <div className="flex items-center justify-between gap-2 text-[11px] font-extrabold">
                                        <span className="truncate text-[#1C130C] dark:text-white">
                                          <span className="px-num text-[#7D6654] dark:text-[#BFAED6] mr-1">0{idx + 1}.</span>
                                          {t.label}
                                        </span>
                                        <span className="px-num text-[#A6281B] dark:text-[#FF8C7E] shrink-0">-{formatRp(t.fee)}</span>
                                      </div>
                                      <div className="text-[10.5px] font-semibold px-num">
                                        {!legalOk ? (
                                          <span className="text-[#8F590A] dark:text-[#FFD06B]">Min. {BUSINESS_LEGAL_FORMS[t.minLegal].short}</span>
                                        ) : !compOk ? (
                                          <span className="text-[#A6281B] dark:text-[#FF8C7E]">Kepatuhan ≥{t.reqCompliance}</span>
                                        ) : (
                                          <span className="text-[#1F6A27] dark:text-[#7CE085]">
                                            Potensi {formatRp(t.rewardMin)}–{formatRp(t.rewardMax)}
                                          </span>
                                        )}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Cabang & Upgrade Skala */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 border-t border-[#3E2C1E]/10 dark:border-white/10">
                              <button
                                type="button"
                                disabled={branches >= 8}
                                onClick={() => {
                                  const res = openBusinessBranch(game, b.uid);
                                  if (res.error) { setNotice(res.error); onSound?.('warn'); }
                                  else { onUpdate(res.state, `Cabang baru ${b.name} dibuka!`); setNotice(`Cabang ke-${branches + 1} ${b.name} berhasil dibuka.`); onSound?.('good'); }
                                }}
                                className="px-btn px-2.5 py-2 text-[11px] font-bold bg-[#DCECF9] dark:bg-[#1E2B3A] text-[#23486E] dark:text-[#8EC5F0] min-h-[40px] cursor-pointer disabled:opacity-45"
                              >
                                +1 Cabang ({branches}/8 · {formatRp(branchCost)})
                              </button>
                              {upgradeInfo && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = upgradeBusinessTier(game, b.uid, false);
                                    if (res.error) { setNotice(res.error); onSound?.('warn'); }
                                    else { onUpdate(res.state, `Naik kelas menjadi ${res.nextName}!`); setNotice(`${b.name} naik kelas ke ${res.nextName}.`); onSound?.('fanfare'); }
                                  }}
                                  className="px-btn-primary px-2.5 py-2 text-[11px] font-bold min-h-[40px] cursor-pointer"
                                >
                                  Naik Kelas ({formatRp(upgradeInfo.cost)})
                                </button>
                              )}
                            </div>

                            {/* Upgrade Badan Hukum + Jual Usaha */}
                            <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-[#3E2C1E]/10 dark:border-white/10">
                              <div className="flex flex-wrap gap-1.5">
                                {upgradeTargets.map((t) => {
                                  const tMeta = BUSINESS_LEGAL_FORMS[t];
                                  return (
                                    <button
                                      key={t}
                                      type="button"
                                      onClick={() => {
                                        const res = upgradeBusinessLegal(game, b.uid, t);
                                        if (res.error) { setNotice(res.error); onSound?.('warn'); }
                                        else { setNotice(`Upgrade menjadi ${tMeta.label}!`); onUpdate(res.state, `Naik status ke ${tMeta.short}!`); onSound?.('good'); }
                                      }}
                                      className="px-btn px-2 py-1 text-[10px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[34px] cursor-pointer"
                                    >
                                      → {tMeta.short} ({formatRp(tMeta.cost)})
                                    </button>
                                  );
                                })}
                              </div>
                              {confirmSellBizUid === b.uid ? (
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const res = sellBusiness(game, b.uid);
                                      if (res.error) { setNotice(res.error); onSound?.('warn'); }
                                      else {
                                        onUpdate(res.state, `Menjual ${b.name} (+${formatRp(res.salePrice ?? 0)}).`);
                                        setNotice(`Usaha terjual seharga ${formatRp(res.salePrice ?? 0)}.`);
                                        setConfirmSellBizUid(null);
                                        setExpandedBizUid(null);
                                        onSound?.('good');
                                      }
                                    }}
                                    className="px-btn px-2.5 py-1 text-[10px] font-bold bg-[#B83224] text-white min-h-[34px] cursor-pointer"
                                  >
                                    Ya, Jual
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmSellBizUid(null)}
                                    className="px-btn px-2 py-1 text-[10px] font-bold bg-[#FFFDF7] dark:bg-[#272133] min-h-[34px] cursor-pointer"
                                  >
                                    Batal
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmSellBizUid(b.uid)}
                                  className="px-btn px-2.5 py-1 text-[10px] font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#B83224] dark:text-[#FF8A7A] min-h-[34px] cursor-pointer"
                                >
                                  Jual ({formatRp(estSale)})
                                </button>
                              )}
                            </div>
                      </div>
                    </DockSheet>
                  );
                })()}

                {/* Merger / Holding Builder when owning 2+ businesses */}
                {game.businesses.length >= 2 && (
                  <div className="px-card-flat p-4 space-y-3 border-[#E5A93B] bg-[#FFF3CF]/60 dark:bg-[#2F2518]">
                    <div className="space-y-0.5">
                      <div className="text-xs sm:text-sm font-extrabold">
                        Bentuk PT Holding
                      </div>
                      <p className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">
                        Gabung ≥2 usaha ({formatRp(BUSINESS_LEGAL_FORMS.holding.cost)}) · Bonus laba +25–35%.
                      </p>
                      {selectedMergeIds.length > 0 && (
                        <p className="text-[10.5px] font-bold text-[#3E2C1E] dark:text-[#FFE3A3]">
                          Bidang terpilih:{' '}
                          {game.businesses
                            .filter((b) => selectedMergeIds.includes(b.uid))
                            .flatMap((b) =>
                              b.legalForm === 'holding' && b.holdingUnits && b.holdingUnits.length > 0
                                ? b.holdingUnits.map((u) => u.name)
                                : [b.name],
                            )
                            .join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={holdingName}
                        onChange={(e) => setHoldingName(e.target.value)}
                        placeholder={`Nama grup (cth: ${game.dynastyName} Nusantara)`}
                        className="flex-1 px-3 py-2 rounded-lg border-2 border-[#3E2C1E]/30 dark:border-[#8B7BA3] bg-[#FFFDF7] dark:bg-[#272133] text-xs font-semibold min-h-[40px]"
                      />
                      <button
                        type="button"
                        disabled={selectedMergeIds.length < 2}
                        onClick={() => {
                          const res = mergeBusinessesIntoHolding(game, selectedMergeIds, holdingName);
                          if (res.error) {
                            setNotice(res.error);
                            onSound?.('warn');
                          } else {
                            setSelectedMergeIds([]);
                            setHoldingName('');
                            setNotice('Berhasil menyatukan usaha menjadi PT Holding!');
                            onUpdate(res.state, 'PT Holding berhasil dibentuk!');
                            onSound?.('fanfare');
                          }
                        }}
                        className="px-btn-gold px-4 py-2 text-xs font-extrabold min-h-[40px] whitespace-nowrap cursor-pointer disabled:opacity-50"
                      >
                        Bentuk PT Holding ({selectedMergeIds.length} dipilih)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 2. BUKA USAHA BARU */}
            {effectiveBizSub === 'buka' && (
            <div className="px-card p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-4 h-4 text-[#E5A93B]" />
                <h3 className="text-sm sm:text-base font-extrabold">
                  Buka Usaha
                </h3>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 mb-3.5 no-scrollbar">
                {(['kecil', 'menengah', 'besar', 'digital'] as BusinessTier[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setBizTier(tier)}
                    className={`px-btn px-3.5 py-2 text-xs font-bold whitespace-nowrap shrink-0 min-h-[42px] cursor-pointer ${
                      bizTier === tier
                        ? 'bg-[#B83224] text-white'
                        : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#1C130C] dark:text-white'
                    }`}
                  >
                    {BUSINESS_CATALOG[tier].labelId} ({formatRp(BUSINESS_CATALOG[tier].capital)})
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {BUSINESS_CATALOG[bizTier].types.map((tName) => {
                  const step1 = BUSINESS_UPGRADE_CHAINS[tName];
                  const step2 = step1 ? BUSINESS_UPGRADE_CHAINS[step1] : undefined;
                  const chainLabel = step1 ? (step2 ? `${step1} → ${step2}` : step1) : null;
                  return (
                    <div
                      key={tName}
                      className="px-card-flat p-3 flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5">
                        <BusinessPixelIcon name={tName} tier={bizTier} size={30} />
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-xs sm:text-sm leading-tight truncate">{tName}</div>
                          <div className="px-num text-[11px] text-[#4A3525] dark:text-[#E3DAF0] leading-tight mt-0.5">
                            Modal {formatRp(BUSINESS_CATALOG[bizTier].capital)} · Laba ~{formatRp(BUSINESS_CATALOG[bizTier].baseProfit)}/thn
                          </div>
                          {chainLabel && (
                            <div className="text-[10px] font-bold text-[#9E6B15] dark:text-[#F0B94E] truncate mt-0.5">
                              Naik: {chainLabel}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={isMinor}
                          onClick={() => {
                            const res = startBusiness(game, bizTier, tName, false);
                            if (res.error) {
                              setNotice(res.error);
                              onSound?.('warn');
                            } else {
                              onUpdate(res.state);
                              setNotice(`Membuka ${tName}.`);
                              onSound?.('coin');
                            }
                          }}
                          className="px-btn-primary flex-1 px-2.5 py-2 text-xs font-bold min-h-[40px] cursor-pointer disabled:opacity-55"
                        >
                          Tunai
                        </button>
                        <button
                          type="button"
                          disabled={isMinor}
                          onClick={() => {
                            const res = startBusiness(game, bizTier, tName, true);
                            if (res.error) {
                              setNotice(res.error);
                              onSound?.('warn');
                            } else {
                              onUpdate(res.state);
                              setNotice(`Membuka ${tName} via pinjaman usaha.`);
                              onSound?.('good');
                            }
                          }}
                          className="px-btn flex-1 px-2.5 py-2 text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[40px] cursor-pointer disabled:opacity-55"
                        >
                          Kredit
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            )}
          </div>
        );
      })()}

      {/* SUB 4: HANKAM (TNI AD · AL · AU · POLRI) */}
      {sub === 'tni_polri' && (
        <div className="space-y-3">
          {activeTrack?.group !== 'tni_polri' &&
            renderUnderlineSubNav(
              'Submenu Pertahanan dan Keamanan',
              [
                { id: 'tni_ad', label: 'TNI AD', icon: Shield },
                { id: 'tni_al', label: 'TNI AL', icon: Globe2 },
                { id: 'tni_au', label: 'TNI AU', icon: ArrowUpRight },
                { id: 'polri', label: 'Polri', icon: ShieldCheck },
              ],
              tniSubTab,
              (id) => setTniSubTab(id),
            )}
          {activeTrack?.group === 'tni_polri'
            ? renderTrackCards(
                'tni_polri',
                activeTrack.labelId,
                '',
                undefined,
                [game.career.bureaucracyTrack!],
              )
            : (
              <>
                {tniSubTab === 'tni_ad' &&
                  renderTrackCards('tni_polri', 'TNI AD', '', 'tni_ad')}
                {tniSubTab === 'tni_al' &&
                  renderTrackCards('tni_polri', 'TNI AL', '', 'tni_al')}
                {tniSubTab === 'tni_au' &&
                  renderTrackCards('tni_polri', 'TNI AU', '', 'tni_au')}
                {tniSubTab === 'polri' &&
                  renderTrackCards('tni_polri', 'Polri', '', 'polri')}
              </>
            )}
        </div>
      )}

      {/* SUB 5: LEMBAGA HUKUM & PENGAWAS (MASING-MASING BERDIRI SENDIRI) */}
      {sub === 'hukum_lembaga' && (
        <div className="space-y-3">
          {activeTrack?.group !== 'hukum_lembaga' &&
            renderUnderlineSubNav(
              'Submenu Lembaga',
              [
                { id: 'hukum', label: 'Hukum', icon: Scale, badge: 4 },
                { id: 'pengawas', label: 'Pengawas', icon: ShieldCheck, badge: 5 },
              ],
              lembagaSubTab,
              (id) => setLembagaSubTab(id),
            )}
          {activeTrack?.group === 'hukum_lembaga'
            ? renderTrackCards(
                'hukum_lembaga',
                activeTrack.labelId,
                '',
                undefined,
                [game.career.bureaucracyTrack!],
              )
            : lembagaSubTab === 'hukum'
              ? renderTrackCards(
                  'hukum_lembaga',
                  'Lembaga Hukum',
                  '',
                  undefined,
                  ['kejaksaan', 'mahkamah_agung', 'mahkamah_konstitusi', 'komisi_yudisial', 'yudikatif'],
                )
              : renderTrackCards(
                  'hukum_lembaga',
                  'Pengawas & Intelijen',
                  '',
                  undefined,
                  ['kpk', 'bpk', 'bin', 'bawaslu', 'ombudsman', 'lembaga'],
                )}
        </div>
      )}

      {/* SUB 6: ASN */}
      {sub === 'asn' && (
        <div className="space-y-3">
          {activeTrack?.group !== 'asn' &&
            renderUnderlineSubNav(
              'Submenu ASN',
              [
                { id: 'umum', label: 'Umum', icon: Building2, badge: 3 },
                { id: 'khusus', label: 'Fungsional', icon: IdCard, badge: 3 },
              ],
              asnSubTab,
              (id) => setAsnSubTab(id),
            )}
          {activeTrack?.group === 'asn'
            ? renderTrackCards(
                'asn',
                activeTrack.labelId,
                '',
                undefined,
                [game.career.bureaucracyTrack!],
              )
            : asnSubTab === 'umum'
              ? renderTrackCards(
                  'asn',
                  'ASN Umum',
                  '',
                  undefined,
                  ['pns_daerah', 'asn_kementerian', 'asn_pppk'],
                )
              : renderTrackCards(
                  'asn',
                  'ASN Fungsional',
                  '',
                  undefined,
                  ['asn_kemenkeu', 'asn_diplomat', 'asn_guru_nakes'],
                )}
        </div>
      )}

      {/* SUB 7: BUMN */}
      {sub === 'bumn' && (
        <div className="space-y-3">
          {activeTrack?.group !== 'bumn' &&
            renderUnderlineSubNav(
              'Submenu Klaster BUMN',
              [
                { id: 'utama', label: 'Utama', icon: Landmark, badge: 3 },
                { id: 'strategis', label: 'Strategis', icon: Crown, badge: 4 },
              ],
              bumnSubTab,
              (id) => setBumnSubTab(id),
            )}
          {activeTrack?.group === 'bumn'
            ? renderTrackCards(
                'bumn',
                activeTrack.labelId,
                '',
                undefined,
                [game.career.bureaucracyTrack!],
              )
            : bumnSubTab === 'utama'
              ? renderTrackCards(
                  'bumn',
                  'BUMN Utama',
                  '',
                  undefined,
                  ['bumn_bank', 'bumn_energi', 'bumn_telko', 'bumn'],
                )
              : renderTrackCards(
                  'bumn',
                  'BUMN Strategis',
                  '',
                  undefined,
                  ['bumn_infra', 'bumn_industri', 'bumn_pangan', 'bumn_wisata'],
                )}
        </div>
      )}

      {/* SUB 8: RIWAYAT PENGABDIAN & KARIER */}
      {sub === 'riwayat' && (
        <div className="px-card p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#3E2C1E]/15 dark:border-white/15">
            <h3 className="text-sm font-extrabold text-[#1C130C] dark:text-white flex items-center gap-1.5">
              <History className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
              <span>Riwayat Pengabdian &amp; Karier</span>
            </h3>
            <span className="px-num text-[11px] font-bold text-[#6C5440] dark:text-[#CFC3E0]">
              {game.career.serviceHistory?.length ?? 0} catatan
            </span>
          </div>

          {(game.career.serviceHistory?.length ?? 0) === 0 ? (
            <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2] py-4 text-center">
              Belum ada riwayat pengabdian atau karier.
            </p>
          ) : (
            <div className="space-y-2">
              {[...(game.career.serviceHistory ?? [])].reverse().map((entry) => {
                const statusLabel =
                  entry.exitStatus === 'purnawirawan'
                    ? 'Purnawirawan'
                    : entry.exitStatus === 'pensiun'
                      ? 'Pensiun'
                      : entry.exitStatus === 'mutasi'
                        ? 'Mutasi'
                        : entry.exitStatus === 'promosi_kabinet'
                          ? 'Diangkat Menteri'
                          : entry.exitStatus === 'selesai_jabatan'
                            ? 'Selesai Jabatan'
                            : 'Mengundurkan Diri';
                return (
                  <div
                    key={entry.id}
                    className="px-bento-tile p-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[#1C130C] dark:text-white leading-snug">
                        {entry.retiredTitle || entry.lastTitle}
                      </div>
                      <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                        {entry.institution}
                        {entry.retiredTitle ? ` · Terakhir: ${entry.lastTitle}` : ''}
                      </div>
                      {entry.note && (
                        <div className="text-[10.5px] text-[#705845] dark:text-[#B8ACC9]">
                          {entry.note}
                        </div>
                      )}
                    </div>
                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0 px-num">
                      <span className="text-[10.5px] font-bold px-2 py-0.5 rounded bg-[#EFE2C5] dark:bg-[#352C44] text-[#3B2A1E] dark:text-[#FFD06B]">
                        {statusLabel}
                      </span>
                      <span className="text-[10.5px] text-[#705845] dark:text-[#B8ACC9]">
                        {entry.startYear}–{entry.endYear} ({entry.yearsServed} thn)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Modal Jenjang Karir ASN / BUMN */}
      {careerLadderModalTrack && (() => {
        const mTrack = BUREAUCRACY_TRACKS[careerLadderModalTrack];
        const mActive = game.career.bureaucracyTrack === careerLadderModalTrack;
        const mCurrentIdx = mActive ? game.career.bureaucracyRankIndex : -1;
        return (
          <DockSheet
            open
            ariaLabel={`Jenjang Karir ${mTrack.labelId}`}
            onClose={() => setCareerLadderModalTrack(null)}
            maxWidthClass="sm:max-w-lg"
            zIndexClass="z-[48]"
          >
              <div className="flex items-start justify-between gap-3 px-4 py-3 border-b-2 border-[#EFE2C5] dark:border-[#362E44] bg-[#F7EED7] dark:bg-[#1E1929] shrink-0">
                <div className="flex items-center gap-2.5 min-w-0">
                  <BureaucracyIcon track={careerLadderModalTrack} size={34} />
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-extrabold leading-tight truncate">
                      Jenjang Karir
                    </h3>
                    <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] truncate">
                      {mTrack.labelId}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setCareerLadderModalTrack(null)}
                  className="px-btn p-1.5 bg-[#FFFBF0] dark:bg-[#352C44] min-h-[34px] min-w-[34px] flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Tutup Jenjang Karir"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 space-y-3 overflow-y-auto">
                <div className="px-bento-tile p-3 text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-relaxed">
                  <strong className="text-[#1C130C] dark:text-white">Persyaratan Masuk:</strong>{' '}
                  {mTrack.reqs.summary}
                </div>

                <ol className="space-y-2">
                  {mTrack.ranks.map((rk, i) => {
                    const isCurrent = i === mCurrentIdx;
                    const isPassed = i < mCurrentIdx;
                    const stepReq = i > 0 ? getBureaucracyPromotionRequirement(careerLadderModalTrack, i) : null;
                    return (
                      <li
                        key={rk}
                        className={`rounded-xl border p-2.5 flex items-start gap-3 text-xs ${
                          isCurrent
                            ? 'bg-[#FFF0CC] dark:bg-[#3F3119] border-[#C99B3B] font-extrabold'
                            : isPassed
                              ? 'bg-[#EAF6EA] dark:bg-[#1E3325] border-[#4B9A52]/50 font-semibold'
                              : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#3E2C1E]/18 dark:border-white/10'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 px-num mt-0.5 ${
                            isCurrent
                              ? 'bg-[#B83224] text-white'
                              : isPassed
                                ? 'bg-[#2F7536] text-white'
                                : 'bg-[#EFE2C5] dark:bg-[#3B314D] text-[#3B2A1E] dark:text-[#E3DAF0]'
                          }`}
                        >
                          {i + 1}
                        </span>
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <div className="leading-snug">{rk}</div>
                          {stepReq && (
                            <div className="text-[10.5px] font-normal text-[#5A4331] dark:text-[#CFC3E0] px-num leading-snug">
                              Min. {stepReq.minRankYears} thn pangkat · {stepReq.minTotalYears} thn dinas · Usia ≥{stepReq.minAge} · SKP ≥{stepReq.minPerf} · Rep ≥{stepReq.minRep} · Jar ≥{stepReq.minNet} · Int ≥{stepReq.minIntegrity}
                            </div>
                          )}
                        </div>
                        {isCurrent && (
                          <span className="text-[10px] font-bold text-[#B83224] dark:text-[#FFD06B] shrink-0">
                            Aktif
                          </span>
                        )}
                        {isPassed && (
                          <span className="text-[10px] font-bold text-[#2F7536] dark:text-[#7CE085] shrink-0">
                            Selesai
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="p-3 border-t-2 border-[#EFE2C5] dark:border-[#362E44] flex justify-end bg-[#F7EED7]/50 dark:bg-[#1E1929]/50">
                <button
                  type="button"
                  onClick={() => setCareerLadderModalTrack(null)}
                  className="px-btn-primary px-4 py-2 text-xs font-bold min-h-[38px] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
          </DockSheet>
        );
      })()}
    </div>
  );
}

