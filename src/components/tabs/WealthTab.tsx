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
  sellPropertyDetailed,
  payOffDebt,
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
} from '../../types/game';
import { StatBar } from '../SealEmblem';
import { DockSheet } from '../DockSheet';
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
import { EducationTab, FamilyTab } from './LifeTabs';
import { GovernanceWorkbench } from './GovernanceWorkbench';
import { PalaceCabinetTab } from './PalaceCabinetTab';
import { getTierConfig } from '../../data/politicalTiers';
import { UnderlineSubTabBar } from '../SubMenuBar';
import { AnimatedNumber } from '../AnimatedNumber';

import type { CareerSubTab, PoliticsSubTab, WealthSubTab, TabProps } from './economyPoliticsTypes';
export type { CareerSubTab, PoliticsSubTab, WealthSubTab, TabProps };

function MiniSparkline({ points, color }: { points: number[]; color: string }) {
  const safePts = points.length >= 2 ? points : [100, 100];
  const min = Math.min(...safePts);
  const max = Math.max(...safePts);
  const span = Math.max(1, max - min);
  const width = 112;
  const height = 28;
  const pad = 3;
  const coords = safePts.map((val, idx) => {
    const x = pad + (idx / (safePts.length - 1)) * (width - pad * 2);
    const y = height - pad - ((val - min) / span) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const lastX = pad + (width - pad * 2);
  const lastY = height - pad - ((safePts[safePts.length - 1] - min) / span) * (height - pad * 2);
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="border border-[#4A3728]/30 dark:border-[#6A5C7E]/40 rounded bg-[#FFFBF0] dark:bg-[#1D1924] shrink-0"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
        points={coords.join(' ')}
      />
      <rect x={lastX - 2.2} y={lastY - 2.2} width="4.4" height="4.4" fill={color} />
    </svg>
  );
}

function NetWorthHistoryChart({
  history,
  currentYear,
  currentAge,
  currentNetWorth,
}: {
  history: { year: number; age: number; netWorth: number }[];
  currentYear: number;
  currentAge: number;
  currentNetWorth: number;
}) {
  const rawPoints =
    history.length > 0
      ? history[history.length - 1].year === currentYear
        ? history
        : [...history, { year: currentYear, age: currentAge, netWorth: currentNetWorth }]
      : [{ year: currentYear, age: currentAge, netWorth: currentNetWorth }];
  const points =
    rawPoints.length >= 2
      ? rawPoints
      : [
          {
            year: Math.max(2000, currentYear - 1),
            age: Math.max(0, currentAge - 1),
            netWorth: currentNetWorth,
          },
          rawPoints[0],
        ];
  const [activeIdx, setActiveIdx] = useState<number>(points.length - 1);
  const clampedIdx = Math.min(Math.max(0, activeIdx), points.length - 1);
  const active = points[clampedIdx];
  const first = points[0];
  const last = points[points.length - 1];
  const netDelta = last.netWorth - first.netWorth;
  const isUp = netDelta >= 0;
  const lineColor = isUp ? '#2F7536' : '#C43E2F';
  const fillId = isUp ? 'nwGradPos' : 'nwGradNeg';

  const vals = points.map((p) => p.netWorth);
  const minVal = Math.min(...vals);
  const maxVal = Math.max(...vals);
  const span = Math.max(1, maxVal - minVal);
  const peakIdx = vals.indexOf(maxVal);

  const w = 320;
  const h = 112;
  const padX = 12;
  const padTop = 14;
  const padBot = 18;
  const plotW = w - padX * 2;
  const plotH = h - padTop - padBot;

  const coords = points.map((p, i) => {
    const x = padX + (i / (points.length - 1)) * plotW;
    const y = padTop + plotH - ((p.netWorth - minVal) / span) * plotH;
    return { x, y, p };
  });

  const linePath = coords
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  const peakCoord = coords[peakIdx];
  const activeCoord = coords[clampedIdx];

  return (
    <div className="px-card p-3.5 sm:p-4 space-y-2.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            {isUp ? (
              <TrendingUp className="w-3.5 h-3.5 text-[#2F7536] dark:text-[#7CE085] shrink-0" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5 text-[#C43E2F] dark:text-[#FF8A7A] shrink-0" />
            )}
            <h4 className="font-pixel text-xs font-bold">Riwayat Kekayaan Bersih</h4>
          </div>
          <div className="px-num text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5">
            Tahun {active.year} ({active.age} thn):{' '}
            <strong className="text-[#1C130C] dark:text-[#FFD06B]">
              {formatRp(active.netWorth)}
            </strong>
          </div>
        </div>
        <div className="text-right shrink-0">
          <span
            className={`px-num inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
              isUp
                ? 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2A5E2E] dark:text-[#7CE085] border-[#2F7536]/40'
                : 'bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] border-[#C43E2F]/40'
            }`}
          >
            {isUp ? '+' : ''}
            {formatRp(netDelta)}
          </span>
          <div className="text-[10.5px] text-[#705845] dark:text-[#B8ACC9] mt-0.5 px-num">
            {points.length} titik data
          </div>
        </div>
      </div>

      <div className="relative rounded-lg border border-[#3E2C1E]/15 dark:border-white/10 bg-[#FFFBF0] dark:bg-[#1D1924] p-2">
        <svg
          viewBox={`0 0 ${w} ${h}`}
          className="w-full h-[112px] overflow-visible touch-none"
          role="img"
          aria-label="Grafik riwayat kekayaan bersih"
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
            setActiveIdx(Math.round(ratio * (points.length - 1)));
          }}
          onPointerLeave={() => setActiveIdx(points.length - 1)}
        >
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.28" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0.02" />
            </linearGradient>
          </defs>
          {[0, 0.5, 1].map((t) => {
            const gy = padTop + plotH * t;
            return (
              <line
                key={t}
                x1={padX}
                y1={gy}
                x2={w - padX}
                y2={gy}
                stroke="currentColor"
                strokeOpacity="0.12"
                strokeDasharray="3 3"
              />
            );
          })}
          <path d={areaPath} fill={`url(#${fillId})`} />
          <path
            d={linePath}
            fill="none"
            stroke={lineColor}
            strokeWidth="2.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {maxVal > minVal && (
            <g>
              <circle
                cx={peakCoord.x}
                cy={peakCoord.y}
                r="3.2"
                fill="#E5A93B"
                stroke="#FFFBF0"
                strokeWidth="1.2"
              />
            </g>
          )}
          <line
            x1={activeCoord.x}
            y1={padTop}
            x2={activeCoord.x}
            y2={padTop + plotH}
            stroke={lineColor}
            strokeOpacity="0.35"
            strokeDasharray="2 2"
          />
          <circle
            cx={activeCoord.x}
            cy={activeCoord.y}
            r="4.5"
            fill={lineColor}
            stroke="#FFFBF0"
            strokeWidth="1.6"
          />
          <text
            x={padX}
            y={h - 3}
            fontSize="9"
            fill="currentColor"
            fillOpacity="0.6"
          >
            {first.year}
          </text>
          <text
            x={w - padX}
            y={h - 3}
            fontSize="9"
            textAnchor="end"
            fill="currentColor"
            fillOpacity="0.6"
          >
            {last.year}
          </text>
        </svg>
        <div className="flex items-center justify-between gap-2 text-[10px] text-[#705845] dark:text-[#B8ACC9] px-num mt-1">
          <span>Min: {formatRp(minVal)}</span>
          <span className="text-[#9E6B15] dark:text-[#FFD06B] font-bold">
            Puncak: {formatRp(maxVal)} ({points[peakIdx].year})
          </span>
        </div>
      </div>
    </div>
  );
}

