/**
 * Local source of truth for net worth, action aggregation, and career score calculation.
 * This result is a game score, not a server-verified anti-cheat result.
 */

export interface ActionRecordLike {
  year?: unknown;
  age?: unknown;
  type?: unknown;
  officeLevel?: unknown;
  delta?: unknown;
}

export interface ActionSummary {
  totalActions: number;
  verifiedYearSteps: number;
  verifiedElectionActions: number;
  verifiedPromotionMax: number;
}

export interface ScoreInput {
  age: number;
  officeLevel: number;
  electionWins: number;
  netWorth: number;
  integrity: number;
  generation: number;
  ottCount: number;
  legacyScoreBonus: number;
  actionRecords?: ActionRecordLike[];
  actionSummary?: Partial<ActionSummary>;
}

export interface ScoreBreakdown {
  officeScore: number;
  electionScore: number;
  wealthScore: number;
  integrityScore: number;
  dynastyScore: number;
  longevityScore: number;
  ottPenalty: number;
}

export interface ScoreCalculationResult {
  verifiedScore: number;
  breakdown: ScoreBreakdown;
  rankTier: string;
  rewardCoins: number;
  effectiveOfficeLevel: number;
  effectiveElectionWins: number;
  actionSummary: ActionSummary;
}

export interface NetWorthParts {
  cash: number;
  propertyValue: number;
  businessValue: number;
  investmentValue: number;
  debtValue: number;
  netWorth: number;
}

export interface NetWorthStateLike {
  cash: number;
  properties?: Array<{ purchasePrice: number }>;
  businesses?: Array<{ capital: number }>;
  investments?: Array<{ currentValue: number }>;
  debts?: Array<{ remainingPrincipal: number }>;
}

export function toBoundedNumber(
  val: unknown,
  min: number,
  max: number,
  fallback = 0,
): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.max(min, Math.min(max, n));
}

/**
 * Unified net worth calculation including cash, depreciated properties (70%),
 * business capital, investments (saham, emas, reksadana, kripto), minus remaining debt.
 * Avoids double counting.
 */
export function computeNetWorthBreakdown(state: NetWorthStateLike): NetWorthParts {
  const cash = Number.isFinite(state.cash) ? state.cash : 0;
  const propertyValue = (state.properties || []).reduce(
    (s, p) => s + (Number.isFinite(p.purchasePrice) ? p.purchasePrice * 0.7 : 0),
    0,
  );
  const businessValue = (state.businesses || []).reduce(
    (s, b) => s + (Number.isFinite(b.capital) ? b.capital : 0),
    0,
  );
  const investmentValue = (state.investments || []).reduce(
    (s, inv) => s + (Number.isFinite(inv.currentValue) ? Math.max(0, inv.currentValue) : 0),
    0,
  );
  const debtValue = (state.debts || []).reduce(
    (s, d) => s + (Number.isFinite(d.remainingPrincipal) ? Math.max(0, d.remainingPrincipal) : 0),
    0,
  );
  const netWorth = Math.round(cash + propertyValue + businessValue + investmentValue - debtValue);
  return {
    cash: Math.round(cash),
    propertyValue: Math.round(propertyValue),
    businessValue: Math.round(businessValue),
    investmentValue: Math.round(investmentValue),
    debtValue: Math.round(debtValue),
    netWorth,
  };
}

/**
 * Aggregates full action history without dropping entries at 400.
 */
export function summarizeActionRecords(
  records: ActionRecordLike[] | undefined,
): ActionSummary {
  if (!Array.isArray(records) || records.length === 0) {
    return {
      totalActions: 0,
      verifiedYearSteps: 0,
      verifiedElectionActions: 0,
      verifiedPromotionMax: 0,
    };
  }
  let verifiedYearSteps = 0;
  let verifiedElectionActions = 0;
  let verifiedPromotionMax = 0;
  for (let i = 0; i < records.length; i += 1) {
    const a = records[i];
    if (!a || typeof a !== 'object') continue;
    if (a.type === 'advance_year') verifiedYearSteps += 1;
    else if (a.type === 'election_win') verifiedElectionActions += 1;
    const lvl = toBoundedNumber(a.officeLevel, 0, 9, 0);
    if (lvl > verifiedPromotionMax) verifiedPromotionMax = lvl;
  }
  return {
    totalActions: records.length,
    verifiedYearSteps,
    verifiedElectionActions,
    verifiedPromotionMax: Math.floor(verifiedPromotionMax),
  };
}

export function getRankTier(verifiedScore: number): string {
  if (verifiedScore >= 24000) return 'Negarawan Agung';
  if (verifiedScore >= 16000) return 'Tokoh Nasional';
  if (verifiedScore >= 10000) return 'Pemimpin Daerah';
  if (verifiedScore >= 5000) return 'Politisi Muda';
  if (verifiedScore >= 2000) return 'Kader Aktif';
  return 'Warga Negara';
}

/**
 * Deterministic career score calculation performed in the local game client.
 */
