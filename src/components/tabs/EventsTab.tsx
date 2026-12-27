import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  ArrowUpRight,
  Briefcase,
  Building2,
  ChevronDown,
  ChevronUp,
  Cloud,
  Coffee,
  Crown,
  Globe2,
  GraduationCap,
  Hammer,
  Landmark,
  ListOrdered,
  Lock,
  LogOut,
  MapPin,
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
  computeElectionWinProbability,
  ensureInvestments,
  ensureMarket,
  enterBureaucracyTrack,
  ensureWorldMeta,
  fireBusinessEmployees,
  fixBusinessCompliance,
  getAsnTransferStatus,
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
  requestPartyRecommendation,
  resignForPolitics,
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
  PoliticalLevelIcon,
  PropertyPixelIcon,
  WealthStatIcon,
  WorkPathIcon,
} from '../PixelItemIcon';
import { ChildhoodSchoolFriendsTab } from './ChildhoodTabs';
import { EducationTab } from './LifeTabs';
import { GovernanceWorkbench } from './GovernanceWorkbench';
import { PalaceCabinetTab } from './PalaceCabinetTab';
import { getTierConfig } from '../../data/politicalTiers';

import type { CareerSubTab, PoliticsSubTab, WealthSubTab, TabProps } from './economyPoliticsTypes';
export type { CareerSubTab, PoliticsSubTab, WealthSubTab, TabProps };

export function EventsTab({ game, onUpdate, onSound }: TabProps) {
  const evt = game.pendingEvent;
  const isMinor = game.age < 18;
  const meta = ensureWorldMeta(game);
  const ch = meta.childhood;
  const stageMeta = STAGE_LABELS[ch.stage];

  const categoryLabels: Record<string, string> = {
    childhood: 'Masa Kecil & Remaja',
    education: 'Pendidikan',
    family: 'Keluarga',
    career: 'Karier',
    policy: 'Kebijakan Publik',
    crisis: 'Peristiwa & Isu',
    party: 'Dinamika Partai',
    election: 'Pemilu',
    reshuffle: 'Kabinet',
  };

  return (
    <div className="space-y-4">
      {evt ? (
        <div className="px-card p-3.5 sm:p-6 space-y-3.5 overflow-hidden">
          <div className="text-[11px] font-extrabold text-[#B83224] dark:text-[#FFD06B] leading-snug">
            {evt.year} · {evt.age} thn · {categoryLabels[evt.category] ?? evt.category}
          </div>
          <h2 className="font-pixel text-base sm:text-lg font-bold text-[#1C130C] dark:text-white leading-snug break-words">
            {evt.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#4A3525] dark:text-[#E3DAF0] leading-relaxed">
            {evt.description}
          </p>
          <div className="space-y-2 pt-2.5 border-t-2 border-[#EFE2C5] dark:border-[#362E44]">
            {evt.choices.map((choice) => (
              <button
                key={choice.id}
                type="button"
                onClick={() => {
                  const next = applyEventChoice(game, choice);
                  onUpdate(next, `Keputusan: ${choice.label}`);
                  onSound?.(choice.dirtyFundDelta ? 'warn' : 'good');
                }}
                className="px-btn w-full p-3 sm:p-4 text-left bg-[#FFFBF0] dark:bg-[#2B2536] hover:bg-[#FFF3CF] dark:hover:bg-[#3A2E1B] active:scale-[0.98] transition-all min-h-[44px] cursor-pointer"
              >
                <div className="font-extrabold text-xs sm:text-sm text-[#1C130C] dark:text-white leading-snug">
                  {choice.label}
                </div>
                <div className="text-xs text-[#5A4331] dark:text-[#DDD2EC] mt-0.5 leading-relaxed">
                  {choice.summary}
                </div>
                {choice.effectHint && (
                  <div className="text-[11px] font-bold text-[#8F5F0D] dark:text-[#FFD06B] mt-1.5 leading-snug break-words">
                    {choice.effectHint}
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="px-card p-6 sm:p-8 text-center space-y-2">
          <h3 className="font-pixel text-sm sm:text-base font-bold">
            Tidak Ada Kejadian Menunggu
          </h3>
          <p className="text-xs sm:text-sm text-[#705845] dark:text-[#B8ACC9]">
            Tekan tombol <strong>+1 THN</strong> di dock bawah untuk melanjutkan ke kejadian berikutnya.
          </p>
        </div>
      )}

      {!isMinor && (
        <div className="px-card p-4 sm:p-5 space-y-3">
          <h3 className="font-pixel text-xs font-bold">Indikator Risiko &amp; Krisis</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <StatBar label="Risiko OTT KPK" value={game.ottRisk} tone="crimson" />
            <StatBar label="Tekanan Hoaks" value={game.hoaxPressure} tone="bronze" />
            <StatBar label="Kepuasan Publik" value={game.publicApproval} tone="forest" />
          </div>
        </div>
      )}
    </div>
  );
}