export function WealthTab({
  game,
  onUpdate,
  onSound,
  initialWealthSub,
}: TabProps) {
  const [notice, setNotice] = useState<string | null>(null);
  const [subTab, setSubTab] = useState<WealthSubTab>(
    initialWealthSub && initialWealthSub !== 'keluarga' ? initialWealthSub : 'properti',
  );
  const [presetAmt, setPresetAmt] = useState<number>(50);
  const [presetsOpen, setPresetsOpen] = useState<boolean>(false);
  const [customAmt, setCustomAmt] = useState<Record<string, string>>({});
  const [sellAmt, setSellAmt] = useState<Record<string, string>>({});
  const [expandedInvId, setExpandedInvId] = useState<string | null>(null);
  const [invMode, setInvMode] = useState<Record<string, 'buy' | 'sell'>>({});
  const [assetsDropdownOpen, setAssetsDropdownOpen] = useState<boolean>(false);
  const [openAssetCats, setOpenAssetCats] = useState<Record<string, boolean>>({});
  const [debtsDropdownOpen, setDebtsDropdownOpen] = useState<boolean>(false);
  const [expandedPropUid, setExpandedPropUid] = useState<string | null>(null);
  const [propFilter, setPropFilter] = useState<'all' | 'house' | 'commercial' | 'land' | 'vehicle'>('all');

  useEffect(() => {
    if (initialWealthSub && initialWealthSub !== 'keluarga') {
      setSubTab(initialWealthSub);
    }
  }, [initialWealthSub]);

  const w = getWealthSummary(game);
  const ch = ensureWorldMeta(game).childhood;
  const market = ensureMarket(game);
  const holdings = ensureInvestments(game);
  const netCashflow = w.annualIncome - w.annualExpenses;

  const sentimentStyle: Record<string, string> = {
    bull: 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2A5E2E] dark:text-[#7CE085] border-[#4B9A52]',
    neutral: 'bg-[#DCECF9] dark:bg-[#1E2B3A] text-[#23486E] dark:text-[#8EC5F0] border-[#4A89B8]',
    bear: 'bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#7D520F] dark:text-[#F5C45E] border-[#E5A93B]',
    crisis: 'bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] border-[#C43E2F]',
  };

  const riskBadgeStyle: Record<string, string> = {
    sangat_rendah: 'bg-[#FBE7B5] dark:bg-[#3A2E1B] text-[#7D520F] dark:text-[#FFD06B] border-[#C98A1C] dark:border-[#D9A243]',
    rendah: 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2A5E2E] dark:text-[#7CE085] border-[#4B9A52] dark:border-[#5AB062]',
    menengah: 'bg-[#DCECF9] dark:bg-[#1E2B3A] text-[#23486E] dark:text-[#8EC5F0] border-[#4A89B8] dark:border-[#5D9CD0]',
    tinggi: 'bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] border-[#C43E2F] dark:border-[#D96B5E]',
  };

  const pnlPct =
    w.investmentCost > 0 ? Math.round((w.investmentPnL / w.investmentCost) * 1000) / 10 : 0;

  return (
    <div className="space-y-3">
      {game.age < 18 && (
        <div className="px-card px-3.5 py-2.5 bg-[#FFF3CF] dark:bg-[#3A2E1B] flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-[#2B1D13] dark:text-[#FFFBF0]">
            Rumah Orang Tua · Saku <span className="px-num">Rp {ch.allowance} rb</span>
          </span>
          <span className="text-[11px] font-bold text-[#9E6B15] dark:text-[#F0B94E] shrink-0">
            Buka 18 thn
          </span>
        </div>
      )}
      {notice && (
        <div className="px-card px-3.5 py-2.5 text-xs border-[#E5A93B] bg-[#FFF3CF]/70 dark:bg-[#3A2E1B] text-[#2B1D13] dark:text-[#FFFBF0]">
          {notice}
        </div>
      )}

      {/* Cardless Underline Sub-Tab Navigation matching Keluarga */}
      <UnderlineSubTabBar
        ariaLabel="Submenu Harta"
        activeId={subTab}
        items={[
          { id: 'arus_kas', label: 'Arus Kas', icon: Receipt },
          { id: 'properti', label: 'Properti', icon: Building2 },
          { id: 'investasi', label: 'Investasi', icon: TrendingUp },
        ]}
        onSelect={(id) => {
          setSubTab(id);
          onSound?.('click');
        }}
      />

      {/* =========================================
          SUB-TAB: ARUS KAS (SIMPEL — TANPA GRAFIK)
          ========================================= */}
      {subTab === 'arus_kas' && (
        <div className="space-y-3">
          {game.age < 18 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="px-card p-3.5 space-y-2">
                <div className="flex items-center justify-between border-b border-[#EFE2C5] dark:border-[#362E44] pb-1.5">
                  <span className="font-pixel text-xs font-bold flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-[#2F7536] dark:text-[#7CE085]" />
                    Pemasukan
                  </span>
                  <span className="px-num text-xs font-extrabold text-[#2F7536] dark:text-[#7CE085]">
                    Rp {ch.allowance} rb
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-[#4A3525] dark:text-[#E3DAF0]">Uang Saku</span>
                  <span className="px-num font-bold text-[#2F7536] dark:text-[#7CE085]">Rp {ch.allowance} rb</span>
                </div>
              </div>

              <div className="px-card p-3.5 space-y-2">
                <div className="flex items-center justify-between border-b border-[#EFE2C5] dark:border-[#362E44] pb-1.5">
                  <span className="font-pixel text-xs font-bold flex items-center gap-1.5">
                    <TrendingDown className="w-3.5 h-3.5 text-[#C43E2F] dark:text-[#FF8A7A]" />
                    Pengeluaran
                  </span>
                  <span className="px-num text-xs font-extrabold text-[#4A3525] dark:text-[#E3DAF0]">Rp 0</span>
                </div>
                <div className="text-xs text-[#4A3525] dark:text-[#E3DAF0]">
                  Ditanggung orang tua.
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="px-card p-3.5 space-y-2">
                  <div className="flex items-center justify-between border-b border-[#EFE2C5] dark:border-[#362E44] pb-1.5">
                    <span className="font-pixel text-xs font-bold flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-[#2F7536] dark:text-[#7CE085]" />
                      Pemasukan
                    </span>
                    <span className="px-num text-xs font-extrabold text-[#2F7536] dark:text-[#7CE085]">
                      +<AnimatedNumber value={w.annualIncome} format={(n) => formatRp(Math.round(n))} />
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {[
                      ['Gaji', w.salaryIncome],
                      ['Usaha', w.businessProfit],
                      ['Sewa', w.propertyIncome],
                      ['Dividen', w.investmentDividend],
                    ]
                      .filter(([, val]) => Number(val) > 0)
                      .map(([lbl, val]) => (
                        <div key={String(lbl)} className="flex justify-between gap-2">
                          <span className="text-[#4A3525] dark:text-[#E3DAF0]">{lbl}</span>
                          <span className="px-num font-bold text-[#2F7536] dark:text-[#7CE085]">
                            +{formatRp(Number(val))}
                          </span>
                        </div>
                      ))}
                    {w.annualIncome <= 0 && (
                      <div className="text-[#705845] dark:text-[#B8ACC9]">Belum ada pemasukan.</div>
                    )}
                  </div>
                </div>

                <div className="px-card p-3.5 space-y-2">
                  <div className="flex items-center justify-between border-b border-[#EFE2C5] dark:border-[#362E44] pb-1.5">
                    <span className="font-pixel text-xs font-bold flex items-center gap-1.5">
                      <TrendingDown className="w-3.5 h-3.5 text-[#C43E2F] dark:text-[#FF8A7A]" />
                      Pengeluaran
                    </span>
                    <span className="px-num text-xs font-extrabold text-[#C43E2F] dark:text-[#FF8A7A]">
                      -<AnimatedNumber value={w.annualExpenses} format={(n) => formatRp(Math.round(n))} />
                    </span>
                  </div>
                  <div className="space-y-1.5 text-xs">
                    {[
                      ['BPJS & Pajak', w.bpjsKes + w.bpjsTk + w.pph21],
                      ['Keluarga', w.familyCost],
                      ['Anak', w.childExpenses],
                      ['Cicilan', w.debtPayments],
                      ['Perawatan', w.propertyMaint],
                      ['Kuliah', w.tuition],
                    ]
                      .filter(([, val]) => Number(val) > 0)
                      .map(([lbl, val]) => (
                        <div key={String(lbl)} className="flex justify-between gap-2">
                          <span className="text-[#4A3525] dark:text-[#E3DAF0]">{lbl}</span>
                          <span className="px-num font-bold text-[#C43E2F] dark:text-[#FF8A7A]">
                            -{formatRp(Number(val))}
                          </span>
                        </div>
                      ))}
                    {w.annualExpenses <= 0 && (
                      <div className="text-[#705845] dark:text-[#B8ACC9]">Belum ada pengeluaran.</div>
                    )}
                  </div>
                </div>
              </div>

              <div className="px-card px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#4A3525] dark:text-[#E3DAF0]">
                  {netCashflow >= 0 ? 'Sisa / Tahun' : 'Kurang / Tahun'}
                </span>
                <span
                  className={`px-num text-sm font-extrabold ${
                    netCashflow >= 0
                      ? 'text-[#2F7536] dark:text-[#7CE085]'
                      : 'text-[#C43E2F] dark:text-[#FF8A7A]'
                  }`}
                >
                  {netCashflow >= 0 ? '+' : ''}
                  <AnimatedNumber value={netCashflow} format={(n) => formatRp(Math.round(n))} />
                </span>
              </div>

              <NetWorthHistoryChart
                history={ensureWorldMeta(game).netWorthHistory ?? []}
                currentYear={game.year}
                currentAge={game.age}
                currentNetWorth={w.netWorth}
              />

              {game.dirtyFunds > 0 && (
                <div className="flex items-center gap-2 text-[11px] font-bold text-[#C43E2F] dark:text-[#FF8A7A] px-1">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Dana tak resmi: {formatRp(game.dirtyFunds)} (OTT {game.ottRisk}%)
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* =========================================
          SUB-TAB 3: INVESTASI (RINGKAS — BELI & JUAL)
          ========================================= */}
      {subTab === 'investasi' && (
        <div className="space-y-3">
          {/* Compact Portfolio Overview */}
          <div className="px-card p-3.5 sm:p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <TrendingUp className="w-4 h-4 text-[#3C7D42] dark:text-[#7CE085] shrink-0" />
                <h3 className="font-pixel text-xs sm:text-sm font-bold truncate">
                  Investasi
                </h3>
              </div>
              <span
                className={`border-2 rounded px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${
                  sentimentStyle[market.sentiment] ?? sentimentStyle.neutral
                }`}
              >
                {market.label}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="px-card-flat p-2 min-w-0">
                <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] truncate">Total Nilai</div>
                <div className="px-num text-xs sm:text-sm font-extrabold truncate">
                  {formatRp(w.investmentValue)}
                </div>
              </div>
              <div className="px-card-flat p-2 min-w-0">
                <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] truncate">Untung/Rugi</div>
                <div
                  className={`px-num text-xs sm:text-sm font-extrabold truncate ${
                    w.investmentPnL > 0
                      ? 'text-[#3C7D42] dark:text-[#7CE085]'
                      : w.investmentPnL < 0
                        ? 'text-[#C43E2F] dark:text-[#FF8A7A]'
                        : 'text-[#2B1D13] dark:text-[#FFFBF0]'
                  }`}
                >
                  {w.investmentPnL >= 0 ? '+' : ''}
                  {pnlPct}%
                </div>
              </div>
              <div className="px-card-flat p-2 min-w-0">
                <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] truncate">Dividen/thn</div>
                <div className="px-num text-xs sm:text-sm font-extrabold text-[#2E5A88] dark:text-[#8EC5F0] truncate">
                  +{formatRp(w.investmentDividend)}
                </div>
              </div>
            </div>

            {w.investmentValue > 0 && (
              <div className="h-2.5 w-full border border-[#4A3728] dark:border-[#6A5C7E] rounded overflow-hidden flex bg-[#EFE2C5] dark:bg-[#1D1924]">
                {INVESTMENT_CATALOG.map((item) => {
                  const h = holdings.find((x) => x.id === item.id);
                  const pct = h && w.investmentValue > 0 ? (h.currentValue / w.investmentValue) * 100 : 0;
                  if (pct <= 0) return null;
                  return (
                    <div
                      key={item.id}
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                      title={`${item.ticker}: ${Math.round(pct)}%`}
                    />
                  );
                })}
              </div>
            )}

            {/* Collapsible Quick Presets */}
            <div className="pt-1 border-t border-[#EFE2C5] dark:border-[#362E44]">
              <button
                type="button"
                onClick={() => {
                  setPresetsOpen((v) => !v);
                  onSound?.('click');
                }}
                className="w-full flex items-center justify-between text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0] py-1 cursor-pointer"
                aria-expanded={presetsOpen}
              >
                <span>Paket Alokasi Cepat</span>
                {presetsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
              {presetsOpen && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center gap-1.5">
                    {[25, 50, 100, 250].map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => setPresetAmt(amt)}
                        className={`px-btn px-2 py-1 px-num text-[11px] font-bold min-h-[30px] cursor-pointer ${
                          presetAmt === amt
                            ? 'bg-[#E5A93B] text-[#2B1D13]'
                            : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#2B1D13] dark:text-[#FFFBF0]'
                        }`}
                      >
                        {amt}jt
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {INVESTMENT_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        disabled={game.age < 18}
                        onClick={() => {
                          const res = applyInvestmentPreset(game, preset.id, presetAmt);
                          if (res.error) {
                            setNotice(res.error);
                            onSound?.('warn');
                          } else {
                            onUpdate(res.state);
                            setNotice(`Paket ${preset.label} Rp ${presetAmt} jt berhasil dibeli.`);
                            onSound?.('coin');
                          }
                        }}
                        className="px-btn p-2 text-center bg-[#FFFBF0] dark:bg-[#2B2536] disabled:opacity-50 cursor-pointer"
                      >
                        <div className="text-[11px] font-extrabold">{preset.label}</div>
                        <div className="px-num text-[10px] text-[#5A4331] dark:text-[#D2C7E2]">{presetAmt}jt</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Compact Expandable Buy/Sell Instrument List */}
          <div className="px-card divide-y-2 divide-[#EFE2C5] dark:divide-[#362E44] overflow-hidden">
            {INVESTMENT_CATALOG.map((item) => {
              const holding = holdings.find((h) => h.id === item.id) ?? {
                id: item.id as InvestmentId,
                investedCapital: 0,
                currentValue: 0,
                lastReturnPct: 0,
              };
              const lastChg = market.lastChanges[item.id] ?? 0;
              const pnl = holding.currentValue - holding.investedCapital;
              const hPnlPct =
                holding.investedCapital > 0
                  ? Math.round((pnl / holding.investedCapital) * 1000) / 10
                  : 0;
              const points = market.history[item.id] ?? [100, 100];
              const isOpen = expandedInvId === item.id;
              void points;

              return (
                <div key={item.id} className="bg-[#FFFDF7] dark:bg-[#241E2E]">
                  <button
                    type="button"
                    onClick={() => {
                      setExpandedInvId(isOpen ? null : item.id);
                      onSound?.('click');
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left min-h-[54px] cursor-pointer transition-colors ${
                      isOpen ? 'bg-[#FFF8E3]/80 dark:bg-[#2F281F]' : 'hover:bg-[#FAF1D9]/60 dark:hover:bg-[#2B2536]'
                    }`}
                    aria-expanded={isOpen}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <InvestmentPixelIcon id={item.id} size={34} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-xs sm:text-sm font-extrabold truncate text-[#1C130C] dark:text-white">
                            {item.nameId}
                          </span>
                          <span className="px-num text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EFE2C5] dark:bg-[#2B2536] shrink-0">
                            {item.ticker}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] mt-0.5">
                          <span
                            className={`px-num font-bold inline-flex items-center gap-0.5 ${
                              lastChg >= 0
                                ? 'text-[#3C7D42] dark:text-[#7CE085]'
                                : 'text-[#C43E2F] dark:text-[#FF8A7A]'
                            }`}
                          >
                            {lastChg >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {lastChg >= 0 ? '+' : ''}
                            {lastChg}%
                          </span>
                          <span className="text-[#5A4331] dark:text-[#D2C7E2] truncate">
                            {item.riskLabelId}
                            {item.dividendYieldPct > 0 ? ` · Div ${item.dividendYieldPct}%` : ''}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right">
                        <div className="px-num text-xs font-extrabold text-[#1C130C] dark:text-[#FFD06B]">
                          {holding.currentValue > 0 ? formatRp(holding.currentValue) : '—'}
                        </div>
                        {holding.currentValue > 0 && (
                          <div
                            className={`px-num text-[10px] font-bold ${
                              pnl >= 0
                                ? 'text-[#3C7D42] dark:text-[#7CE085]'
                                : 'text-[#C43E2F] dark:text-[#FF8A7A]'
                            }`}
                          >
                            {pnl >= 0 ? '+' : ''}
                            {hPnlPct}%
                          </div>
                        )}
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-[#5A4331] dark:text-[#D2C7E2]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[#5A4331] dark:text-[#D2C7E2]" />
                      )}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {(() => {
            const activeItem = INVESTMENT_CATALOG.find((it) => it.id === expandedInvId);
            if (!activeItem) return null;
            const holding = holdings.find((h) => h.id === activeItem.id) ?? {
              id: activeItem.id as InvestmentId,
              investedCapital: 0,
              currentValue: 0,
              lastReturnPct: 0,
            };
            const lastChg = market.lastChanges[activeItem.id] ?? 0;
            const pnl = holding.currentValue - holding.investedCapital;
            const hPnlPct =
              holding.investedCapital > 0
                ? Math.round((pnl / holding.investedCapital) * 1000) / 10
                : 0;
            const points = market.history[activeItem.id] ?? [100, 100];
            const mode = invMode[activeItem.id] ?? 'buy';
            const buyVal = customAmt[activeItem.id] ?? '';
            const sVal = sellAmt[activeItem.id] ?? '';
            const maxBuy = Math.max(0, Math.floor(game.cash));

            return (
              <DockSheet
                open={Boolean(activeItem)}
                onClose={() => setExpandedInvId(null)}
                ariaLabel={`Kelola ${activeItem.nameId}`}
              >
                <div className="px-4 py-2.5 bg-[#F7EED7] dark:bg-[#1E1929] border-b border-[#3E2C1E]/15 dark:border-white/10 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <InvestmentPixelIcon id={activeItem.id} size={28} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <h3 className="text-sm font-extrabold truncate text-[#1C130C] dark:text-white">
                          {activeItem.nameId} ({activeItem.ticker})
                        </h3>
                        <span className="px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-[#EFE2C5] dark:bg-[#352C44] text-[#4A3525] dark:text-[#FFD06B] shrink-0">
                          Investasi
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] truncate">
                        Perubahan {lastChg >= 0 ? '+' : ''}{lastChg}% · {activeItem.riskLabelId}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setExpandedInvId(null)}
                    aria-label="Tutup panel investasi"
                    className="p-1.5 rounded-lg hover:bg-[#EFE2C5] dark:hover:bg-[#352C44] text-[#4A3525] dark:text-[#E3DAF0] shrink-0 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="p-4 overflow-y-auto space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="space-y-1 text-xs min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className={`font-bold px-1.5 py-0.5 border rounded text-[10.5px] ${riskBadgeStyle[activeItem.risk]}`}>
                          {activeItem.riskLabelId}
                        </span>
                        {activeItem.dividendYieldPct > 0 && (
                          <span className="px-num text-[10.5px] font-bold text-[#2F7536] dark:text-[#7CE085]">
                            Div {activeItem.dividendYieldPct}%/thn
                          </span>
                        )}
                      </div>
                      <div className="px-num text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                        Modal: <strong className="text-[#1C130C] dark:text-white">{formatRp(holding.investedCapital)}</strong> · Nilai:{' '}
                        <strong className="text-[#1C130C] dark:text-[#FFD06B]">{formatRp(holding.currentValue)}</strong>
                        {holding.currentValue > 0 && (
                          <span className={`ml-1.5 font-bold ${pnl >= 0 ? 'text-[#2F7536] dark:text-[#7CE085]' : 'text-[#C43E2F] dark:text-[#FF8A7A]'}`}>
                            ({pnl >= 0 ? '+' : ''}{hPnlPct}%)
                          </span>
                        )}
                      </div>
                      <div className="px-num text-[10.5px] text-[#705845] dark:text-[#B8ACC9]">
                        Rentang hasil: {activeItem.minReturnPct}% s.d. +{activeItem.maxReturnPct}%
                      </div>
                    </div>
                    <MiniSparkline points={points} color={activeItem.color} />
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 bg-[#EFE2C5]/70 dark:bg-[#191421] p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setInvMode((prev) => ({ ...prev, [activeItem.id]: 'buy' }))}
                      className={`py-2 rounded text-xs font-extrabold cursor-pointer transition-colors ${
                        mode === 'buy' ? 'bg-[#2F7536] text-white' : 'text-[#4A3525] dark:text-[#D2C7E2]'
                      }`}
                    >
                      Beli
                    </button>
                    <button
                      type="button"
                      onClick={() => setInvMode((prev) => ({ ...prev, [activeItem.id]: 'sell' }))}
                      className={`py-2 rounded text-xs font-extrabold cursor-pointer transition-colors ${
                        mode === 'sell' ? 'bg-[#B83224] text-white' : 'text-[#4A3525] dark:text-[#D2C7E2]'
                      }`}
                    >
                      Jual {holding.currentValue > 0 ? `(${formatRp(holding.currentValue)})` : ''}
                    </button>
                  </div>

                  {mode === 'buy' ? (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                        <span>Pilih porsi dari uang kas</span>
                        <span className="px-num font-bold text-[#1C130C] dark:text-white">
                          Kas: {formatRp(maxBuy)}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {([10, 25, 100] as const).map((pct) => {
                          const amt = pct === 100 ? maxBuy : Math.floor((maxBuy * pct) / 100);
                          const belowMin = amt < activeItem.minInvest;
                          return (
                            <button
                              key={pct}
                              type="button"
                              disabled={game.age < 18 || belowMin}
                              onClick={() => {
                                const res = buyInvestment(game, activeItem.id, amt);
                                if (res.error) {
                                  setNotice(res.error);
                                  onSound?.('warn');
                                } else {
                                  onUpdate(res.state);
                                  setNotice(`Membeli ${activeItem.nameId} ${pct}% kas (${formatRp(amt)}).`);
                                  onSound?.('coin');
                                }
                              }}
                              className={`py-2 px-2 flex flex-col items-center justify-center gap-0.5 min-h-[48px] transition-all active:scale-[0.96] disabled:opacity-45 cursor-pointer ${
                                pct === 100
                                  ? 'px-btn bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#2B1C0E] dark:text-[#FFD06B]'
                                  : 'px-btn-primary'
                              }`}
                            >
                              <span className="px-num text-xs font-extrabold leading-tight">
                                {pct}%
                              </span>
                              <span className="px-num text-[10px] font-bold leading-tight opacity-90 truncate max-w-full">
                                {belowMin ? `< ${formatRp(activeItem.minInvest)}` : formatRp(amt)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          min={activeItem.minInvest}
                          inputMode="numeric"
                          placeholder={`Nominal jt (min ${activeItem.minInvest})`}
                          value={buyVal}
                          disabled={game.age < 18}
                          onChange={(e) =>
                            setCustomAmt((prev) => ({ ...prev, [activeItem.id]: e.target.value }))
                          }
                          className="flex-1 min-w-0 px-2.5 py-2 border-2 border-[#4A3728] dark:border-[#6A5C7E] rounded bg-[#FFFBF0] dark:bg-[#1D1924] text-[#2B1D13] dark:text-[#FFFBF0] px-num text-xs disabled:opacity-50"
                        />
                        <button
                          type="button"
                          disabled={game.age < 18}
                          onClick={() => {
                            const n = Number(buyVal);
                            const res = buyInvestment(game, activeItem.id, n);
                            if (res.error) {
                              setNotice(res.error);
                              onSound?.('warn');
                            } else {
                              onUpdate(res.state);
                              setCustomAmt((prev) => ({ ...prev, [activeItem.id]: '' }));
                              setNotice(`Membeli ${activeItem.nameId} Rp ${Math.round(n)} jt.`);
                              onSound?.('coin');
                            }
                          }}
                          className="px-btn-gold px-4 py-2 font-pixel text-xs font-bold min-h-[38px] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                        >
                          Beli
                        </button>
                      </div>
                    </div>
                  ) : holding.currentValue <= 0 ? (
                    <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2] text-center py-2">
                      Belum punya posisi {activeItem.nameId} untuk dijual.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            ['quarter', '25%'],
                            ['half', '50%'],
                            ['all', 'Semua'],
                          ] as const
                        ).map(([sellMode, lbl]) => (
                          <button
                            key={sellMode}
                            type="button"
                            disabled={game.age < 18}
                            onClick={() => {
                              const res = sellInvestment(game, activeItem.id, sellMode);
                              if (res.error) {
                                setNotice(res.error);
                                onSound?.('warn');
                              } else {
                                onUpdate(res.state);
                                const pnlVal = res.pnl ?? 0;
                                setNotice(
                                  `Menjual ${activeItem.nameId} Rp ${res.proceeds} jt (${pnlVal >= 0 ? 'untung +' : 'rugi '}Rp ${pnlVal} jt).`,
                                );
                                onSound?.(pnlVal >= 0 ? 'good' : 'warn');
                              }
                            }}
                            className="px-btn py-2 text-xs font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] min-h-[38px] cursor-pointer disabled:opacity-50"
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          min={1}
                          max={Math.round(holding.currentValue)}
                          inputMode="numeric"
                          placeholder={`Nominal jt (maks ${Math.round(holding.currentValue)})`}
                          value={sVal}
                          disabled={game.age < 18}
                          onChange={(e) =>
                            setSellAmt((prev) => ({ ...prev, [activeItem.id]: e.target.value }))
                          }
                          className="flex-1 min-w-0 px-2.5 py-2 border-2 border-[#4A3728] dark:border-[#6A5C7E] rounded bg-[#FFFBF0] dark:bg-[#1D1924] text-[#2B1D13] dark:text-[#FFFBF0] px-num text-xs disabled:opacity-50"
                        />
                        <button
                          type="button"
                          disabled={game.age < 18}
                          onClick={() => {
                            const n = Number(sVal);
                            const res = sellInvestment(game, activeItem.id, 'custom', n);
                            if (res.error) {
                              setNotice(res.error);
                              onSound?.('warn');
                            } else {
                              onUpdate(res.state);
                              setSellAmt((prev) => ({ ...prev, [activeItem.id]: '' }));
                              const pnlVal = res.pnl ?? 0;
                              setNotice(
                                `Menjual ${activeItem.nameId} Rp ${res.proceeds} jt (${pnlVal >= 0 ? 'untung +' : 'rugi '}Rp ${pnlVal} jt).`,
                              );
                              onSound?.(pnlVal >= 0 ? 'good' : 'warn');
                            }
                          }}
                          className="px-btn px-4 py-2 font-pixel text-xs font-bold bg-[#B83224] text-white min-h-[38px] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                        >
                          Jual
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </DockSheet>
            );
          })()}
        </div>
      )}

      {/* =========================================
          SUB-TAB 4: ASET (RINGKAS — DIMILIKI & KATALOG INDONESIA)
          ========================================= */}
      {subTab === 'properti' && (() => {
        const filteredCatalog =
          propFilter === 'all'
            ? PROPERTY_CATALOG
            : PROPERTY_CATALOG.filter((it) => it.category === propFilter);
        const totalOwnedVal = Math.round(
          game.properties.reduce((s, p) => s + p.purchasePrice, 0),
        );
        const getCatLabel = (cat: string) =>
          cat === 'house'
            ? 'Hunian'
            : cat === 'commercial'
              ? 'Komersial'
              : cat === 'land'
                ? 'Tanah'
                : 'Kendaraan';
        return (
          <div className="space-y-3">
            {/* 1. OWNED ASSETS ACCORDION */}
            <div className="px-card overflow-hidden">
              <button
                type="button"
                onClick={() => {
                  setAssetsDropdownOpen((v) => !v);
                  onSound?.('click');
                }}
                className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left min-h-[50px] bg-[#F7EED7] dark:bg-[#1E1929] cursor-pointer"
                aria-expanded={assetsDropdownOpen}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <PixelIconBox bg="#DCF2DC" size={32}>
                    <Building2 className="w-4 h-4 text-[#2E7D32]" />
                  </PixelIconBox>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white truncate">
                      Aset Dimiliki
                    </div>
                    <div className="px-num text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085] truncate">
                      {game.properties.length === 0 ? 'Kosong' : formatRp(totalOwnedVal)}
                    </div>
                  </div>
                </div>
                {assetsDropdownOpen ? (
                  <ChevronUp className="w-4 h-4 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 shrink-0" />
                )}
              </button>

              {assetsDropdownOpen && (
                <div className="p-2.5 sm:p-3 border-t-2 border-[#EFE2C5] dark:border-[#362E44] space-y-2">
                  {game.properties.length === 0 ? (
                    <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2] text-center py-2">
                      {game.age < 18 ? 'Masih di rumah orang tua.' : 'Belum ada aset.'}
                    </p>
                  ) : (
                    (['house', 'commercial', 'land', 'vehicle'] as const)
                      .map((cat) => ({
                        cat,
                        items: game.properties.filter((p) => p.category === cat),
                      }))
                      .filter((g) => g.items.length > 0)
                      .map(({ cat, items }) => {
                        const catOpen = Boolean(openAssetCats[cat]);
                        const catTotal = Math.round(
                          items.reduce((s, p) => s + p.purchasePrice, 0),
                        );
                        return (
                          <div
                            key={cat}
                            className="rounded-xl border-2 border-[#E2D4B7] dark:border-[#3E3550] overflow-hidden bg-[#FFFBF0] dark:bg-[#241E2E]"
                          >
                            <button
                              type="button"
                              onClick={() => {
                                setOpenAssetCats((prev) => ({
                                  ...prev,
                                  [cat]: !prev[cat],
                                }));
                                onSound?.('click');
                              }}
                              aria-expanded={catOpen}
                              className="w-full px-3 py-2 flex items-center justify-between gap-2 text-left min-h-[42px] bg-[#F4EAD2] dark:bg-[#2D2638] cursor-pointer"
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="text-xs font-extrabold text-[#1C130C] dark:text-white truncate">
                                  {getCatLabel(cat)}
                                </span>
                                <span className="text-[10.5px] font-bold text-[#705845] dark:text-[#B8ACC9] shrink-0">
                                  {items.length} unit
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <span className="px-num text-[11px] font-extrabold text-[#2F7536] dark:text-[#7CE085]">
                                  {formatRp(catTotal)}
                                </span>
                                {catOpen ? (
                                  <ChevronUp className="w-4 h-4 text-[#5A4331] dark:text-[#D2C7E2]" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-[#5A4331] dark:text-[#D2C7E2]" />
                                )}
                              </div>
                            </button>

                            {catOpen && (
                              <div className="p-2 space-y-1.5 border-t border-[#3E2C1E]/10 dark:border-white/10">
                                {items.map((p) => {
                                  const isOpen = expandedPropUid === p.uid;
                                  const sellPrice = Math.round(p.purchasePrice * 0.7);
                                  return (
                                    <div
                                      key={p.uid}
                                      className={`rounded-xl border-2 overflow-hidden transition-colors ${
                                        isOpen
                                          ? 'border-[#B83224] dark:border-[#FFD06B] bg-[#FFF8E3]/80 dark:bg-[#2F281F]'
                                          : 'border-[#E2D4B7] dark:border-[#3E3550] bg-[#FFFDF7] dark:bg-[#2B2536]'
                                      }`}
                                    >
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setExpandedPropUid(isOpen ? null : p.uid);
                                          onSound?.('click');
                                        }}
                                        className="w-full p-2.5 flex items-center justify-between gap-2 text-left min-h-[46px] cursor-pointer"
                                        aria-expanded={isOpen}
                                      >
                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                          <PropertyPixelIcon catalogId={p.catalogId} size={32} />
                                          <div className="min-w-0">
                                            <div className="font-extrabold text-xs truncate text-[#1C130C] dark:text-white">
                                              {p.name}
                                            </div>
                                            <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] truncate">
                                              {p.annualIncome > 0 ? `+${formatRp(p.annualIncome)}/thn` : getCatLabel(p.category)}
                                              {p.financed ? ' · Kredit' : ''}
                                            </div>
                                          </div>
                                        </div>
                                        <div className="flex items-center gap-1.5 shrink-0">
                                          <span className="px-num text-xs font-extrabold text-[#1C130C] dark:text-[#FFD06B]">
                                            {formatRp(p.purchasePrice)}
                                          </span>
                                          {isOpen ? (
                                            <ChevronUp className="w-3.5 h-3.5 text-[#5A4331] dark:text-[#D2C7E2]" />
                                          ) : (
                                            <ChevronDown className="w-3.5 h-3.5 text-[#5A4331] dark:text-[#D2C7E2]" />
                                          )}
                                        </div>
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        );
                      })
                  )}
                </div>
              )}
            </div>

            {(() => {
              const activeProp = game.properties.find((x) => x.uid === expandedPropUid);
              if (!activeProp) return null;
              const sellPrice = Math.round(activeProp.purchasePrice * 0.7);
              return (
                <DockSheet
                  open={Boolean(activeProp)}
                  onClose={() => setExpandedPropUid(null)}
                  ariaLabel={`Detail aset ${activeProp.name}`}
                >
                  <div className="px-4 py-2.5 bg-[#F7EED7] dark:bg-[#1E1929] border-b border-[#3E2C1E]/15 dark:border-white/10 flex items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <PropertyPixelIcon catalogId={activeProp.catalogId} size={28} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <h3 className="text-sm font-extrabold truncate text-[#1C130C] dark:text-white">
                            {activeProp.name}
                          </h3>
                          <span className="px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-[#EFE2C5] dark:bg-[#352C44] text-[#4A3525] dark:text-[#FFD06B] shrink-0">
                            Aset
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] truncate">
                          {getCatLabel(activeProp.category)}{activeProp.financed ? ' · Kredit' : ''}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedPropUid(null)}
                      aria-label="Tutup detail aset"
                      className="p-1.5 rounded-lg hover:bg-[#EFE2C5] dark:hover:bg-[#352C44] text-[#4A3525] dark:text-[#E3DAF0] shrink-0 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-4 overflow-y-auto space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl border border-[#3E2C1E]/15 dark:border-white/12 bg-[#F7F1E3] dark:bg-[#1E1927] p-2.5">
                        <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">Nilai Beli</div>
                        <div className="px-num text-xs font-extrabold text-[#1C130C] dark:text-[#FFD06B]">
                          {formatRp(activeProp.purchasePrice)}
                        </div>
                      </div>
                      <div className="rounded-xl border border-[#3E2C1E]/15 dark:border-white/12 bg-[#F7F1E3] dark:bg-[#1E1927] p-2.5">
                        <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">Hasil/thn</div>
                        <div className="px-num text-xs font-extrabold text-[#2F7536] dark:text-[#7CE085]">
                          +{formatRp(activeProp.annualIncome)}
                        </div>
                      </div>
                      <div className="rounded-xl border border-[#3E2C1E]/15 dark:border-white/12 bg-[#F7F1E3] dark:bg-[#1E1927] p-2.5">
                        <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">Rawat/thn</div>
                        <div className="px-num text-xs font-extrabold text-[#C43E2F] dark:text-[#FF8A7A]">
                          -{formatRp(activeProp.annualMaintenance)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setExpandedPropUid(null);
                        const saleRes = sellPropertyDetailed(game, activeProp.uid);
                        const msg =
                          saleRes.paidOffDebt > 0
                            ? saleRes.remainingDebt > 0
                              ? `Menjual ${activeProp.name} (${formatRp(saleRes.salePrice)}). Melunasi utang ${formatRp(saleRes.paidOffDebt)}; sisa utang ${formatRp(saleRes.remainingDebt)} tetap berjalan.`
                              : `Menjual ${activeProp.name} (${formatRp(saleRes.salePrice)}). Utang ${formatRp(saleRes.paidOffDebt)} lunas, kas bersih +${formatRp(saleRes.netProceeds)}.`
                            : `Menjual ${activeProp.name} (+${formatRp(saleRes.netProceeds)}).`;
                        onUpdate(saleRes.state, msg);
                        setNotice(msg);
                        onSound?.(saleRes.remainingDebt > 0 ? 'warn' : 'coin');
                      }}
                      className="px-btn w-full px-4 py-2.5 text-xs font-extrabold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] min-h-[42px] cursor-pointer"
                    >
                      Jual Aset ({formatRp(sellPrice)})
                    </button>
                  </div>
                </DockSheet>
              );
            })()}

            {/* 2. DEBTS COLLAPSIBLE DROPDOWN */}
            {game.debts.length > 0 && (
              <div className="px-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => {
                    setDebtsDropdownOpen((v) => !v);
                    onSound?.('click');
                  }}
                  className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2 text-left min-h-[44px] bg-[#FCE4DF]/70 dark:bg-[#3A2226] cursor-pointer"
                  aria-expanded={debtsDropdownOpen}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Receipt className="w-4 h-4 text-[#C43E2F] dark:text-[#FF8A7A] shrink-0" />
                    <span className="text-xs font-extrabold text-[#4A3525] dark:text-[#E3DAF0] truncate">
                      Cicilan Aktif · {formatRp(w.totalDebt)}
                    </span>
                  </div>
                  {debtsDropdownOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#9E2B1E] dark:text-[#FF8A7A] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#9E2B1E] dark:text-[#FF8A7A] shrink-0" />
                  )}
                </button>
                {debtsDropdownOpen && (
                  <div className="px-3 pb-2 divide-y divide-[#EFE2C5] dark:divide-[#362E44]">
                    {game.debts.map((d) => (
                      <div key={d.uid} className="py-2 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <div className="font-bold truncate">{d.label}</div>
                          <div className="px-num text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2]">
                            {formatRp(d.annualPayment)}/thn · {d.yearsLeft} thn
                          </div>
                        </div>
                        <span className="px-num font-extrabold text-[#C43E2F] dark:text-[#FF8A7A] shrink-0 ml-auto">
                          {formatRp(d.remainingPrincipal)}
                        </span>
                        <button
                          type="button"
                          disabled={game.cash < Math.ceil(d.remainingPrincipal)}
                          aria-label={`Lunasi ${d.label}`}
                          onClick={() => {
                            const res = payOffDebt(game, d.uid);
                            if (res.error) return setNotice(res.error);
                            const msg = `${d.label} lunas.`;
                            onUpdate(res.state, msg);
                            setNotice(msg);
                            onSound?.('coin');
                          }}
                          className="px-btn px-3 min-h-[44px] font-pixel text-[11px] font-bold shrink-0 disabled:opacity-40"
                        >
                          Lunasi
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 3. CONCISE BUY CATALOG */}
            <div className="px-card p-3 sm:p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <h3 className="text-xs sm:text-sm font-extrabold">
                  Beli Aset
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'house', label: 'Hunian' },
                    { id: 'commercial', label: 'Komersial' },
                    { id: 'land', label: 'Tanah' },
                    { id: 'vehicle', label: 'Kendaraan' },
                  ] as const
                ).map((chip) => {
                  const active = propFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => {
                        setPropFilter(chip.id);
                        onSound?.('click');
                      }}
                      className={`px-2.5 py-1 rounded-lg text-xs font-extrabold whitespace-nowrap shrink-0 min-h-[34px] border-2 cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#B83224] text-white border-[#3E2C1E] dark:bg-[#FFD06B] dark:text-[#1C130C]'
                          : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#4A3525] dark:text-[#E3DAF0] border-[#D8C7A2] dark:border-[#4A3F5D]'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                {filteredCatalog.map((item) => {
                  const statHints = [
                    item.annualIncome > 0 ? `+${formatRp(item.annualIncome)}/thn` : '',
                    item.annualMaintenance > 0 ? `Rawat ${formatRp(item.annualMaintenance)}` : '',
                    ...Object.entries(item.bonus).map(([k, v]) => `${k} +${v}`),
                    item.mobilityBonus ? 'Mobilitas' : '',
                    item.ottRiskDelta ? 'Risiko OTT' : '',
                  ]
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <div
                      key={item.id}
                      className="px-card-flat p-2.5 flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-start gap-2">
                        <PropertyPixelIcon catalogId={item.id} size={34} />
                        <div className="min-w-0 flex-1">
                          <div className="font-extrabold text-xs leading-tight truncate">
                            {item.nameId}
                          </div>
                          <div className="px-num text-[11px] font-bold text-[#9E6B15] dark:text-[#F5C45E] mt-0.5">
                            {getCatLabel(item.category)} · {formatRp(item.price)}
                          </div>
                          <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 leading-snug line-clamp-2">
                            {statHints}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const res = buyProperty(game, item.id, false);
                            if (res.error) {
                              setNotice(res.error);
                              onSound?.('warn');
                            } else {
                              onUpdate(res.state);
                              setNotice(`Membeli ${item.nameId}.`);
                              onSound?.('coin');
                            }
                          }}
                          className="px-btn-primary flex-1 px-2 py-2 text-[11px] font-bold min-h-[40px] cursor-pointer"
                        >
                          Tunai
                        </button>
                        {item.creditType !== 'cash' && (
                          <button
                            type="button"
                            onClick={() => {
                              const res = buyProperty(game, item.id, true);
                              if (res.error) {
                                setNotice(res.error);
                                onSound?.('warn');
                              } else {
                                onUpdate(res.state);
                                setNotice(`Kredit ${item.nameId} berhasil.`);
                                onSound?.('good');
                              }
                            }}
                            className="px-btn flex-1 px-2 py-2 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[40px] cursor-pointer"
                          >
                            {item.creditType === 'kpr' ? 'KPR 20%' : 'Kredit 30%'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