export function calculateVerifiedScore(input: ScoreInput): ScoreCalculationResult {
  const age = toBoundedNumber(input.age, 0, 120, 0);
  const claimedOfficeLevel = Math.floor(toBoundedNumber(input.officeLevel, 0, 9, 0));
  const claimedElectionWins = Math.floor(toBoundedNumber(input.electionWins, 0, 60, 0));
  const netWorth = toBoundedNumber(input.netWorth, -10000, 10000000, 0);
  const integrity = toBoundedNumber(input.integrity, 0, 100, 20);
  const generation = Math.floor(toBoundedNumber(input.generation, 1, 100, 1));
  const ottCount = Math.floor(toBoundedNumber(input.ottCount, 0, 50, 0));
  const legacyScoreBonus = Math.floor(toBoundedNumber(input.legacyScoreBonus, 0, 25000, 0));

  // If raw actionRecords are provided, always compute summary directly from ALL records (no 400 cap).
  const hasRaw = Array.isArray(input.actionRecords) && input.actionRecords.length > 0;
  const fromRaw = hasRaw ? summarizeActionRecords(input.actionRecords) : null;
  const provided = input.actionSummary;

  const summary: ActionSummary = fromRaw ?? {
    totalActions: Math.floor(toBoundedNumber(provided?.totalActions, 0, 100000, 0)),
    verifiedYearSteps: Math.floor(toBoundedNumber(provided?.verifiedYearSteps, 0, 5000, 0)),
    verifiedElectionActions: Math.floor(toBoundedNumber(provided?.verifiedElectionActions, 0, 100, 0)),
    verifiedPromotionMax: Math.floor(toBoundedNumber(provided?.verifiedPromotionMax, 0, 9, 0)),
  };

  // Sanity cap on summary values relative to realistic game age
  const maxReasonableYears = Math.max(10, Math.floor(age) + 20);
  const verifiedYearSteps = Math.min(summary.verifiedYearSteps, maxReasonableYears);
  const verifiedElectionActions = Math.min(summary.verifiedElectionActions, 40);
  const verifiedPromotionMax = Math.min(9, Math.max(0, summary.verifiedPromotionMax));

  const effectiveOfficeLevel = summary.totalActions > 0
    ? Math.min(claimedOfficeLevel, Math.max(verifiedPromotionMax, 1))
    : Math.min(claimedOfficeLevel, 2);

  const effectiveElectionWins = summary.totalActions > 0
    ? Math.min(claimedElectionWins, verifiedElectionActions)
    : 0;

  const officeScore = Math.round(effectiveOfficeLevel * 1200 + Math.pow(effectiveOfficeLevel, 2) * 180);
  const electionScore = effectiveElectionWins * 850;
  const wealthScore = netWorth > 0 ? Math.min(18000, Math.round(Math.log10(netWorth + 10) * 1650)) : 0;
  const integrityScore = Math.round(integrity * 32);
  const dynastyScore = Math.min(15000, (generation - 1) * 900 + Math.min(5000, legacyScoreBonus));
  const longevityBase = summary.totalActions > 0 ? Math.min(age, verifiedYearSteps + 5) : Math.min(age, 10);
  const longevityScore = Math.round(longevityBase * 45);
  const ottPenalty = ottCount * 1500;

  const rawTotal =
    officeScore +
    electionScore +
    wealthScore +
    integrityScore +
    dynastyScore +
    longevityScore -
    ottPenalty;
  const verifiedScore = Math.max(0, Math.min(250000, Math.round(rawTotal)));
  const rankTier = getRankTier(verifiedScore);
  const rewardCoins = Math.min(350, Math.max(15, Math.floor(verifiedScore / 350)));

  return {
    verifiedScore,
    breakdown: {
      officeScore,
      electionScore,
      wealthScore,
      integrityScore,
      dynastyScore,
      longevityScore,
      ottPenalty,
    },
    rankTier,
    rewardCoins,
    effectiveOfficeLevel,
    effectiveElectionWins,
    actionSummary: {
      totalActions: summary.totalActions,
      verifiedYearSteps,
      verifiedElectionActions,
      verifiedPromotionMax,
    },
  };
}

/**
 * Shared property sale settlement calculator (prevents credit flip exploit).
 * Used by the local game engine for property sale settlement.
 */
export function computePropertySaleSettlement(
  purchasePrice: number,
  remainingPrincipal: number,
): {
  salePrice: number;
  paidOffDebt: number;
  remainingDebt: number;
  netProceeds: number;
} {
  const safePrice = Number.isFinite(purchasePrice) && purchasePrice > 0 ? purchasePrice : 0;
  const safeDebt = Number.isFinite(remainingPrincipal) && remainingPrincipal > 0 ? remainingPrincipal : 0;
  const salePrice = Math.round(safePrice * 0.7);
  const paidOffDebt = Math.min(salePrice, Math.round(safeDebt));
  const remainingDebt = Math.max(0, Math.round(safeDebt) - paidOffDebt);
  const netProceeds = Math.max(0, salePrice - paidOffDebt);
  return { salePrice, paidOffDebt, remainingDebt, netProceeds };
}

/**
 * Standard normal CDF approximation (Abramowitz & Stegun 7.1.26)
 * so displayed election win probability matches actual Monte Carlo simulation.
 */
export function normalCdf(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804 * Math.exp(-0.5 * z * z);
  const prob =
    d *
    t *
    (0.31938153 +
      t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - prob : prob;
}
