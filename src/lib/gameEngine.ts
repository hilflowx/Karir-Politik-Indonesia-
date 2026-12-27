import {
  BUREAUCRACY_TRACKS,
  BUSINESS_CATALOG,
  BUSINESS_LEGAL_FORMS,
  BUSINESS_TIER_CONFIG,
  BUSINESS_UPGRADE_CHAINS,
  CAMPUS_ORGS,
  COLLEGE_SIDE_JOBS,
  COMING_OF_AGE_FAMILY_ACTIONS,
  DINASTY_INITIAL_OFFICE_POOL,
  FAMILY_BACKGROUNDS,
  FAMILY_BUSINESS_TEMPLATES,
  FAMILY_EDUCATION_PROFILES,
  FICTIONAL_FIRST_NAMES_FEMALE,
  FICTIONAL_FIRST_NAMES_MALE,
  FICTIONAL_LAST_NAMES,
  formatNameWithAcademicTitle,
  generateRandomOfficialName,
  getSiblingEducationByAge,
  INVESTMENT_CATALOG,
  INVESTMENT_PRESETS,
  JOB_CATALOG,
  JobCatalogItem,
  JobEducationReq,
  MAJORS,
  MAJOR_DEGREES,
  MINISTERIAL_TITLES,
  POLITICAL_LADDER,
  PROPERTY_CATALOG,
  SCHOOL_OPTIONS,
  stripAcademicTitle,
  WORK_PATHS,
} from '../data/catalog';
import { CAREER_CASES_BY_TRACK } from '../data/careerCases';
import {
  MAX_PARTY_ACTIONS_PER_YEAR,
  PARTY_ACTIVITY_MAP,
  PartyActivityId,
} from '../data/partyActivities';
import { getAgencyMeta, PNS_TRANSFERABLE_TRACKS, REST_DUTY_ITEM } from '../data/careerDuties';
import {
  BUSINESS_TENDERS,
  LEGAL_FORM_ORDER,
  PRIVATE_CAREER_RANKS,
  PRIVATE_DUTIES,
  PRIVATE_LEAVE_DUTY,
} from '../data/privateCareer';
import { generateRandomAvatar } from '../data/avatar';
import { normalizeAvatarSeed, pickCharacterAvatarConfig } from '../data/avatarPresets';
import {
  advancePresidencyYear,
  createInitialPresidency,
  crownPlayerPresident,
  ensurePresidencyMeta,
  resignPlayerPresident,
} from './presidencyEngine';
import {
  buildTierCrisisEvent,
  CRISIS_CHANCE_PER_YEAR,
  TRUST_DEFAULT,
} from '../data/politicalTiers';
import {
  applyAnnualDynastyEffect,
  applyAnnualOfficeProtocolEffect,
  applyAnnualTrustAndSanction,
  buildDynastyInvestigationEvent,
  getDynastySummary,
} from './governanceEngine';
import { createDefaultSocialMeta, ensureSocialMeta, inferReligionForRegion, tickSocialYear } from './socialEngine';
import {
  CHILDHOOD_ACTIVITIES,
  createInitialChildhood,
  createRandomFriend,
  generateChildhoodEvent,
  getStageForAge,
  STAGE_LABELS,
} from '../data/childhood';
import {
  ADULT_ACTIVITIES,
  calcNetSalaryBreakdown,
  getProvinceRealInfo,
  RUNNING_MATE_POOL,
} from '../data/indonesiaLife';
import { REAL_POLITICAL_RIVALS } from '../data/indonesiaArchive';
import { generateAnnualEvent } from '../data/events';
import {
  createInitialParties,
  normalizePartyElectability,
  PARTY_DPP_ROLES,
  PARTY_EXPANSION_OPTIONS,
  PARTY_FOUNDING_COST_JT,
  PARTY_IDEOLOGIES,
  PARTY_VERIFICATION_TARGETS,
  PartyExpansionId,
} from '../data/parties';
import { getProvinceById, PROVINCES } from '../data/provinces';
import {
  AchievementDef,
  AppointedDeputy,
  AvatarConfig,
  BudgetAllocation,
  BureaucracyTrackId,
  BusinessLegalForm,
  BusinessTier,
  CampaignPromise,
  CareerEndingResult,
  ChildDevStats,
  ChildhoodState,
  ChildSchoolTrack,
  ChildState,
  EducationState,
  ElectionCalendarInfo,
  ElectionState,
  EventChoice,
  FamilyBackgroundId,
  FamilyBusinessInfo,
  FamilyMember,
  FamilyPoliticalOffice,
  GameEvent,
  GameState,
  Gender,
  HoldingUnit,
  InvestmentHolding,
  InvestmentId,
  MarketSentiment,
  MarketState,
  OwnedBusiness,
  PartnerCandidate,
  PartyCouncilType,
  PartyDppRole,
  PartyIdeology,
  PartyRank,
  PartyState,
  PoliticalHistoryEntry,
  ReligionId,
  RivalState,
  SchoolLevel,
  SchoolOption,
  ServiceExitStatus,
  ServiceHistoryEntry,
  Stats,
  WorkPathId,
  WorldMeta,
  YearSnapshot,
} from '../types/game';
import { clamp } from './format';
import {
  computeNetWorthBreakdown,
  computePropertySaleSettlement,
  normalCdf,
} from './scoreCalc';
import {
  ACHIEVEMENTS_CATALOG,
  computeCareerEnding,
  evaluateAchievementIds,
  getNextPoliticalStep,
  getPromiseTemplates,
  isPromiseMetricMet,
  POLITICAL_CAREER_LADDER_STEPS,
} from './progressionEngine';

export {
  ACHIEVEMENTS_CATALOG,
  computeCareerEnding,
  evaluateAchievementIds,
  getNextPoliticalStep,
  getPromiseTemplates,
  POLITICAL_CAREER_LADDER_STEPS,
};

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export function createInitialRivals(_parties?: PartyState[]): RivalState[] {
  return REAL_POLITICAL_RIVALS.map((tpl) => ({
    id: tpl.id,
    name: tpl.name,
    gender: tpl.gender,
    partyId: tpl.partyId,
    suitColor: tpl.suitColor,
    electability: tpl.baseElectability,
    relation: tpl.camp === 'Penyeimbang' ? -5 : 10,
    memories: [`${tpl.roleTitle} · Aktif pada dinamika politik nasional 2024–2029.`],
  }));
}

export function upgradeRivalsToReal(state: GameState): GameState {
  const meta = ensureWorldMeta(state);
  return {
    ...state,
    worldMeta: {
      ...meta,
      rivals: createInitialRivals(state.parties),
    },
    log: [
      ...state.log,
      {
        year: state.year,
        age: state.age,
        text: 'Daftar rival diperbarui ke tokoh politik nasional.',
        type: 'info',
      },
    ],
  };
}

const LEGACY_ADULT_KEYWORDS = [
  'perbedaan pendapat',
  'pengeluaran rumah tangga',
  'arah pendidikan',
  'bbm',
  'subsidi',
  'tambang',
  'penggusuran',
  'proyek',
  'hoaks',
  'demonstrasi',
  'bansos',
  'uang terima kasih',
  'ott',
  'kpk',
  'fee',
  'partai',
  'koalisi',
  'pilkada',
  'pilpres',
];

export function sanitizePendingEvent(state: GameState): { state: GameState; fixed: boolean } {
  const evt = state.pendingEvent;
  if (!evt) return { state, fixed: false };
  const text = `${evt.title} ${evt.description}`.toLowerCase();

  if (state.age < 18) {
    const hasAdultKeyword = LEGACY_ADULT_KEYWORDS.some((kw) => text.includes(kw));
    const wrongCategory = evt.category !== 'childhood';
    if (!wrongCategory && !hasAdultKeyword) return { state, fixed: false };
    return {
      fixed: true,
      state: {
        ...state,
        pendingEvent: generateChildhoodEvent(state),
      },
    };
  }

  // Also replace unrealistic elite/national TV/policy events for students or unestablished young adults
  const isStudentOrYoung =
    state.career.politicalLevel < 1 &&
    !state.career.ministerialTitle &&
    state.businesses.length === 0 &&
    ((state.education.currentLevel === 'Universitas' && state.age <= 26) ||
      (state.education.currentLevel === 'SMA' && state.age <= 20) ||
      (state.age <= 24 && state.career.workPath === 'none' && !state.career.bureaucracyTrack));

  if (isStudentOrYoung) {
    const unrealisticKeywords = [
      'hilirisasi',
      'panelis',
      'stasiun televisi',
      'forum dialog nasional',
      'sawit b50',
      'koalisi besar dpr',
      'uu tni',
      'tawaran proyek dari pengusaha',
      'demonstrasi warga',
      'koordinasikan posko dari kantor',
      'konsultan media',
    ];
    if (unrealisticKeywords.some((kw) => text.includes(kw))) {
      return {
        fixed: true,
        state: {
          ...state,
          pendingEvent: generateAnnualEvent(state),
        },
      };
    }
  }

  return { state, fixed: false };
}

export function createInitialRegionalSupport(homeProvinceId: number): Record<string, number> {
  const map: Record<string, number> = {};
  const home = getProvinceById(homeProvinceId);
  for (const p of PROVINCES) {
    if (p.id === homeProvinceId) map[String(p.id)] = randInt(48, 62);
    else if (p.region === home.region) map[String(p.id)] = randInt(24, 38);
    else map[String(p.id)] = randInt(8, 22);
  }
  return map;
}

export function ensureWorldMeta(state: GameState): WorldMeta {
  const defaultAdult = {
    quota: 5,
    left: 5,
    actionsTakenThisYear: [] as string[],
  };
  if (state.worldMeta) {
    const ch = state.worldMeta.childhood ?? createInitialChildhood();
    const bumpedQuota = Math.max(5, ch.activitiesQuota || 0);
    const quotaDiff = bumpedQuota - (ch.activitiesQuota || 0);
    const aa = state.worldMeta.adultActivity;
    const friendQuota = Math.max(5, ch.friendTokensQuota || 5);
    const friendLeft =
      typeof ch.friendTokensLeft === 'number'
        ? Math.min(friendQuota, Math.max(0, ch.friendTokensLeft))
        : friendQuota;
    const rivalQuota = Math.max(3, state.worldMeta.rivalActionsQuota || 3);
    const rivalLeft =
      typeof state.worldMeta.rivalActionsLeft === 'number'
        ? Math.min(rivalQuota, Math.max(0, state.worldMeta.rivalActionsLeft))
        : rivalQuota;
    return {
      ...state.worldMeta,
      childhood: {
        ...ch,
        stage: getStageForAge(state.age),
        activitiesQuota: bumpedQuota,
        activitiesLeft: quotaDiff > 0 ? Math.min(bumpedQuota, (ch.activitiesLeft || 0) + quotaDiff) : ch.activitiesLeft,
        friendTokensQuota: friendQuota,
        friendTokensLeft: friendLeft,
      },
      rivals:
        Array.isArray(state.worldMeta.rivals) && state.worldMeta.rivals.length > 0
          ? state.worldMeta.rivals
          : createInitialRivals(state.parties),
      regionalSupport:
        state.worldMeta.regionalSupport && Object.keys(state.worldMeta.regionalSupport).length >= 30
          ? state.worldMeta.regionalSupport
          : createInitialRegionalSupport(state.provinceId),
      miniGames: state.worldMeta.miniGames ?? {
        debateWins: 0,
        blitzBestScore: 0,
        debateDoneElectionId: null,
        blitzDoneElectionId: null,
      },
      adultActivity: aa
        ? {
            quota: Math.max(5, aa.quota || 5),
            left: Math.min(Math.max(5, aa.quota || 5), Math.max(0, aa.left ?? 5)),
            actionsTakenThisYear: Array.isArray(aa.actionsTakenThisYear) ? aa.actionsTakenThisYear : [],
          }
        : defaultAdult,
      presidency: state.worldMeta.presidency ?? createInitialPresidency(),
      governance: state.worldMeta.governance,
      netWorthHistory: Array.isArray(state.worldMeta.netWorthHistory)
        ? state.worldMeta.netWorthHistory
        : undefined,
      approvalHistory: Array.isArray(state.worldMeta.approvalHistory)
        ? state.worldMeta.approvalHistory
        : undefined,
      familyInteractions:
        state.worldMeta.familyInteractions &&
        typeof state.worldMeta.familyInteractions.year === 'number' &&
        Array.isArray(state.worldMeta.familyInteractions.usedKeys)
          ? state.worldMeta.familyInteractions
          : { year: state.year, usedKeys: [] },
      familyOffices: state.worldMeta.familyOffices ?? {},
      familyOfficeAttempts:
        state.worldMeta.familyOfficeAttempts &&
        typeof state.worldMeta.familyOfficeAttempts.year === 'number' &&
        Array.isArray(state.worldMeta.familyOfficeAttempts.memberKeys)
          ? state.worldMeta.familyOfficeAttempts
          : { year: state.year, memberKeys: [] },
      familyOfficeActions:
        state.worldMeta.familyOfficeActions &&
        typeof state.worldMeta.familyOfficeActions.year === 'number' &&
        Array.isArray(state.worldMeta.familyOfficeActions.usedKeys)
          ? state.worldMeta.familyOfficeActions
          : { year: state.year, usedKeys: [] },
      dynastyScrutiny:
        typeof state.worldMeta.dynastyScrutiny === 'number' &&
        !Number.isNaN(state.worldMeta.dynastyScrutiny)
          ? clamp(Math.round(state.worldMeta.dynastyScrutiny), 0, 100)
          : 0,
      familyOpposition: state.worldMeta.familyOpposition ?? {},
      schoolRivals: state.worldMeta.schoolRivals,
      rivalActionsQuota: rivalQuota,
      rivalActionsLeft: rivalLeft,
      social: state.worldMeta.social,
    };
  }
  return {
    childhood: {
      ...createInitialChildhood(),
      stage: getStageForAge(state.age),
    },
    rivals: createInitialRivals(state.parties),
    regionalSupport: createInitialRegionalSupport(state.provinceId),
    miniGames: {
      debateWins: 0,
      blitzBestScore: 0,
      debateDoneElectionId: null,
      blitzDoneElectionId: null,
    },
    adultActivity: defaultAdult,
    presidency: createInitialPresidency(),
    netWorthHistory: undefined,
    schoolRivals: {},
    rivalActionsQuota: 3,
    rivalActionsLeft: 3,
  };
}

function scalePositiveGain(current: number, rawDelta: number): number {
  if (rawDelta <= 0) return rawDelta;
  let mult = 1;
  if (current >= 88) mult = 0.25;
  else if (current >= 75) mult = 0.35;
  else if (current >= 60) mult = 0.5;
  else if (current >= 40) mult = 0.7;
  const scaled = rawDelta * mult;
  const floor = Math.floor(scaled);
  const frac = scaled - floor;
  if (floor === 0) {
    return Math.random() < Math.max(0.25, frac) ? 1 : 0;
  }
  return floor + (Math.random() < frac ? 1 : 0);
}

export function applyStatDelta(stats: Stats, delta: Partial<Stats>): Stats {
  return {
    kesehatan: clamp(stats.kesehatan + scalePositiveGain(stats.kesehatan, delta.kesehatan ?? 0), 1, 100),
    kecerdasan: clamp(stats.kecerdasan + scalePositiveGain(stats.kecerdasan, delta.kecerdasan ?? 0), 1, 100),
    karisma: clamp(stats.karisma + scalePositiveGain(stats.karisma, delta.karisma ?? 0), 1, 100),
    integritas: clamp(stats.integritas + scalePositiveGain(stats.integritas, delta.integritas ?? 0), 1, 100),
    popularitas: clamp(stats.popularitas + scalePositiveGain(stats.popularitas, delta.popularitas ?? 0), 0, 100),
    jaringan: clamp(stats.jaringan + scalePositiveGain(stats.jaringan, delta.jaringan ?? 0), 0, 100),
  };
}

const STAT_KEYS = ['kesehatan', 'kecerdasan', 'karisma', 'integritas', 'popularitas', 'jaringan'] as const;
export const TAINTED_STAT_CAP = 95;

/**
 * Gerbang tunggal setiap perubahan state dari UI: karakter yang sudah berakhir tidak bisa berubah,
 * kenaikan statistik diperlambat per poin, dan 100 hanya untuk riwayat tanpa kesalahan.
 */
export function guardTransition(prev: GameState, next: GameState, rng: () => number = Math.random): GameState {
  if (prev.status !== 'active') return prev;
  const tainted = Boolean(prev.tainted) || [prev, next].some((s) =>
    s.dirtyFunds > 0 || s.ottCount > 0 || s.log.some((l) => l.type === 'bad'));
  const cap = tainted ? TAINTED_STAT_CAP : 100;
  const stats = { ...next.stats };
  for (const key of STAT_KEYS) {
    const from = prev.stats[key];
    if (next.stats[key] <= from) continue;
    let value = from;
    for (let i = 0; i < next.stats[key] - from; i++) {
      const chance = value < 50 ? 1 : value < 65 ? 0.6 : value < 75 ? 0.4 : value < 85 ? 0.2 : 0.08;
      if (rng() < chance) value++;
    }
    // Nilai lama di atas batas (simpanan lama) tidak diturunkan.
    stats[key] = Math.min(value, Math.max(from, cap));
  }
  return { ...next, stats, tainted };
}

export function applyDevDelta(dev: ChildDevStats, delta: Partial<ChildDevStats>): ChildDevStats {
  return {
    kreativitas: clamp(dev.kreativitas + (delta.kreativitas ?? 0), 1, 100),
    kepemimpinan: clamp(dev.kepemimpinan + (delta.kepemimpinan ?? 0), 1, 100),
    disiplin: clamp(dev.disiplin + (delta.disiplin ?? 0), 1, 100),
    kepercayaanDiri: clamp(dev.kepercayaanDiri + (delta.kepercayaanDiri ?? 0), 1, 100),
    pengetahuan: clamp(dev.pengetahuan + (delta.pengetahuan ?? 0), 1, 100),
    sosial: clamp(dev.sosial + (delta.sosial ?? 0), 1, 100),
  };
}

export function createNewGame(params: {
  firstName: string;
  dynastyName: string;
  gender: Gender;
  avatar?: AvatarConfig;
  provinceId: number;
  regencyName: string;
  background: FamilyBackgroundId;
  religion?: ReligionId;
  heirData?: {
    generation: number;
    inheritedCash: number;
    legacyPoints: number;
    parentStats: Stats;
    parentPresidency?: WorldMeta['presidency'];
    startYear?: number;
  };
}): GameState {
  const province = getProvinceById(params.provinceId);
  const bg = FAMILY_BACKGROUNDS[params.background];

  const baseStats: Stats = {
    kesehatan: randInt(16, 26),
    kecerdasan: randInt(14, 24),
    karisma: randInt(12, 22),
    integritas: randInt(15, 25),
    popularitas: randInt(10, 16),
    jaringan: randInt(10, 16),
  };

  let stats = applyStatDelta(baseStats, province.modifiers);
  stats = applyStatDelta(stats, bg.statBonus);

  let modalEkonomi = 1 + (province.modifiers.modalEkonomi ?? 0);
  if (params.heirData) {
    stats = applyStatDelta(stats, {
      kecerdasan: Math.round(params.heirData.parentStats.kecerdasan * 0.12),
      jaringan: Math.round(params.heirData.parentStats.jaringan * 0.18),
      popularitas: Math.round(params.heirData.parentStats.popularitas * 0.15),
    });
    modalEkonomi += Math.floor(params.heirData.legacyPoints / 20);
  }

  const startCash =
    bg.startingCash + (params.heirData ? params.heirData.inheritedCash : 0);
  const startYear =
    params.heirData?.startYear && Number.isFinite(params.heirData.startYear)
      ? Math.max(1945, Math.round(params.heirData.startYear))
      : 2026 + (params.heirData ? (params.heirData.generation - 1) * 28 : 0);

  const fatherBaseName = `${generateRandomOfficialName('male', { formalThreePart: false, provinceId: params.provinceId }).firstName} ${params.dynastyName}`;
  const motherPicked = generateRandomOfficialName('female', { formalThreePart: false, provinceId: params.provinceId });
  const motherBaseName = motherPicked.fullName;
  const siblingGender: Gender = Math.random() < 0.5 ? 'male' : 'female';
  const siblingBaseName = `${generateRandomOfficialName(siblingGender, { formalThreePart: false, provinceId: params.provinceId }).firstName} ${params.dynastyName}`;
  const siblingStartAge = randInt(1, 5);
  const eduPack = FAMILY_EDUCATION_PROFILES[params.background] ?? FAMILY_EDUCATION_PROFILES.biasa;
  const fatherProfile = pick(eduPack.fatherProfiles);
  const motherProfile = pick(eduPack.motherProfiles);
  const siblingProfile = getSiblingEducationByAge(siblingStartAge, params.background, `Saudara:${siblingBaseName}`);
  const fatherName = formatNameWithAcademicTitle(fatherBaseName, fatherProfile.prefix, fatherProfile.suffix);
  const motherName = formatNameWithAcademicTitle(motherBaseName, motherProfile.prefix, motherProfile.suffix);
  const siblingName = formatNameWithAcademicTitle(siblingBaseName, siblingProfile.prefix, siblingProfile.suffix);
  const resolvedDynastyName = params.dynastyName.trim() || 'Nusantara';

  // Seed realistic starting family offices for Dinasti Politik parents
  const initialFamilyOffices: Record<string, FamilyPoliticalOffice> = {};
  let fatherOccLabel = fatherProfile.occupationLabel;
  let motherOccLabel = motherProfile.occupationLabel;
  if (params.background === 'dinasti') {
    const totalWeight = DINASTY_INITIAL_OFFICE_POOL.reduce((s, x) => s + x.weight, 0);
    let roll = Math.random() * totalWeight;
    let pickedFatherId = DINASTY_INITIAL_OFFICE_POOL[0].officeId;
    for (const entry of DINASTY_INITIAL_OFFICE_POOL) {
      roll -= entry.weight;
      if (roll <= 0) {
        pickedFatherId = entry.officeId;
        break;
      }
    }
    const fOpt = FAMILY_OFFICE_OPTIONS.find((o) => o.id === pickedFatherId) ?? FAMILY_OFFICE_OPTIONS[3];
    const fKey = `Ayah:${fatherName}`;
    initialFamilyOffices[fKey] = {
      memberKey: fKey,
      memberName: fatherName,
      officeId: fOpt.id,
      officeTitle: fOpt.title,
      shortTitle: fOpt.shortTitle,
      electedYear: startYear - randInt(0, 1),
      termEnd: startYear + randInt(3, 5),
      campaignBoostBonus: fOpt.campaignBoostBonus,
      trustBonus: fOpt.trustBonus,
    };
    fatherOccLabel = `${fOpt.title} (aktif) · ${fatherProfile.occupationLabel}`;

    if (Math.random() < 0.5) {
      const mChoices = ['dprd_kab', 'kades', 'dprd_prov'];
      const mOpt = FAMILY_OFFICE_OPTIONS.find((o) => o.id === pick(mChoices)) ?? FAMILY_OFFICE_OPTIONS[1];
      const mKey = `Ibu:${motherName}`;
      initialFamilyOffices[mKey] = {
        memberKey: mKey,
        memberName: motherName,
        officeId: mOpt.id,
        officeTitle: mOpt.title,
        shortTitle: mOpt.shortTitle,
        electedYear: startYear - randInt(0, 1),
        termEnd: startYear + randInt(3, 5),
        campaignBoostBonus: mOpt.campaignBoostBonus,
        trustBonus: mOpt.trustBonus,
      };
      motherOccLabel = `${mOpt.title} (aktif) · ${motherProfile.occupationLabel}`;
    }
  }

  // Seed realistic family business for Keluarga Pedagang / Pengusaha
  const initialFamilyBusiness: FamilyBusinessInfo | undefined =
    params.background === 'pedagang'
      ? (() => {
          const tpl = pick(FAMILY_BUSINESS_TEMPLATES);
          return {
            name: tpl.nameTemplate.replace('{dynasty}', resolvedDynastyName),
            sector: tpl.sector,
            tier: tpl.tier,
            capital: tpl.capital,
            annualProfit: tpl.annualProfit,
            employees: tpl.employees,
            inheritAge: tpl.inheritAge,
            description: tpl.description,
          };
        })()
      : undefined;

  const parties = createInitialParties();

  const fallbackFirst = pick(
    params.gender === 'female' ? FICTIONAL_FIRST_NAMES_FEMALE : FICTIONAL_FIRST_NAMES_MALE,
  );
  const fallbackLast = pick(FICTIONAL_LAST_NAMES);

  const state: GameState = {
    id: `game_${Date.now()}`,
    status: 'active',
    endReason: null,
    generation: params.heirData?.generation ?? 1,
    firstName: params.firstName.trim() || fallbackFirst,
    dynastyName: params.dynastyName.trim() || fallbackLast,
    gender: params.gender,
    avatar: params.avatar ?? generateRandomAvatar(params.gender),
    provinceId: province.id,
    provinceName: province.name,
    regencyName: params.regencyName || province.cities[0] || province.regencies[0],
    regionalLanguage: province.language,
    age: 0,
    year: startYear,
    stats,
    cash: startCash,
    modalEkonomi,
    dirtyFunds: 0,
    ottRisk: 0,
    ottCount: 0,
    publicApproval: 58,
    electionWins: 0,
    electionLosses: 0,
    hoaxPressure: 5,
    legacyScoreBonus: params.heirData?.legacyPoints ?? 0,
    education: {
      currentLevel: 'prasekolah',
      currentSchoolId: null,
      lockedSchools: {},
      yearsInLevel: 0,
      grade: 70,
      majorId: null,
      majorLocked: false,
      majorChanged: false,
      primaryOrgId: null,
      secondaryOrgId: null,
      completedLevels: [],
      graduatedUniversity: false,
      highestDegree: 'Perkembangan Awal di Rumah',
      degreeHistory: [],
    },
    career: {
      workPath: 'none',
      workTitle: 'Belum Bekerja',
      workSalary: 0,
      yearsInJob: 0,
      bureaucracyTrack: null,
      bureaucracyRankIndex: 0,
      serviceHistory: [],
      politicalLevel: 0,
      politicalTitle: 'Warga Sipil',
      politicalSalary: 0,
      ministerialTitle: null,
      ministerialPerformance: 60,
      mustResignToRun: false,
      partyId: null,
      partyRank: 'none',
      partyLoyalty: 50,
      partyActionThisYear: false,
      partyActionsUsedThisYear: 0,
      partyActivityIdsThisYear: [],
      recommendedForOfficeLevel: null,
      hasPenaltyFromSwitch: false,
      resignedFromRestrictedRole: false,
    },
    family: {
      background: params.background,
      familyPressure: bg.pressure,
      parentsAndSiblings: [
        {
          relation: 'Ayah',
          name: fatherName,
          age: randInt(26, 36),
          alive: true,
          note: fatherOccLabel,
          educationLabel: fatherProfile.educationLabel,
          occupationLabel: fatherOccLabel,
        },
        {
          relation: 'Ibu',
          name: motherName,
          age: randInt(24, 34),
          alive: true,
          note: motherOccLabel,
          educationLabel: motherProfile.educationLabel,
          occupationLabel: motherOccLabel,
        },
        {
          relation: 'Saudara',
          name: siblingName,
          age: siblingStartAge,
          alive: true,
          note: siblingGender === 'male' ? 'Kakak laki-laki' : 'Kakak perempuan',
          educationLabel: siblingProfile.educationLabel,
          occupationLabel: siblingProfile.occupationLabel,
        },
      ],
      dating: null,
      spouse: null,
      children: [],
      divorcePenaltyYears: 0,
      legacyPoints: params.heirData?.legacyPoints ?? 0,
      ...(initialFamilyBusiness ? { familyBusiness: initialFamilyBusiness } : {}),
    },
    properties: [],
    debts: [],
    businesses: [],
    investments: ensureInvestments({
      investments: [],
      market: createInitialMarket(startYear),
    } as unknown as GameState),
    market: createInitialMarket(startYear),
    parties,
    activeElection: null,
    budget: {
      pendidikan: 22,
      kesehatan: 18,
      infrastruktur: 25,
      pertanian: 17,
      bansos: 18,
    },
    budgetSetYear: null,
    delayedEffects: [],
    pendingEvent: null,
    log: [
      {
        year: startYear,
        age: 0,
        text: params.heirData
          ? `Generasi ke-${params.heirData.generation}: ${params.firstName} ${params.dynastyName} lahir di ${params.regencyName}, ${province.name}.`
          : `${params.firstName} ${params.dynastyName} lahir di ${params.regencyName}, ${province.name} (${bg.nameId}).`,
        type: 'milestone',
      },
    ],
    actionRecords: [
      { year: startYear, age: 0, type: 'birth', officeLevel: 0 },
    ],
    lastNetCashFlow: 0,
    lastIncome: 0,
    lastExpenses: 0,
    worldMeta: {
      childhood: createInitialChildhood(),
      rivals: createInitialRivals(parties),
      regionalSupport: createInitialRegionalSupport(province.id),
      miniGames: {
        debateWins: 0,
        blitzBestScore: 0,
        debateDoneElectionId: null,
        blitzDoneElectionId: null,
      },
      adultActivity: {
        quota: 5,
        left: 5,
        actionsTakenThisYear: [],
      },
      rivalActionsQuota: 3,
      rivalActionsLeft: 3,
      schoolRivals: {},
      familyOffices: initialFamilyOffices,
      presidency: params.heirData?.parentPresidency ?? createInitialPresidency(),
      social: (() => {
        const def = createDefaultSocialMeta();
        return {
          ...def,
          spiritual: {
            ...def.spiritual,
            religion: params.religion ?? 'islam',
          },
        };
      })(),
    },
  };

  return state;
}

export interface InheritancePreview {
  inheritRatio: number;
  liquidNet: number;
  inheritedCash: number;
  investmentValue: number;
  debtValue: number;
  propertiesCount: number;
  propertiesValue: number;
  businessesCount: number;
  businessesValue: number;
  hasFamilyBusiness: boolean;
  familyBusinessName?: string;
  legacyPoints: number;
  bonusInt: number;
  bonusNet: number;
  bonusPop: number;
  nextBackground: FamilyBackgroundId;
}

export function computeInheritancePreview(
  state: GameState,
  inheritRatioPercent: number,
): InheritancePreview {
  const ratio = clamp(Math.round(Number.isFinite(inheritRatioPercent) ? inheritRatioPercent : 70), 0, 100);
  const breakdown = computeNetWorthBreakdown(state);
  const cashVal = Number.isFinite(state.cash) ? state.cash : 0;
  const liquidNet = Math.max(0, Math.round(cashVal + breakdown.investmentValue - breakdown.debtValue));
  const inheritedCash = Math.round((liquidNet * ratio) / 100);
  const legacyPoints = Math.min(200, Math.round(state.career.politicalLevel * 18 + state.stats.jaringan * 0.6));
  return {
    inheritRatio: ratio,
    liquidNet,
    inheritedCash,
    investmentValue: breakdown.investmentValue,
    debtValue: breakdown.debtValue,
    propertiesCount: (state.properties || []).length,
    propertiesValue: breakdown.propertyValue,
    businessesCount: (state.businesses || []).length,
    businessesValue: breakdown.businessValue,
    hasFamilyBusiness: Boolean(state.family.familyBusiness),
    familyBusinessName: state.family.familyBusiness?.name,
    legacyPoints,
    bonusInt: Math.round(state.stats.kecerdasan * 0.12),
    bonusNet: Math.round(state.stats.jaringan * 0.18),
    bonusPop: Math.round(state.stats.popularitas * 0.15),
    nextBackground: state.career.politicalLevel >= 3 ? 'dinasti' : state.family.background,
  };
}

function getTrackSchoolIds(track: ChildSchoolTrack) {
  switch (track) {
    case 'internasional':
      return { paud: 'paud_inter', sd: 'sd_inter', smp: 'smp_inter', sma: 'sma_inter', uni: 'uni_luar', majorId: 'hubungan_internasional' };
    case 'unggulan':
      return { paud: 'paud_elit', sd: 'sd_unggulan', smp: 'smp_unggulan', sma: 'sma_taruna', uni: 'uni_ternama', majorId: 'politik' };
    case 'swasta':
      return { paud: 'paud_swasta', sd: 'sd_swasta', smp: 'smp_elit', sma: 'sma_elit', uni: 'uni_swasta', majorId: 'ekonomi' };
    default:
      return { paud: 'paud_desa', sd: 'sd_negeri', smp: 'smp_negeri', sma: 'sma_negeri', uni: 'uni_negeri', majorId: 'hukum' };
  }
}

export function buildSyncedEducationForHeir(
  age: number,
  track: ChildSchoolTrack,
  heirStats: Stats,
  currentYear: number,
): EducationState {
  const safeAge = Math.max(0, Math.round(age));
  const ids = getTrackSchoolIds(track);
  const trackGradeBonus = track === 'internasional' ? 8 : track === 'unggulan' ? 6 : track === 'swasta' ? 3 : 0;
  const grade = clamp(Math.round(58 + heirStats.kecerdasan * 0.35 + trackGradeBonus), 55, 95);
  const majorDeg = MAJOR_DEGREES[ids.majorId] ?? MAJOR_DEGREES.hukum;

  const baseLocked: Partial<Record<SchoolLevel, string>> = {};
  if (safeAge >= 3) baseLocked.PAUD = ids.paud;
  if (safeAge >= 6) baseLocked.SD = ids.sd;
  if (safeAge >= 13) baseLocked.SMP = ids.smp;
  if (safeAge >= 16) baseLocked.SMA = ids.sma;
  if (safeAge >= 18) baseLocked.Universitas = ids.uni;

  if (safeAge < 3) {
    return {
      currentLevel: 'prasekolah',
      currentSchoolId: null,
      lockedSchools: {},
      yearsInLevel: 0,
      grade,
      majorId: null,
      majorLocked: false,
      majorChanged: false,
      primaryOrgId: null,
      secondaryOrgId: null,
      completedLevels: [],
      graduatedUniversity: false,
      highestDegree: 'Perkembangan Awal di Rumah',
      degreeHistory: [],
    };
  }
  if (safeAge <= 5) {
    return {
      currentLevel: 'PAUD',
      currentSchoolId: ids.paud,
      lockedSchools: baseLocked,
      yearsInLevel: safeAge - 3,
      enrolledYear: currentYear - (safeAge - 3),
      grade,
      majorId: null,
      majorLocked: false,
      majorChanged: false,
      primaryOrgId: null,
      secondaryOrgId: null,
      completedLevels: [],
      graduatedUniversity: false,
      highestDegree: 'PAUD / TK',
      degreeHistory: [],
    };
  }
  if (safeAge <= 12) {
    return {
      currentLevel: 'SD',
      currentSchoolId: ids.sd,
      lockedSchools: baseLocked,
      yearsInLevel: safeAge - 6,
      enrolledYear: currentYear - (safeAge - 6),
      grade,
      majorId: null,
      majorLocked: false,
      majorChanged: false,
      primaryOrgId: null,
      secondaryOrgId: null,
      completedLevels: ['PAUD'],
      graduatedUniversity: false,
      highestDegree: 'Pelajar SD',
      degreeHistory: ['PAUD / TK'],
    };
  }
  if (safeAge <= 15) {
    return {
      currentLevel: 'SMP',
      currentSchoolId: ids.smp,
      lockedSchools: baseLocked,
      yearsInLevel: safeAge - 13,
      enrolledYear: currentYear - (safeAge - 13),
      grade,
      majorId: null,
      majorLocked: false,
      majorChanged: false,
      primaryOrgId: null,
      secondaryOrgId: null,
      completedLevels: ['PAUD', 'SD'],
      graduatedUniversity: false,
      highestDegree: 'Lulusan SD',
      degreeHistory: ['SD'],
    };
  }
  if (safeAge <= 17) {
    return {
      currentLevel: 'SMA',
      currentSchoolId: ids.sma,
      lockedSchools: baseLocked,
      yearsInLevel: safeAge - 16,
      enrolledYear: currentYear - (safeAge - 16),
      grade,
      majorId: null,
      majorLocked: false,
      majorChanged: false,
      primaryOrgId: null,
      secondaryOrgId: null,
      completedLevels: ['PAUD', 'SD', 'SMP'],
      graduatedUniversity: false,
      highestDegree: 'Lulusan SMP',
      degreeHistory: ['SD', 'SMP'],
    };
  }
  if (safeAge <= 21) {
    return {
      currentLevel: 'Universitas',
      currentSchoolId: ids.uni,
      lockedSchools: baseLocked,
      yearsInLevel: safeAge - 18,
      enrolledYear: currentYear - (safeAge - 18),
      grade,
      majorId: ids.majorId,
      majorLocked: true,
      majorChanged: false,
      primaryOrgId: null,
      secondaryOrgId: null,
      completedLevels: ['PAUD', 'SD', 'SMP', 'SMA'],
      graduatedUniversity: false,
      highestDegree: 'Lulusan SMA / Mahasiswa S1',
      degreeHistory: ['SD', 'SMP', 'SMA'],
    };
  }
  const s1Title = `S1 ${majorDeg.s1Label}`;
  return {
    currentLevel: 'selesai',
    currentSchoolId: ids.uni,
    lockedSchools: baseLocked,
    yearsInLevel: 0,
    enrolledYear: currentYear - 4,
    grade,
    majorId: ids.majorId,
    majorLocked: true,
    majorChanged: false,
    primaryOrgId: null,
    secondaryOrgId: null,
    completedLevels: ['PAUD', 'SD', 'SMP', 'SMA', 'Universitas'],
    graduatedUniversity: true,
    highestDegree: s1Title,
    degreeSuffix: majorDeg.s1Suffix,
    degreeHistory: ['SD', 'SMP', 'SMA', s1Title],
  };
}

function buildSyncedChildhoodForHeir(age: number): ChildhoodState {
  const base = createInitialChildhood();
  const stage = getStageForAge(age);
  const allowance = age >= 16 ? 250 : age >= 13 ? 120 : age >= 10 ? 50 : age >= 6 ? 20 : 0;
  return {
    ...base,
    stage,
    schoolTrack: age >= 13 ? 'umum' : null,
    allowance,
    activitiesQuota: 5,
    activitiesLeft: 5,
    actionsTakenThisYear: [],
  };
}

export function createNextGenerationGame(params: {
  previousGame: GameState;
  heirId?: string;
  inheritRatio: number;
}): GameState {
  const { previousGame } = params;
  const children = previousGame.family.children;
  const heir = children.find((c) => c.id === params.heirId) ?? children[0];
  if (!heir) {
    throw new Error('Tidak ada anak penerus untuk melanjutkan generasi.');
  }

  const nextGenNum = previousGame.generation + 1;
  const currentYear = previousGame.year;
  const heirAge = Math.max(0, Math.round(heir.age));
  const heirTrack: ChildSchoolTrack = heir.schoolTrack ?? 'negeri';
  const province = getProvinceById(previousGame.provinceId);
  const prevMeta = ensureWorldMeta(previousGame);
  const inheritance = computeInheritancePreview(previousGame, params.inheritRatio);
  const bg = FAMILY_BACKGROUNDS[inheritance.nextBackground];

  const heirAvatarSeed = normalizeAvatarSeed(heir.avatarSeed || heir.id || heir.name);
  const heirAvatar: AvatarConfig = heir.avatar
    ? { ...heir.avatar }
    : pickCharacterAvatarConfig(heirAvatarSeed, heir.gender, 'child', heirAge);

  const firstName = heir.name.trim().split(' ')[0] || heir.name.trim() || 'Putra';
  const dynastyName = previousGame.dynastyName.trim() || 'Nusantara';

  const stats: Stats = applyStatDelta(
    {
      kesehatan: clamp(heir.stats.kesehatan, 10, 100),
      kecerdasan: clamp(heir.stats.kecerdasan, 10, 100),
      karisma: clamp(heir.stats.karisma, 10, 100),
      integritas: clamp(heir.stats.integritas, 10, 100),
      popularitas: clamp(heir.stats.popularitas, 10, 100),
      jaringan: clamp(heir.stats.jaringan, 10, 100),
    },
    {
      kecerdasan: inheritance.bonusInt,
      jaringan: inheritance.bonusNet,
      popularitas: inheritance.bonusPop,
    },
  );

  const modalEkonomi =
    1 + (province.modifiers.modalEkonomi ?? 0) + Math.floor(inheritance.legacyPoints / 20);

  const prevFullName = formatNameWithDegree(
    previousGame.firstName,
    previousGame.dynastyName,
    previousGame.education,
  );
  const prevLastTitle =
    previousGame.career.ministerialTitle ||
    (previousGame.career.politicalLevel > 0 ? previousGame.career.politicalTitle : '') ||
    previousGame.career.workTitle ||
    'Tokoh Masyarakat';
  const prevAlive = previousGame.status !== 'deceased';
  const prevStatusPrefix =
    previousGame.status === 'deceased'
      ? 'Almarhum'
      : previousGame.status === 'retired'
        ? 'Pensiunan'
        : previousGame.status === 'imprisoned'
          ? 'Diberhentikan'
          : 'Mantan';
  const prevRelation: 'Ayah' | 'Ibu' = previousGame.gender === 'female' ? 'Ibu' : 'Ayah';
  const prevOccupationLabel = `${prevStatusPrefix} · ${prevLastTitle}`;

  const parentsAndSiblings: FamilyMember[] = [
    {
      relation: prevRelation,
      name: prevFullName,
      age: previousGame.age,
      alive: prevAlive,
      gender: previousGame.gender,
      avatar: previousGame.avatar ? { ...previousGame.avatar } : undefined,
      educationLabel: previousGame.education.highestDegree || 'SMA',
      occupationLabel: prevOccupationLabel,
      note: prevAlive
        ? previousGame.endReason || prevOccupationLabel
        : previousGame.endReason || `Wafat pada tahun ${currentYear}`,
      preserveProfile: true,
    },
  ];

  const remappedOffices: Record<string, FamilyPoliticalOffice> = {};
  const prevOffices = prevMeta.familyOffices ?? {};

  const sp = previousGame.family.spouse;
  if (sp) {
    const spRelation: 'Ayah' | 'Ibu' = prevRelation === 'Ayah' ? 'Ibu' : 'Ayah';
    const spGender: Gender = spRelation === 'Ibu' ? 'female' : 'male';
    const spSeed = normalizeAvatarSeed(sp.id || sp.name);
    const spAvatar: AvatarConfig = pickCharacterAvatarConfig(spSeed, spGender, 'partner', sp.age);
    parentsAndSiblings.push({
      relation: spRelation,
      name: sp.name,
      age: sp.age,
      alive: true,
      gender: spGender,
      avatar: spAvatar,
      avatarSeed: spSeed,
      educationLabel: sp.educationLabel || 'SMA / Sarjana',
      occupationLabel: sp.roleLabel || 'Pendamping Keluarga',
      note: sp.roleLabel || `Pasangan dari ${prevFullName}`,
      preserveProfile: true,
    });
    const oldSpOffice = prevOffices.spouse ?? prevOffices[`spouse:${sp.id}`];
    if (oldSpOffice && oldSpOffice.termEnd >= currentYear) {
      const newKey = `${spRelation}:${sp.name}`;
      remappedOffices[newKey] = { ...oldSpOffice, memberKey: newKey, memberName: sp.name };
    }
  }

  for (const sib of children) {
    if (sib.id === heir.id) continue;
    const sibSeed = normalizeAvatarSeed(sib.avatarSeed || sib.id || sib.name);
    const sibAvatar: AvatarConfig = sib.avatar
      ? { ...sib.avatar }
      : pickCharacterAvatarConfig(sibSeed, sib.gender, 'child', sib.age);
    const kinLabel =
      sib.age > heirAge
        ? sib.gender === 'male'
          ? 'Kakak laki-laki'
          : 'Kakak perempuan'
        : sib.age < heirAge
          ? sib.gender === 'male'
            ? 'Adik laki-laki'
            : 'Adik perempuan'
          : 'Saudara kembar';
    const sibEdu = sib.schoolStatus || (sib.age >= 22 ? 'Lulus S1' : 'Pelajar');
    parentsAndSiblings.push({
      relation: 'Saudara',
      name: sib.name,
      age: sib.age,
      alive: true,
      gender: sib.gender,
      avatar: sibAvatar,
      avatarSeed: sibSeed,
      educationLabel: sibEdu,
      occupationLabel: sib.age >= 22 ? `${kinLabel} · Mandiri` : `${kinLabel} · ${sibEdu}`,
      note: kinLabel,
      preserveProfile: true,
    });
    const oldSibOffice = prevOffices[`child:${sib.id}`];
    if (oldSibOffice && oldSibOffice.termEnd >= currentYear) {
      const newKey = `Saudara:${sib.name}`;
      remappedOffices[newKey] = { ...oldSibOffice, memberKey: newKey, memberName: sib.name };
    }
  }

  const clonedMarket: MarketState = previousGame.market
    ? {
        ...previousGame.market,
        year: currentYear,
        indices: { ...previousGame.market.indices },
        history: Object.fromEntries(
          Object.entries(previousGame.market.history).map(([k, v]) => [k, [...v]]),
        ) as MarketState['history'],
        lastChanges: { ...previousGame.market.lastChanges },
      }
    : createInitialMarket(currentYear);

  const inheritedProperties = (previousGame.properties || []).map((p) => ({
    ...p,
    uid: `${p.uid}_g${nextGenNum}`,
    financed: false,
  }));
  const inheritedBusinesses: OwnedBusiness[] = (previousGame.businesses || []).map((b) => ({
    ...b,
    uid: `${b.uid}_g${nextGenNum}`,
    holdingUnits: b.holdingUnits ? b.holdingUnits.map((u) => ({ ...u })) : undefined,
  }));
  const inheritedFamilyBusiness: FamilyBusinessInfo | undefined = previousGame.family.familyBusiness
    ? { ...previousGame.family.familyBusiness }
    : undefined;

  const parties =
    Array.isArray(previousGame.parties) && previousGame.parties.length > 0
      ? previousGame.parties.map((p) => ({ ...p }))
      : createInitialParties();

  const education = buildSyncedEducationForHeir(heirAge, heirTrack, stats, currentYear);
  const childhood = buildSyncedChildhoodForHeir(heirAge);

  const assetNotes: string[] = [];
  if (inheritance.inheritedCash > 0) assetNotes.push(`kas Rp ${inheritance.inheritedCash.toLocaleString('id-ID')} jt`);
  if (inheritedProperties.length > 0) assetNotes.push(`${inheritedProperties.length} properti`);
  if (inheritedBusinesses.length > 0) assetNotes.push(`${inheritedBusinesses.length} usaha`);
  if (inheritedFamilyBusiness) assetNotes.push(`usaha keluarga ${inheritedFamilyBusiness.name}`);
  const assetSummary = assetNotes.length > 0 ? assetNotes.join(', ') : 'warisan nama baik keluarga';

  const parentDesc = prevAlive ? `${prevRelation} (${prevStatusPrefix})` : `Almarhum ${prevRelation}`;
  const state: GameState = {
    id: `game_${Date.now()}_g${nextGenNum}`,
    status: 'active',
    endReason: null,
    generation: nextGenNum,
    firstName,
    dynastyName,
    gender: heir.gender,
    avatar: heirAvatar,
    provinceId: province.id,
    provinceName: province.name,
    regencyName: previousGame.regencyName || province.cities[0] || province.regencies[0],
    regionalLanguage: province.language,
    age: heirAge,
    year: currentYear,
    stats,
    cash: inheritance.inheritedCash,
    modalEkonomi,
    dirtyFunds: 0,
    ottRisk: 0,
    ottCount: 0,
    publicApproval: clamp(Math.round(52 + inheritance.bonusPop * 0.6), 45, 75),
    electionWins: 0,
    electionLosses: 0,
    hoaxPressure: 5,
    legacyScoreBonus: inheritance.legacyPoints,
    education,
    career: {
      workPath: 'none',
      workTitle: 'Belum Bekerja',
      workSalary: 0,
      yearsInJob: 0,
      bureaucracyTrack: null,
      bureaucracyRankIndex: 0,
      serviceHistory: [],
      politicalLevel: 0,
      politicalTitle: 'Warga Sipil',
      politicalSalary: 0,
      ministerialTitle: null,
      ministerialPerformance: 60,
      mustResignToRun: false,
      partyId: null,
      partyRank: 'none',
      partyLoyalty: 50,
      partyActionThisYear: false,
      partyActionsUsedThisYear: 0,
      partyActivityIdsThisYear: [],
      recommendedForOfficeLevel: null,
      hasPenaltyFromSwitch: false,
      resignedFromRestrictedRole: false,
    },
    family: {
      background: inheritance.nextBackground,
      familyPressure: bg.pressure,
      parentsAndSiblings,
      dating: null,
      spouse: null,
      children: [],
      divorcePenaltyYears: 0,
      legacyPoints: inheritance.legacyPoints,
      ...(inheritedFamilyBusiness ? { familyBusiness: inheritedFamilyBusiness } : {}),
    },
    properties: inheritedProperties,
    debts: [],
    businesses: inheritedBusinesses,
    investments: ensureInvestments({
      investments: [],
      market: clonedMarket,
    } as unknown as GameState),
    market: clonedMarket,
    parties,
    activeElection: null,
    budget: { ...previousGame.budget },
    budgetSetYear: null,
    delayedEffects: [],
    pendingEvent: null,
    log: [
      {
        year: currentYear,
        age: heirAge,
        text: `Estafet Generasi ke-${nextGenNum}: Anda kini berperan sebagai ${heir.name} (${heirAge} thn), melanjutkan dinasti dari ${parentDesc} ${prevFullName}. Warisan diterima: ${assetSummary}.`,
        type: 'milestone',
      },
    ],
    actionRecords: [
      { year: currentYear, age: heirAge, type: 'birth', officeLevel: 0 },
    ],
    lastNetCashFlow: 0,
    lastIncome: 0,
    lastExpenses: 0,
    worldMeta: {
      childhood,
      rivals: prevMeta.rivals?.length ? prevMeta.rivals.map((r) => ({ ...r, memories: [] })) : createInitialRivals(parties),
      regionalSupport: createInitialRegionalSupport(province.id),
      miniGames: {
        debateWins: 0,
        blitzBestScore: 0,
        debateDoneElectionId: null,
        blitzDoneElectionId: null,
      },
      adultActivity: {
        quota: 5,
        left: 5,
        actionsTakenThisYear: [],
      },
      rivalActionsQuota: 3,
      rivalActionsLeft: 3,
      schoolRivals: {},
      familyOffices: remappedOffices,
      presidency: prevMeta.presidency ?? createInitialPresidency(),
      social: (() => {
        const def = createDefaultSocialMeta();
        return {
          ...def,
          spiritual: {
            ...def.spiritual,
            religion: prevMeta.social?.spiritual?.religion ?? 'islam',
          },
        };
      })(),
    },
  };

  return state;
}

// ==========================================
// Childhood & Teen Actions (Ages 0-17)
// ==========================================
export function performChildhoodActivity(
  state: GameState,
  activityId: string,
): { state: GameState; error?: string; hint?: string } {
  if (state.age >= 18) return { state, error: 'Aktivitas ini hanya untuk masa anak dan remaja (0–17 thn).' };
  const meta = ensureWorldMeta(state);
  const ch = meta.childhood;
  if (ch.activitiesLeft <= 0) {
    return { state, error: 'Kuota aktivitas tahun ini sudah habis. Tekan +1 Tahun untuk lanjut.' };
  }
  const act = CHILDHOOD_ACTIVITIES.find((a) => a.id === activityId);
  if (!act) return { state, error: 'Aktivitas tidak ditemukan.' };
  if (!act.stages.includes(ch.stage)) {
    return { state, error: `Aktivitas ini tidak sesuai untuk tahap ${STAGE_LABELS[ch.stage].label}.` };
  }

  const nextStats = applyStatDelta(state.stats, act.statDelta ?? {});
  const nextDev = applyDevDelta(ch.devStats, act.devDelta ?? {});
  const nextGrade = clamp(state.education.grade + (act.gradeDelta ?? 0), 20, 100);
  const nextHomework = clamp(ch.homeworkScore + (act.homeworkDelta ?? 0), 20, 100);
  const nextAttendance = clamp(ch.attendance + (act.attendanceDelta ?? 0), 50, 100);
  const nextAchievements =
    act.achievement && !ch.achievements.includes(act.achievement)
      ? [...ch.achievements, act.achievement]
      : ch.achievements;

  let nextFriends = ch.friends;
  let friendNote = '';
  if (act.addFriendChance && ch.friends.length < 8) {
    const newFr = createRandomFriend(ch.stage, act.addFriendChance);
    nextFriends = [...ch.friends, newFr];
    friendNote = ` · Kenalan baru: ${newFr.name} (${newFr.role})`;
  }

  return {
    hint: act.hint,
    state: {
      ...state,
      stats: nextStats,
      education: { ...state.education, grade: nextGrade },
      worldMeta: {
        ...meta,
        childhood: {
          ...ch,
          activitiesLeft: ch.activitiesLeft - 1,
          actionsTakenThisYear: [...ch.actionsTakenThisYear, act.id],
          devStats: nextDev,
          homeworkScore: nextHomework,
          attendance: nextAttendance,
          allowance: ch.allowance + (act.allowanceSave ?? 0),
          schoolRole: act.schoolRole ?? ch.schoolRole,
          achievements: nextAchievements,
          friends: nextFriends,
        },
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `${act.label} (${act.hint})${friendNote}.`,
          type: 'good',
        },
      ],
    },
  };
}

export function setChildDreamJob(state: GameState, dreamJob: string): GameState {
  const meta = ensureWorldMeta(state);
  return {
    ...state,
    worldMeta: {
      ...meta,
      childhood: { ...meta.childhood, dreamJob },
    },
    log: [
      ...state.log,
      { year: state.year, age: state.age, text: `Menentukan cita-cita masa depan: ${dreamJob}.`, type: 'info' },
    ],
  };
}

export function interactWithFriend(
  state: GameState,
  friendId: string,
): { state: GameState; error?: string } {
  const meta = ensureWorldMeta(state);
  const ch = meta.childhood;
  const fr = ch.friends.find((f) => f.id === friendId);
  if (!fr) return { state, error: 'Teman tidak ditemukan.' };
  const friendQuota = ch.friendTokensQuota ?? 5;
  const friendsLeft = ch.friendTokensLeft ?? friendQuota;
  if (friendsLeft <= 0) {
    return {
      state,
      error: `Interaksi pertemanan tahun ini sudah habis (0/${friendQuota}). Lanjut +1 thn dulu.`,
    };
  }
  const nextFriendsLeft = Math.max(0, friendsLeft - 1);
  const nextFriends = ch.friends.map((f) =>
    f.id === friendId
      ? {
          ...f,
          closeness: clamp(f.closeness + 10, 0, 100),
          role: f.role === 'teman' && f.closeness + 10 >= 75 ? ('sahabat' as const) : f.role,
        }
      : f,
  );
  return {
    state: {
      ...state,
      stats: applyStatDelta(state.stats, {
        jaringan: fr.role === 'mentor' ? 2 : 1,
        karisma: 1,
      }),
      worldMeta: {
        ...meta,
        childhood: {
          ...ch,
          friendTokensQuota: friendQuota,
          friendTokensLeft: nextFriendsLeft,
          devStats: applyDevDelta(ch.devStats, { sosial: 2, kepercayaanDiri: 1 }),
          friends: nextFriends,
        },
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Berinteraksi dengan ${fr.name} (${fr.role}): hubungan semakin akrab (sisa ${nextFriendsLeft}/${friendQuota} kali tahun ini).`,
          type: 'good',
        },
      ],
    },
  };
}

// ==========================================
// Rival AI & Regional Map Actions (18+)
// ==========================================
export function interactWithRival(
  state: GameState,
  rivalId: string,
  action: 'temui' | 'serang_isu' | 'dukungan',
): { state: GameState; error?: string } {
  const meta = ensureWorldMeta(state);
  const rival = meta.rivals.find((r) => r.id === rivalId);
  if (!rival) return { state, error: 'Rival tidak ditemukan.' };
  const eduLvl = state.education.currentLevel;
  const graduatedSMA =
    eduLvl === 'Universitas' ||
    eduLvl === 'S2' ||
    eduLvl === 'S3' ||
    eduLvl === 'selesai';
  if (state.age < 18 && !graduatedSMA) {
    return { state, error: 'Diplomasi rival terbuka mulai usia 18 tahun atau setelah lulus SMA.' };
  }
  const rivalQuota = meta.rivalActionsQuota ?? 3;
  const rivalLeft = meta.rivalActionsLeft ?? rivalQuota;
  if (rivalLeft <= 0) {
    return {
      state,
      error: `Interaksi rival tahun ini sudah habis (0/${rivalQuota}). Lanjut +1 thn untuk mengisi ulang.`,
    };
  }

  let relDelta = 0;
  let rivElecDelta = 0;
  let myPopDelta = 0;
  let myNetDelta = 0;
  let memory = '';
  let cost = 0;

  if (action === 'temui') {
    cost = 15;
    if (state.cash < cost) return { state, error: 'Kas tidak cukup (Rp 15 juta).' };
    relDelta = 15;
    myNetDelta = 2;
    memory = `Tahun ${state.year}: Pertemuan ramah lintas kubu.`;
  } else if (action === 'serang_isu') {
    cost = 20;
    if (state.cash < cost) return { state, error: 'Kas tidak cukup (Rp 20 juta).' };
    relDelta = -12;
    rivElecDelta = -2;
    myPopDelta = 2;
    memory = `Tahun ${state.year}: Adu gagasan dalam debat terbuka.`;
  } else {
    cost = 25;
    if (state.cash < cost) return { state, error: 'Kas tidak cukup (Rp 25 juta).' };
    relDelta = 28;
    myNetDelta = 4;
    memory = `Tahun ${state.year}: Pernah berkolaborasi & mendukung gagasan.`;
  }

  const nextRivals = meta.rivals.map((r) =>
    r.id === rivalId
      ? {
          ...r,
          relation: clamp(r.relation + relDelta, -100, 100),
          electability: clamp(r.electability + rivElecDelta, 1, 45),
          memories: [memory, ...r.memories].slice(0, 5),
        }
      : r,
  );
  const nextRivalLeft = Math.max(0, rivalLeft - 1);

  return {
    state: {
      ...state,
      cash: state.cash - cost,
      stats: applyStatDelta(state.stats, { popularitas: myPopDelta, jaringan: myNetDelta }),
      worldMeta: {
        ...meta,
        rivals: nextRivals,
        rivalActionsQuota: rivalQuota,
        rivalActionsLeft: nextRivalLeft,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Interaksi bersama ${rival.name}: ${memory} (sisa ${nextRivalLeft}/${rivalQuota} kali tahun ini).`,
          type: 'info',
        },
      ],
    },
  };
}

export function campaignInProvince(
  state: GameState,
  provinceId: number,
): { state: GameState; error?: string; gain?: number } {
  if (state.age < 18) return { state, error: 'Kampanye daerah terbuka mulai usia 18 tahun.' };
  const meta = ensureWorldMeta(state);
  const usedList =
    meta.campaignProvincesYear === state.year ? (meta.campaignProvincesUsed ?? []) : [];
  const key = String(provinceId);
  if (usedList.includes(key)) {
    return { state, error: 'Kamu sudah berkampanye di provinsi ini tahun ini. Lanjut tahun berikutnya.' };
  }
  if (usedList.length >= 3) {
    return { state, error: 'Batas kampanye daerah tercapai (maks. 3 provinsi per tahun).' };
  }
  const cost = 25;
  if (state.cash < cost) return { state, error: `Kas tidak cukup (Rp ${cost} juta).` };
  const prov = getProvinceById(provinceId);
  const isHome = provinceId === state.provinceId;
  const gain = (isHome ? 10 : 7) + Math.floor(state.stats.karisma / 25);
  const nextVal = clamp((meta.regionalSupport[key] ?? 15) + gain, 0, 100);
  const nextUsed = [...usedList, key];

  return {
    gain,
    state: {
      ...state,
      cash: state.cash - cost,
      stats: applyStatDelta(state.stats, { popularitas: isHome ? 3 : 2 }),
      activeElection: state.activeElection
        ? { ...state.activeElection, campaignBoost: state.activeElection.campaignBoost + 2 }
        : null,
      worldMeta: {
        ...meta,
        regionalSupport: { ...meta.regionalSupport, [key]: nextVal },
        campaignProvincesYear: state.year,
        campaignProvincesUsed: nextUsed,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Kampanye di ${prov.name} memakai sapaan bahasa ${prov.language}: basis suara +${gain}% (kini ${nextVal}%, sisa ${3 - nextUsed.length}/3 provinsi tahun ini).`,
          type: 'good',
        },
      ],
    },
  };
}

export function applyMiniGameResult(
  state: GameState,
  kind: 'debate' | 'blitz',
  score: number,
  won: boolean,
): GameState {
  const meta = ensureWorldMeta(state);
  const el = state.activeElection;
  const currentScopeId = el ? el.id : `yr_${state.year}`;
  const alreadyDone =
    kind === 'debate'
      ? meta.miniGames.debateDoneElectionId === currentScopeId
      : meta.miniGames.blitzDoneElectionId === currentScopeId;
  if (alreadyDone) {
    return {
      ...state,
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text:
            kind === 'debate'
              ? 'Mini-game Debat Panggung sudah diselesaikan untuk periode ini (tidak ada bonus ganda).'
              : 'Mini-game Blusukan Warga sudah diselesaikan untuk periode ini (tidak ada bonus ganda).',
          type: 'info',
        },
      ],
    };
  }

  const boost = kind === 'debate' ? (won ? 8 : 2) : Math.min(8, Math.max(2, Math.floor(score / 2)));

  let nextRivals = meta.rivals;
  if (kind === 'debate' && won && nextRivals.length > 0) {
    nextRivals = nextRivals.map((r, i) =>
      i === 0
        ? {
            ...r,
            electability: clamp(r.electability - 2, 1, 45),
            relation: clamp(r.relation - 12, -100, 100),
            memories: [`Tahun ${state.year}: Kalah telak saat debat panggung.`, ...r.memories].slice(0, 5),
          }
        : r,
    );
  }

  return {
    ...state,
    stats: applyStatDelta(state.stats, {
      popularitas: kind === 'debate' ? (won ? 5 : 1) : Math.min(5, Math.floor(score / 3)),
      karisma: kind === 'debate' && won ? 2 : 0,
    }),
    activeElection: el ? { ...el, campaignBoost: el.campaignBoost + boost } : null,
    worldMeta: {
      ...meta,
      rivals: nextRivals,
      miniGames: {
        debateWins: meta.miniGames.debateWins + (kind === 'debate' && won ? 1 : 0),
        blitzBestScore:
          kind === 'blitz' ? Math.max(meta.miniGames.blitzBestScore, score) : meta.miniGames.blitzBestScore,
        debateDoneElectionId:
          kind === 'debate' ? currentScopeId : meta.miniGames.debateDoneElectionId,
        blitzDoneElectionId:
          kind === 'blitz' ? currentScopeId : meta.miniGames.blitzDoneElectionId,
      },
    },
    log: [
      ...state.log,
      {
        year: state.year,
        age: state.age,
        text:
          kind === 'debate'
            ? `Mini-game Debat Panggung: ${won ? 'MENANG' : 'Sengit'}! Bonus elektabilitas +${boost}.`
            : `Mini-game Blusukan Warga: Skor ${score} aspirasi! Bonus elektabilitas +${boost}.`,
        type: won || score >= 6 ? 'milestone' : 'info',
      },
    ],
  };
}

// ==========================================
// Investment Portfolio & Gold Market Engine
// ==========================================
export function createInitialMarket(year: number): MarketState {
  return {
    year,
    sentiment: 'neutral',
    label: 'Stabil',
    note: 'Pasar modal nasional bergerak seimbang mengikuti inflasi & suku bunga.',
    indices: {
      emas: 100,
      reksadana_indeks: 100,
      saham_bluechip: 100,
      saham_teknologi: 100,
      kripto: 100,
    },
    history: {
      emas: [94, 97, 100],
      reksadana_indeks: [92, 96, 100],
      saham_bluechip: [90, 96, 100],
      saham_teknologi: [84, 95, 100],
      kripto: [70, 118, 100],
    },
    lastChanges: {
      emas: 3.1,
      reksadana_indeks: 4.2,
      saham_bluechip: 4.2,
      saham_teknologi: 5.3,
      kripto: -15.3,
    },
  };
}

export function ensureMarket(state: GameState): MarketState {
  if (state.market && state.market.indices && state.market.history) return state.market;
  return createInitialMarket(state.year);
}

export function ensureInvestments(state: GameState): InvestmentHolding[] {
  const existing = state.investments ?? [];
  return INVESTMENT_CATALOG.map((item) => {
    const found = existing.find((h) => h.id === item.id);
    return (
      found ?? {
        id: item.id,
        investedCapital: 0,
        currentValue: 0,
        lastReturnPct: state.market?.lastChanges?.[item.id] ?? 0,
      }
    );
  });
}

function rollMarketYear(prev: MarketState, year: number, modalEkonomi: number): MarketState {
  const macroTilt = clamp((modalEkonomi - 5) * 0.015, -0.04, 0.06);
  const r = Math.random();
  let sentiment: MarketSentiment = 'neutral';
  let label = 'Stabil';
  let note = 'Inflasi terjaga dan indeks saham bergerak wajar.';

  if (r < 0.28 + macroTilt) {
    sentiment = 'bull';
    label = 'Menguat (Bullish)';
    note = 'Optimisme ekonomi & arus modal asing mendorong reli saham serta teknologi.';
  } else if (r < 0.68) {
    sentiment = 'neutral';
    label = 'Stabil';
    note = 'Pasar bergerak datar; emiten blue-chip dan reksa dana indeks tetap konsisten.';
  } else if (r < 0.9) {
    sentiment = 'bear';
    label = 'Koreksi';
    note = 'Suku bunga & ketidakpastian global menekan aset berisiko; emas menjadi tempat berlindung.';
  } else {
    sentiment = 'crisis';
    label = 'Krisis Pasar';
    note = 'Gejolak global memicu aksi jual tajam pada saham & kripto sementara emas melonjak!';
  }

  const randRange = (min: number, max: number) => min + Math.random() * (max - min);
  const rawPct: Record<InvestmentId, number> = {
    emas:
      sentiment === 'crisis'
        ? randRange(8, 16)
        : sentiment === 'bear'
          ? randRange(3, 11)
          : sentiment === 'bull'
            ? randRange(-2, 8)
            : randRange(2, 9),
    reksadana_indeks:
      sentiment === 'crisis'
        ? randRange(-14, -5)
        : sentiment === 'bear'
          ? randRange(-7, 2)
          : sentiment === 'bull'
            ? randRange(8, 18)
            : randRange(2, 10),
    saham_bluechip:
      sentiment === 'crisis'
        ? randRange(-22, -8)
        : sentiment === 'bear'
          ? randRange(-12, 3)
          : sentiment === 'bull'
            ? randRange(10, 26)
            : randRange(-1, 13),
    saham_teknologi:
      sentiment === 'crisis'
        ? randRange(-36, -16)
        : sentiment === 'bear'
          ? randRange(-22, 4)
          : sentiment === 'bull'
            ? randRange(16, 44)
            : randRange(-6, 18),
    kripto:
      sentiment === 'crisis'
        ? randRange(-58, -28)
        : sentiment === 'bear'
          ? randRange(-42, 8)
          : sentiment === 'bull'
            ? randRange(28, 110)
            : randRange(-18, 35),
  };

  const nextIndices = { ...prev.indices };
  const nextHistory = { ...prev.history };
  const nextChanges = { ...prev.lastChanges };

  for (const item of INVESTMENT_CATALOG) {
    const pct = Math.round(rawPct[item.id] * 10) / 10;
    nextChanges[item.id] = pct;
    const prevIdx = prev.indices[item.id] ?? 100;
    const nextIdx = Math.max(20, Math.round(prevIdx * (1 + pct / 100) * 10) / 10);
    nextIndices[item.id] = nextIdx;
    nextHistory[item.id] = [...(prev.history[item.id] ?? [100]), nextIdx].slice(-10);
  }

  return {
    year,
    sentiment,
    label,
    note,
    indices: nextIndices,
    history: nextHistory,
    lastChanges: nextChanges,
  };
}

export function buyInvestment(
  state: GameState,
  id: InvestmentId,
  amount: number,
): { state: GameState; error?: string } {
  if (state.age < 18) {
    return { state, error: 'Pembelian emas, saham, reksa dana & kripto terbuka mulai usia 18 tahun.' };
  }
  const item = INVESTMENT_CATALOG.find((i) => i.id === id);
  if (!item) return { state, error: 'Instrumen investasi tidak ditemukan.' };
  const amt = Math.round(amount);
  if (!Number.isFinite(amt) || amt < item.minInvest) {
    return { state, error: `Minimal pembelian ${item.nameId} adalah Rp ${item.minInvest} juta.` };
  }
  if (state.cash < amt) {
    return { state, error: `Kas tidak cukup (butuh Rp ${amt} juta).` };
  }
  const holdings = ensureInvestments(state).map((h) =>
    h.id === id
      ? {
          ...h,
          investedCapital: Math.round(h.investedCapital + amt),
          currentValue: Math.round(h.currentValue + amt),
        }
      : h,
  );
  return {
    state: {
      ...state,
      cash: state.cash - amt,
      investments: holdings,
      market: ensureMarket(state),
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Investasi ${item.nameId} (${item.ticker}) sebesar Rp ${amt} juta.`,
          type: 'good',
        },
      ],
    },
  };
}

export function sellInvestment(
  state: GameState,
  id: InvestmentId,
  mode: 'quarter' | 'half' | 'all' | 'custom',
  customAmount?: number,
): { state: GameState; error?: string; proceeds?: number; pnl?: number } {
  if (state.age < 18) return { state, error: 'Penjualan aset terbuka mulai usia 18 tahun.' };
  const item = INVESTMENT_CATALOG.find((i) => i.id === id);
  if (!item) return { state, error: 'Instrumen tidak ditemukan.' };
  const list = ensureInvestments(state);
  const holding = list.find((h) => h.id === id);
  if (!holding || holding.currentValue <= 0) {
    return { state, error: `Belum memiliki posisi di ${item.nameId}.` };
  }

  let proceeds: number;
  if (mode === 'custom') {
    const raw = Math.round(customAmount ?? 0);
    if (!Number.isFinite(raw) || raw < 1) {
      return { state, error: 'Masukkan nominal penjualan minimal Rp 1 juta.' };
    }
    if (raw > holding.currentValue) {
      return {
        state,
        error: `Nominal melebihi nilai posisi (maks Rp ${Math.round(holding.currentValue)} juta).`,
      };
    }
    proceeds = raw;
  } else {
    const ratio = mode === 'all' ? 1 : mode === 'half' ? 0.5 : 0.25;
    proceeds = mode === 'all' ? holding.currentValue : Math.max(1, Math.round(holding.currentValue * ratio));
  }
  const actualRatio = holding.currentValue > 0 ? proceeds / holding.currentValue : 1;
  const soldCapital =
    proceeds >= holding.currentValue
      ? holding.investedCapital
      : Math.round(holding.investedCapital * actualRatio);
  const pnl = proceeds - soldCapital;

  const nextHoldings = list.map((h) =>
    h.id === id
      ? {
          ...h,
          investedCapital: Math.max(0, h.investedCapital - soldCapital),
          currentValue: Math.max(0, h.currentValue - proceeds),
        }
      : h,
  );

  return {
    proceeds,
    pnl,
    state: {
      ...state,
      cash: state.cash + proceeds,
      investments: nextHoldings,
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Mencairkan ${item.nameId} senilai Rp ${proceeds} juta (${pnl >= 0 ? 'untung' : 'rugi'} ${pnl >= 0 ? '+' : ''}Rp ${pnl} juta).`,
          type: pnl >= 0 ? 'good' : 'warn',
        },
      ],
    },
  };
}

export function applyInvestmentPreset(
  state: GameState,
  presetId: 'konservatif' | 'seimbang' | 'agresif',
  totalAmount: number,
): { state: GameState; error?: string } {
  if (state.age < 18) return { state, error: 'Portofolio otomatis terbuka mulai usia 18 tahun.' };
  const preset = INVESTMENT_PRESETS.find((p) => p.id === presetId);
  if (!preset) return { state, error: 'Strategi tidak ditemukan.' };
  const amt = Math.round(totalAmount);
  if (!Number.isFinite(amt) || amt < 10) return { state, error: 'Minimal alokasi paket adalah Rp 10 juta.' };
  if (state.cash < amt) return { state, error: `Kas tidak cukup (butuh Rp ${amt} juta).` };

  const holdings = ensureInvestments(state).map((h) => ({ ...h }));
  let remaining = amt;
  const nonZero = INVESTMENT_CATALOG.filter((i) => preset.weights[i.id] > 0);
  nonZero.forEach((item, idx) => {
    const share =
      idx === nonZero.length - 1 ? remaining : Math.round(amt * preset.weights[item.id]);
    remaining -= share;
    const h = holdings.find((x) => x.id === item.id);
    if (h && share > 0) {
      h.investedCapital += share;
      h.currentValue += share;
    }
  });

  return {
    state: {
      ...state,
      cash: state.cash - amt,
      investments: holdings,
      market: ensureMarket(state),
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Membeli paket portofolio ${preset.label} senilai Rp ${amt} juta (${preset.desc}).`,
          type: 'milestone',
        },
      ],
    },
  };
}

// ==========================================
// Wealth Summary & Election Formulas
// ==========================================
export function getWealthSummary(state: GameState) {
  const propertyValue = state.properties.reduce((s, p) => s + Math.round(p.purchasePrice * 0.7), 0);
  const businessValue = state.businesses.reduce((s, b) => s + b.capital, 0);
  const investments = ensureInvestments(state);
  const investmentValue = Math.round(investments.reduce((s, h) => s + h.currentValue, 0));
  const investmentCost = Math.round(investments.reduce((s, h) => s + h.investedCapital, 0));
  const investmentPnL = investmentValue - investmentCost;
  const investmentDividend = Math.round(
    investments.reduce((sum, h) => {
      const cat = INVESTMENT_CATALOG.find((c) => c.id === h.id);
      if (!cat || cat.dividendYieldPct <= 0 || h.currentValue <= 0) return sum;
      return sum + h.currentValue * (cat.dividendYieldPct / 100);
    }, 0),
  );
  const totalAssets = Math.round(state.cash + propertyValue + businessValue + investmentValue);
  const totalDebt = Math.round(state.debts.reduce((s, d) => s + d.remainingPrincipal, 0));
  const netWorth = totalAssets - totalDebt;

  const schoolOpt = SCHOOL_OPTIONS.find((s) => s.id === state.education.currentSchoolId);
  let tuition = 0;
  if (schoolOpt && state.age >= 18 && !state.education.tuitionUnpaid) {
    if (state.education.currentLevel === 'Universitas') {
      if (state.education.scholarshipApplied) {
        tuition = 0;
      } else if (state.education.tuitionFundedByParents) {
        const parentNow = getParentTuitionSupport(state).maxAnnualSupport;
        const contribution = Math.min(schoolOpt.annualCost, parentNow);
        tuition = Math.max(0, schoolOpt.annualCost - contribution);
      } else {
        tuition = schoolOpt.annualCost;
      }
    } else if (state.education.currentLevel === 'S2' || state.education.currentLevel === 'S3') {
      tuition = schoolOpt.annualCost;
    }
  }
  const propertyIncome = state.properties.reduce((s, p) => s + p.annualIncome, 0);
  const propertyMaint = state.properties.reduce((s, p) => s + p.annualMaintenance, 0);
  const businessProfit = state.businesses.reduce((s, b) => s + Math.round(b.annualProfit * (1 + state.modalEkonomi * 0.03)), 0);
  const debtPayments = state.debts.reduce((s, d) => s + d.annualPayment, 0);
  const childExpenses = getTotalChildrenAnnualCost(state);
  const spouseCost = state.family.spouse ? 12 : 0;
  const familyCost = spouseCost;
  const sideJobIncome = state.career.sideJobSalary ?? 0;
  const salaryIncome = state.career.workSalary + state.career.politicalSalary + sideJobIncome;
  const payroll = calcNetSalaryBreakdown(
    state.age >= 18 ? salaryIncome : 0,
    state.provinceId,
    Boolean(state.family.spouse),
    state.family.children.length,
  );
  const taxAndBpjs = state.age >= 18 ? payroll.bpjsKes + payroll.bpjsTk + payroll.pph21 : 0;

  const annualIncome = Math.round(salaryIncome + propertyIncome + businessProfit + investmentDividend);
  const annualExpenses = Math.round(propertyMaint + debtPayments + familyCost + childExpenses + tuition + taxAndBpjs);

  let riskLevel: 'Aman' | 'Waspada' | 'Tinggi' = 'Aman';
  if (state.cash < 0 || totalDebt > totalAssets * 0.8) riskLevel = 'Tinggi';
  else if (state.cash < 15 || (totalDebt > 0 && totalDebt > totalAssets * 0.45)) riskLevel = 'Waspada';

  return {
    cash: Math.round(state.cash),
    propertyValue: Math.round(propertyValue),
    businessValue: Math.round(businessValue),
    investmentValue,
    investmentCost,
    investmentPnL,
    investmentDividend,
    totalAssets,
    totalDebt,
    netWorth,
    annualIncome,
    annualExpenses,
    salaryIncome,
    grossSalary: payroll.gross,
    netSalary: payroll.net,
    bpjsKes: payroll.bpjsKes,
    bpjsTk: payroll.bpjsTk,
    pph21: payroll.pph21,
    umpAnnual: payroll.umpAnnual,
    vsUmpLabel: payroll.vsUmpLabel,
    propertyIncome,
    businessProfit,
    propertyMaint,
    debtPayments,
    familyCost,
    childExpenses,
    tuition,
    riskLevel,
  };
}

export function performAdultActivity(
  state: GameState,
  activityId: string,
): { state: GameState; error?: string; hint?: string } {
  if (state.age < 18) {
    return { state, error: 'Aktivitas warga dewasa dibuka mulai usia 18 tahun.' };
  }
  const meta = ensureWorldMeta(state);
  const aa = meta.adultActivity ?? { quota: 5, left: 5, actionsTakenThisYear: [] };
  if (aa.left <= 0) {
    return { state, error: 'Kuota aktivitas tahun ini sudah habis. Tekan +1 THN untuk lanjut.' };
  }
  const act = ADULT_ACTIVITIES.find((a) => a.id === activityId);
  if (!act) return { state, error: 'Aktivitas tidak ditemukan.' };
  if (
    isLivingAtParentsHome(state) &&
    (activityId === 'lapor_spt' ||
      activityId === 'medical_checkup_rs' ||
      activityId === 'perjamuan_relasi' ||
      activityId === 'bpjs_checkup')
  ) {
    return {
      state,
      error: 'Aktivitas ini tersedia setelah lulus sekolah & mulai hidup mandiri.',
    };
  }
  if (aa.actionsTakenThisYear.includes(activityId)) {
    return { state, error: `Aktivitas "${act.label}" sudah dilakukan tahun ini.` };
  }
  if (act.cost > 0 && state.cash < act.cost) {
    return { state, error: `Kas tidak cukup (butuh Rp ${act.cost} juta).` };
  }
  const nextStats = applyStatDelta(state.stats, act.statDelta);
  const nextFamily =
    act.closenessDelta && state.family.spouse
      ? {
          ...state.family,
          spouse: {
            ...state.family.spouse,
            closeness: clamp(state.family.spouse.closeness + act.closenessDelta, 0, 100),
          },
        }
      : act.closenessDelta && state.family.dating
        ? {
            ...state.family,
            dating: {
              ...state.family.dating,
              closeness: clamp(state.family.dating.closeness + act.closenessDelta, 0, 100),
            },
          }
        : state.family;

  return {
    hint: act.hint,
    state: {
      ...state,
      cash: state.cash - act.cost,
      stats: nextStats,
      modalEkonomi: clamp(state.modalEkonomi + (act.modalEkonomiDelta ?? 0), 0, 100),
      publicApproval: clamp(state.publicApproval + (act.approvalDelta ?? 0), 0, 100),
      family: nextFamily,
      worldMeta: {
        ...meta,
        adultActivity: {
          ...aa,
          left: Math.max(0, aa.left - 1),
          actionsTakenThisYear: [...aa.actionsTakenThisYear, activityId],
        },
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Aktivitas: ${act.label} (${act.hint}).`,
          type: 'good',
        },
      ],
    },
  };
}

export function getProvincePartySnapshot(state: GameState, provinceId: number) {
  const realInfo = getProvinceRealInfo(provinceId);
  const sorted = [...state.parties].sort((a, b) => {
    const bonusA = a.id === realInfo.defaultTopPartyId ? 14 : ((provinceId * 7 + a.shortName.length * 3) % 9);
    const bonusB = b.id === realInfo.defaultTopPartyId ? 14 : ((provinceId * 7 + b.shortName.length * 3) % 9);
    return (b.electability + bonusB) - (a.electability + bonusA);
  });
  const topParty = sorted[0] ?? state.parties[0];
  const runnerUp = sorted[1] ?? state.parties[1];
  const totalScore = sorted.slice(0, 5).reduce((s, p) => {
    const bonus = p.id === realInfo.defaultTopPartyId ? 14 : ((provinceId * 7 + p.shortName.length * 3) % 9);
    return s + p.electability + bonus;
  }, 0);
  const topScore =
    topParty.electability +
    (topParty.id === realInfo.defaultTopPartyId ? 14 : ((provinceId * 7 + topParty.shortName.length * 3) % 9));
  const topSharePct = totalScore > 0 ? Math.min(62, Math.max(18, Math.round((topScore / totalScore) * 100))) : 25;
  return {
    realInfo,
    topParty,
    runnerUp,
    topSharePct,
  };
}

export function getCoalitionSupportPct(state: GameState, el: ElectionState): number {
  const myParty = state.parties.find((p) => p.id === state.career.partyId);
  const coalitionSum = el.coalition.reduce((sum, cm) => {
    const p = state.parties.find((pt) => pt.id === cm.partyId);
    return sum + (p?.electability ?? 0);
  }, myParty?.electability ?? 0);
  return Math.round(coalitionSum * 10) / 10;
}

export function selectRunningMate(
  state: GameState,
  candidateId: string,
): { state: GameState; error?: string } {
  const el = state.activeElection;
  if (!el) return { state, error: 'Tidak ada pemilu aktif.' };
  if (el.targetLevel !== 4 && el.targetLevel !== 6 && el.targetLevel !== 9) {
    return { state, error: 'Pemilu legislatif (Pileg) tidak memakai calon wakil.' };
  }
  const cand = RUNNING_MATE_POOL.find((c) => c.id === candidateId);
  if (!cand) return { state, error: 'Kandidat calon wakil tidak ditemukan.' };

  const meta = ensureWorldMeta(state);
  const provKey = String(cand.provinceId);
  const nextProvSupport = clamp((meta.regionalSupport[provKey] ?? 15) + 8, 0, 100);
  const nextBoost = cand.boost + (cand.provinceId !== state.provinceId ? 2 : 0);

  return {
    state: {
      ...state,
      activeElection: {
        ...el,
        runningMateName: cand.name,
        runningMateProvince: cand.provinceName,
        runningMateBoost: nextBoost,
      },
      worldMeta: {
        ...meta,
        regionalSupport: {
          ...meta.regionalSupport,
          [provKey]: nextProvSupport,
        },
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Menetapkan calon wakil: ${cand.name} (${cand.provinceName}) · Bonus suara +${nextBoost}.`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function computeCoalitionChance(
  playerNetwork: number,
  candidateElectability: number,
  promisedSeats: number,
  partyRelation: number,
): number {
  if (partyRelation < 20) return 0;
  const raw = 30 + playerNetwork / 4 + candidateElectability / 2 + promisedSeats * 10;
  return Math.min(90, Math.round(Math.max(10, raw)));
}

export interface ElectionForecast {
  expectedVoteShare: number;
  opponentShare: number;
  candidateCount: number;
  winThreshold: number;
  sigma: number;
  winProbability: number;
}

/**
 * Unified forecast model shared between UI display and resolveElection simulation.
 * Distinguishes expected vote share (%) from true win probability P(voteShare >= threshold).
 */
export function computeElectionForecast(state: GameState, el: ElectionState): ElectionForecast {
  const meta = ensureWorldMeta(state);
  const playerParty = state.parties.find((p) => p.id === state.career.partyId);
  const coalitionElectability = el.coalition.reduce((sum, cm) => {
    const p = state.parties.find((pt) => pt.id === cm.partyId);
    return sum + (p?.electability ?? 0);
  }, playerParty?.electability ?? 0);

  const avgRegional =
    Object.values(meta.regionalSupport).reduce((a, b) => a + b, 0) /
    Math.max(1, Object.keys(meta.regionalSupport).length);

  const candidateCount =
    el.candidateCount ??
    (el.type === 'pilpres'
      ? el.round === 2
        ? 2
        : 3
      : el.type === 'pilkada_prov' || el.type === 'pilkada_kab'
        ? 3
        : 6);

  const statPower =
    state.stats.popularitas * 0.36 +
    state.stats.karisma * 0.16 +
    state.stats.jaringan * 0.16 +
    state.stats.kecerdasan * 0.12 +
    avgRegional * 0.16;

  const machineBonus = playerParty ? playerParty.cadreMachine * 0.08 : 0;
  const hasMotor = state.properties.some((p) => p.catalogId === 'motor');
  const mobilityBonus = hasMotor ? 2.5 : 0;
  const hoaxPenalty = state.hoaxPressure * 0.14;
  const integrityBonus = (state.stats.integritas - 50) * 0.08;

  const familySynergy = getFamilyPoliticalSynergy(state);
  const strengthScore =
    statPower +
    coalitionElectability * 0.5 +
    el.campaignBoost * 0.85 +
    el.runningMateBoost * 0.85 +
    machineBonus +
    mobilityBonus +
    integrityBonus +
    familySynergy.campaignBoost * 0.7 -
    hoaxPenalty;

  const opponentStrength =
    el.basePopularity +
    (meta.rivals.length > 0
      ? meta.rivals.reduce((s, r) => s + r.electability, 0) / meta.rivals.length * 0.35
      : 6);

  const baselineShare = el.winThreshold + (strengthScore - opponentStrength) * 0.42;
  const maxShare = el.type.startsWith('pileg') ? 45 : 78;
  const expectedVoteShare = clamp(Math.round(baselineShare * 10) / 10, 6, maxShare);
  const opponentShare = clamp(Math.round((100 - expectedVoteShare) * 10) / 10, 10, 94);
  const sigma = el.type === 'pilpres' ? (el.round === 2 ? 6.5 : 7.5) : 7.0;

  // Probability that N(expectedVoteShare, sigma^2) >= winThreshold
  const z = (expectedVoteShare - el.winThreshold) / sigma;
  const winProbability = clamp(Math.round(normalCdf(z) * 100), 1, 99);

  return {
    expectedVoteShare,
    opponentShare,
    candidateCount,
    winThreshold: el.winThreshold,
    sigma,
    winProbability,
  };
}

export function computeElectionWinProbability(state: GameState, el: ElectionState): number {
  return computeElectionForecast(state, el).winProbability;
}

export function applyEventChoice(state: GameState, choice: EventChoice): GameState {
  if (!state.pendingEvent) return state;
  const meta = ensureWorldMeta(state);
  const ch = meta.childhood;

  const nextStats = applyStatDelta(state.stats, choice.statDelta ?? {});
  const nextDev = applyDevDelta(ch.devStats, choice.devDelta ?? {});
  const nextCash = state.cash + (choice.cashDelta ?? 0);
  const nextModal = clamp(state.modalEkonomi + (choice.modalEkonomiDelta ?? 0), 0, 100);
  const nextApproval = clamp(state.publicApproval + (choice.approvalDelta ?? 0), 0, 100);
  const nextOttRisk = clamp(state.ottRisk + (choice.ottRiskDelta ?? 0), 0, 100);
  const nextDirty = state.dirtyFunds + (choice.dirtyFundDelta ?? 0);
  const nextGrade = clamp(state.education.grade + (choice.gradeDelta ?? 0), 20, 100);
  const nextAchievements =
    choice.achievement && !ch.achievements.includes(choice.achievement)
      ? [...ch.achievements, choice.achievement]
      : ch.achievements;

  const nextDelayed = choice.delayedEffect
    ? [
        ...state.delayedEffects,
        {
          id: `del_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
          ...choice.delayedEffect,
        },
      ]
    : state.delayedEffects;

  const nextLoyalty = clamp(state.career.partyLoyalty + (choice.loyaltyDelta ?? 0), 0, 100);
  const nextGov =
    typeof choice.trustDelta === 'number' && choice.trustDelta !== 0
      ? {
          ...(meta.governance ?? {}),
          trust: clamp(
            Math.round(
              (typeof meta.governance?.trust === 'number' ? meta.governance.trust : TRUST_DEFAULT) +
                choice.trustDelta,
            ),
            0,
            100,
          ),
        }
      : meta.governance;

  const nextScrutiny = clamp(
    Math.round((meta.dynastyScrutiny ?? 0) + (choice.dynastyScrutinyDelta ?? 0)),
    0,
    100,
  );
  let nextFamilyOffices = meta.familyOffices ?? {};
  if (choice.resignFamilyMemberKey && nextFamilyOffices[choice.resignFamilyMemberKey]) {
    const copy = { ...nextFamilyOffices };
    delete copy[choice.resignFamilyMemberKey];
    nextFamilyOffices = copy;
  }
  let nextFamilyOpposition = { ...(meta.familyOpposition ?? {}) };
  if (choice.setFamilyOpposition) {
    nextFamilyOpposition[choice.setFamilyOpposition.memberKey] = {
      memberName: choice.setFamilyOpposition.memberName,
      sinceYear: state.year,
      reason: choice.setFamilyOpposition.reason,
    };
  }
  if (choice.clearFamilyOppositionKey && nextFamilyOpposition[choice.clearFamilyOppositionKey]) {
    delete nextFamilyOpposition[choice.clearFamilyOppositionKey];
  }

  const nextFamilyPressure = clamp(
    Math.round(state.family.familyPressure + (choice.familyPressureDelta ?? 0)),
    0,
    100,
  );

  let nextState: GameState = {
    ...state,
    stats: nextStats,
    cash: nextCash,
    modalEkonomi: nextModal,
    publicApproval: nextApproval,
    ottRisk: nextOttRisk,
    dirtyFunds: nextDirty,
    education: { ...state.education, grade: nextGrade },
    career: { ...state.career, partyLoyalty: nextLoyalty },
    family: { ...state.family, familyPressure: nextFamilyPressure },
    delayedEffects: nextDelayed,
    pendingEvent: null,
    worldMeta: {
      ...meta,
      governance: nextGov,
      familyOffices: nextFamilyOffices,
      dynastyScrutiny: nextScrutiny,
      familyOpposition: nextFamilyOpposition,
      childhood: {
        ...ch,
        devStats: nextDev,
        achievements: nextAchievements,
        schoolRole: choice.schoolRole ?? ch.schoolRole,
        afterSchoolPlan: choice.afterSchoolPlan ?? ch.afterSchoolPlan,
      },
    },
    log: [
      ...state.log,
      {
        year: state.year,
        age: state.age,
        text: `${state.pendingEvent.title}: "${choice.label}"${choice.effectHint ? ` (${choice.effectHint})` : ''}`,
        type: choice.dirtyFundDelta && choice.dirtyFundDelta > 0 ? 'warn' : 'info',
      },
    ],
    actionRecords: [
      ...state.actionRecords,
      { year: state.year, age: state.age, type: 'event_choice', officeLevel: state.career.politicalLevel },
    ],
  };

  if (choice.inheritBusinessChoice) {
    const res = inheritFamilyBusiness(nextState, choice.inheritBusinessChoice);
    if (!res.error) nextState = res.state;
  }

  return nextState;
}

export const SCHOOL_HIDDEN_ADULT_ACTIVITY_IDS: ReadonlySet<string> = new Set([
  'bpjs_checkup',
  'lapor_spt',
  'medical_checkup_rs',
  'perjamuan_relasi',
]);

export function isSchoolSelectionPending(state: GameState): boolean {
  const lvl = state.education.currentLevel;
  if (
    lvl !== 'PAUD' &&
    lvl !== 'SD' &&
    lvl !== 'SMP' &&
    lvl !== 'SMA' &&
    lvl !== 'Universitas'
  ) {
    return false;
  }
  if (state.education.lockedSchools?.[lvl]) return false;
  const opts = SCHOOL_OPTIONS.filter((s) => s.level === lvl);
  if (lvl === 'Universitas') {
    const canParentHelp = getParentTuitionSupport(state).maxAnnualSupport > 0;
    return opts.some((s) => {
      if (state.education.grade < s.minGrade) return false;
      const f = getSchoolFundingInfo(state, s, canParentHelp);
      return f.studentAnnualCost <= state.cash;
    });
  }
  return opts.some((s) => state.education.grade >= s.minGrade);
}

export interface YearPendingTask {
  key: 'election' | 'school' | 'event' | 'activities' | 'home';
  label: string;
  remaining: number;
}

export function getManualYearPendingTasks(state: GameState): YearPendingTask[] {
  if (state.status !== 'active') return [];
  const tasks: YearPendingTask[] = [];

  if (state.activeElection && state.year >= state.activeElection.year) {
    tasks.push({
      key: 'election',
      label: `Pemilu ${state.activeElection.year}`,
      remaining: 1,
    });
  }

  if (isSchoolSelectionPending(state)) {
    const lvlLabel =
      state.education.currentLevel === 'PAUD' ? 'PAUD / TK' : state.education.currentLevel;
    tasks.push({
      key: 'school',
      label: `Pilih sekolah ${lvlLabel}`,
      remaining: 1,
    });
  }

  if (state.pendingEvent) {
    tasks.push({
      key: 'event',
      label: 'Jawab kejadian tahun ini',
      remaining: 1,
    });
  }

  const meta = ensureWorldMeta(state);
  const atParentsHome = isLivingAtParentsHome(state);
  if (state.age < 18) {
    const left = meta.childhood.activitiesLeft;
    const valid = CHILDHOOD_ACTIVITIES.filter((a) => a.stages.includes(meta.childhood.stage));
    if (left > 0 && valid.length > 0) {
      tasks.push({
        key: 'activities',
        label: `Aktivitas Cepat (${left} tersisa)`,
        remaining: left,
      });
    }
  } else {
    const aa = meta.adultActivity ?? { quota: 5, left: 5, actionsTakenThisYear: [] };
    const availableFree = ADULT_ACTIVITIES.filter(
      (a) =>
        a.cost === 0 &&
        !(atParentsHome && SCHOOL_HIDDEN_ADULT_ACTIVITY_IDS.has(a.id)) &&
        !aa.actionsTakenThisYear.includes(a.id),
    );
    const actionableLeft = Math.min(aa.left, availableFree.length);
    if (actionableLeft > 0) {
      tasks.push({
        key: 'activities',
        label: `Aktivitas Cepat (${actionableLeft} tersisa)`,
        remaining: actionableLeft,
      });
    }
  }

  const homeQuota = getParentHomeQuota(state);
  if (homeQuota.left > 0) {
    const hasLivingParent = state.family.parentsAndSiblings.some(
      (m) => m.alive && (m.relation === 'Ayah' || m.relation === 'Ibu'),
    );
    const availableFreeHome = getHomeActivitiesForState(state).filter(
      (a) => !a.paid && (!a.requiresLivingParent || hasLivingParent),
    );
    if (availableFreeHome.length > 0) {
      tasks.push({
        key: 'home',
        label: atParentsHome
          ? `Kegiatan di Rumah (${homeQuota.left} tersisa)`
          : `Kegiatan Keluarga Orang Tua (${homeQuota.left} tersisa)`,
        remaining: homeQuota.left,
      });
    }
  }

  return tasks;
}

function scoreBalancedStatDelta(stats: Stats, delta: Partial<Stats> | undefined): number {
  if (!delta) return 0;
  let score = 0;
  const keys: (keyof Stats)[] = [
    'kesehatan',
    'kecerdasan',
    'karisma',
    'integritas',
    'popularitas',
    'jaringan',
  ];
  for (const k of keys) {
    const d = delta[k] ?? 0;
    if (d === 0) continue;
    const cur = stats[k] ?? 50;
    // Lower stats receive higher weight so auto-fill stays balanced.
    const balanceWeight = d > 0 ? 1 + Math.max(0, (80 - cur) / 60) : 1;
    const priority = k === 'integritas' ? 1.15 : 1;
    score += d * balanceWeight * priority;
  }
  return score;
}

function pickBalancedSchool(
  state: GameState,
): { schoolId: string; useParentFunding: boolean } | null {
  const lvl = state.education.currentLevel;
  const canParentHelp = getParentTuitionSupport(state).maxAnnualSupport > 0;
  const eligible = SCHOOL_OPTIONS.filter(
    (s) => s.level === lvl && state.education.grade >= s.minGrade,
  );
  if (eligible.length === 0) return null;

  let best: { schoolId: string; useParentFunding: boolean; score: number } | null = null;
  for (const opt of eligible) {
    const useParent = lvl === 'Universitas' && canParentHelp;
    const funding = getSchoolFundingInfo(state, opt, useParent);
    if (
      lvl === 'Universitas' &&
      funding.studentAnnualCost > 0 &&
      state.cash < funding.studentAnnualCost
    ) {
      continue;
    }
    const costPenalty =
      lvl === 'Universitas'
        ? funding.studentAnnualCost > 0
          ? (funding.studentAnnualCost / Math.max(1, state.cash)) * 18
          : -6 // scholarship or fully parent-funded bonus
        : opt.annualCost > 0
          ? Math.min(10, opt.annualCost / 4)
          : -2;
    const qualityScore =
      scoreBalancedStatDelta(state.stats, opt.graduationBonus) +
      (opt.graduationBonus.modalEkonomi ?? 0) * 1.1 +
      (opt.networkBonusOnEnroll ?? 0) * 1.4 -
      costPenalty;
    if (!best || qualityScore > best.score) {
      best = { schoolId: opt.id, useParentFunding: useParent, score: qualityScore };
    }
  }
  return best ? { schoolId: best.schoolId, useParentFunding: best.useParentFunding } : null;
}

function pickSafeAutoEventChoice(state: GameState, choices: EventChoice[]): EventChoice {
  let best = choices[0];
  let bestScore = -Infinity;

  for (const ch of choices) {
    let score = 0;
    const cashDelta = ch.cashDelta ?? 0;
    if (cashDelta < 0 && state.cash + cashDelta < 0) score -= 50;
    else score += Math.min(20, cashDelta / 10);

    if ((ch.dirtyFundDelta ?? 0) > 0) score -= 120;
    score -= (ch.ottRiskDelta ?? 0) * 6;

    score += scoreBalancedStatDelta(state.stats, ch.statDelta);
    const dd = ch.devDelta;
    if (dd) {
      score +=
        (dd.kreativitas ?? 0) +
        (dd.kepemimpinan ?? 0) +
        (dd.disiplin ?? 0) +
        (dd.kepercayaanDiri ?? 0) +
        (dd.pengetahuan ?? 0) +
        (dd.sosial ?? 0);
    }
    score += (ch.approvalDelta ?? 0) * 1.2;
    score += (ch.closenessDelta ?? 0) * 1.0;
    score += (ch.gradeDelta ?? 0) * 1.5;
    score += (ch.modalEkonomiDelta ?? 0) * 1.1;
    score += (ch.loyaltyDelta ?? 0) * 0.8;

    if (score > bestScore) {
      bestScore = score;
      best = ch;
    }
  }

  return best;
}

export function autoCompleteYearActions(state: GameState): {
  state: GameState;
  activitiesFilled: number;
  homeActivitiesFilled: number;
  schoolPickedName?: string;
  resolvedEventTitle?: string;
} {
  let cur = state;
  let activitiesFilled = 0;
  let homeActivitiesFilled = 0;
  let schoolPickedName: string | undefined;

  if (cur.status === 'active' && isSchoolSelectionPending(cur)) {
    const picked = pickBalancedSchool(cur);
    if (picked) {
      const opt = SCHOOL_OPTIONS.find((s) => s.id === picked.schoolId);
      const res = selectSchool(cur, picked.schoolId, picked.useParentFunding);
      if (!res.error) {
        cur = res.state;
        schoolPickedName = opt?.typeId;
      }
    }
  }

  if (cur.status === 'active') {
    const atParentsHome = isLivingAtParentsHome(cur);
    if (cur.age < 18) {
      const meta = ensureWorldMeta(cur);
      const valid = CHILDHOOD_ACTIVITIES.filter((a) => a.stages.includes(meta.childhood.stage));
      let safety = 0;
      while (ensureWorldMeta(cur).childhood.activitiesLeft > 0 && valid.length > 0 && safety < 12) {
        safety += 1;
        const ch = ensureWorldMeta(cur).childhood;
        const unused = valid.filter((a) => !ch.actionsTakenThisYear.includes(a.id));
        const pool = unused.length > 0 ? unused : valid;
        let pick = pool[0];
        let bestScore = -Infinity;
        for (const cand of pool) {
          const score = scoreBalancedStatDelta(cur.stats, cand.statDelta);
          if (score > bestScore) {
            bestScore = score;
            pick = cand;
          }
        }
        const res = performChildhoodActivity(cur, pick.id);
        if (res.error) break;
        cur = res.state;
        activitiesFilled += 1;
      }
    } else {
      const freeActs = ADULT_ACTIVITIES.filter(
        (a) => a.cost === 0 && !(atParentsHome && SCHOOL_HIDDEN_ADULT_ACTIVITY_IDS.has(a.id)),
      );
      let safety = 0;
      while (safety < 12) {
        safety += 1;
        const aa = ensureWorldMeta(cur).adultActivity ?? { quota: 5, left: 5, actionsTakenThisYear: [] };
        if (aa.left <= 0) break;
        const unused = freeActs.filter((a) => !aa.actionsTakenThisYear.includes(a.id));
        if (unused.length === 0) break;
        let pick = unused[0];
        let bestScore = -Infinity;
        for (const cand of unused) {
          const score =
            scoreBalancedStatDelta(cur.stats, cand.statDelta) +
            (cand.approvalDelta ?? 0) * 0.8 +
            (cand.modalEkonomiDelta ?? 0) * 0.6;
          if (score > bestScore) {
            bestScore = score;
            pick = cand;
          }
        }
        const res = performAdultActivity(cur, pick.id);
        if (res.error) break;
        cur = res.state;
        activitiesFilled += 1;
      }
    }
  }

  if (cur.status === 'active') {
    const hasLivingParent = cur.family.parentsAndSiblings.some(
      (m) => m.alive && (m.relation === 'Ayah' || m.relation === 'Ibu'),
    );
    let safety = 0;
    while (getParentHomeQuota(cur).left > 0 && safety < 6) {
      safety += 1;
      const pool = getHomeActivitiesForState(cur).filter(
        (a) => !a.paid && (!a.requiresLivingParent || hasLivingParent),
      );
      if (pool.length === 0) break;
      let pick = pool[0];
      let bestScore = -Infinity;
      for (const cand of pool) {
        const pressureBonus =
          cand.pressureDelta < 0 && cur.family.familyPressure > 35
            ? Math.abs(cand.pressureDelta) * 0.25
            : 0;
        const repeatPenalty = cur.log
          .slice(-safety + 0)
          .some((l) => l.year === cur.year && l.text.startsWith(cand.logText))
          ? 2.2
          : 0;
        const score = scoreBalancedStatDelta(cur.stats, cand.statDelta) + pressureBonus - repeatPenalty;
        if (score > bestScore) {
          bestScore = score;
          pick = cand;
        }
      }
      const res = performParentHomeActivity(cur, pick.id);
      if (res.error) break;
      cur = res.state;
      homeActivitiesFilled += 1;
    }
  }

  let resolvedEventTitle: string | undefined;
  if (cur.status === 'active' && cur.pendingEvent && cur.pendingEvent.choices.length > 0) {
    resolvedEventTitle = cur.pendingEvent.title;
    const chosen = pickSafeAutoEventChoice(cur, cur.pendingEvent.choices);
    cur = applyEventChoice(cur, chosen);
  }

  return {
    state: cur,
    activitiesFilled,
    homeActivitiesFilled,
    schoolPickedName,
    resolvedEventTitle,
  };
}

export function advanceOneYear(state: GameState): GameState {
  if (state.status !== 'active') return state;
  if (state.activeElection && state.year >= state.activeElection.year) return state;

  const meta = ensureWorldMeta(state);
  const nextAge = state.age + 1;
  const nextYear = state.year + 1;
  const nextStage = getStageForAge(nextAge);
  let stats = { ...state.stats };
  let cash = state.cash;
  let modalEkonomi = state.modalEkonomi;
  let publicApproval = state.publicApproval;
  let ottRisk = state.ottRisk;
  let ottCount = state.ottCount;
  const hoaxPressure = clamp(state.hoaxPressure - 2, 0, 100);
  const education = { ...state.education };
  const career = {
    ...state.career,
    partyActionThisYear: false,
    partyActionsUsedThisYear: 0,
    partyActionsYear: state.year + 1,
    partyActivityIdsThisYear: [],
  };
  const ch = { ...meta.childhood };
  const family = {
    ...state.family,
    parentsAndSiblings: state.family.parentsAndSiblings.map((m) => {
      const nextMemberAge = m.alive ? m.age + 1 : m.age;
      const nextAlive = m.alive && !(m.age >= 74 && Math.random() < 0.08);
      if (m.relation === 'Saudara' && m.alive) {
        const sibBaseName = stripAcademicTitle(m.name);
        const sibProf = getSiblingEducationByAge(
          nextMemberAge,
          state.family.background,
          `${state.family.background}:Saudara:${sibBaseName}`,
        );
        const shouldUpgradeName =
          nextMemberAge >= 22 && sibProf.suffix && !m.name.includes(sibProf.suffix) && state.family.background !== 'biasa';
        return {
          ...m,
          name: shouldUpgradeName ? formatNameWithAcademicTitle(sibBaseName, sibProf.prefix, sibProf.suffix) : m.name,
          age: nextMemberAge,
          alive: nextAlive,
          educationLabel: sibProf.educationLabel,
          occupationLabel: sibProf.occupationLabel,
        };
      }
      return {
        ...m,
        age: nextMemberAge,
        alive: nextAlive,
      };
    }),
    children: state.family.children.map((c) => advanceChild(c, stats)),
    divorcePenaltyYears: Math.max(0, state.family.divorcePenaltyYears - 1),
  };
  const newLogs = [...state.log];
  const actionRecords = [
    ...state.actionRecords,
    { year: nextYear, age: nextAge, type: 'advance_year', officeLevel: career.politicalLevel },
  ];

  // Reset yearly childhood activity quota to 5
  ch.stage = nextStage;
  ch.activitiesQuota = 5;
  ch.activitiesLeft = 5;
  ch.friendTokensQuota = 5;
  ch.friendTokensLeft = 5;
  ch.actionsTakenThisYear = [];
  if (nextAge >= 10 && nextAge <= 17) {
    ch.allowance += nextAge <= 12 ? 30 : nextAge <= 15 ? 60 : 120;
  }

  // Realistic Age-Accurate Education Transitions (NO automatic stat inflation!)
  if (nextAge === 3) {
    education.currentLevel = 'PAUD';
    education.currentSchoolId = null;
    education.yearsInLevel = 0;
    education.highestDegree = 'Siswa PAUD / TK';
    newLogs.push({ year: nextYear, age: nextAge, text: 'Usia 3 tahun: waktunya memilih PAUD / Taman Kanak-Kanak (TK)!', type: 'milestone' });
  } else if (nextAge === 6) {
    const prevId = education.currentSchoolId ?? education.lockedSchools?.PAUD ?? 'paud_desa';
    const paudSch = SCHOOL_OPTIONS.find((s) => s.id === prevId);
    if (paudSch) stats = applyStatDelta(stats, paudSch.graduationBonus);
    education.completedLevels = Array.from(new Set([...education.completedLevels, 'PAUD']));
    education.currentLevel = 'SD';
    education.currentSchoolId = null;
    education.yearsInLevel = 0;
    education.highestDegree = 'Siswa SD';
    newLogs.push({ year: nextYear, age: nextAge, text: 'Usia 6 tahun: resmi masuk Sekolah Dasar (SD)! Silakan pilih sekolah SD Anda.', type: 'milestone' });
  } else if (nextAge === 13) {
    const prevId = education.currentSchoolId ?? education.lockedSchools?.SD ?? 'sd_negeri';
    const sch = SCHOOL_OPTIONS.find((s) => s.id === prevId);
    if (sch) stats = applyStatDelta(stats, sch.graduationBonus);
    education.completedLevels = Array.from(new Set([...education.completedLevels, 'SD']));
    education.currentLevel = 'SMP';
    education.currentSchoolId = null;
    education.yearsInLevel = 0;
    education.highestDegree = 'Lulusan SD (Siswa SMP)';
    newLogs.push({ year: nextYear, age: nextAge, text: 'Lulus SD dan resmi masuk SMP! Pilih sekolah SMP Anda & aktif di OSIS.', type: 'milestone' });
  } else if (nextAge === 16) {
    const prevId = education.currentSchoolId ?? education.lockedSchools?.SMP ?? 'smp_negeri';
    const sch = SCHOOL_OPTIONS.find((s) => s.id === prevId);
    if (sch) stats = applyStatDelta(stats, sch.graduationBonus);
    education.completedLevels = Array.from(new Set([...education.completedLevels, 'SMP']));
    education.currentLevel = 'SMA';
    education.currentSchoolId = null;
    education.yearsInLevel = 0;
    education.highestDegree = 'Lulusan SMP (Siswa SMA/SMK)';
    newLogs.push({ year: nextYear, age: nextAge, text: 'Lulus SMP dan masuk SMA/SMK! Pilih sekolah SMA/SMK Anda & rancang masa depan.', type: 'milestone' });
  } else if (nextAge === 18) {
    const prevId = education.currentSchoolId ?? education.lockedSchools?.SMA ?? 'sma_negeri';
    const sch = SCHOOL_OPTIONS.find((s) => s.id === prevId);
    if (sch) {
      stats = applyStatDelta(stats, sch.graduationBonus);
      modalEkonomi += sch.graduationBonus.modalEkonomi ?? 0;
    }
    education.completedLevels = Array.from(new Set([...education.completedLevels, 'SMA']));
    // Scholarship check from realistic childhood effort
    const scholar = education.grade >= 80 || ch.achievements.length >= 2;
    ch.scholarshipEligible = scholar;
    // Sync earned childhood dev stats into adult starter strengths
    stats = applyStatDelta(stats, {
      kecerdasan: Math.round(ch.devStats.pengetahuan * 0.15),
      karisma: Math.round((ch.devStats.kepercayaanDiri + ch.devStats.kreativitas) * 0.08),
      jaringan: Math.round((ch.devStats.kepemimpinan + ch.devStats.sosial) * 0.12),
      integritas: Math.round(ch.devStats.disiplin * 0.1),
    });
    if (ch.afterSchoolPlan === 'kerja') {
      education.currentLevel = 'selesai';
      education.highestDegree = 'Lulusan SMA/SMK (Siap Kerja)';
    } else {
      education.currentLevel = 'Universitas';
      education.currentSchoolId = null;
      education.majorId = null;
      education.majorLocked = false;
      education.yearsInLevel = 0;
      education.enrolledYear = undefined;
      education.tuitionFundedByParents = false;
      education.parentTuitionContribution = 0;
      education.scholarshipApplied = false;
      education.highestDegree = scholar
        ? 'Lulusan SMA/SMK (Layak Beasiswa · Belum Daftar S1)'
        : 'Lulusan SMA/SMK (Siap Kuliah / Hankam / Kerja)';
    }
    newLogs.push({
      year: nextYear,
      age: nextAge,
      text: `Usia 18 tahun! Masa dewasa dimulai${scholar ? ' — Selamat, prestasi masa kecil membuka BEASISWA kuliah!' : ''}. Kamu bisa memilih kampus S1 di menu Pendidikan, atau menunda kuliah untuk langsung daftar Hankam (TNI/Polri) maupun bekerja.`,
      type: 'milestone',
    });
  } else if (education.currentLevel === 'Universitas') {
    const uniId = education.currentSchoolId ?? education.lockedSchools?.Universitas;
    if (!uniId) {
      // Do not auto-enroll or charge tuition until the player explicitly chooses a campus or defers S1
      education.tuitionUnpaid = false;
      education.tuitionOwed = 0;
    } else {
      const sch = SCHOOL_OPTIONS.find((s) => s.id === uniId);
      const parentNow = education.tuitionFundedByParents ? getParentTuitionSupport(state).maxAnnualSupport : 0;
      const annualTuition = education.scholarshipApplied || !sch
        ? 0
        : Math.max(0, sch.annualCost - parentNow);
      // Year 1 is paid at enrollment and Years 2..4 on the three advances before graduation.
      // Never block the graduation turn (yearsInLevel + 1 >= 4) on tuition.
      const isGraduatingNext = education.yearsInLevel + 1 >= 4;
      let canAffordThisYear = true;
      if (!isGraduatingNext && annualTuition > 0 && cash < annualTuition) {
        const pre = getWealthSummary({
          ...state,
          age: nextAge,
          year: nextYear,
          education: { ...education, tuitionUnpaid: true },
          career,
          family,
          stats,
          modalEkonomi,
        });
        canAffordThisYear = cash + (pre.annualIncome - pre.annualExpenses) >= annualTuition;
      }
      if (!canAffordThisYear) {
        education.tuitionUnpaid = true;
        education.tuitionOwed = (education.tuitionOwed ?? 0) + annualTuition;
        newLogs.push({
          year: nextYear,
          age: nextAge,
          text: `Cuti akademik paksa: kas tidak cukup membayar UKT kuliah tahun ini (butuh Rp ${annualTuition} jt). Studi tidak bertambah tahun ini dan UKT tidak dipotong dari kas.`,
          type: 'warn',
        });
      } else {
        education.tuitionUnpaid = false;
        education.tuitionOwed = 0;
        education.yearsInLevel += 1;
        education.grade = clamp(education.grade + Math.round((stats.kecerdasan - 22) * 0.15) + randInt(-2, 4), 35, 100);
        const pOrg = CAMPUS_ORGS.find((o) => o.id === education.primaryOrgId);
        const sOrg = CAMPUS_ORGS.find((o) => o.id === education.secondaryOrgId);
        if (pOrg) stats = applyStatDelta(stats, pOrg.bonus);
        if (sOrg) stats = applyStatDelta(stats, sOrg.bonus);
        if (education.yearsInLevel >= 4) {
          const majId = education.majorId ?? 'politik';
          const maj = MAJORS.find((m) => m.id === majId);
          const deg = MAJOR_DEGREES[majId];
          const s1Suffix = deg?.s1Suffix ?? 'S.IP.';
          if (sch) stats = applyStatDelta(stats, sch.graduationBonus);
          if (maj) {
            stats = applyStatDelta(stats, maj.bonus);
            modalEkonomi += maj.bonus.modalEkonomi ?? 0;
          }
          education.completedLevels = Array.from(new Set([...education.completedLevels, 'Universitas']));
          education.currentLevel = 'selesai';
          education.graduatedUniversity = true;
          education.enrolledYear = undefined;
          education.tuitionFundedByParents = false;
          education.parentTuitionContribution = 0;
          education.scholarshipApplied = false;
          education.tuitionUnpaid = false;
          education.tuitionOwed = 0;
          education.degreeSuffix = appendDegreeSuffix(education.degreeSuffix, s1Suffix);
          education.degreeHistory = Array.from(
            new Set([...(education.degreeHistory ?? []), `Sarjana (S1) ${maj?.nameId ?? 'Umum'} · ${s1Suffix}`]),
          );
          education.highestDegree = `Sarjana (S1) ${maj?.nameId ?? 'Umum'} · ${s1Suffix}`;
          newLogs.push({
            year: nextYear,
            age: nextAge,
            text: `Lulus Sarjana (S1) ${maj?.nameId ?? ''}! Meraih gelar ${s1Suffix} — jalur karier penuh & pendaftaran S2 terbuka.`,
            type: 'milestone',
          });
        }
      }
    }
  } else if (education.currentLevel === 'S2') {
    const s2Id = education.currentSchoolId ?? education.lockedSchools?.S2 ?? 's2_negeri';
    const sch = SCHOOL_OPTIONS.find((s) => s.id === s2Id);
    const annualTuition = sch?.annualCost ?? 0;
    const isGraduatingNext = education.yearsInLevel + 1 >= 2;
    let canAffordThisYear = true;
    if (!isGraduatingNext && annualTuition > 0 && cash < annualTuition) {
      const pre = getWealthSummary({
        ...state,
        age: nextAge,
        year: nextYear,
        education: { ...education, tuitionUnpaid: true },
        career,
        family,
        stats,
        modalEkonomi,
      });
      canAffordThisYear = cash + (pre.annualIncome - pre.annualExpenses) >= annualTuition;
    }
    if (!canAffordThisYear) {
      education.tuitionUnpaid = true;
      education.tuitionOwed = (education.tuitionOwed ?? 0) + annualTuition;
      newLogs.push({
        year: nextYear,
        age: nextAge,
        text: `Studi S2 tertunda: kas tidak cukup membayar biaya kuliah (butuh Rp ${annualTuition} jt). Biaya tidak dipotong tahun ini.`,
        type: 'warn',
      });
    } else {
      education.tuitionUnpaid = false;
      education.tuitionOwed = 0;
      education.yearsInLevel += 1;
      education.grade = clamp(education.grade + Math.round((stats.kecerdasan - 25) * 0.12) + randInt(0, 3), 50, 100);
      if (education.yearsInLevel >= 2) {
        const majId = education.majorId ?? 'politik';
        const maj = MAJORS.find((m) => m.id === majId);
        const deg = MAJOR_DEGREES[majId];
        const s2Suffix = deg?.s2Suffix ?? 'M.Si.';
        if (sch) stats = applyStatDelta(stats, sch.graduationBonus);
        stats.kecerdasan = clamp(Math.max(stats.kecerdasan, randInt(79, 83)), 0, 96);
        education.completedLevels = Array.from(new Set([...education.completedLevels, 'S2']));
        education.currentLevel = 'selesai';
        education.graduatedS2 = true;
        education.enrolledYear = undefined;
        education.tuitionUnpaid = false;
        education.tuitionOwed = 0;
        education.degreeSuffix = appendDegreeSuffix(education.degreeSuffix, s2Suffix);
        education.degreeHistory = Array.from(
          new Set([...(education.degreeHistory ?? []), `S2 Magister ${maj?.nameId ?? 'Umum'} · ${s2Suffix}`]),
        );
        education.highestDegree = `S2 Magister ${maj?.nameId ?? 'Umum'} · ${s2Suffix}`;
        newLogs.push({
          year: nextYear,
          age: nextAge,
          text: `Selamat! Lulus S2 Magister ${maj?.nameId ?? 'Umum'} (${s2Suffix}). Pendaftaran S3 (Doktor) kini terbuka.`,
          type: 'milestone',
        });
      }
    }
  } else if (education.currentLevel === 'S3') {
    const s3Id = education.currentSchoolId ?? education.lockedSchools?.S3 ?? 's3_negeri';
    const sch = SCHOOL_OPTIONS.find((s) => s.id === s3Id);
    const annualTuition = sch?.annualCost ?? 0;
    const isGraduatingNext = education.yearsInLevel + 1 >= 3;
    let canAffordThisYear = true;
    if (!isGraduatingNext && annualTuition > 0 && cash < annualTuition) {
      const pre = getWealthSummary({
        ...state,
        age: nextAge,
        year: nextYear,
        education: { ...education, tuitionUnpaid: true },
        career,
        family,
        stats,
        modalEkonomi,
      });
      canAffordThisYear = cash + (pre.annualIncome - pre.annualExpenses) >= annualTuition;
    }
    if (!canAffordThisYear) {
      education.tuitionUnpaid = true;
      education.tuitionOwed = (education.tuitionOwed ?? 0) + annualTuition;
      newLogs.push({
        year: nextYear,
        age: nextAge,
        text: `Studi S3 tertunda: kas tidak cukup membayar biaya kuliah (butuh Rp ${annualTuition} jt). Biaya tidak dipotong tahun ini.`,
        type: 'warn',
      });
    } else {
      education.tuitionUnpaid = false;
      education.tuitionOwed = 0;
      education.yearsInLevel += 1;
      education.grade = clamp(education.grade + Math.round((stats.kecerdasan - 25) * 0.12) + randInt(0, 3), 55, 100);
      if (education.yearsInLevel >= 3) {
        const majId = education.majorId ?? 'politik';
        const maj = MAJORS.find((m) => m.id === majId);
        if (sch) stats = applyStatDelta(stats, sch.graduationBonus);
        stats.kecerdasan = clamp(Math.max(stats.kecerdasan, randInt(88, 92)), 0, 96);
        education.completedLevels = Array.from(new Set([...education.completedLevels, 'S3']));
        education.currentLevel = 'selesai';
        education.graduatedS3 = true;
        education.enrolledYear = undefined;
        education.tuitionUnpaid = false;
        education.tuitionOwed = 0;
        education.degreePrefix = 'Dr.';
        education.degreeHistory = Array.from(
          new Set([...(education.degreeHistory ?? []), `S3 Doktor ${maj?.nameId ?? 'Umum'} · Dr.`]),
        );
        education.highestDegree = `S3 Doktor ${maj?.nameId ?? 'Umum'} · Dr.`;
        newLogs.push({
          year: nextYear,
          age: nextAge,
          text: `Luar biasa! Meraih gelar S3 Doktor (Dr.) bidang ${maj?.nameId ?? 'Umum'} — pendidikan tertinggi tercapai.`,
          type: 'milestone',
        });
      }
    }
  } else if (nextAge >= 3 && nextAge <= 17) {
    education.yearsInLevel += 1;
    // Slight natural attendance/homework drift only if player did NO study activities
    const studied = ch.actionsTakenThisYear.some((a) => a.includes('belajar') || a.includes('huruf'));
    if (!studied) {
      education.grade = clamp(education.grade - 1, 35, 100);
    }
  }

  // Career annual progression (adults only)
  if (nextAge >= 18 && career.workPath !== 'none') {
    career.yearsInJob += 1;
    if (career.bureaucracyTrack) {
      career.tenureYears = (career.tenureYears ?? 0) + 1;
      career.rankYears = (career.rankYears ?? 0) + 1;
      const curStress = career.workStress ?? 22;
      const curSat = career.jobSatisfaction ?? 58;
      const curPerf = career.jobPerformance ?? 48;
      const curRep = career.agencyReputation ?? 48;
      const stressPenalty = curStress >= 70 ? -9 : curStress >= 52 ? -5 : curStress >= 38 ? -2 : 0;
      const satDrift = curSat > 55 ? -3 : curSat < 38 ? 1 : -1;
      career.jobSatisfaction = clamp(curSat + stressPenalty + satDrift, 10, 100);
      career.jobPerformance = clamp(curPerf - 5, 15, 100);
      career.agencyReputation = clamp(curRep + (curPerf < 58 ? -2 : curPerf >= 84 ? 1 : -1), 15, 100);
      career.workStress = clamp(curStress - 2, 12, 100);
    } else if (career.workJobId) {
      career.tenureYears = (career.tenureYears ?? 0) + 1;
      career.rankYears = (career.rankYears ?? 0) + 1;
      const curStress = career.workStress ?? 22;
      const curSat = career.jobSatisfaction ?? 58;
      const curPerf = career.jobPerformance ?? 48;
      const curLoyalty = career.loyaltyScore ?? 45;
      const stressPenalty = curStress >= 70 ? -9 : curStress >= 52 ? -5 : curStress >= 38 ? -2 : 0;
      const satDrift = curSat > 55 ? -3 : curSat < 38 ? 1 : -1;
      career.jobSatisfaction = clamp(curSat + stressPenalty + satDrift, 10, 100);
      career.jobPerformance = clamp(curPerf - 5, 15, 100);
      career.workStress = clamp(curStress - 2, 12, 100);
      career.loyaltyScore = clamp(curLoyalty + 1, 0, 100);
      // Auto PKWT -> PKWTT per UU Ketenagakerjaan/Cipta Kerja after 2 yrs good KPI
      if ((career.contractType ?? 'PKWT') === 'PKWT' && (career.tenureYears ?? 0) >= 2 && curPerf >= 62) {
        career.contractType = 'PKWTT';
        newLogs.push({
          year: nextYear,
          age: nextAge,
          text: `Selamat! Kontrak kerja Anda diangkat menjadi Karyawan Tetap (PKWTT) setelah evaluasi kinerja baik.`,
          type: 'milestone',
        });
      }
    }
    const activeJob = career.workJobId ? JOB_CATALOG.find((j) => j.id === career.workJobId) : null;
    if (activeJob?.statBoost) {
      stats = applyStatDelta(stats, activeJob.statBoost);
    } else {
      if (career.workPath === 'swasta') stats = applyStatDelta(stats, { jaringan: 1 });
      if (career.workPath === 'pns') stats = applyStatDelta(stats, { integritas: 1, jaringan: 1 });
      if (career.workPath === 'pengusaha') modalEkonomi = clamp(modalEkonomi + 2, 0, 100);
      if (career.workPath === 'lsm') stats = applyStatDelta(stats, { popularitas: 2, integritas: 1 });
      if (career.workPath === 'profesional') stats = applyStatDelta(stats, { kecerdasan: 1, integritas: 1 });
    }
  }
  if (nextAge >= 18 && career.sideJobId) {
    const sj = COLLEGE_SIDE_JOBS.find((j) => j.id === career.sideJobId);
    if (sj) {
      stats = applyStatDelta(stats, sj.statDelta);
      if (sj.modalEkonomiDelta) {
        modalEkonomi = clamp(modalEkonomi + sj.modalEkonomiDelta, 0, 100);
      }
    }
  }

  // 19 Parties annual drift
  const updatedParties = normalizePartyElectability(
    state.parties.map((p) => ({
      ...p,
      electability: Math.max(0.5, p.electability + randInt(-2, 2)),
      solidarity: clamp(p.solidarity + randInt(-2, 2), 15, 98),
    })),
  );

  // Rivals & Regional drift
  const updatedRivals = meta.rivals.map((r) => ({
    ...r,
    electability: clamp(r.electability + randInt(-2, 2), 2, 42),
  }));
  const updatedRegional: Record<string, number> = { ...meta.regionalSupport };
  if (nextAge >= 18) {
    for (const k of Object.keys(updatedRegional)) {
      updatedRegional[k] = clamp(updatedRegional[k] + randInt(-1, 1), 0, 100);
    }
  }

  // Wealth cashflow (no bills for minors!)
  const nextMarket = rollMarketYear(ensureMarket(state), nextYear, modalEkonomi);
  let prevInvTotal = 0;
  let nextInvTotal = 0;
  const nextInvestments: InvestmentHolding[] = ensureInvestments(state).map((h) => {
    const pct = nextMarket.lastChanges[h.id] ?? 0;
    prevInvTotal += h.currentValue;
    const nextVal = h.currentValue > 0 ? Math.max(1, Math.round(h.currentValue * (1 + pct / 100))) : 0;
    nextInvTotal += nextVal;
    return {
      ...h,
      currentValue: nextVal,
      lastReturnPct: pct,
    };
  });

  const wealthSum = getWealthSummary({
    ...state,
    age: nextAge,
    year: nextYear,
    education,
    career,
    family,
    stats,
    modalEkonomi,
    investments: nextInvestments,
    market: nextMarket,
  });

  if (nextAge >= 18 && prevInvTotal > 0) {
    const diff = nextInvTotal - prevInvTotal;
    const pctTotal = Math.round((diff / prevInvTotal) * 1000) / 10;
    newLogs.push({
      year: nextYear,
      age: nextAge,
      text: `Pasar ${nextYear} (${nextMarket.label}): Portofolio ${diff >= 0 ? 'naik' : 'turun'} ${diff >= 0 ? '+' : ''}Rp ${diff} jt (${pctTotal >= 0 ? '+' : ''}${pctTotal}%)${wealthSum.investmentDividend > 0 ? `, dividen +Rp ${wealthSum.investmentDividend} jt` : ''}.`,
      type: diff >= 0 ? 'good' : 'warn',
    });
  }

  const survivingBusinesses = [];
  for (const biz of state.businesses) {
    if (cash < -50 && Math.random() < biz.riskLevel) {
      newLogs.push({ year: nextYear, age: nextAge, text: `Usaha "${biz.name}" bangkrut akibat tekanan arus kas!`, type: 'bad' });
      stats = applyStatDelta(stats, { jaringan: -3, popularitas: -2 });
    } else {
      // Realistic annual business fluctuation & market condition
      const roll = Math.random();
      let pct = randInt(-4, 7);
      let condition = 'Stabil';
      if (roll < 0.14) {
        pct = randInt(10, 18);
        condition = 'Ramai / Viral';
        newLogs.push({
          year: nextYear,
          age: nextAge,
          text: `Usaha "${biz.name}" sedang ramai! Laba tahunan naik +${pct}%.`,
          type: 'good',
        });
      } else if (roll > 0.88) {
        pct = randInt(-14, -7);
        condition = 'Lesu';
        newLogs.push({
          year: nextYear,
          age: nextAge,
          text: `Pasar agak lesu untuk "${biz.name}" (${pct}%). Pertimbangkan promosi atau efisiensi.`,
          type: 'warn',
        });
      } else if (pct >= 4) {
        condition = 'Tumbuh';
      } else if (pct <= -3) {
        condition = 'Melambat';
      }
      const prevRep = biz.reputation ?? 65;
      const prevMorale = biz.morale ?? 70;
      const prevComp = biz.compliance ?? (biz.nibRegistered ? 80 : 62);
      const nextRep = clamp(prevRep + (pct >= 8 ? 3 : pct <= -7 ? -3 : 0), 15, 100);
      const nextMorale = clamp(prevMorale + (pct >= 4 ? 1 : -2), 15, 100);
      const nextComp = clamp(prevComp - (biz.nibRegistered ? 1 : 2), 10, 100);
      let crisisNote: string | undefined;
      if (nextComp < 40 && Math.random() < 0.25) {
        const fine = Math.max(4, Math.round(biz.annualProfit * 0.08));
        cash -= fine;
        crisisNote = `Teguran pajak/izin (denda Rp ${fine} jt)`;
        newLogs.push({
          year: nextYear,
          age: nextAge,
          text: `Surat peringatan pajak/perizinan pada "${biz.name}". Denda administrasi Rp ${fine} jt.`,
          type: 'warn',
        });
      }
      const floorProfit = Math.max(5, Math.round(BUSINESS_CATALOG[biz.tier].baseProfit * 0.45));
      const nextProfit = Math.max(floorProfit, Math.round(biz.annualProfit * (1 + pct / 100)));
      survivingBusinesses.push({
        ...biz,
        annualProfit: nextProfit,
        lastReturnPct: pct,
        lastCondition: condition,
        reputation: nextRep,
        morale: nextMorale,
        compliance: nextComp,
        crisisNote,
      });
    }
  }

  if (nextAge >= 18) {
    cash += wealthSum.annualIncome - wealthSum.annualExpenses;
  }

  const remainingDebts = [];
  let properties = [...state.properties];
  for (const debt of state.debts) {
    if (cash < 0 && debt.annualPayment > 0) {
      stats = applyStatDelta(stats, { jaringan: -4 });
      newLogs.push({ year: nextYear, age: nextAge, text: `Gagal bayar cicilan ${debt.label}! Jaringan -4.`, type: 'bad' });
      if (debt.linkedPropertyUid && cash < -100) {
        properties = properties.filter((p) => p.uid !== debt.linkedPropertyUid);
        newLogs.push({ year: nextYear, age: nextAge, text: `Properti terkait ${debt.label} disita.`, type: 'bad' });
        continue;
      }
      remainingDebts.push({ ...debt, remainingPrincipal: Math.round(debt.remainingPrincipal * (1 + debt.interestRate)) });
    } else {
      const yearsLeft = debt.yearsLeft - 1;
      const nextPrincipal = Math.max(0, debt.remainingPrincipal - Math.round(debt.annualPayment * 0.8));
      if (yearsLeft > 0 && nextPrincipal > 0) remainingDebts.push({ ...debt, yearsLeft, remainingPrincipal: nextPrincipal });
      else newLogs.push({ year: nextYear, age: nextAge, text: `Pinjaman ${debt.label} lunas!`, type: 'good' });
    }
  }

  // Dating partner & spouse aging
  if (family.dating) {
    family.dating = {
      ...family.dating,
      age: family.dating.age + 1,
    };
  }
  // Spouse closeness decay & child birth
  if (family.spouse) {
    family.spouse = {
      ...family.spouse,
      age: family.spouse.age + 1,
      yearsMarried: family.spouse.yearsMarried + 1,
      closeness: clamp(family.spouse.closeness - randInt(1, 3), 0, 100),
    };
    if (family.spouse.closeness < 20) {
      const splitCash = Math.round(Math.max(0, cash) * 0.4);
      cash -= splitCash;
      stats = applyStatDelta(stats, { popularitas: -6 });
      newLogs.push({ year: nextYear, age: nextAge, text: `${family.spouse.name} menggugat cerai. Harta dibagi ${splitCash} jt.`, type: 'bad' });
      family.spouse = null;
      family.divorcePenaltyYears = 3;
    } else if (family.lastChildYear !== nextYear && family.spouse.yearsMarried <= 8 && family.children.length < 3 && Math.random() < 0.2) {
      const childGender: Gender = Math.random() < 0.5 ? 'male' : 'female';
      const childId = `ch_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const childName = `${generateRandomOfficialName(childGender, { formalThreePart: false, provinceId: state.provinceId }).firstName} ${state.dynastyName}`;
      const child: ChildState = {
        id: childId,
        name: childName,
        gender: childGender,
        age: 0,
        stats: {
          kesehatan: clamp(Math.round((stats.kesehatan + 20) / 2), 12, 35),
          kecerdasan: clamp(Math.round((stats.kecerdasan + 20) / 2), 12, 35),
          karisma: clamp(Math.round((stats.karisma + 20) / 2), 12, 35),
          integritas: clamp(Math.round((stats.integritas + 20) / 2), 12, 35),
          popularitas: clamp(Math.round(stats.popularitas * 0.35), 10, 30),
          jaringan: clamp(Math.round(stats.jaringan * 0.4), 10, 32),
        },
        schoolStatus: 'Bayi',
        schoolTrack: 'negeri',
        annualCost: 8,
        notableEvent: 'Baru lahir membawa kebahagiaan keluarga.',
        avatarSeed: normalizeAvatarSeed(childId),
      };
      family.children = [...family.children, child];
      family.lastChildYear = nextYear;
      newLogs.push({ year: nextYear, age: nextAge, text: `Kelahiran anak: ${child.name} kini menjadi calon penerus Dinasti ${state.dynastyName}!`, type: 'milestone' });
    }
  }

  // Delayed policy effects
  const dueEffects = state.delayedEffects.filter((e) => e.triggerYear <= nextYear);
  const futureEffects = state.delayedEffects.filter((e) => e.triggerYear > nextYear);
  for (const eff of dueEffects) {
    stats = applyStatDelta(stats, eff.statDelta);
    cash += eff.cashDelta;
    publicApproval = clamp(publicApproval + eff.approvalDelta, 0, 100);
    modalEkonomi = clamp(modalEkonomi + eff.economyDelta, 0, 100);
    ottRisk = clamp(ottRisk + eff.ottRiskDelta, 0, 100);
    newLogs.push({ year: nextYear, age: nextAge, text: `Dampak tertunda: ${eff.label} — ${eff.description}`, type: eff.approvalDelta < 0 ? 'warn' : 'good' });
  }

  if (properties.some((p) => p.catalogId === 'mobil_mewah') && career.politicalLevel >= 3) {
    ottRisk = clamp(ottRisk + 1, 0, 100);
  }

  if (career.politicalLevel === 8) {
    career.ministerialPerformance = clamp(career.ministerialPerformance + Math.round((publicApproval - 50) * 0.15) + randInt(-6, 6), 0, 100);
    if (career.ministerialPerformance < 30 && Math.random() < 0.45) {
      const oldMinTitle = career.ministerialTitle || 'Menteri';
      career.politicalLevel = 7;
      career.politicalTitle = POLITICAL_LADDER[7].titleId;
      career.politicalSalary = POLITICAL_LADDER[7].salary;
      career.ministerialTitle = null;
      career.ministerialPerformance = 0;
      if (!career.termEnd) {
        career.termEnd = ensurePresidencyMeta(state).currentTermEnd;
      }
      career.politicalHistory = pushPoliticalHistory(career.politicalHistory, {
        year: nextYear,
        age: nextAge,
        kind: 'reshuffle',
        title: `Reshuffle dari ${oldMinTitle}`,
        detail: 'Kinerja kabinet menurun, kembali sebagai anggota parlemen.',
        officeLevel: 8,
        partyId: career.partyId,
      });
      newLogs.push({ year: nextYear, age: nextAge, text: 'Reshuffle kabinet! Anda dicopot dari posisi Menteri.', type: 'bad' });
    }
  }

  // Medium-to-hard realistic age & lifestyle stat curves:
  // Semua statistik utama bisa naik maupun turun mengikuti usia, stres, aktivitas, dan tekanan publik.
  if (nextAge >= 18) {
    const taken = meta.adultActivity?.actionsTakenThisYear ?? [];
    const didHealth =
      taken.includes('bpjs_checkup') ||
      taken.includes('olahraga_rt') ||
      taken.includes('medical_checkup_rs');
    const didStudy =
      taken.includes('kursus_prakerja') ||
      education.currentLevel === 'Universitas' ||
      education.currentLevel === 'S2' ||
      education.currentLevel === 'S3';
    const didSocial =
      taken.includes('liburan_keluarga') ||
      taken.includes('hari_besar_ri') ||
      taken.includes('liburan_wisata') ||
      taken.includes('perjamuan_relasi') ||
      taken.includes('klub_hobi');
    const didPublic =
      state.career.partyActionThisYear ||
      taken.includes('hari_besar_ri') ||
      taken.includes('bangun_citra') ||
      taken.includes('kegiatan_sosial');
    const didIntegrity = taken.includes('lapor_spt') || taken.includes('kegiatan_sosial');
    const curStress = career.workStress ?? 0;
    const famPress = family.familyPressure ?? 0;

    // 1. Kesehatan — makin cepat turun seiring usia, stres, & kurang olahraga/cek medis
    let dHealth = 0;
    if (nextAge >= 72) dHealth -= randInt(5, 8);
    else if (nextAge >= 60) dHealth -= randInt(4, 6);
    else if (nextAge >= 48) dHealth -= randInt(3, 4);
    else if (nextAge >= 36) dHealth -= randInt(2, 3);
    else if (nextAge >= 25 && !didHealth) dHealth -= randInt(1, 2);
    else if (!didHealth && curStress >= 40) dHealth -= 1;
    if (didHealth && nextAge >= 48) dHealth += 2; // Cek rutin & olahraga meredam penurunan
    else if (didHealth && nextAge < 45 && curStress < 45) dHealth += 1;
    if (curStress >= 65) dHealth -= 3;
    else if (curStress >= 45) dHealth -= 2;
    if (famPress >= 70) dHealth -= 1;
    if (!didHealth && stats.kesehatan >= 80) dHealth -= 2;

    // 2. Kecerdasan — ikut turun jika jarang diasah atau di usia lanjut; naik bila rutin belajar
    let dSmart = 0;
    if (nextAge >= 72) dSmart -= randInt(2, 4);
    else if (nextAge >= 60) dSmart -= randInt(1, 3);
    else if (nextAge >= 48 && !didStudy) dSmart -= randInt(1, 2);
    if (!didStudy) {
      if (career.workPath === 'none' && career.politicalLevel < 3) {
        dSmart -= randInt(2, 3);
      } else if (nextAge >= 26 && stats.kecerdasan >= 65) {
        dSmart -= randInt(1, 2);
      }
    } else if (nextAge < 55 && stats.kecerdasan < 78) {
      dSmart += 1;
    }

    // 3. Popularitas — berfluktuasi mengikuti aktivitas publik, opini rakyat, & tekanan hoaks
    let dPop = 0;
    if (!didPublic) {
      if (stats.popularitas >= 65) dPop -= randInt(2, 4);
      else if (stats.popularitas >= 35) dPop -= randInt(1, 3);
      else if (stats.popularitas >= 15) dPop -= 1;
    } else if (career.politicalLevel >= 3 && publicApproval >= 75) {
      dPop += 1;
    }
    if (career.politicalLevel >= 3 && publicApproval < 45) dPop -= randInt(2, 3);
    if (hoaxPressure >= 18) dPop -= randInt(2, 3);

    // 4. Karisma — tergerus stres berat, usia lanjut, & kurang bersosialisasi
    let dChar = 0;
    if (nextAge >= 68) dChar -= randInt(2, 3);
    else if (nextAge >= 52 && !didSocial) dChar -= randInt(1, 2);
    if (!didSocial && stats.karisma >= 65) dChar -= randInt(1, 2);
    if (curStress >= 55) dChar -= 2;
    if (famPress >= 70) dChar -= 1;
    if (didSocial && curStress < 40 && nextAge < 58 && stats.karisma < 82) dChar += 1;

    // 5. Jaringan — menyusut cukup cepat jika relasi tidak dirawat
    let dNet = 0;
    if (!didSocial && !state.career.partyActionThisYear) {
      if (stats.jaringan >= 70) dNet -= randInt(2, 4);
      else if (stats.jaringan >= 40) dNet -= randInt(1, 3);
      else if (stats.jaringan >= 20) dNet -= 1;
      if (career.workPath === 'none' && career.politicalLevel < 3) dNet -= 2;
    } else if (stats.jaringan >= 88 && !state.career.partyActionThisYear) {
      dNet -= randInt(1, 2);
    }
    if (nextAge >= 62) dNet -= randInt(1, 2);

    // 6. Integritas — turun bila memegang dana tidak resmi, risiko OTT, atau tekanan tinggi
    let dInt = 0;
    if (state.dirtyFunds > 0) dInt -= 3;
    if (ottRisk >= 20) dInt -= 2;
    else if (!didIntegrity && stats.integritas >= 82) dInt -= randInt(1, 2);
    else if (!didIntegrity && curStress >= 58) dInt -= 1;

    stats = applyStatDelta(stats, {
      kesehatan: dHealth,
      kecerdasan: dSmart,
      popularitas: dPop,
      karisma: dChar,
      jaringan: dNet,
      integritas: dInt,
    });

    const drops: string[] = [];
    if (dHealth <= -4) drops.push(`Kesehatan ${dHealth}`);
    if (dSmart <= -2) drops.push(`Kecerdasan ${dSmart}`);
    if (dPop <= -3) drops.push(`Popularitas ${dPop}`);
    if (dNet <= -3) drops.push(`Jaringan ${dNet}`);
    if (dChar <= -3) drops.push(`Karisma ${dChar}`);
    if (drops.length > 0) {
      newLogs.push({
        year: nextYear,
        age: nextAge,
        text: `Tantangan tahunan usia ${nextAge} thn: ${drops.join(', ')}. Jaga stamina, belajar rutin, & rawat relasi agar tetap stabil.`,
        type: 'warn',
      });
    }
  }

  // Natural KPK risk decay when clean and high integrity; slight climb if holding dirty funds
  if (nextAge >= 18) {
    if (state.dirtyFunds === 0 && stats.integritas >= 50 && ottRisk > 0) {
      const decay = stats.integritas >= 75 ? 4 : 2;
      ottRisk = clamp(ottRisk - decay, 0, 100);
    } else if (state.dirtyFunds > 0) {
      ottRisk = clamp(ottRisk + 1, 0, 100);
    }
  }

  const effectiveOttChance =
    nextAge >= 18 && (state.dirtyFunds > 0 || ottRisk >= 20)
      ? Math.max(0, (ottRisk - stats.integritas * 0.35) / 100)
      : 0;
  let status: GameState['status'] = state.status;
  let endReason: string | null = state.endReason;

  if (effectiveOttChance > 0.08 && Math.random() < effectiveOttChance * 0.55) {
    ottCount += 1;
    if (career.politicalLevel >= 3) {
      status = 'imprisoned';
      endReason = 'Terkena OTT KPK dan diberhentikan dari jabatan publik';
      stats = applyStatDelta(stats, { integritas: -15, popularitas: -25 });
      newLogs.push({ year: nextYear, age: nextAge, text: 'OPERASI TANGKAP TANGAN (OTT) KPK! Karier berakhir karena dana tidak resmi.', type: 'bad' });
    } else {
      cash = Math.max(0, cash - 120);
      ottRisk = Math.max(0, ottRisk - 25);
      newLogs.push({ year: nextYear, age: nextAge, text: 'Pemeriksaan KPK terkait dana tidak resmi. Aset disita Rp 120 jt.', type: 'bad' });
    }
  }

  if (status === 'active' && (stats.kesehatan <= 2 || (nextAge >= 78 && Math.random() < (nextAge - 74) * 0.05))) {
    status = 'deceased';
    endReason = stats.kesehatan <= 2 ? 'Wafat karena kondisi kesehatan menurun' : 'Wafat karena usia lanjut';
    newLogs.push({ year: nextYear, age: nextAge, text: `${state.firstName} ${state.dynastyName} tutup usia pada umur ${nextAge} tahun.`, type: 'milestone' });
  }

  // Evaluate active campaign promises & term expiration for ALL political offices
  let nextPromises: CampaignPromise[] = (meta.campaignPromises ?? []).map((p) => {
    if (p.status === 'selesai' || p.status === 'gagal') return p;
    const met = isPromiseMetricMet(p, modalEkonomi, publicApproval, state.budget, stats.integritas, meta.governance?.trust ?? TRUST_DEFAULT);
    return {
      ...p,
      status: met ? 'selesai' : p.status === 'berjalan' ? 'berjalan' : p.status,
      progress: met ? 100 : p.progress,
      evaluatedYear: met ? nextYear : p.evaluatedYear,
    };
  });

  const prevPresidency = ensurePresidencyMeta(state);
  const forcePresTermEnd =
    career.politicalLevel === 9 && Boolean(career.termEnd && nextYear >= career.termEnd);
  const presTick = advancePresidencyYear(
    prevPresidency,
    nextYear,
    nextAge,
    career.politicalLevel === 9,
    `${state.firstName} ${state.dynastyName}`,
    career.partyId,
    forcePresTermEnd,
  );
  for (const pl of presTick.logs) {
    newLogs.push(pl);
  }

  let termJustEnded = false;
  const finalizeTermPromises = (penaltyPerBroken: number, popPenaltyPerBroken: number, intPenaltyPerBroken = 0) => {
    let brokenCount = 0;
    nextPromises = nextPromises.map((p) => {
      if (p.status === 'selesai' || p.status === 'gagal') return p;
      const met = isPromiseMetricMet(p, modalEkonomi, publicApproval, state.budget, stats.integritas, meta.governance?.trust ?? TRUST_DEFAULT);
      if (!met) brokenCount += 1;
      return { ...p, status: met ? 'selesai' : 'gagal', evaluatedYear: nextYear };
    });
    if (brokenCount > 0) {
      publicApproval = clamp(publicApproval - brokenCount * penaltyPerBroken, 0, 100);
      stats = applyStatDelta(stats, {
        popularitas: -brokenCount * popPenaltyPerBroken,
        integritas: intPenaltyPerBroken ? -brokenCount * intPenaltyPerBroken : 0,
      });
    }
    return brokenCount;
  };
  const pushEndedServiceHistory = (title: string, startYear: number) => {
    const existing = career.serviceHistory ?? [];
    career.serviceHistory = [
      ...existing,
      {
        id: `svc_pol_${nextYear}_${existing.length + 1}`,
        trackId: null,
        institution: 'Pemerintahan / Politik',
        group: 'politik',
        lastTitle: title,
        startYear,
        endYear: nextYear,
        yearsServed: Math.max(1, nextYear - startYear),
        exitStatus: 'selesai_jabatan',
        note: `Masa jabatan ${title} selesai (${startYear}–${nextYear}).`,
      },
    ];
  };

  // Backfill missing termEnd for legacy saves holding elected offices (DPRD/Bupati/Wali Kota/Gubernur/DPR)
  if (career.politicalLevel >= 3 && career.politicalLevel <= 7 && !career.termEnd) {
    const startYr = career.termStart ?? state.year;
    career.termStart = startYr;
    career.termEnd = startYr + 5;
  }
  // Backfill missing termEnd for legacy saves holding Minister seat
  if (career.politicalLevel === 8 && !career.termEnd) {
    career.termStart = career.termStart ?? state.year;
    career.termEnd = Math.max(nextYear, prevPresidency.currentTermEnd);
  }

  // Handle President term end (no auto re-election)
  if (career.politicalLevel === 9 && (presTick.playerTermEnded || forcePresTermEnd)) {
    termJustEnded = true;
    const termsServed = Math.max(1, career.presidentialTermsServed ?? 1);
    const prevStart = career.termStart ?? Math.max(1900, nextYear - 5);
    career.formerPresident = true;
    career.presidentialTermsServed = termsServed;
    career.politicalLevel = career.partyId ? 1 : 0;
    career.politicalTitle = termsServed >= 2 ? 'Mantan Presiden RI (2 Periode)' : 'Mantan Presiden RI';
    career.politicalSalary = 0;
    career.ministerialTitle = null;
    career.workStress = 0;
    career.termStart = undefined;
    career.termEnd = undefined;
    career.politicalHistory = pushPoliticalHistory(career.politicalHistory, {
      year: nextYear,
      age: nextAge,
      kind: 'selesai_jabatan',
      title: 'Selesai Masa Jabatan Presiden RI',
      detail: `Menuntaskan ${termsServed} periode kepemimpinan nasional (${prevStart}–${nextYear}).`,
      officeLevel: 9,
      partyId: career.partyId,
    });
    pushEndedServiceHistory('Presiden RI', prevStart);
    const brokenCount = finalizeTermPromises(5, 3, 2);
    if (brokenCount > 0) {
      newLogs.push({
        year: nextYear,
        age: nextAge,
        text: `Evaluasi akhir masa jabatan: ${brokenCount} janji kampanye tidak terpenuhi. Kepercayaan publik & reputasi turun.`,
        type: 'warn',
      });
    }
  } else if (
    career.politicalLevel === 8 &&
    ((career.termEnd && nextYear >= career.termEnd) ||
      nextYear >= prevPresidency.currentTermEnd ||
      presTick.presidency.currentOrder !== prevPresidency.currentOrder)
  ) {
    termJustEnded = true;
    const oldMinTitle = career.ministerialTitle || career.politicalTitle || 'Menteri';
    const prevStart = career.termStart ?? Math.max(1900, nextYear - 5);
    career.politicalLevel = career.partyId ? 1 : 0;
    career.politicalTitle = 'Mantan Menteri';
    career.politicalSalary = 0;
    if (career.workTitle === oldMinTitle) {
      career.workTitle = 'Tidak Bekerja';
    }
    career.ministerialTitle = null;
    career.ministerialPerformance = 0;
    career.workStress = 0;
    career.termStart = undefined;
    career.termEnd = undefined;
    career.politicalHistory = pushPoliticalHistory(career.politicalHistory, {
      year: nextYear,
      age: nextAge,
      kind: 'selesai_jabatan',
      title: `Selesai Masa Jabatan ${oldMinTitle}`,
      detail: `Masa tugas kabinet berakhir seiring pergantian pemerintahan (${nextYear}).`,
      officeLevel: 8,
      partyId: career.partyId,
    });
    pushEndedServiceHistory(oldMinTitle, prevStart);
    const brokenCount = finalizeTermPromises(4, 2);
    newLogs.push({
      year: nextYear,
      age: nextAge,
      text: `Masa jabatan ${oldMinTitle} telah selesai (${nextYear}) seiring berakhirnya periode kabinet.${brokenCount > 0 ? ` (${brokenCount} janji belum terpenuhi.)` : ''}`,
      type: 'milestone',
    });
  } else if (
    career.politicalLevel >= 3 &&
    career.politicalLevel <= 7 &&
    career.termEnd &&
    nextYear >= career.termEnd
  ) {
    termJustEnded = true;
    const oldLevel = career.politicalLevel;
    const oldTitle = career.politicalTitle;
    const prevStart = career.termStart ?? Math.max(1900, nextYear - 5);
    career.politicalLevel = career.partyId ? 1 : 0;
    career.politicalTitle = `Mantan ${oldTitle}`;
    career.politicalSalary = 0;
    career.workStress = 0;
    career.termStart = undefined;
    career.termEnd = undefined;
    career.politicalHistory = pushPoliticalHistory(career.politicalHistory, {
      year: nextYear,
      age: nextAge,
      kind: 'selesai_jabatan',
      title: `Selesai Masa Jabatan ${oldTitle}`,
      detail: `Masa tugas berakhir otomatis pada tahun ${nextYear} (${prevStart}–${nextYear}).`,
      officeLevel: oldLevel,
      partyId: career.partyId,
    });
    pushEndedServiceHistory(oldTitle, prevStart);
    const brokenCount = finalizeTermPromises(4, 2);
    newLogs.push({
      year: nextYear,
      age: nextAge,
      text: `Masa jabatan ${oldTitle} telah berakhir (${nextYear}). Untuk menjabat kembali, ikuti pemilu pada jadwal berikutnya.${brokenCount > 0 ? ` (${brokenCount} janji belum terpenuhi.)` : ''}`,
      type: 'milestone',
    });
  }

  // Snapshot previous year BEFORE overwriting for Year-End Summary comparison
  const prevNetBreakdown = computeNetWorthBreakdown(state);
  const prevSnapshot: YearSnapshot = {
    year: state.year,
    age: state.age,
    cash: state.cash,
    netWorth: prevNetBreakdown.netWorth,
    investmentValue: prevNetBreakdown.investmentValue,
    officeTitle: state.career.ministerialTitle || state.career.politicalTitle || state.career.workTitle || 'Warga Sipil',
    officeLevel: state.career.politicalLevel,
    educationLabel: state.education.highestDegree,
    familyCount: (state.family.spouse ? 1 : 0) + state.family.children.length,
    spouseName: state.family.spouse?.name ?? null,
    publicApproval: state.publicApproval,
    integrity: state.stats.integritas,
    karisma: state.stats.karisma,
    jaringan: state.stats.jaringan,
    kesehatan: state.stats.kesehatan,
    kecerdasan: state.stats.kecerdasan,
    achievementsCount: meta.achievementsUnlocked?.length ?? 0,
    income: state.lastIncome,
    expenses: state.lastExpenses,
    netCashFlow: state.lastNetCashFlow,
  };

  const yearEventLines = newLogs.slice(state.log.length).map((l) => l.text);

  let intermediateState: GameState = {
    ...state,
    status,
    endReason,
    age: nextAge,
    year: nextYear,
    stats,
    cash,
    modalEkonomi,
    ottRisk,
    ottCount,
    publicApproval,
    hoaxPressure,
    education,
    career,
    family,
    properties,
    debts: remainingDebts,
    businesses: survivingBusinesses,
    investments: nextInvestments,
    market: nextMarket,
    parties: updatedParties,
    delayedEffects: futureEffects,
    log: newLogs,
    actionRecords,
    lastIncome: wealthSum.annualIncome,
    lastExpenses: wealthSum.annualExpenses,
    lastNetCashFlow: wealthSum.annualIncome - wealthSum.annualExpenses,
    worldMeta: {
      childhood: ch,
      rivals: updatedRivals,
      regionalSupport: updatedRegional,
      miniGames: meta.miniGames,
      presidency: presTick.presidency,
      governance: meta.governance
        ? {
            ...meta.governance,
          }
        : undefined,
      netWorthHistory: [
        ...(meta.netWorthHistory && meta.netWorthHistory.length > 0
          ? meta.netWorthHistory
          : [{ year: state.year, age: state.age, netWorth: prevNetBreakdown.netWorth }]),
        { year: nextYear, age: nextAge, netWorth: wealthSum.netWorth },
      ].slice(-40),
      approvalHistory: [
        ...(meta.approvalHistory && meta.approvalHistory.length > 0
          ? meta.approvalHistory
          : [
              {
                year: state.year,
                age: state.age,
                approval: state.publicApproval,
                trust: Math.round(meta.governance?.trust ?? 60),
              },
            ]),
        {
          year: nextYear,
          age: nextAge,
          approval: publicApproval,
          trust: Math.round(meta.governance?.trust ?? 60),
        },
      ].slice(-30),
      familyInteractions: {
        year: nextYear,
        usedKeys: [],
      },
      familyOffices: Object.fromEntries(
        Object.entries(meta.familyOffices ?? {}).filter(([, office]) => office.termEnd >= nextYear),
      ),
      familyOfficeAttempts: {
        year: nextYear,
        memberKeys: [],
      },
      familyOfficeActions: {
        year: nextYear,
        usedKeys: [],
      },
      dynastyScrutiny: meta.dynastyScrutiny ?? 0,
      familyOpposition: meta.familyOpposition ?? {},
      adultActivity: {
        quota: 5,
        left: 5,
        actionsTakenThisYear: [],
      },
      schoolRivals: meta.schoolRivals,
      rivalActionsQuota: 3,
      rivalActionsLeft: 3,
      familyActivity: {
        year: nextYear,
        keluarga: 0,
        orangtua: 0,
        anak: 0,
        kencan: 0,
      },
      campaignProvincesYear: nextYear,
      campaignProvincesUsed: [],
      annualSummarySeenYear: meta.annualSummarySeenYear,
      campaignPromises: nextPromises,
      achievementsUnlocked: meta.achievementsUnlocked ?? [],
      tutorialCompleted: meta.tutorialCompleted,
      prevYearSnapshot: prevSnapshot,
      lastYearEvents: yearEventLines.slice(0, 6),
      donorPressureTriggered: meta.donorPressureTriggered,
      social: meta.social,
    },
  };

  // Auto-evaluate achievements after year update
  if (intermediateState.worldMeta) {
    const unlocked = evaluateAchievementIds(intermediateState);
    intermediateState.worldMeta.achievementsUnlocked = unlocked;
  }

  if (status === 'active' && !termJustEnded && intermediateState.career.politicalLevel >= 1) {
    intermediateState = applyAnnualTrustAndSanction(intermediateState, nextYear, nextAge);
    intermediateState = applyAnnualOfficeProtocolEffect(intermediateState);
    intermediateState = applyAnnualDynastyEffect(intermediateState, nextYear, nextAge);
  }

  // Reset annual governance quotas for nextYear AFTER evaluating previous year's usage
  if (intermediateState.worldMeta) {
    const curGov = intermediateState.worldMeta.governance ?? {};
    intermediateState = {
      ...intermediateState,
      worldMeta: {
        ...intermediateState.worldMeta,
        governance: {
          ...curGov,
          trust: termJustEnded
            ? TRUST_DEFAULT
            : typeof curGov.trust === 'number' && !Number.isNaN(curGov.trust)
              ? clamp(Math.round(curGov.trust), 0, 100)
              : TRUST_DEFAULT,
          deputy: termJustEnded
            ? null
            : curGov.deputy
              ? { ...curGov.deputy, age: curGov.deputy.age + 1 }
              : null,
          staffTeam: curGov.staffTeam
            ? Object.fromEntries(
                Object.entries(curGov.staffTeam).map(([k, v]) => [
                  k,
                  { ...v, age: v.age + 1 },
                ]),
              )
            : curGov.staffTeam,
          lastSanctionMessage: termJustEnded ? null : curGov.lastSanctionMessage,
          programActionsUsed: 0,
          programActionsYear: nextYear,
          commissionActionsUsed: 0,
          commissionActionsYear: nextYear,
          diplomacyActionsUsed: 0,
          diplomacyActionsYear: nextYear,
          citizenActionsUsed: 0,
          citizenActionsYear: nextYear,
          docChecksYear: nextYear,
          resolvedDocIds: [],
        },
      },
    };
  }

  // Passive yearly impact of serving family officials & dynasty scrutiny
  if (status === 'active' && intermediateState.worldMeta) {
    const curMeta = intermediateState.worldMeta;
    const activeOffs = Object.values(curMeta.familyOffices ?? {}).filter(
      (o) => o && o.termEnd >= nextYear,
    );
    const activeOpp = Object.entries(curMeta.familyOpposition ?? {});
    const homeProvKey = String(intermediateState.provinceId);
    const prevScrutiny = curMeta.dynastyScrutiny ?? 0;

    if (activeOffs.length > 0) {
      const oppositionPenalty = activeOpp.length * 2;
      const netRankSum = activeOffs.reduce((sum, o) => {
        const opt = FAMILY_OFFICE_OPTIONS.find((x) => x.id === o.officeId);
        return sum + (opt?.rank ?? 1);
      }, 0);
      const approvalBoost = Math.max(0, Math.min(3, Math.ceil(activeOffs.length / 2)) - oppositionPenalty);
      const regSupportGain = Math.min(4, activeOffs.length + (netRankSum >= 7 ? 1 : 0));
      const scrutinyGain = Math.round(
        activeOffs.length * 4 + Math.max(0, netRankSum - 2) * 1.5 + (intermediateState.career.politicalLevel >= 2 ? 3 : 0),
      );
      const nextScrutiny = clamp(prevScrutiny + scrutinyGain, 0, 100);
      const nextRegional = {
        ...curMeta.regionalSupport,
        [homeProvKey]: clamp((curMeta.regionalSupport[homeProvKey] ?? 18) + regSupportGain, 0, 100),
      };
      const familyLine = `Dinasti keluarga: ${activeOffs.length} kerabat aktif menjabat (Basis daerah +${regSupportGain}%${approvalBoost > 0 ? `, Kepuasan +${approvalBoost}%` : ''}, Sorotan publik +${scrutinyGain}).`;
      const prevYearEvents = curMeta.lastYearEvents ?? [];
      intermediateState = {
        ...intermediateState,
        publicApproval: clamp(intermediateState.publicApproval + approvalBoost - (activeOpp.length > 0 ? 1 : 0), 0, 100),
        stats: applyStatDelta(intermediateState.stats, {
          jaringan: Math.min(3, Math.ceil(activeOffs.length / 2)),
          popularitas: activeOffs.length >= 2 ? 1 : 0,
        }),
        worldMeta: {
          ...curMeta,
          regionalSupport: nextRegional,
          dynastyScrutiny: nextScrutiny,
          lastYearEvents: [familyLine, ...prevYearEvents].slice(0, 6),
        },
        log: [
          ...intermediateState.log,
          {
            year: nextYear,
            age: nextAge,
            text: familyLine,
            type: nextScrutiny >= 65 ? 'warn' : 'info',
          },
        ],
      };
    } else if (prevScrutiny > 0) {
      intermediateState = {
        ...intermediateState,
        worldMeta: {
          ...curMeta,
          dynastyScrutiny: clamp(prevScrutiny - 10, 0, 100),
        },
      };
    }
  }

  // Family background annual realities:
  // - pedagang passive dividend (if chose 'dividen')
  // - biasa sandwich-generation economic pressure drift
  if (status === 'active') {
    intermediateState = tickSocialYear(intermediateState, nextYear, nextAge);
  }
  if (status === 'active') {
    const livingParentsCount = intermediateState.family.parentsAndSiblings.filter(
      (m) => m.alive && (m.relation === 'Ayah' || m.relation === 'Ibu'),
    ).length;

    if (
      intermediateState.family.background === 'pedagang' &&
      intermediateState.family.inheritedBusinessChoice === 'dividen'
    ) {
      const famBiz = getEffectiveFamilyBusiness(intermediateState);
      if (famBiz) {
        const annualDiv = Math.max(12, Math.round(famBiz.annualProfit * 0.45));
        intermediateState = {
          ...intermediateState,
          cash: intermediateState.cash + annualDiv,
          log: [
            ...intermediateState.log,
            {
              year: nextYear,
              age: nextAge,
              text: `Dividen tahunan dari ${famBiz.name}: +Rp ${annualDiv} juta.`,
              type: 'good',
            },
          ],
        };
      }
    }

    if (
      intermediateState.family.background === 'biasa' &&
      nextAge >= 20 &&
      livingParentsCount > 0 &&
      intermediateState.family.familySupportPaidYear !== state.year
    ) {
      const pressureBump = intermediateState.cash < 25 ? 3 : 2;
      const nextP = clamp(intermediateState.family.familyPressure + pressureBump, 0, 92);
      if (nextP !== intermediateState.family.familyPressure) {
        intermediateState = {
          ...intermediateState,
          family: {
            ...intermediateState.family,
            familyPressure: nextP,
          },
          log: [
            ...intermediateState.log,
            {
              year: nextYear,
              age: nextAge,
              text: `Beban ekonomi rumah tangga orang tua meningkat (Tekanan +${pressureBump} → ${nextP}). Anda bisa membantu lewat menu Keluarga.`,
              type: nextP >= 60 ? 'warn' : 'info',
            },
          ],
        };
      }
    }
  }

  if (status === 'active') {
    const dynasty = intermediateState.career.politicalLevel >= 1 ? getDynastySummary(intermediateState) : null;
    const comingOfAgeEvt = buildComingOfAgeFamilyEvent(intermediateState, nextYear, nextAge);
    const familyConflictEvt = buildFamilyDynastyConflictEvent(intermediateState, nextYear, nextAge);
    if (comingOfAgeEvt) {
      intermediateState.pendingEvent = comingOfAgeEvt;
    } else if (familyConflictEvt) {
      intermediateState.pendingEvent = familyConflictEvt;
    } else if (
      intermediateState.career.politicalLevel >= 1 &&
      dynasty &&
      dynasty.investigationChance > 0 &&
      Math.random() < dynasty.investigationChance
    ) {
      intermediateState.pendingEvent =
        buildDynastyInvestigationEvent(intermediateState, nextYear, nextAge) ??
        generateAnnualEvent(intermediateState);
    } else if (
      intermediateState.career.politicalLevel >= 1 &&
      Math.random() < CRISIS_CHANCE_PER_YEAR
    ) {
      intermediateState.pendingEvent = buildTierCrisisEvent(
        intermediateState.career.politicalLevel,
        nextYear,
        nextAge,
        intermediateState.career.ministerialTitle,
      );
    } else {
      intermediateState.pendingEvent = generateAnnualEvent(intermediateState);
    }
  }

  return intermediateState;
}

export const CHILD_SCHOOL_TIERS: Record<
  ChildSchoolTrack,
  {
    id: ChildSchoolTrack;
    label: string;
    shortLabel: string;
    desc: string;
    costMultiplier: number;
    smartBonus: number;
    charismaBonus: number;
    networkBonus: number;
    integrityBonus: number;
  }
> = {
  negeri: {
    id: 'negeri',
    label: 'Sekolah Negeri',
    shortLabel: 'Negeri',
    desc: 'Biaya hemat, pembentukan karakter membumi.',
    costMultiplier: 1,
    smartBonus: 1,
    charismaBonus: 0,
    networkBonus: 0,
    integrityBonus: 1,
  },
  swasta: {
    id: 'swasta',
    label: 'Swasta Favorit',
    shortLabel: 'Swasta',
    desc: 'Fasilitas lengkap, penguatan kecerdasan & disiplin.',
    costMultiplier: 1.8,
    smartBonus: 2,
    charismaBonus: 1,
    networkBonus: 0,
    integrityBonus: 0,
  },
  unggulan: {
    id: 'unggulan',
    label: 'Unggulan / Taruna',
    shortLabel: 'Unggulan',
    desc: 'Pembinaan kepemimpinan, karisma & jaringan kuat.',
    costMultiplier: 2.5,
    smartBonus: 2,
    charismaBonus: 2,
    networkBonus: 1,
    integrityBonus: 1,
  },
  internasional: {
    id: 'internasional',
    label: 'Sekolah Internasional',
    shortLabel: 'Internasional',
    desc: 'Kurikulum global, koneksi elite & bahasa asing.',
    costMultiplier: 4,
    smartBonus: 3,
    charismaBonus: 2,
    networkBonus: 2,
    integrityBonus: 0,
  },
};

export function getChildAnnualCost(child: ChildState): number {
  const track = CHILD_SCHOOL_TIERS[child.schoolTrack ?? 'negeri'];
  let baseCost = 8; // Bayi/Balita (0-2)
  if (child.age >= 3 && child.age <= 5) baseCost = 10; // PAUD/TK
  else if (child.age >= 6 && child.age <= 12) baseCost = 12; // SD
  else if (child.age >= 13 && child.age <= 15) baseCost = 15; // SMP
  else if (child.age >= 16 && child.age <= 17) baseCost = 18; // SMA/SMK
  else if (child.age >= 18 && child.age <= 21) baseCost = 28; // Kuliah
  else if (child.age >= 22) return 0; // Mandiri
  const mult = child.age < 3 ? 1 : track.costMultiplier;
  return Math.round(baseCost * mult);
}

export function getTotalChildrenAnnualCost(state: GameState): number {
  return state.family.children.reduce((sum, c) => sum + getChildAnnualCost(c), 0);
}

export function setChildSchoolTrack(
  state: GameState,
  childId: string,
  track: ChildSchoolTrack,
): { state: GameState; error?: string } {
  const child = state.family.children.find((c) => c.id === childId);
  if (!child) return { state, error: 'Data anak tidak ditemukan.' };
  if (child.age >= 22) return { state, error: `${child.name} sudah lulus/mandiri.` };
  const tier = CHILD_SCHOOL_TIERS[track];
  const updatedChild: ChildState = {
    ...child,
    schoolTrack: track,
    annualCost: getChildAnnualCost({ ...child, schoolTrack: track }),
    notableEvent:
      child.age < 3
        ? `Rencana sekolah diarahkan ke ${tier.label} (biaya mulai berlaku usia 3 thn).`
        : `Bersekolah di jalur ${tier.label} (biaya Rp ${getChildAnnualCost({ ...child, schoolTrack: track })} jt/thn).`,
  };
  return {
    state: {
      ...state,
      family: {
        ...state.family,
        children: state.family.children.map((c) => (c.id === childId ? updatedChild : c)),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Arah pendidikan ${child.name} diatur ke ${tier.label}${child.age >= 3 ? ` (Rp ${updatedChild.annualCost} jt/thn)` : ''}.`,
          type: 'good',
        },
      ],
    },
  };
}

function advanceChild(child: ChildState, parentStats: Stats): ChildState {
  const age = child.age + 1;
  const trackId = child.schoolTrack ?? 'negeri';
  const tier = CHILD_SCHOOL_TIERS[trackId];
  let schoolStatus = child.schoolStatus;
  let notableEvent = child.notableEvent;
  if (age === 3) { schoolStatus = `PAUD / TK (${tier.shortLabel})`; notableEvent = `Mulai belajar warna dan huruf di PAUD/TK (${tier.label}).`; }
  else if (age === 6) { schoolStatus = `SD (${tier.shortLabel})`; notableEvent = `Masuk SD jalur ${tier.label}.`; }
  else if (age === 13) { schoolStatus = `SMP (${tier.shortLabel})`; notableEvent = `Masuk SMP (${tier.label}) dan mulai aktif ekskul.`; }
  else if (age === 16) { schoolStatus = `SMA / SMK (${tier.shortLabel})`; notableEvent = `Aktif berorganisasi di OSIS SMA (${tier.label}).`; }
  else if (age === 18) { schoolStatus = `Mahasiswa (${tier.shortLabel})`; notableEvent = 'Diterima kuliah dan mulai mengenal politik kampus.'; }
  else if (age >= 22) { schoolStatus = 'Lulus S1 / Siap Meneruskan'; notableEvent = 'Siap melanjutkan kiprah dinasti keluarga.'; }
  const nextChild: ChildState = {
    ...child,
    age,
    schoolTrack: trackId,
    schoolStatus,
    notableEvent,
    stats: applyStatDelta(child.stats, {
      kecerdasan: (parentStats.kecerdasan > 45 ? 1 : 0) + (age >= 3 && age < 22 ? tier.smartBonus : 0),
      jaringan: (parentStats.jaringan > 50 ? 1 : 0) + (age >= 6 && age < 22 ? tier.networkBonus : 0),
      karisma: (Math.random() < 0.35 ? 1 : 0) + (age >= 6 && age < 22 ? tier.charismaBonus : 0),
      integritas: (Math.random() < 0.3 ? 1 : 0) + (age >= 6 && age < 22 ? tier.integrityBonus : 0),
    }),
  };
  nextChild.annualCost = getChildAnnualCost(nextChild);
  return nextChild;
}

function pushPoliticalHistory(
  existing: PoliticalHistoryEntry[] | undefined,
  entry: Omit<PoliticalHistoryEntry, 'id'>,
): PoliticalHistoryEntry[] {
  const item: PoliticalHistoryEntry = {
    ...entry,
    id: `pol_${entry.year}_${entry.kind}_${Math.random().toString(36).slice(2, 6)}`,
  };
  return [...(existing ?? []), item];
}

export interface ParentTuitionSupport {
  aliveCount: number;
  maxAnnualSupport: number;
  tierLabel: string;
  description: string;
}

export function getParentTuitionSupport(state: GameState): ParentTuitionSupport {
  const livingParents = state.family.parentsAndSiblings.filter(
    (m) => m.alive && (m.relation === 'Ayah' || m.relation === 'Ibu'),
  ).length;
  if (livingParents === 0) {
    return {
      aliveCount: 0,
      maxAnnualSupport: 0,
      tierLabel: 'Tidak tersedia',
      description: 'Kedua orang tua telah wafat. Biaya kuliah mandiri atau beasiswa.',
    };
  }
  const baseCapMap: Record<FamilyBackgroundId, { cap: number; label: string; desc: string }> = {
    biasa: {
      cap: 0,
      label: 'Belum mampu',
      desc: 'Ekonomi keluarga pas-pasan. Mengandalkan biaya sendiri, kerja sambilan, atau beasiswa.',
    },
    pns: {
      cap: 18,
      label: 'Cukup (PTN)',
      desc: 'Orang tua mampu membiayai kuliah PTN hingga Rp 18 jt/thn.',
    },
    pedagang: {
      cap: 85,
      label: 'Mampu (PTS Elit)',
      desc: 'Usaha keluarga mampu membiayai kuliah hingga Rp 85 jt/thn.',
    },
    dinasti: {
      cap: 220,
      label: 'Sangat mampu (Luar Negeri)',
      desc: 'Keluarga sangat mampu membiayai kuliah hingga ke luar negeri.',
    },
  };
  const base = baseCapMap[state.family.background] ?? baseCapMap.biasa;
  const maxAnnualSupport = livingParents === 1 ? Math.round(base.cap * 0.6) : base.cap;
  return {
    aliveCount: livingParents,
    maxAnnualSupport,
    tierLabel: livingParents === 1 && base.cap > 0 ? `${base.label} (1 ortu)` : base.label,
    description:
      base.cap === 0
        ? base.desc
        : livingParents === 1
          ? `Satu orang tua masih aktif, dukungan kuliah hingga Rp ${maxAnnualSupport} jt/thn.`
          : base.desc,
  };
}

export interface SchoolFundingInfo {
  mode: 'gratis' | 'ortu_penuh' | 'ortu_sebagian' | 'beasiswa' | 'mandiri';
  label: string;
  studentAnnualCost: number;
  parentAnnualCost: number;
  canUseParentFunding: boolean;
  scholarshipApplied: boolean;
}

export function getSchoolFundingInfo(
  state: GameState,
  opt: SchoolOption,
  preferParentFunding = false,
): SchoolFundingInfo {
  if (opt.annualCost === 0) {
    return {
      mode: 'gratis',
      label: 'Gratis',
      studentAnnualCost: 0,
      parentAnnualCost: 0,
      canUseParentFunding: false,
      scholarshipApplied: false,
    };
  }
  if (opt.level === 'PAUD' || opt.level === 'SD' || opt.level === 'SMP' || opt.level === 'SMA') {
    return {
      mode: 'ortu_penuh',
      label: 'Dibiayai orang tua',
      studentAnnualCost: 0,
      parentAnnualCost: opt.annualCost,
      canUseParentFunding: true,
      scholarshipApplied: false,
    };
  }
  if (opt.level === 'Universitas') {
    const ch = ensureWorldMeta(state).childhood;
    const isPtn = opt.id === 'uni_negeri' || opt.id === 'uni_ternama';
    if (ch.scholarshipEligible && isPtn) {
      return {
        mode: 'beasiswa',
        label: 'Gratis (Beasiswa)',
        studentAnnualCost: 0,
        parentAnnualCost: 0,
        canUseParentFunding: false,
        scholarshipApplied: true,
      };
    }
    const parent = getParentTuitionSupport(state);
    const canUse = parent.maxAnnualSupport > 0;
    if (preferParentFunding && canUse) {
      const covered = Math.min(opt.annualCost, parent.maxAnnualSupport);
      const rest = Math.max(0, opt.annualCost - covered);
      return {
        mode: rest === 0 ? 'ortu_penuh' : 'ortu_sebagian',
        label: rest === 0 ? 'Dibiayai orang tua' : `Dibantu ortu Rp ${covered} jt`,
        studentAnnualCost: rest,
        parentAnnualCost: covered,
        canUseParentFunding: true,
        scholarshipApplied: false,
      };
    }
    return {
      mode: 'mandiri',
      label: 'Biaya sendiri',
      studentAnnualCost: opt.annualCost,
      parentAnnualCost: 0,
      canUseParentFunding: canUse,
      scholarshipApplied: false,
    };
  }
  return {
    mode: 'mandiri',
    label: 'Biaya sendiri',
    studentAnnualCost: opt.annualCost,
    parentAnnualCost: 0,
    canUseParentFunding: false,
    scholarshipApplied: false,
  };
}

export function selectSchool(
  state: GameState,
  schoolId: string,
  useParentFunding = false,
): { state: GameState; error?: string } {
  const opt = SCHOOL_OPTIONS.find((s) => s.id === schoolId);
  if (!opt) return { state, error: 'Sekolah tidak ditemukan' };
  if (opt.level !== state.education.currentLevel) return { state, error: 'Tidak sesuai jenjang saat ini' };
  const locked = state.education.lockedSchools ?? {};
  if (locked[opt.level]) {
    return { state, error: `Sekolah jenjang ${opt.level} sudah dipilih dan terkunci.` };
  }
  if (state.education.grade < opt.minGrade) return { state, error: `Nilai minimal ${opt.minGrade}` };

  const parent = getParentTuitionSupport(state);
  if (opt.level === 'Universitas' && useParentFunding && parent.maxAnnualSupport <= 0) {
    return { state, error: 'Orang tua belum mampu membiayai kuliah. Pilih bayar sendiri atau beasiswa.' };
  }
  const funding = getSchoolFundingInfo(state, opt, useParentFunding);
  if (
    funding.studentAnnualCost > 0 &&
    state.cash < funding.studentAnnualCost &&
    (opt.level === 'Universitas' || opt.level === 'S2' || opt.level === 'S3')
  ) {
    return { state, error: `Kas tidak mencukupi biaya tahun pertama (Rp ${funding.studentAnnualCost} jt)` };
  }
  let fundingNote = '';
  if (opt.level === 'Universitas') {
    if (funding.scholarshipApplied) {
      fundingNote = ' Biaya kuliah ditanggung Beasiswa penuh.';
    } else if (funding.mode === 'ortu_penuh') {
      fundingNote = ' Biaya kuliah dibiayai penuh oleh orang tua.';
    } else if (funding.mode === 'ortu_sebagian') {
      fundingNote = ` Orang tua membantu Rp ${funding.parentAnnualCost} jt/thn, sisa Rp ${funding.studentAnnualCost} jt/thn ditanggung sendiri.`;
    } else if (funding.studentAnnualCost > 0) {
      fundingNote = ` Biaya mandiri Rp ${funding.studentAnnualCost} jt/thn.`;
    }
  }
  const nextStats = opt.networkBonusOnEnroll
    ? applyStatDelta(state.stats, { jaringan: opt.networkBonusOnEnroll })
    : state.stats;
  const meta = ensureWorldMeta(state);
  let nextWorldMeta = meta;
  let friendNoteText = '';
  if (opt.networkPeerRole) {
    const peerLabels: Record<NonNullable<typeof opt.networkPeerRole>, { roleLabel: string; pool: string[] }> = {
      pejabat: {
        roleLabel: 'Anak Pejabat',
        pool: ['Raka Mahendra', 'Nadira Pratama', 'Bima Kusuma', 'Salsa Wijaya', 'Dimas Aditya'],
      },
      pengusaha: {
        roleLabel: 'Anak Pengusaha',
        pool: ['Kevin Hartono', 'Clarissa Tan', 'Farhan Salim', 'Aulia Santoso', 'Rendy Gunawan'],
      },
      diplomat: {
        roleLabel: 'Anak Diplomat / Global',
        pool: ['Anya Rahman', 'Daniel Lim', 'Maya Suryani', 'Lukas Tanoto', 'Nadia Alamsyah'],
      },
      tokoh: {
        roleLabel: 'Teman Berpengaruh',
        pool: ['Fajar Hakim', 'Hanifa Azzahra', 'Ilham Maulana', 'Putri Rahmadhani', 'Bagas Saputra'],
      },
    };
    const cfg = peerLabels[opt.networkPeerRole];
    const friendName = pick(cfg.pool);
    const friendId = `school_net_${opt.id}_${state.year}`;
    const alreadyExists = meta.childhood.friends.some((f) => f.id.startsWith(`school_net_${opt.id}`));
    if (!alreadyExists) {
      nextWorldMeta = {
        ...meta,
        childhood: {
          ...meta.childhood,
          friends: [
            {
              id: friendId,
              name: friendName,
              role: 'sahabat',
              gender: Math.random() < 0.5 ? 'male' : 'female',
              closeness: 62,
              metStage: getStageForAge(state.age),
              note: `${cfg.roleLabel} · Teman sekelas di ${opt.typeId}`,
            },
            ...meta.childhood.friends,
          ],
        },
      };
      friendNoteText = ` Bertemu koneksi baru: ${friendName} (${cfg.roleLabel}).`;
    }
  }
  const firstYearCost =
    opt.level === 'Universitas' || opt.level === 'S2' || opt.level === 'S3'
      ? Math.max(0, funding.studentAnnualCost)
      : 0;
  return {
    state: {
      ...state,
      cash: state.cash - firstYearCost,
      stats: nextStats,
      worldMeta: nextWorldMeta,
      education: {
        ...state.education,
        currentSchoolId: schoolId,
        lockedSchools: { ...locked, [opt.level]: schoolId },
        yearsInLevel: 0,
        enrolledYear: state.year,
        highestDegree:
          opt.level === 'Universitas'
            ? (() => {
                const pickedMaj = state.education.majorId
                  ? MAJORS.find((m) => m.id === state.education.majorId)
                  : undefined;
                if (pickedMaj) {
                  return funding.scholarshipApplied
                    ? `Mahasiswa ${pickedMaj.nameId} (Beasiswa)`
                    : `Mahasiswa ${pickedMaj.nameId}`;
                }
                return funding.scholarshipApplied ? 'Mahasiswa (Beasiswa)' : 'Mahasiswa';
              })()
            : state.education.highestDegree,
        tuitionFundedByParents:
          opt.level === 'Universitas' ? funding.mode === 'ortu_penuh' || funding.mode === 'ortu_sebagian' : false,
        parentTuitionContribution: opt.level === 'Universitas' ? funding.parentAnnualCost : 0,
        scholarshipApplied: opt.level === 'Universitas' ? funding.scholarshipApplied : false,
        tuitionUnpaid: false,
        tuitionOwed: 0,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Terdaftar & terkunci di ${opt.level} — ${opt.typeId}.${firstYearCost > 0 ? ` Biaya tahun pertama Rp ${firstYearCost} jt dibayarkan.` : ''}${fundingNote}${opt.networkBonusOnEnroll ? ` Jaringan +${opt.networkBonusOnEnroll}.` : ''}${friendNoteText}`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function deferUniversity(state: GameState): { state: GameState; error?: string } {
  if (state.age < 18) return { state, error: 'Hanya tersedia mulai usia 18 tahun.' };
  if (state.education.currentLevel !== 'Universitas') {
    return { state, error: 'Tidak sedang dalam tahap pendaftaran kuliah S1.' };
  }
  if (state.education.lockedSchools?.Universitas || state.education.currentSchoolId) {
    return { state, error: 'Sudah terdaftar di universitas dan terkunci.' };
  }
  return {
    state: {
      ...state,
      education: {
        ...state.education,
        currentLevel: 'selesai',
        currentSchoolId: null,
        majorId: null,
        majorLocked: false,
        yearsInLevel: 0,
        enrolledYear: undefined,
        tuitionFundedByParents: false,
        parentTuitionContribution: 0,
        scholarshipApplied: false,
        tuitionUnpaid: false,
        tuitionOwed: 0,
        highestDegree: 'Lulusan SMA/SMK (Tunda Kuliah)',
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: 'Memilih tidak kuliah S1 tahun ini untuk fokus langsung ke jalur Hankam (TNI/Polri) atau kerja. Pendaftaran S1 tetap bisa dibuka kembali kapan saja di menu Pendidikan.',
          type: 'milestone',
        },
      ],
    },
  };
}

export function reopenUniversityEnrollment(state: GameState): { state: GameState; error?: string } {
  if (state.age < 18) return { state, error: 'Hanya tersedia mulai usia 18 tahun.' };
  if (state.education.graduatedUniversity || state.education.lockedSchools?.Universitas) {
    return { state, error: 'Sudah pernah menempuh pendidikan S1.' };
  }
  if (state.education.currentLevel !== 'selesai') {
    return { state, error: 'Selesaikan jenjang pendidikan aktif terlebih dahulu.' };
  }
  return {
    state: {
      ...state,
      education: {
        ...state.education,
        currentLevel: 'Universitas',
        currentSchoolId: null,
        yearsInLevel: 0,
        enrolledYear: undefined,
        highestDegree: 'Lulusan SMA/SMK (Mendaftar S1)',
        tuitionUnpaid: false,
        tuitionOwed: 0,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: 'Membuka kembali pendaftaran kuliah S1. Silakan pilih universitas di menu Pendidikan.',
          type: 'info',
        },
      ],
    },
  };
}

export function enrollNextDegree(
  state: GameState,
  target: 'S2' | 'S3',
  schoolId: string,
): { state: GameState; error?: string } {
  const opt = SCHOOL_OPTIONS.find((s) => s.id === schoolId && s.level === target);
  if (!opt) return { state, error: 'Program pendidikan tidak ditemukan.' };
  if (state.education.currentLevel !== 'selesai') {
    return { state, error: 'Selesaikan jenjang pendidikan yang sedang berjalan dulu.' };
  }
  if (target === 'S2') {
    if (!state.education.graduatedUniversity) {
      return { state, error: 'Harus lulus S1 dulu untuk mendaftar S2.' };
    }
    if (state.education.graduatedS2) {
      return { state, error: 'Sudah lulus S2.' };
    }
  }
  if (target === 'S3') {
    if (!state.education.graduatedS2) {
      return { state, error: 'Harus lulus S2 dulu untuk mendaftar S3.' };
    }
    if (state.education.graduatedS3) {
      return { state, error: 'Sudah lulus S3.' };
    }
  }
  if (state.education.grade < opt.minGrade) {
    return { state, error: `Nilai akademik minimal ${opt.minGrade} (nilaimu ${state.education.grade}).` };
  }
  if (opt.annualCost > 0 && state.cash < opt.annualCost) {
    return { state, error: `Kas tidak cukup untuk biaya tahun pertama (Rp ${opt.annualCost} jt).` };
  }
  const locked = state.education.lockedSchools ?? {};
  const maj = MAJORS.find((m) => m.id === (state.education.majorId ?? 'politik'));
  const label = target === 'S2' ? `Mahasiswa S2 ${maj?.nameId ?? ''}`.trim() : `Kandidat Doktor (S3 ${maj?.nameId ?? 'Umum'})`;
  const firstYearCost = Math.max(0, opt.annualCost);
  return {
    state: {
      ...state,
      cash: state.cash - firstYearCost,
      education: {
        ...state.education,
        currentLevel: target,
        currentSchoolId: schoolId,
        yearsInLevel: 0,
        enrolledYear: state.year,
        lockedSchools: { ...locked, [target]: schoolId },
        highestDegree: label,
        tuitionUnpaid: false,
        tuitionOwed: 0,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Resmi mendaftar ${target} — ${opt.typeId} (${target === 'S2' ? '2 tahun' : '3 tahun'}).${firstYearCost > 0 ? ` Biaya tahun pertama Rp ${firstYearCost} jt dibayarkan.` : ''}`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function selectMajor(state: GameState, majorId: string): { state: GameState; error?: string } {
  const maj = MAJORS.find((m) => m.id === majorId);
  if (!maj) return { state, error: 'Jurusan tidak ditemukan' };
  if (state.education.currentLevel !== 'Universitas') return { state, error: 'Hanya saat kuliah' };
  if (state.education.majorLocked) {
    return { state, error: 'Jurusan kuliah sudah ditetapkan dan terkunci.' };
  }
  if (state.education.grade < maj.minGrade) return { state, error: `Nilai minimal ${maj.minGrade}` };
  return {
    state: {
      ...state,
      education: {
        ...state.education,
        majorId,
        majorLocked: true,
        highestDegree: `Mahasiswa ${maj.nameId}`,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Jurusan kuliah ditetapkan & terkunci: ${maj.nameId}.`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function joinCampusOrg(state: GameState, orgId: string, slot: 'primary' | 'secondary'): { state: GameState; error?: string } {
  const org = CAMPUS_ORGS.find((o) => o.id === orgId);
  if (!org) return { state, error: 'Organisasi tidak ditemukan' };
  if (state.education.currentLevel !== 'Universitas') return { state, error: 'Hanya untuk mahasiswa aktif' };
  const val = org.reqStat === 'grade' ? state.education.grade : state.stats[org.reqStat];
  if (val < org.reqVal) return { state, error: `Syarat ${org.reqStat} minimal ${org.reqVal}` };
  if (state.education.primaryOrgId === orgId || state.education.secondaryOrgId === orgId) {
    return { state, error: 'Sudah bergabung di organisasi ini' };
  }
  return {
    state: {
      ...state,
      education: {
        ...state.education,
        primaryOrgId: slot === 'primary' ? orgId : state.education.primaryOrgId,
        secondaryOrgId: slot === 'secondary' ? orgId : state.education.secondaryOrgId,
      },
      log: [...state.log, { year: state.year, age: state.age, text: `Bergabung dengan ${org.nameId}.`, type: 'good' }],
    },
  };
}

const EDU_RANK: Record<JobEducationReq, number> = {
  none: 0,
  SD: 1,
  SMP: 2,
  SMA: 3,
  S1: 4,
  S2: 5,
  S3: 6,
};

export function getPlayerEduRank(state: GameState): number {
  const edu = state.education;
  if (edu.graduatedS3) return 6;
  if (edu.graduatedS2) return 5;
  if (edu.graduatedUniversity || edu.completedLevels.includes('Universitas')) return 4;
  if (edu.completedLevels.includes('SMA') || edu.currentLevel === 'Universitas' || edu.currentLevel === 'S2' || edu.currentLevel === 'S3') return 3;
  if (edu.completedLevels.includes('SMP') || edu.currentLevel === 'SMA') return 2;
  if (edu.completedLevels.includes('SD') || edu.currentLevel === 'SMP') return 1;
  // Warga dewasa tanpa riwayat pendidikan tercatat dianggap lulus SD/dasar
  if (state.age >= 18 && edu.completedLevels.length === 0) return 3;
  return 0;
}

export function getPlayerEduLabel(state: GameState): string {
  const rank = getPlayerEduRank(state);
  if (rank >= 6) return 'S3';
  if (rank === 5) return 'S2';
  if (rank === 4) return 'S1';
  if (rank === 3) return 'SMA';
  if (rank === 2) return 'SMP';
  if (rank === 1) return 'SD';
  return 'Belum lulus SD';
}

export function checkJobEligibility(
  state: GameState,
  job: JobCatalogItem,
): { ok: boolean; reasons: string[]; majorMatches: boolean; eduOk: boolean } {
  const reasons: string[] = [];
  if (state.age < 18) {
    reasons.push('Usia min. 18 thn');
  }
  const playerRank = getPlayerEduRank(state);
  const reqRank = EDU_RANK[job.minEdu];
  const eduOk = playerRank >= reqRank;
  if (!eduOk) {
    reasons.push(`Min. ${job.minEdu}`);
  }
  const playerMajor = state.education.majorId;
  const majorMatches =
    !job.reqMajors ||
    job.reqMajors.length === 0 ||
    Boolean(playerMajor && job.reqMajors.includes(playerMajor));
  if (job.reqMajors && job.reqMajors.length > 0 && !majorMatches) {
    const names = job.reqMajors
      .map((id) => MAJORS.find((m) => m.id === id)?.nameId ?? id)
      .slice(0, 2)
      .join(' / ');
    const more = job.reqMajors.length > 2 ? ` +${job.reqMajors.length - 2}` : '';
    reasons.push(`Jurusan ${names}${more}`);
  }
  return {
    ok: reasons.length === 0,
    reasons,
    majorMatches,
    eduOk,
  };
}

export function applyForJob(
  state: GameState,
  jobId: string,
): { state: GameState; error?: string } {
  const job = JOB_CATALOG.find((j) => j.id === jobId);
  if (!job) return { state, error: 'Lowongan pekerjaan tidak ditemukan.' };
  const elig = checkJobEligibility(state, job);
  if (!elig.ok) return { state, error: `Belum memenuhi syarat: ${elig.reasons.join(' · ')}.` };
  if (state.career.bureaucracyTrack && !state.career.resignedFromRestrictedRole) {
    return { state, error: 'Mundur dulu dari aparatur aktif / BUMN sebelum pindah ke pekerjaan umum atau swasta.' };
  }
  const switchingPenalty =
    state.career.workPath !== 'none' && state.career.workJobId !== job.id;
  const nextHistory =
    switchingPenalty && state.career.workJobId
      ? appendServiceHistoryEntry(state, 'mengundurkan_diri', 'Pindah pekerjaan')
      : (state.career.serviceHistory ?? []);
  return {
    state: {
      ...state,
      stats: switchingPenalty ? applyStatDelta(state.stats, { jaringan: -2 }) : state.stats,
      career: {
        ...state.career,
        workPath: job.workPath,
        workJobId: job.id,
        workTitle: job.nameId,
        workSalary: job.salary,
        yearsInJob: 0,
        tenureYears: 0,
        rankYears: 0,
        jobStartYear: state.year,
        lastPromotionYear: state.year,
        bureaucracyTrack: null,
        bureaucracyRankIndex: 0,
        mustResignToRun: false,
        resignedFromRestrictedRole: false,
        hasPenaltyFromSwitch: switchingPenalty,
        contractType: 'PKWT',
        privateRankIndex: 0,
        baseJobSalary: job.salary,
        jobSatisfaction: 58,
        jobPerformance: 48,
        workStress: 22,
        loyaltyScore: 45,
        dutiesDoneThisYear: 0,
        dutiesYear: state.year,
        commandAssignment: undefined,
        commandScope: undefined,
        serviceHistory: nextHistory,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Resmi bekerja sebagai ${job.nameId} (Rp ${job.salary} jt/thn).`,
          type: 'good',
        },
      ],
    },
  };
}

export function checkBureaucracyEligibility(
  state: GameState,
  trackId: BureaucracyTrackId,
): { ok: boolean; reasons: string[] } {
  const track = BUREAUCRACY_TRACKS[trackId];
  const reqs = track.reqs;
  const reasons: string[] = [];

  if (reqs.minAge && state.age < reqs.minAge) {
    reasons.push(`Usia min. ${reqs.minAge} thn`);
  }
  if (reqs.maxAge && state.age > reqs.maxAge) {
    reasons.push(`Usia maks. ${reqs.maxAge} thn`);
  }
  const playerRank = getPlayerEduRank(state);
  if (playerRank < EDU_RANK[reqs.minEdu]) {
    reasons.push(`Min. ${reqs.minEdu}`);
  }
  if (reqs.reqMajors && reqs.reqMajors.length > 0) {
    const pm = state.education.majorId;
    if (!pm || !reqs.reqMajors.includes(pm)) {
      const names = reqs.reqMajors
        .map((id) => MAJORS.find((m) => m.id === id)?.nameId ?? id)
        .join(' / ');
      reasons.push(`Wajib jurusan ${names}`);
    }
  }
  if (reqs.minGrade && state.education.grade < reqs.minGrade) {
    reasons.push(`Nilai ≥${reqs.minGrade}`);
  }
  if (reqs.minHealth && state.stats.kesehatan < reqs.minHealth) {
    reasons.push(`Sehat ≥${reqs.minHealth}`);
  }
  if (reqs.minSmart && state.stats.kecerdasan < reqs.minSmart) {
    reasons.push(`Cerdas ≥${reqs.minSmart}`);
  }
  if (reqs.minIntegrity && state.stats.integritas < reqs.minIntegrity) {
    reasons.push(`Integritas ≥${reqs.minIntegrity}`);
  }
  return { ok: reasons.length === 0, reasons };
}

export function chooseWorkPath(state: GameState, path: Exclude<WorkPathId, 'none'>): { state: GameState; error?: string } {
  if (state.age < 18) return { state, error: 'Jalur kerja dibuka mulai usia 18 tahun.' };
  const cfg = WORK_PATHS[path];
  if (cfg.reqDegree && !state.education.graduatedUniversity) return { state, error: 'Memerlukan gelar S1' };
  if (cfg.minGrade && state.education.grade < cfg.minGrade) return { state, error: `Nilai minimal ${cfg.minGrade}` };
  if (cfg.minCash && state.cash < cfg.minCash) return { state, error: `Modal minimal Rp ${cfg.minCash} juta` };
  if (path === 'pns') {
    const elig = checkBureaucracyEligibility(state, 'pns_daerah');
    if (!elig.ok) {
      return { state, error: `Belum memenuhi syarat CPNS: ${elig.reasons.join(' · ')}` };
    }
  }
  const switchingPenalty = state.career.workPath !== 'none' && state.career.workPath !== path;
  return {
    state: {
      ...state,
      stats: switchingPenalty ? applyStatDelta(state.stats, { jaringan: -4 }) : state.stats,
      career: {
        ...state.career,
        workPath: path,
        workJobId: null,
        workTitle: cfg.nameId,
        workSalary: cfg.baseSalary,
        yearsInJob: 0,
        tenureYears: 0,
        rankYears: 0,
        jobStartYear: state.year,
        lastPromotionYear: state.year,
        jobSatisfaction: 58,
        jobPerformance: 48,
        workStress: 22,
        agencyReputation: 48,
        bureaucracyTrack: path === 'pns' ? 'pns_daerah' : null,
        bureaucracyRankIndex: 0,
        mustResignToRun: path === 'pns',
        hasPenaltyFromSwitch: switchingPenalty,
      },
      log: [...state.log, { year: state.year, age: state.age, text: `Memulai jalur kerja: ${cfg.nameId}.`, type: switchingPenalty ? 'warn' : 'good' }],
    },
  };
}

export function appendDegreeSuffix(existing: string | undefined, suffix: string): string {
  const parts = (existing ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (!parts.includes(suffix)) parts.push(suffix);
  return parts.join(', ');
}

export function getDegreeDisplay(edu: GameState['education']): { prefix: string; suffix: string; full: string } {
  let prefix = edu.degreePrefix ?? (edu.graduatedS3 ? 'Dr.' : '');
  let suffix = edu.degreeSuffix ?? '';
  if (!suffix && (edu.graduatedUniversity || edu.graduatedS2)) {
    const deg = MAJOR_DEGREES[edu.majorId ?? 'politik'];
    if (edu.graduatedUniversity && deg?.s1Suffix) suffix = appendDegreeSuffix(suffix, deg.s1Suffix);
    if (edu.graduatedS2 && deg?.s2Suffix) suffix = appendDegreeSuffix(suffix, deg.s2Suffix);
  }
  const full = [prefix, suffix].filter(Boolean).join(' ').trim();
  return { prefix, suffix, full };
}

export function formatNameWithDegree(
  firstName: string,
  dynastyName: string,
  edu: GameState['education'],
): string {
  const baseName = `${firstName} ${dynastyName}`.trim();
  const { prefix, suffix } = getDegreeDisplay(edu);
  const withPrefix = prefix ? `${prefix} ${baseName}` : baseName;
  return suffix ? `${withPrefix}, ${suffix}` : withPrefix;
}

export interface BureaucracyPromotionReq {
  minRankYears: number;
  minTotalYears: number;
  minAge: number;
  minPerf: number;
  minSat: number;
  minRep: number;
  minNet: number;
  minIntegrity: number;
  minHealth?: number;
  minSmart?: number;
  minEdu?: 'S1' | 'S2';
  note?: string;
}

export interface BureaucracyPromotionCheck {
  ok: boolean;
  isTopRank: boolean;
  missing: string[];
  req: BureaucracyPromotionReq | null;
  nextRank: string | null;
  rankYears: number;
  totalYears: number;
  alreadyPromotedThisYear: boolean;
}

export function getBureaucracyPromotionRequirement(
  trackId: BureaucracyTrackId,
  nextRankIndex: number,
): BureaucracyPromotionReq | null {
  const tr = BUREAUCRACY_TRACKS[trackId];
  if (!tr || nextRankIndex <= 0 || nextRankIndex >= tr.ranks.length) return null;

  const isAcademy =
    trackId === 'tni_ad_akmil' ||
    trackId === 'tni_al_aal' ||
    trackId === 'tni_au_aau' ||
    trackId === 'polri_akpol' ||
    trackId === 'tni_akmil';
  const isBintara =
    trackId === 'tni_ad_bintara' ||
    trackId === 'tni_al_bintara' ||
    trackId === 'tni_au_bintara' ||
    trackId === 'polri_bintara' ||
    trackId === 'tni_bintara';

  if (isAcademy) {
    const table: Record<number, BureaucracyPromotionReq> = {
      1: {
        minRankYears: 4,
        minTotalYears: 4,
        minAge: 22,
        minPerf: 70,
        minSat: 45,
        minRep: 55,
        minNet: 15,
        minIntegrity: 48,
        minHealth: 50,
        note: 'Pendidikan Akademi 4 thn (lulus meraih S.Tr.)',
      },
      2: {
        minRankYears: 6,
        minTotalYears: 10,
        minAge: 28,
        minPerf: 74,
        minSat: 48,
        minRep: 64,
        minNet: 32,
        minIntegrity: 55,
        minHealth: 48,
        note: 'Wajib dinas Perwira Pertama (Letda–Kapten / Ipda–AKP)',
      },
      3: {
        minRankYears: 8,
        minTotalYears: 18,
        minAge: 38,
        minPerf: 78,
        minSat: 50,
        minRep: 72,
        minNet: 52,
        minIntegrity: 62,
        minHealth: 45,
        note: 'Seleksi Sesko / Sespimti menuju Perwira Tinggi',
      },
      4: {
        minRankYears: 6,
        minTotalYears: 24,
        minAge: 46,
        minPerf: 84,
        minSat: 52,
        minRep: 80,
        minNet: 68,
        minIntegrity: 68,
        minHealth: 42,
        note: 'Wajib rekam jejak Pati bersih & persetujuan DPR/Presiden',
      },
    };
    return table[nextRankIndex] ?? null;
  }

  if (isBintara) {
    const table: Record<number, BureaucracyPromotionReq> = {
      1: {
        minRankYears: 4,
        minTotalYears: 4,
        minAge: 22,
        minPerf: 68,
        minSat: 45,
        minRep: 52,
        minNet: 15,
        minIntegrity: 45,
      },
      2: {
        minRankYears: 6,
        minTotalYears: 10,
        minAge: 28,
        minPerf: 74,
        minSat: 48,
        minRep: 62,
        minNet: 28,
        minIntegrity: 52,
      },
      3: {
        minRankYears: 7,
        minTotalYears: 17,
        minAge: 35,
        minPerf: 78,
        minSat: 50,
        minRep: 70,
        minNet: 44,
        minIntegrity: 58,
        minSmart: 48,
        note: 'Seleksi alih golongan Secapa / SIP ke Perwira Pertama',
      },
    };
    return table[nextRankIndex] ?? null;
  }

  if (tr.group === 'tni_polri') {
    const table: Record<number, BureaucracyPromotionReq> = {
      1: { minRankYears: 5, minTotalYears: 5, minAge: 26, minPerf: 72, minSat: 45, minRep: 58, minNet: 25, minIntegrity: 52 },
      2: { minRankYears: 8, minTotalYears: 13, minAge: 36, minPerf: 78, minSat: 50, minRep: 70, minNet: 48, minIntegrity: 60 },
      3: { minRankYears: 6, minTotalYears: 19, minAge: 45, minPerf: 84, minSat: 52, minRep: 78, minNet: 65, minIntegrity: 66 },
    };
    return table[nextRankIndex] ?? null;
  }

  if (tr.group === 'asn') {
    const table: Record<number, BureaucracyPromotionReq> = {
      1: {
        minRankYears: 4,
        minTotalYears: 4,
        minAge: 24,
        minPerf: 70,
        minSat: 45,
        minRep: 55,
        minNet: 20,
        minIntegrity: 48,
        note: 'Kenaikan pangkat reguler 4 tahun (SKP Baik)',
      },
      2: {
        minRankYears: 5,
        minTotalYears: 9,
        minAge: 30,
        minPerf: 75,
        minSat: 48,
        minRep: 65,
        minNet: 38,
        minIntegrity: 55,
        minEdu: trackId === 'asn_pppk' ? undefined : 'S1',
        note: 'Seleksi jabatan Administrator / eselon III',
      },
      3: {
        minRankYears: 6,
        minTotalYears: 15,
        minAge: 38,
        minPerf: 82,
        minSat: 50,
        minRep: 75,
        minNet: 58,
        minIntegrity: 64,
        minEdu: 'S1',
        note: 'Seleksi terbuka JPT Pratama/Madya',
      },
    };
    return table[nextRankIndex] ?? null;
  }

  if (tr.group === 'bumn') {
    const table: Record<number, BureaucracyPromotionReq> = {
      1: {
        minRankYears: 3,
        minTotalYears: 3,
        minAge: 24,
        minPerf: 70,
        minSat: 45,
        minRep: 56,
        minNet: 24,
        minIntegrity: 48,
      },
      2: {
        minRankYears: 5,
        minTotalYears: 8,
        minAge: 31,
        minPerf: 76,
        minSat: 48,
        minRep: 68,
        minNet: 46,
        minIntegrity: 56,
        minEdu: 'S1',
        note: 'Fit & proper test Direksi anak/induk BUMN',
      },
      3: {
        minRankYears: 6,
        minTotalYears: 14,
        minAge: 38,
        minPerf: 82,
        minSat: 50,
        minRep: 78,
        minNet: 64,
        minIntegrity: 62,
        minEdu: 'S1',
        note: 'RUPS Kementerian BUMN / Danantara',
      },
    };
    return table[nextRankIndex] ?? null;
  }

  // hukum_lembaga
  if (tr.ranks.length >= 5) {
    const table: Record<number, BureaucracyPromotionReq> = {
      1: { minRankYears: 4, minTotalYears: 4, minAge: 26, minPerf: 72, minSat: 45, minRep: 58, minNet: 22, minIntegrity: 58 },
      2: { minRankYears: 6, minTotalYears: 10, minAge: 32, minPerf: 76, minSat: 48, minRep: 66, minNet: 36, minIntegrity: 64 },
      3: { minRankYears: 7, minTotalYears: 17, minAge: 42, minPerf: 82, minSat: 50, minRep: 76, minNet: 54, minIntegrity: 72, minEdu: 'S1', note: 'Uji kelayakan KY & DPR RI' },
      4: { minRankYears: 5, minTotalYears: 22, minAge: 48, minPerf: 85, minSat: 52, minRep: 82, minNet: 66, minIntegrity: 76, minEdu: 'S1' },
    };
    return table[nextRankIndex] ?? null;
  }

  const table: Record<number, BureaucracyPromotionReq> = {
    1: { minRankYears: 4, minTotalYears: 4, minAge: 25, minPerf: 72, minSat: 45, minRep: 58, minNet: 24, minIntegrity: 58 },
    2: { minRankYears: 6, minTotalYears: 10, minAge: 32, minPerf: 77, minSat: 48, minRep: 68, minNet: 42, minIntegrity: 66 },
    3: { minRankYears: 7, minTotalYears: 17, minAge: 40, minPerf: 84, minSat: 50, minRep: 78, minNet: 62, minIntegrity: 74, minEdu: 'S1', note: 'Seleksi terbuka / persetujuan DPR RI' },
  };
  return table[nextRankIndex] ?? null;
}

export function checkBureaucracyPromotion(state: GameState): BureaucracyPromotionCheck {
  const trackId = state.career.bureaucracyTrack;
  if (!trackId) {
    return {
      ok: false,
      isTopRank: false,
      missing: ['Belum berada di jalur birokrasi/BUMN'],
      req: null,
      nextRank: null,
      rankYears: 0,
      totalYears: 0,
      alreadyPromotedThisYear: false,
    };
  }
  const track = BUREAUCRACY_TRACKS[trackId];
  const currentIdx = state.career.bureaucracyRankIndex;
  const rankYears = state.career.rankYears ?? state.career.tenureYears ?? 0;
  const totalYears = state.career.tenureYears ?? state.career.yearsInJob ?? 0;
  if (currentIdx >= track.ranks.length - 1) {
    return {
      ok: false,
      isTopRank: true,
      missing: [],
      req: null,
      nextRank: null,
      rankYears,
      totalYears,
      alreadyPromotedThisYear: false,
    };
  }
  const nextIdx = currentIdx + 1;
  const req = getBureaucracyPromotionRequirement(trackId, nextIdx);
  const nextRank = track.ranks[nextIdx];
  if (!req) {
    return {
      ok: false,
      isTopRank: true,
      missing: [],
      req: null,
      nextRank,
      rankYears,
      totalYears,
      alreadyPromotedThisYear: false,
    };
  }

  const alreadyPromotedThisYear = state.career.lastPromotionYear === state.year;
  const perf = state.career.jobPerformance ?? 48;
  const sat = state.career.jobSatisfaction ?? 58;
  const rep = state.career.agencyReputation ?? 48;
  const missing: string[] = [];

  if (alreadyPromotedThisYear) missing.push('Tunggu tahun berikutnya (maks. 1 kenaikan/tahun)');
  if (rankYears < req.minRankYears) missing.push(`Masa pangkat ${rankYears}/${req.minRankYears} thn`);
  if (totalYears < req.minTotalYears) missing.push(`Total dinas ${totalYears}/${req.minTotalYears} thn`);
  if (state.age < req.minAge) missing.push(`Usia ${state.age}/${req.minAge} thn`);
  if (perf < req.minPerf) missing.push(`SKP ${perf}/${req.minPerf}`);
  if (sat < req.minSat) missing.push(`Kepuasan ${sat}/${req.minSat}`);
  if (rep < req.minRep) missing.push(`Reputasi ${rep}/${req.minRep}`);
  if (state.stats.jaringan < req.minNet) missing.push(`Jaringan ${state.stats.jaringan}/${req.minNet}`);
  if (state.stats.integritas < req.minIntegrity) missing.push(`Integritas ${state.stats.integritas}/${req.minIntegrity}`);
  if (req.minHealth && state.stats.kesehatan < req.minHealth) missing.push(`Sehat ${state.stats.kesehatan}/${req.minHealth}`);
  if (req.minSmart && state.stats.kecerdasan < req.minSmart) missing.push(`Cerdas ${state.stats.kecerdasan}/${req.minSmart}`);
  if (req.minEdu && getPlayerEduRank(state) < EDU_RANK[req.minEdu]) missing.push(`Pendidikan min. ${req.minEdu}`);

  return {
    ok: missing.length === 0,
    isTopRank: false,
    missing,
    req,
    nextRank,
    rankYears,
    totalYears,
    alreadyPromotedThisYear,
  };
}

function getRetiredTitleForState(state: GameState, exitStatus: ServiceExitStatus): string | undefined {
  const tid = state.career.bureaucracyTrack;
  if (!tid) return undefined;
  const tr = BUREAUCRACY_TRACKS[tid];
  const yearsServed = state.career.tenureYears ?? state.career.yearsInJob ?? 0;
  const rankTitle = tr.ranks[state.career.bureaucracyRankIndex] ?? state.career.workTitle;
  const shortRank = rankTitle.split('—')[0].trim();

  if (tr.group === 'tni_polri' && (exitStatus === 'purnawirawan' || yearsServed >= 10 || state.age >= 50)) {
    const branchTag =
      tr.branch === 'polri'
        ? 'Polri'
        : tr.branch === 'tni_al'
          ? 'TNI AL'
          : tr.branch === 'tni_au'
            ? 'TNI AU'
            : 'TNI AD';
    return `Purnawirawan ${branchTag} (${shortRank})`;
  }
  if (exitStatus === 'pensiun' || ((tr.group === 'asn' || tr.group === 'hukum_lembaga') && (state.age >= 58 || yearsServed >= 25))) {
    return `Pensiunan ${tr.labelId}`;
  }
  return undefined;
}

export function appendServiceHistoryEntry(
  state: GameState,
  requestedStatus: ServiceExitStatus,
  note?: string,
): ServiceHistoryEntry[] {
  const existing = state.career.serviceHistory ?? [];
  const tid = state.career.bureaucracyTrack;
  const yearsServed = state.career.tenureYears ?? state.career.yearsInJob ?? 0;
  const startYear = state.career.jobStartYear ?? Math.max(1900, state.year - yearsServed);

  if (tid) {
    const tr = BUREAUCRACY_TRACKS[tid];
    const rankLabel = tr.ranks[state.career.bureaucracyRankIndex] ?? state.career.workTitle;
    const lastTitle = state.career.commandAssignment
      ? `${state.career.commandAssignment} (${rankLabel})`
      : rankLabel;
    let exitStatus: ServiceExitStatus = requestedStatus;
    if (requestedStatus === 'mengundurkan_diri') {
      if (tr.group === 'tni_polri' && (yearsServed >= 10 || state.age >= 50)) {
        exitStatus = 'purnawirawan';
      } else if ((tr.group === 'asn' || tr.group === 'hukum_lembaga') && (state.age >= 58 || yearsServed >= 25)) {
        exitStatus = 'pensiun';
      }
    }
    const retiredTitle = getRetiredTitleForState(state, exitStatus);
    return [
      ...existing,
      {
        id: `svc_${state.year}_${existing.length + 1}`,
        trackId: tid,
        institution: tr.labelId,
        group: tr.group,
        lastTitle,
        startYear,
        endYear: state.year,
        yearsServed,
        exitStatus,
        retiredTitle,
        note,
      },
    ];
  }

  if (state.career.workJobId || (state.career.workPath !== 'none' && state.career.workTitle && state.career.workTitle !== 'Belum Bekerja')) {
    return [
      ...existing,
      {
        id: `svc_${state.year}_${existing.length + 1}`,
        trackId: null,
        institution: state.career.workPath === 'swasta' ? 'Sektor Swasta' : state.career.workTitle,
        group: 'swasta',
        lastTitle: state.career.workTitle,
        startYear,
        endYear: state.year,
        yearsServed,
        exitStatus: requestedStatus,
        note,
      },
    ];
  }

  return existing;
}

export function enterBureaucracyTrack(state: GameState, trackId: BureaucracyTrackId): { state: GameState; error?: string } {
  const track = BUREAUCRACY_TRACKS[trackId];
  if (track.legacyOnly) {
    return { state, error: 'Jalur gabungan lama sudah dipisah. Silakan pilih instansi yang sesuai secara langsung.' };
  }
  const elig = checkBureaucracyEligibility(state, trackId);
  if (!elig.ok) {
    return { state, error: `Belum memenuhi syarat ${track.labelId}: ${elig.reasons.join(' · ')}.` };
  }
  // Untuk CPNS umum: lulusan S1 langsung di atas gaji/golongan dasar SMA
  const startSalary =
    trackId === 'pns_daerah' && getPlayerEduRank(state) >= 4
      ? Math.round(track.salaries[0] * 1.15)
      : track.salaries[0];
  const nextHistory =
    state.career.workJobId
      ? appendServiceHistoryEntry(state, 'mengundurkan_diri', `Diterima di ${track.labelId}`)
      : (state.career.serviceHistory ?? []);
  return {
    state: {
      ...state,
      career: {
        ...state.career,
        workPath: track.group === 'bumn' ? 'swasta' : 'pns',
        workJobId: null,
        workTitle: track.ranks[0],
        workSalary: startSalary,
        bureaucracyTrack: trackId,
        bureaucracyRankIndex: 0,
        mustResignToRun: track.mustResignForElection,
        resignedFromRestrictedRole: false,
        sideJobId: null,
        sideJobTitle: undefined,
        sideJobSalary: 0,
        jobSatisfaction: 58,
        jobPerformance: 48,
        workStress: 22,
        agencyReputation: 48,
        tenureYears: 0,
        rankYears: 0,
        jobStartYear: state.year,
        lastPromotionYear: state.year,
        commandAssignment: undefined,
        commandScope: undefined,
        dutiesDoneThisYear: 0,
        dutiesYear: state.year,
        serviceHistory: nextHistory,
      },
      log: [...state.log, { year: state.year, age: state.age, text: `Meniti jalur ${track.labelId} sebagai ${track.ranks[0]}.`, type: 'milestone' }],
    },
  };
}

export function takeSideJob(state: GameState, sideJobId: string): { state: GameState; error?: string } {
  if (state.age < 18) return { state, error: 'Pekerjaan sampingan dibuka mulai usia 18 tahun.' };
  const isInCollege =
    state.education.currentLevel === 'Universitas' ||
    state.education.currentLevel === 'S2' ||
    state.education.currentLevel === 'S3';
  if (state.career.bureaucracyTrack || state.career.politicalLevel >= 3) {
    return { state, error: 'Aparatur aktif / pejabat publik tidak diperbolehkan mengambil kerja sampingan biasa.' };
  }
  const job = COLLEGE_SIDE_JOBS.find((j) => j.id === sideJobId);
  if (!job) return { state, error: 'Pilihan kerja sampingan tidak ditemukan.' };
  if (job.collegeOnly && !isInCollege) {
    return { state, error: 'Magang berbayar hanya terbuka untuk mahasiswa aktif (S1/S2/S3).' };
  }
  if (job.minGrade && state.education.grade < job.minGrade) {
    return { state, error: `Memerlukan nilai akademik minimal ${job.minGrade}.` };
  }
  return {
    state: {
      ...state,
      career: {
        ...state.career,
        sideJobId: job.id,
        sideJobTitle: job.nameId,
        sideJobSalary: job.salary,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Mengambil kerja sampingan: ${job.nameId} (+Rp ${job.salary} jt/thn).`,
          type: 'good',
        },
      ],
    },
  };
}

export function quitSideJob(state: GameState): GameState {
  const prevTitle = state.career.sideJobTitle || 'kerja sampingan';
  return {
    ...state,
    career: {
      ...state.career,
      sideJobId: null,
      sideJobTitle: undefined,
      sideJobSalary: 0,
    },
    log: [
      ...state.log,
      { year: state.year, age: state.age, text: `Berhenti dari ${prevTitle}.`, type: 'info' },
    ],
  };
}

export function promoteBureaucracy(state: GameState): { state: GameState; error?: string } {
  if (!state.career.bureaucracyTrack) return { state, error: 'Belum berada di jalur birokrasi/BUMN' };
  const trackId = state.career.bureaucracyTrack;
  const track = BUREAUCRACY_TRACKS[trackId];
  const check = checkBureaucracyPromotion(state);
  if (check.isTopRank) return { state, error: 'Sudah di puncak jenjang ini' };
  if (!check.ok) {
    return { state, error: `Belum memenuhi syarat naik pangkat: ${check.missing.join(' · ')}.` };
  }
  const nextIdx = state.career.bureaucracyRankIndex + 1;
  const perf = state.career.jobPerformance ?? 48;

  // Lulus pendidikan Taruna Akmil/AAL/AAU/Akpol otomatis meraih gelar sarjana terapan (bila belum punya gelar)
  let nextEdu = state.education;
  let academyLog = '';
  const isAcademyGrad =
    nextIdx === 1 &&
    (trackId === 'tni_ad_akmil' ||
      trackId === 'tni_al_aal' ||
      trackId === 'tni_au_aau' ||
      trackId === 'polri_akpol' ||
      trackId === 'tni_akmil');
  if (isAcademyGrad && !state.education.graduatedUniversity) {
    const suffix = trackId === 'polri_akpol' ? 'S.Tr.K.' : 'S.Tr.(Han).';
    const wasInUni = state.education.currentLevel === 'Universitas';
    nextEdu = {
      ...state.education,
      currentLevel: wasInUni ? 'selesai' : state.education.currentLevel,
      yearsInLevel: wasInUni ? 0 : state.education.yearsInLevel,
      enrolledYear: wasInUni ? undefined : state.education.enrolledYear,
      tuitionFundedByParents: wasInUni ? false : state.education.tuitionFundedByParents,
      parentTuitionContribution: wasInUni ? 0 : state.education.parentTuitionContribution,
      scholarshipApplied: wasInUni ? false : state.education.scholarshipApplied,
      tuitionUnpaid: wasInUni ? false : state.education.tuitionUnpaid,
      tuitionOwed: wasInUni ? 0 : state.education.tuitionOwed,
      graduatedUniversity: true,
      completedLevels: Array.from(new Set([...state.education.completedLevels, 'Universitas'])),
      degreeSuffix: appendDegreeSuffix(state.education.degreeSuffix, suffix),
      degreeHistory: Array.from(new Set([...(state.education.degreeHistory ?? []), `Sarjana (S1) Terapan ${trackId === 'polri_akpol' ? 'Kepolisian' : 'Pertahanan'} · ${suffix}`])),
      highestDegree: `Sarjana (S1) Terapan ${trackId === 'polri_akpol' ? 'Kepolisian' : 'Pertahanan'} · ${suffix}`,
    };
    academyLog = ` Resmi dilantik sebagai Perwira & meraih gelar Sarjana (S1) Terapan (${suffix}).`;
  }

  return {
    state: {
      ...state,
      education: nextEdu,
      stats: applyStatDelta(state.stats, { jaringan: 2, popularitas: 2 }),
      career: {
        ...state.career,
        bureaucracyRankIndex: nextIdx,
        workTitle: track.ranks[nextIdx],
        workSalary: track.salaries[nextIdx],
        rankYears: 0,
        lastPromotionYear: state.year,
        jobSatisfaction: clamp((state.career.jobSatisfaction ?? 58) + 6, 0, 100),
        jobPerformance: clamp(perf - 10, 45, 100),
        workStress: clamp((state.career.workStress ?? 22) + 8, 0, 100),
        agencyReputation: clamp((state.career.agencyReputation ?? 48) + 4, 0, 100),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Naik pangkat menjadi ${track.ranks[nextIdx]} di ${track.labelId}!${academyLog}`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function resignFromBureaucracy(state: GameState): GameState {
  const prevTitle = state.career.workTitle;
  const trackId = state.career.bureaucracyTrack;
  const track = trackId ? BUREAUCRACY_TRACKS[trackId] : null;
  const trackLabel = track ? track.labelId : prevTitle;
  const yearsServed = state.career.tenureYears ?? state.career.yearsInJob ?? 0;
  const nextHistory = appendServiceHistoryEntry(state, 'mengundurkan_diri', 'Mengakhiri dinas aktif');
  const lastEntry = nextHistory[nextHistory.length - 1];
  const displayWorkTitle =
    lastEntry?.retiredTitle ||
    (track ? `Mantan ${track.labelId} (${prevTitle.split('—')[0].trim()})` : 'Mengundurkan Diri');
  const logText = lastEntry?.retiredTitle
    ? `Resmi purna tugas dari ${trackLabel} setelah ${yearsServed} thn mengabdi (${prevTitle}). Status: ${lastEntry.retiredTitle}.`
    : `Resmi mengundurkan diri dari ${trackLabel} (${prevTitle}) setelah ${yearsServed} thn mengabdi. Riwayat pengabdian tercatat.`;
  return {
    ...state,
    career: {
      ...state.career,
      workPath: 'none',
      workTitle: displayWorkTitle,
      workSalary: 0,
      bureaucracyTrack: null,
      bureaucracyRankIndex: 0,
      commandAssignment: undefined,
      commandScope: undefined,
      mustResignToRun: false,
      resignedFromRestrictedRole: true,
      tenureYears: 0,
      rankYears: 0,
      jobStartYear: undefined,
      lastPromotionYear: undefined,
      workStress: 0,
      serviceHistory: nextHistory,
    },
    log: [
      ...state.log,
      {
        year: state.year,
        age: state.age,
        text: logText,
        type: 'milestone',
      },
    ],
  };
}

export interface AsnTransferStatus {
  isPns: boolean;
  canUseMutasi: boolean;
  minTenure: number;
  currentTenure: number;
  minSkp: number;
  currentSkp: number;
  minIntegrity: number;
  currentIntegrity: number;
  eligible: boolean;
  reason: string;
  legalNote: string;
}

export function getAsnTransferStatus(state: GameState): AsnTransferStatus {
  const tid = state.career.bureaucracyTrack;
  const minTenure = 5;
  const minSkp = 70;
  const minIntegrity = 40;
  const currentTenure = state.career.tenureYears ?? state.career.yearsInJob ?? 0;
  const currentSkp = state.career.jobPerformance ?? 66;
  const currentIntegrity = state.stats.integritas;

  if (!tid) {
    return {
      isPns: false,
      canUseMutasi: false,
      minTenure,
      currentTenure,
      minSkp,
      currentSkp,
      minIntegrity,
      currentIntegrity,
      eligible: false,
      reason: 'Belum terdaftar di instansi ASN.',
      legalNote: 'Mutasi antar-instansi berlaku khusus PNS aktif sesuai UU No. 20/2023.',
    };
  }
  const isPns = PNS_TRANSFERABLE_TRACKS.includes(tid);
  if (!isPns) {
    const tr = BUREAUCRACY_TRACKS[tid];
    let legalNote =
      'Lembaga independen, yudikatif, dan intelijen tidak memakai jalur mutasi PNS reguler. Untuk pindah jalur harus mengundurkan diri atau selesai masa tugas.';
    if (tid === 'asn_pppk') {
      legalNote =
        'Sesuai UU No. 20/2023, PPPK tidak mengenal mutasi antar-instansi. Untuk pindah instansi wajib mengundurkan diri lalu melamar ulang.';
    } else if (tr.group === 'tni_polri') {
      legalNote =
        'TNI & Polri tidak memakai sistem mutasi ASN/BKN. Alih tugas lintas matra hanya lewat kebijakan pimpinan atau pengunduran diri/pensiun dini.';
    } else if (tr.group === 'bumn') {
      legalNote =
        'BUMN bukan ASN. Perpindahan antar-perusahaan dilakukan melalui rekrutmen profesional (pro-hire) atau pengunduran diri.';
    }
    return {
      isPns: false,
      canUseMutasi: false,
      minTenure,
      currentTenure,
      minSkp,
      currentSkp,
      minIntegrity,
      currentIntegrity,
      eligible: false,
      reason: 'Jalur ini tidak memiliki mutasi SIASN/BKN.',
      legalNote,
    };
  }

  const missing: string[] = [];
  if (currentTenure < minTenure) missing.push(`Masa pengabdian min. ${minTenure} thn (${currentTenure}/${minTenure})`);
  if (currentSkp < minSkp) missing.push(`SKP min. "Baik" ≥${minSkp} (${currentSkp})`);
  if (currentIntegrity < minIntegrity) missing.push(`Integritas bersih ≥${minIntegrity} (${currentIntegrity})`);

  return {
    isPns: true,
    canUseMutasi: true,
    minTenure,
    currentTenure,
    minSkp,
    currentSkp,
    minIntegrity,
    currentIntegrity,
    eligible: missing.length === 0,
    reason: missing.length === 0 ? 'Memenuhi syarat usulan Pertek BKN / SIASN.' : missing.join(' · '),
    legalNote:
      'Sesuai UU No. 20/2023 & aturan BKN: mutasi PNS antar-instansi mensyaratkan masa pengabdian min. 5 thn, SKP "Baik" (≥70), bebas hukuman disiplin, serta persetujuan PPK asal & tujuan.',
  };
}

export function transferAsnAgency(
  state: GameState,
  targetTrackId: BureaucracyTrackId,
): { state: GameState; error?: string } {
  const status = getAsnTransferStatus(state);
  if (!status.isPns) return { state, error: status.legalNote };
  if (!status.eligible) return { state, error: `Belum memenuhi syarat mutasi: ${status.reason}` };
  if (targetTrackId === state.career.bureaucracyTrack) {
    return { state, error: 'Anda sudah bertugas di instansi tersebut.' };
  }
  if (!PNS_TRANSFERABLE_TRACKS.includes(targetTrackId)) {
    return { state, error: 'Instansi tujuan bukan jalur mutasi PNS reguler.' };
  }
  const elig = checkBureaucracyEligibility(state, targetTrackId);
  if (!elig.ok) {
    return { state, error: `Belum memenuhi syarat instansi tujuan: ${elig.reasons.join(' · ')}` };
  }
  const target = BUREAUCRACY_TRACKS[targetTrackId];
  const prevLabel = state.career.bureaucracyTrack
    ? BUREAUCRACY_TRACKS[state.career.bureaucracyTrack].labelId
    : 'instansi lama';
  const nextRankIdx = Math.max(0, Math.min(state.career.bureaucracyRankIndex, target.ranks.length - 1));
  const nextHistory = appendServiceHistoryEntry(state, 'mutasi', `Mutasi ke ${target.labelId}`);
  return {
    state: {
      ...state,
      stats: applyStatDelta(state.stats, { jaringan: 2 }),
      career: {
        ...state.career,
        bureaucracyTrack: targetTrackId,
        bureaucracyRankIndex: nextRankIdx,
        workTitle: target.ranks[nextRankIdx],
        workSalary: target.salaries[nextRankIdx],
        tenureYears: 0,
        rankYears: 0,
        jobStartYear: state.year,
        lastPromotionYear: state.year,
        jobSatisfaction: clamp((state.career.jobSatisfaction ?? 58) + 6, 0, 100),
        workStress: clamp((state.career.workStress ?? 25) - 6, 10, 100),
        agencyReputation: 54,
        serviceHistory: nextHistory,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Pertek BKN & SK Mutasi terbit! Resmi pindah instansi ASN dari ${prevLabel} ke ${target.labelId} (${target.ranks[nextRankIdx]}).`,
          type: 'milestone',
        },
      ],
    },
  };
}

export const BUMN_CLUSTER_TRACKS: BureaucracyTrackId[] = [
  'bumn_bank',
  'bumn_energi',
  'bumn_telko',
  'bumn_infra',
  'bumn_industri',
  'bumn_pangan',
  'bumn_wisata',
];

export interface CommandOffer {
  title: string;
  scope: string;
  tier: number;
  salaryBonus: number;
  reqRankIdx: number;
  reqPerf: number;
  reqNet: number;
}

export function getCommandOffer(state: GameState): CommandOffer | null {
  const tid = state.career.bureaucracyTrack;
  if (!tid) return null;
  const rankIdx = state.career.bureaucracyRankIndex;
  const perf = state.career.jobPerformance ?? 66;
  const net = state.stats.jaringan;
  const regency = state.regencyName || 'Kota/Kabupaten';
  const province = state.provinceName || 'Provinsi';

  const ladderByTrack = (): CommandOffer[] => {
    if (tid === 'polri_akpol' || tid === 'polri_bintara') {
      return [
        { title: `Kapolsek ${regency}`, scope: 'Kecamatan', tier: 1, salaryBonus: 12, reqRankIdx: 1, reqPerf: 68, reqNet: 32 },
        { title: `Kapolres ${regency}`, scope: 'Kabupaten / Kota', tier: 2, salaryBonus: 28, reqRankIdx: 2, reqPerf: 72, reqNet: 45 },
        { title: `Kapolda ${province}`, scope: 'Provinsi', tier: 3, salaryBonus: 55, reqRankIdx: 3, reqPerf: 76, reqNet: 60 },
        { title: 'Kapolri', scope: 'Nasional', tier: 4, salaryBonus: 95, reqRankIdx: 4, reqPerf: 80, reqNet: 72 },
      ];
    }
    if (tid === 'tni_ad_akmil' || tid === 'tni_ad_bintara' || tid === 'tni_akmil' || tid === 'tni_bintara' || tid === 'tni_polri') {
      return [
        { title: `Danramil ${regency}`, scope: 'Kecamatan', tier: 1, salaryBonus: 12, reqRankIdx: 1, reqPerf: 68, reqNet: 32 },
        { title: `Dandim ${regency}`, scope: 'Kabupaten / Kota', tier: 2, salaryBonus: 28, reqRankIdx: 2, reqPerf: 72, reqNet: 45 },
        { title: `Pangdam ${province}`, scope: 'Provinsi / Kodam', tier: 3, salaryBonus: 55, reqRankIdx: 3, reqPerf: 76, reqNet: 60 },
        { title: 'KSAD / Panglima TNI', scope: 'Nasional', tier: 4, salaryBonus: 95, reqRankIdx: 4, reqPerf: 80, reqNet: 72 },
      ];
    }
    if (tid === 'tni_al_aal' || tid === 'tni_al_bintara') {
      return [
        { title: `Danlanal ${regency}`, scope: 'Kota / Pelabuhan', tier: 2, salaryBonus: 26, reqRankIdx: 2, reqPerf: 72, reqNet: 45 },
        { title: `Pangkoarmada (${province})`, scope: 'Wilayah Maritim', tier: 3, salaryBonus: 55, reqRankIdx: 3, reqPerf: 76, reqNet: 60 },
        { title: 'KSAL / Panglima TNI', scope: 'Nasional', tier: 4, salaryBonus: 95, reqRankIdx: 4, reqPerf: 80, reqNet: 72 },
      ];
    }
    if (tid === 'tni_au_aau' || tid === 'tni_au_bintara') {
      return [
        { title: `Danlanud ${regency}`, scope: 'Kota / Lanud', tier: 2, salaryBonus: 26, reqRankIdx: 2, reqPerf: 72, reqNet: 45 },
        { title: `Pangkoopsud (${province})`, scope: 'Wilayah Udara', tier: 3, salaryBonus: 55, reqRankIdx: 3, reqPerf: 76, reqNet: 60 },
        { title: 'KSAU / Panglima TNI', scope: 'Nasional', tier: 4, salaryBonus: 95, reqRankIdx: 4, reqPerf: 80, reqNet: 72 },
      ];
    }
    if (tid === 'kejaksaan') {
      return [
        { title: `Kajari ${regency}`, scope: 'Kabupaten / Kota', tier: 2, salaryBonus: 26, reqRankIdx: 2, reqPerf: 72, reqNet: 45 },
        { title: `Kajati ${province}`, scope: 'Provinsi', tier: 3, salaryBonus: 52, reqRankIdx: 3, reqPerf: 76, reqNet: 60 },
        { title: 'Jaksa Agung RI', scope: 'Nasional', tier: 4, salaryBonus: 90, reqRankIdx: 4, reqPerf: 80, reqNet: 72 },
      ];
    }
    if (tid === 'bin') {
      return [
        { title: `Kepala BINDA ${province}`, scope: 'Provinsi', tier: 2, salaryBonus: 32, reqRankIdx: 2, reqPerf: 72, reqNet: 45 },
        { title: 'Deputi BIN', scope: 'Nasional', tier: 3, salaryBonus: 55, reqRankIdx: 3, reqPerf: 76, reqNet: 60 },
        { title: 'Kepala BIN', scope: 'Nasional (Setingkat Menteri)', tier: 4, salaryBonus: 95, reqRankIdx: 4, reqPerf: 80, reqNet: 72 },
      ];
    }
    if (tid === 'bpk' || tid === 'kpk' || tid === 'bawaslu' || tid === 'ombudsman') {
      return [
        { title: `Kepala Perwakilan ${province}`, scope: 'Provinsi', tier: 2, salaryBonus: 28, reqRankIdx: 2, reqPerf: 72, reqNet: 45 },
        { title: 'Pimpinan / Komisioner Nasional', scope: 'Nasional', tier: 3, salaryBonus: 65, reqRankIdx: 3, reqPerf: 78, reqNet: 65 },
      ];
    }
    if (tid === 'mahkamah_agung' || tid === 'mahkamah_konstitusi' || tid === 'komisi_yudisial' || tid === 'yudikatif') {
      return [
        { title: `Hakim / Pejabat Tinggi ${province}`, scope: 'Provinsi', tier: 2, salaryBonus: 30, reqRankIdx: 2, reqPerf: 72, reqNet: 45 },
        { title: 'Hakim Agung / Hakim Konstitusi', scope: 'Nasional', tier: 3, salaryBonus: 72, reqRankIdx: 3, reqPerf: 78, reqNet: 65 },
      ];
    }
    if (PNS_TRANSFERABLE_TRACKS.includes(tid)) {
      return [
        { title: `Kepala Dinas / KPP ${regency}`, scope: 'Kabupaten / Kota', tier: 2, salaryBonus: 24, reqRankIdx: 2, reqPerf: 72, reqNet: 45 },
        { title: `Sekda / Kepala Kanwil ${province}`, scope: 'Provinsi', tier: 3, salaryBonus: 48, reqRankIdx: 3, reqPerf: 76, reqNet: 58 },
        { title: tid === 'asn_diplomat' ? 'Duta Besar LBBP' : 'Sekjen / Dirjen K/L', scope: 'Nasional', tier: 4, salaryBonus: 82, reqRankIdx: 4, reqPerf: 80, reqNet: 70 },
      ];
    }
    if (BUMN_CLUSTER_TRACKS.includes(tid) || tid === 'bumn') {
      return [
        { title: `GM Regional ${province}`, scope: 'Provinsi / Regional', tier: 2, salaryBonus: 45, reqRankIdx: 2, reqPerf: 72, reqNet: 45 },
        { title: 'Direktur / Dirut BUMN', scope: 'Nasional', tier: 3, salaryBonus: 110, reqRankIdx: 3, reqPerf: 78, reqNet: 65 },
      ];
    }
    return [];
  };

  const ladder = ladderByTrack();
  const currentTitle = state.career.commandAssignment;
  const currentTier = ladder.find((l) => l.title === currentTitle)?.tier ?? 0;
  const tenure = state.career.tenureYears ?? state.career.yearsInJob ?? 0;
  const minTenureByTier: Record<number, number> = { 1: 5, 2: 10, 3: 16, 4: 22 };

  const eligible = ladder.filter(
    (l) =>
      l.tier > currentTier &&
      rankIdx >= l.reqRankIdx &&
      perf >= l.reqPerf &&
      net >= l.reqNet &&
      tenure >= (minTenureByTier[l.tier] ?? 5),
  );
  if (eligible.length === 0) return null;
  return eligible[eligible.length - 1];
}

export function acceptCommandOffer(state: GameState): { state: GameState; error?: string } {
  const offer = getCommandOffer(state);
  if (!offer) return { state, error: 'Belum ada penawaran jabatan baru yang memenuhi syarat.' };
  const track = state.career.bureaucracyTrack ? BUREAUCRACY_TRACKS[state.career.bureaucracyTrack] : null;
  const baseSalary = track ? track.salaries[state.career.bureaucracyRankIndex] : state.career.workSalary;
  return {
    state: {
      ...state,
      stats: applyStatDelta(state.stats, { jaringan: 4, popularitas: 5, integritas: 1 }),
      career: {
        ...state.career,
        commandAssignment: offer.title,
        commandScope: offer.scope,
        workTitle: offer.title,
        workSalary: baseSalary + offer.salaryBonus,
        jobSatisfaction: clamp((state.career.jobSatisfaction ?? 58) + 6, 0, 100),
        agencyReputation: clamp((state.career.agencyReputation ?? 48) + 5, 0, 100),
        workStress: clamp((state.career.workStress ?? 22) + 8, 0, 100),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Resmi dilantik sebagai ${offer.title} (${offer.scope})! Tunjangan jabatan +Rp ${offer.salaryBonus} jt/thn.`,
          type: 'milestone',
        },
      ],
    },
  };
}

export interface CabinetOffer {
  ministryTitle: string;
  sourceLabel: string;
  reqRankIdx: number;
  reqPerf: number;
  reqIntegrity: number;
  reqNet: number;
  eligible: boolean;
  missing: string[];
}

export function getCabinetOffer(state: GameState): CabinetOffer | null {
  const tid = state.career.bureaucracyTrack;
  if (!tid) return null;
  if (state.career.politicalLevel >= 6 || state.career.ministerialTitle) return null;

  const portfolioMap: Partial<Record<BureaucracyTrackId, string>> = {
    bin: 'Kepala BIN / Menko Polkam',
    kpk: 'Menteri PANRB',
    bpk: 'Menteri Keuangan / PPN',
    bawaslu: 'Menteri Dalam Negeri',
    ombudsman: 'Menteri PANRB',
    kejaksaan: 'Jaksa Agung / Menko Kumham',
    mahkamah_agung: 'Menteri Hukum',
    mahkamah_konstitusi: 'Menko Hukum & HAM',
    komisi_yudisial: 'Menteri Hukum',
    tni_ad_akmil: 'Menteri Pertahanan',
    tni_al_aal: 'Menteri Pertahanan',
    tni_au_aau: 'Menteri Pertahanan',
    polri_akpol: 'Menko Polkam / Mendagri',
    asn_kemenkeu: 'Menteri Keuangan',
    asn_diplomat: 'Menteri Luar Negeri',
    asn_guru_nakes: 'Menteri Kesehatan / Mendikdasmen',
    pns_daerah: 'Menteri Dalam Negeri',
    asn_kementerian: 'Menteri Sekretaris Negara',
    bumn_bank: 'Menteri BUMN / Menko Ekonomi',
    bumn_energi: 'Menteri ESDM',
    bumn_telko: 'Menteri Komunikasi & Digital',
    bumn_infra: 'Menteri Pekerjaan Umum',
    bumn_industri: 'Menteri Perindustrian',
    bumn_pangan: 'Menteri Pertanian / Pangan',
    bumn_wisata: 'Menteri Pariwisata',
  };

  const ministryTitle = portfolioMap[tid] ?? 'Menteri Koordinator / Teknokrat';
  const reqRankIdx = 2;
  const reqPerf = 78;
  const reqIntegrity = 62;
  const reqNet = 58;
  const reqTenure = 12;
  const reqAge = 36;

  const perf = state.career.jobPerformance ?? 48;
  const tenure = state.career.tenureYears ?? state.career.yearsInJob ?? 0;
  const missing: string[] = [];
  if (state.career.bureaucracyRankIndex < reqRankIdx) missing.push(`Jenjang min. tingkat ${reqRankIdx + 1}`);
  if (tenure < reqTenure) missing.push(`Pengabdian ${tenure}/${reqTenure} thn`);
  if (state.age < reqAge) missing.push(`Usia ${state.age}/${reqAge} thn`);
  if (perf < reqPerf) missing.push(`Kinerja/SKP ≥${reqPerf}`);
  if (state.stats.integritas < reqIntegrity) missing.push(`Integritas ≥${reqIntegrity}`);
  if (state.stats.jaringan < reqNet) missing.push(`Jaringan ≥${reqNet}`);

  return {
    ministryTitle,
    sourceLabel: BUREAUCRACY_TRACKS[tid].labelId,
    reqRankIdx,
    reqPerf,
    reqIntegrity,
    reqNet,
    eligible: missing.length === 0,
    missing,
  };
}

export function acceptCabinetOffer(state: GameState): { state: GameState; error?: string } {
  const offer = getCabinetOffer(state);
  if (!offer) return { state, error: 'Tidak ada tawaran kursi Menteri saat ini.' };
  if (!offer.eligible) {
    return { state, error: `Belum memenuhi syarat ditarik jadi Menteri: ${offer.missing.join(' · ')}.` };
  }
  const nextHistory = appendServiceHistoryEntry(state, 'promosi_kabinet', `Dilantik sebagai ${offer.ministryTitle}`);
  return {
    state: {
      ...state,
      stats: applyStatDelta(state.stats, { popularitas: 12, jaringan: 8, karisma: 3 }),
      career: {
        ...state.career,
        workPath: 'none',
        workTitle: offer.ministryTitle,
        workSalary: 0,
        bureaucracyTrack: null,
        bureaucracyRankIndex: 0,
        commandAssignment: undefined,
        commandScope: undefined,
        mustResignToRun: false,
        resignedFromRestrictedRole: true,
        tenureYears: 0,
        rankYears: 0,
        jobStartYear: state.year,
        ministerialTitle: offer.ministryTitle,
        ministerialPerformance: 65,
        politicalLevel: Math.max(state.career.politicalLevel, 8),
        politicalTitle: 'Menteri',
        politicalSalary: Math.max(state.career.politicalSalary, POLITICAL_LADDER[8].salary),
        termStart: state.year,
        termEnd: Math.max(state.year + 1, ensurePresidencyMeta(state).currentTermEnd),
        jobSatisfaction: 72,
        workStress: 48,
        agencyReputation: 70,
        serviceHistory: nextHistory,
        politicalHistory: pushPoliticalHistory(state.career.politicalHistory, {
          year: state.year,
          age: state.age,
          kind: 'dilantik_menteri',
          title: `Dilantik sebagai ${offer.ministryTitle}`,
          detail: `Ditarik dari ${offer.sourceLabel} masuk kabinet.`,
          officeLevel: 8,
          partyId: state.career.partyId,
        }),
      },
      actionRecords: [
        ...state.actionRecords,
        { year: state.year, age: state.age, type: 'promotion', officeLevel: 8 },
      ],
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Dipanggil ke Istana! Ditarik dari ${offer.sourceLabel} dan resmi dilantik menjadi ${offer.ministryTitle}.`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function transferBumnCluster(
  state: GameState,
  targetTrackId: BureaucracyTrackId,
): { state: GameState; error?: string } {
  const tid = state.career.bureaucracyTrack;
  if (!tid || (!BUMN_CLUSTER_TRACKS.includes(tid) && tid !== 'bumn')) {
    return { state, error: 'Rotasi klaster BUMN khusus pegawai BUMN aktif.' };
  }
  if (!BUMN_CLUSTER_TRACKS.includes(targetTrackId) || targetTrackId === tid) {
    return { state, error: 'Pilih klaster BUMN tujuan yang berbeda.' };
  }
  const tenure = state.career.tenureYears ?? state.career.yearsInJob ?? 0;
  const perf = state.career.jobPerformance ?? 66;
  if (tenure < 2) return { state, error: `Masa kerja min. 2 thn untuk rotasi/pro-hire (${tenure}/2 thn).` };
  if (perf < 70) return { state, error: `Kinerja minimal 70 (saat ini ${perf}).` };
  if (state.stats.jaringan < 40) return { state, error: 'Memerlukan Jaringan minimal 40.' };

  const target = BUREAUCRACY_TRACKS[targetTrackId];
  const prevLabel = BUREAUCRACY_TRACKS[tid].labelId;
  const nextRankIdx = Math.max(0, Math.min(state.career.bureaucracyRankIndex, target.ranks.length - 1));
  const nextHistory = appendServiceHistoryEntry(state, 'mutasi', `Rotasi klaster ke ${target.labelId}`);
  return {
    state: {
      ...state,
      stats: applyStatDelta(state.stats, { jaringan: 2 }),
      career: {
        ...state.career,
        bureaucracyTrack: targetTrackId,
        bureaucracyRankIndex: nextRankIdx,
        workTitle: target.ranks[nextRankIdx],
        workSalary: Math.round(target.salaries[nextRankIdx] * 1.05),
        tenureYears: 0,
        rankYears: 0,
        jobStartYear: state.year,
        lastPromotionYear: state.year,
        commandAssignment: undefined,
        commandScope: undefined,
        jobSatisfaction: clamp((state.career.jobSatisfaction ?? 58) + 6, 0, 100),
        workStress: clamp((state.career.workStress ?? 22) - 4, 10, 100),
        serviceHistory: nextHistory,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Rotasi / pro-hire BUMN berhasil! Pindah dari ${prevLabel} ke ${target.labelId} (${target.ranks[nextRankIdx]}).`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function resignForPolitics(state: GameState): GameState {
  const prevTitle = state.career.workTitle;
  const track = state.career.bureaucracyTrack ? BUREAUCRACY_TRACKS[state.career.bureaucracyTrack] : null;
  const trackLabel = track ? track.labelId : prevTitle;
  const yearsServed = state.career.tenureYears ?? state.career.yearsInJob ?? 0;
  const nextHistory = appendServiceHistoryEntry(state, 'mengundurkan_diri', 'Mundur untuk maju pemilu/politik');
  const lastEntry = nextHistory[nextHistory.length - 1];
  const displayWorkTitle =
    lastEntry?.retiredTitle ||
    (track ? `Mantan ${track.labelId} (${prevTitle.split('—')[0].trim()})` : 'Mengundurkan Diri');
  return {
    ...state,
    career: {
      ...state.career,
      workPath: 'none',
      workTitle: displayWorkTitle,
      workSalary: 0,
      bureaucracyTrack: null,
      bureaucracyRankIndex: 0,
      commandAssignment: undefined,
      commandScope: undefined,
      mustResignToRun: false,
      resignedFromRestrictedRole: true,
      tenureYears: 0,
      rankYears: 0,
      jobStartYear: undefined,
      lastPromotionYear: undefined,
      workStress: 0,
      serviceHistory: nextHistory,
      politicalHistory: pushPoliticalHistory(state.career.politicalHistory, {
        year: state.year,
        age: state.age,
        kind: 'mundur_politik',
        title: `Mundur dari ${trackLabel} untuk Politik`,
        detail: `Mengakhiri dinas (${prevTitle}, ${yearsServed} thn) demi syarat maju pemilu.`,
        partyId: state.career.partyId,
      }),
    },
    log: [
      ...state.log,
      {
        year: state.year,
        age: state.age,
        text: lastEntry?.retiredTitle
          ? `Resmi pensiun/mundur dari ${trackLabel} (${prevTitle}, ${yearsServed} thn) sebagai ${lastEntry.retiredTitle} untuk memenuhi syarat maju pemilu.`
          : `Resmi mengundurkan diri dari ${trackLabel} (${prevTitle}, ${yearsServed} thn) untuk memenuhi syarat maju pemilu/jabatan sipil.`,
        type: 'milestone',
      },
    ],
  };
}

export function startBusiness(state: GameState, tier: BusinessTier, typeLabel: string, useLoan: boolean): { state: GameState; error?: string } {
  if (state.age < 18) return { state, error: 'Membuka usaha dibuka mulai usia 18 tahun.' };
  const cfg = BUSINESS_CATALOG[tier];
  const tierCfg = BUSINESS_TIER_CONFIG[tier];
  if (!useLoan && state.cash < cfg.capital) return { state, error: `Kas tidak cukup (butuh Rp ${cfg.capital} juta)` };
  const uid = `biz_${Date.now()}`;
  const nextDebts = useLoan
    ? [...state.debts, { uid: `debt_${Date.now()}`, type: 'usaha' as const, label: `Pinjaman Usaha ${typeLabel}`, remainingPrincipal: Math.round(cfg.capital * 1.2), annualPayment: Math.round(cfg.capital * 0.28), yearsLeft: 5, interestRate: 0.16 }]
    : state.debts;
  return {
    state: {
      ...state,
      cash: useLoan ? state.cash : state.cash - cfg.capital,
      debts: nextDebts,
      businesses: [
        ...state.businesses,
        {
          uid,
          name: typeLabel,
          tier,
          categoryLabel: cfg.labelId,
          capital: cfg.capital,
          annualProfit: cfg.baseProfit,
          riskLevel: cfg.risk,
          legalForm: 'umkm',
          nibRegistered: false,
          subsidiaryCount: 1,
          employees: tierCfg.startEmployees,
          reputation: 64,
          morale: 74,
          compliance: 62,
          branchCount: 1,
        },
      ],
      log: [...state.log, { year: state.year, age: state.age, text: `Membuka usaha ${cfg.labelId}: ${typeLabel} (${tierCfg.startEmployees} karyawan).`, type: 'good' }],
    },
  };
}

function splitLegalPrefix(rawName: string): { prefix: string; suffix: string; core: string } {
  let core = rawName.trim();
  let prefix = '';
  let suffix = '';
  const pMatch = core.match(/^(PT|CV)\s+/i);
  if (pMatch) {
    prefix = pMatch[0];
    core = core.slice(prefix.length);
  }
  const sMatch = core.match(/\s+\(Perorangan\)$/i);
  if (sMatch) {
    suffix = sMatch[0];
    core = core.slice(0, core.length - suffix.length);
  }
  return { prefix, suffix, core: core.trim() };
}

export function getBusinessUpgradeInfo(biz: OwnedBusiness): {
  nextTier: Exclude<BusinessTier, 'kecil' | 'digital'>;
  nextName: string;
  cost: number;
  minEmployees: number;
  targetBaseProfit: number;
} | null {
  const tierCfg = BUSINESS_TIER_CONFIG[biz.tier];
  if (!tierCfg.nextTier || biz.legalForm === 'holding') return null;
  const nextTier = tierCfg.nextTier;
  const { prefix, suffix, core } = splitLegalPrefix(biz.name);
  const mappedNext = BUSINESS_UPGRADE_CHAINS[core];
  const fallbackNext =
    nextTier === 'besar' ? `Korporasi ${core}` : `Usaha Menengah ${core}`;
  const nextCore = mappedNext ?? fallbackNext;
  const nextName = `${prefix}${nextCore}${suffix}`;
  const legalMult = BUSINESS_LEGAL_FORMS[biz.legalForm ?? 'umkm'].profitMult;
  return {
    nextTier,
    nextName,
    cost: tierCfg.upgradeCost,
    minEmployees: BUSINESS_TIER_CONFIG[nextTier].startEmployees,
    targetBaseProfit: Math.round(BUSINESS_CATALOG[nextTier].baseProfit * legalMult),
  };
}

export function hireBusinessEmployees(
  state: GameState,
  uid: string,
  count: number,
): { state: GameState; error?: string } {
  const biz = state.businesses.find((b) => b.uid === uid);
  if (!biz) return { state, error: 'Usaha tidak ditemukan.' };
  const tierCfg = BUSINESS_TIER_CONFIG[biz.tier];
  const currentEmp = biz.employees ?? tierCfg.startEmployees;
  const spaceLeft = tierCfg.maxEmployees - currentEmp;
  if (spaceLeft <= 0) {
    return {
      state,
      error: `Kapasitas karyawan ${BUSINESS_CATALOG[biz.tier].labelId} penuh (maks ${tierCfg.maxEmployees}). Upgrade skala usaha untuk menampung lebih banyak karyawan!`,
    };
  }
  const actualCount = Math.min(count, spaceLeft);
  const totalCost = actualCount * tierCfg.hireCost;
  if (state.cash < totalCost) {
    return { state, error: `Kas tidak cukup untuk merekrut ${actualCount} karyawan (butuh Rp ${totalCost} jt).` };
  }
  const profitAdd = actualCount * tierCfg.profitPerEmployee;
  return {
    state: {
      ...state,
      cash: state.cash - totalCost,
      stats: applyStatDelta(state.stats, { jaringan: actualCount >= 5 ? 1 : 0 }),
      businesses: state.businesses.map((b) =>
        b.uid === uid
          ? {
              ...b,
              employees: currentEmp + actualCount,
              annualProfit: b.annualProfit + profitAdd,
              riskLevel: Math.max(0.03, Math.round((b.riskLevel - 0.004 * actualCount) * 1000) / 1000),
            }
          : b,
      ),
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Merekrut ${actualCount} karyawan untuk ${biz.name} (laba +Rp ${profitAdd} jt/thn).`,
          type: 'good',
        },
      ],
    },
  };
}

export function fireBusinessEmployees(
  state: GameState,
  uid: string,
  count: number,
): { state: GameState; error?: string } {
  const biz = state.businesses.find((b) => b.uid === uid);
  if (!biz) return { state, error: 'Usaha tidak ditemukan.' };
  const tierCfg = BUSINESS_TIER_CONFIG[biz.tier];
  const currentEmp = biz.employees ?? tierCfg.startEmployees;
  if (currentEmp <= 1) {
    return { state, error: 'Minimal 1 orang (pengelola) harus tetap bertugas di usaha.' };
  }
  const actualDrop = Math.min(count, currentEmp - 1);
  const profitDrop = actualDrop * tierCfg.profitPerEmployee;
  return {
    state: {
      ...state,
      businesses: state.businesses.map((b) =>
        b.uid === uid
          ? {
              ...b,
              employees: currentEmp - actualDrop,
              annualProfit: Math.max(5, b.annualProfit - profitDrop),
            }
          : b,
      ),
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Mengurangi ${actualDrop} karyawan di ${biz.name} (penyesuaian operasional).`,
          type: 'warn',
        },
      ],
    },
  };
}

export function manageBusiness(
  state: GameState,
  uid: string,
  action: 'promosi' | 'efisiensi' | 'kualitas',
): { state: GameState; error?: string; summary?: string } {
  const biz = state.businesses.find((b) => b.uid === uid);
  if (!biz) return { state, error: 'Usaha tidak ditemukan.' };
  if (biz.managedYear === state.year) {
    return { state, error: `${biz.name} sudah kamu kelola tahun ini. Lanjut +1 THN untuk kelola lagi.` };
  }
  const tierCfg = BUSINESS_TIER_CONFIG[biz.tier];

  let cost = 0;
  let nextProfit = biz.annualProfit;
  let nextRisk = biz.riskLevel;
  let statDelta: Partial<Stats> = {};
  let ecoDelta = 0;
  let summary = '';

  if (action === 'promosi') {
    cost = tierCfg.managePromoCost;
    if (state.cash < cost) return { state, error: `Kas tidak cukup untuk promosi (butuh Rp ${cost} jt).` };
    const gain = Math.max(3, Math.round(biz.annualProfit * 0.08));
    nextProfit += gain;
    statDelta = { popularitas: 1 };
    summary = `Promosi ${biz.name} berhasil! Laba +Rp ${gain} jt/thn & Popularitas +1.`;
  } else if (action === 'efisiensi') {
    const gain = Math.max(2, Math.round(biz.annualProfit * 0.04));
    nextProfit += gain;
    nextRisk = Math.max(0.03, Math.round((biz.riskLevel - 0.02) * 1000) / 1000);
    statDelta = { integritas: 1 };
    summary = `Audit & efisiensi ${biz.name} selesai! Laba +Rp ${gain} jt/thn & risiko turun.`;
  } else {
    cost = tierCfg.manageQualityCost;
    if (state.cash < cost) return { state, error: `Kas tidak cukup untuk peningkatan layanan (butuh Rp ${cost} jt).` };
    const gain = Math.max(2, Math.round(biz.annualProfit * 0.06));
    nextProfit += gain;
    ecoDelta = 1;
    statDelta = { karisma: 1, jaringan: 1 };
    summary = `Kualitas layanan ${biz.name} meningkat! Laba +Rp ${gain} jt/thn & Modal Ekon. +1.`;
  }

  return {
    summary,
    state: {
      ...state,
      cash: state.cash - cost,
      modalEkonomi: clamp(state.modalEkonomi + ecoDelta, 0, 100),
      stats: applyStatDelta(state.stats, statDelta),
      businesses: state.businesses.map((b) =>
        b.uid === uid
          ? {
              ...b,
              annualProfit: nextProfit,
              riskLevel: nextRisk,
              managedYear: state.year,
              reputation: clamp(
                (b.reputation ?? 65) + (action === 'promosi' ? 6 : action === 'kualitas' ? 5 : 2),
                0,
                100,
              ),
              morale: clamp(
                (b.morale ?? 70) + (action === 'kualitas' ? 6 : action === 'efisiensi' ? 2 : 3),
                0,
                100,
              ),
              compliance: clamp(
                (b.compliance ?? 62) + (action === 'efisiensi' ? 8 : 1),
                0,
                100,
              ),
            }
          : b,
      ),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
  };
}

export function upgradeBusinessTier(
  state: GameState,
  uid: string,
  useLoan: boolean,
): { state: GameState; error?: string; nextName?: string } {
  const biz = state.businesses.find((b) => b.uid === uid);
  if (!biz) return { state, error: 'Usaha tidak ditemukan.' };
  const info = getBusinessUpgradeInfo(biz);
  if (!info) return { state, error: 'Usaha ini sudah berada di skala tertinggi (Usaha Besar).' };
  if (!useLoan && state.cash < info.cost) {
    return { state, error: `Kas tidak cukup untuk ekspansi ke ${info.nextName} (butuh Rp ${info.cost} jt).` };
  }

  const prevEmp = biz.employees ?? BUSINESS_TIER_CONFIG[biz.tier].startEmployees;
  const nextEmp = Math.max(prevEmp, info.minEmployees);
  const extraEmp = Math.max(0, nextEmp - BUSINESS_TIER_CONFIG[info.nextTier].startEmployees);
  const empBonus = extraEmp * BUSINESS_TIER_CONFIG[info.nextTier].profitPerEmployee;
  const nextProfit = Math.max(biz.annualProfit + Math.round(info.cost * 0.3), info.targetBaseProfit + empBonus);
  const nextCapital = biz.capital + info.cost;
  const nextDebts = useLoan
    ? [
        ...state.debts,
        {
          uid: `debt_upg_${Date.now()}`,
          type: 'usaha' as const,
          label: `Ekspansi ${info.nextName}`,
          remainingPrincipal: Math.round(info.cost * 1.2),
          annualPayment: Math.round(info.cost * 0.28),
          yearsLeft: 5,
          interestRate: 0.16,
        },
      ]
    : state.debts;
  const ecoBonus = info.nextTier === 'besar' ? 4 : 2;
  const popBonus = info.nextTier === 'besar' ? 3 : 1;

  return {
    nextName: info.nextName,
    state: {
      ...state,
      cash: useLoan ? state.cash : state.cash - info.cost,
      debts: nextDebts,
      modalEkonomi: clamp(state.modalEkonomi + ecoBonus, 0, 100),
      stats: applyStatDelta(state.stats, { jaringan: 2, popularitas: popBonus }),
      businesses: state.businesses.map((b) =>
        b.uid === uid
          ? {
              ...b,
              name: info.nextName,
              tier: info.nextTier,
              categoryLabel: BUSINESS_CATALOG[info.nextTier].labelId,
              capital: nextCapital,
              annualProfit: nextProfit,
              employees: nextEmp,
              riskLevel: Math.max(0.05, Math.min(0.28, BUSINESS_CATALOG[info.nextTier].risk)),
            }
          : b,
      ),
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Ekspansi besar! ${biz.name} naik kelas menjadi ${info.nextName} (${BUSINESS_CATALOG[info.nextTier].labelId}, ${nextEmp} karyawan, laba Rp ${nextProfit} jt/thn).`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function upgradeBusinessLegal(
  state: GameState,
  uid: string,
  target: Exclude<BusinessLegalForm, 'umkm' | 'holding'>,
): { state: GameState; error?: string } {
  const biz = state.businesses.find((b) => b.uid === uid);
  if (!biz) return { state, error: 'Usaha tidak ditemukan.' };
  const current = biz.legalForm ?? 'umkm';
  const order: BusinessLegalForm[] = ['umkm', 'pt_perorangan', 'cv', 'pt', 'holding'];
  if (order.indexOf(target) <= order.indexOf(current)) {
    return { state, error: `Usaha ini sudah berstatus ${BUSINESS_LEGAL_FORMS[current].short}.` };
  }
  const cfg = BUSINESS_LEGAL_FORMS[target];
  if (state.cash < cfg.cost) {
    return { state, error: `Kas tidak cukup untuk legalitas ${cfg.short} (butuh Rp ${cfg.cost} jt).` };
  }
  const prevMult = BUSINESS_LEGAL_FORMS[current].profitMult;
  const newProfit = Math.round((biz.annualProfit / prevMult) * cfg.profitMult);
  const cleanedName = biz.name.replace(/^(PT|CV)\s+/i, '').replace(/\s+\(Perorangan\)$/i, '');
  const nextName =
    target === 'pt'
      ? `PT ${cleanedName}`
      : target === 'cv'
        ? `CV ${cleanedName}`
        : `PT ${cleanedName} (Perorangan)`;
  const statBonus =
    target === 'pt'
      ? { jaringan: 2, integritas: 2 }
      : target === 'cv'
        ? { jaringan: 1, integritas: 1 }
        : { integritas: 1 };
  const ecoBonus = target === 'pt' ? 3 : target === 'cv' ? 2 : 1;

  return {
    state: {
      ...state,
      cash: state.cash - cfg.cost,
      modalEkonomi: clamp(state.modalEkonomi + ecoBonus, 0, 100),
      stats: applyStatDelta(state.stats, statBonus),
      businesses: state.businesses.map((b) =>
        b.uid === uid
          ? {
              ...b,
              name: nextName,
              legalForm: target,
              nibRegistered: true,
              capital: b.capital + cfg.cost,
              annualProfit: newProfit,
              riskLevel: Math.max(0.02, Math.min(0.4, Math.round((b.riskLevel + cfg.riskDelta * 0.01) * 1000) / 1000)),
              compliance: clamp((b.compliance ?? 62) + 12, 0, 100),
              reputation: clamp((b.reputation ?? 65) + 5, 0, 100),
            }
          : b,
      ),
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Upgrade badan usaha: ${nextName} (NIB OSS aktif, laba +${Math.round((cfg.profitMult / prevMult - 1) * 100)}%).`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function mergeBusinessesIntoHolding(
  state: GameState,
  selectedUids: string[],
  customName: string,
): { state: GameState; error?: string } {
  const uniqueIds = Array.from(new Set(selectedUids));
  if (uniqueIds.length < 2) {
    return { state, error: 'Pilih minimal 2 usaha untuk disatukan menjadi PT Holding / Grup Usaha.' };
  }
  const picked = state.businesses.filter((b) => uniqueIds.includes(b.uid));
  if (picked.length < 2) {
    return { state, error: 'Usaha yang dipilih tidak valid.' };
  }
  const mergeCost = BUSINESS_LEGAL_FORMS.holding.cost;
  if (state.cash < mergeCost) {
    return { state, error: `Kas tidak cukup untuk akta & penggabungan PT Holding (butuh Rp ${mergeCost} jt).` };
  }
  const totalCapital = picked.reduce((s, b) => s + b.capital, 0) + mergeCost;
  const totalBaseProfit = picked.reduce((s, b) => s + b.annualProfit, 0);
  const holdingUnits: HoldingUnit[] = picked.flatMap((b) =>
    b.legalForm === 'holding' && b.holdingUnits && b.holdingUnits.length > 0
      ? b.holdingUnits.map((u) => ({ ...u }))
      : [
          {
            name: b.name,
            categoryLabel: b.categoryLabel,
            tier: b.tier,
            branchCount: b.branchCount ?? 1,
            annualProfit: b.annualProfit,
          },
        ],
  );
  const totalSubs = Math.max(
    holdingUnits.length,
    picked.reduce((s, b) => s + (b.subsidiaryCount ?? 1), 0),
  );
  const synergy = totalSubs >= 3 ? 1.35 : 1.25;
  const holdingProfit = Math.round(totalBaseProfit * synergy);
  const avgRisk = picked.reduce((s, b) => s + (b.riskLevel > 1 ? b.riskLevel / 100 : b.riskLevel), 0) / picked.length;
  const cleanTitle = customName.trim().replace(/^PT\s+/i, '').replace(/\s+Holding$/i, '');
  const finalName = cleanTitle ? `PT ${cleanTitle} Holding` : `PT ${state.dynastyName} Group Holding`;
  const unitNames = holdingUnits.map((u) => u.name);
  const shortSummary =
    unitNames.length <= 3
      ? unitNames.join(', ')
      : `${unitNames.slice(0, 3).join(', ')} +${unitNames.length - 3}`;

  const holdingBiz: OwnedBusiness = {
    uid: `holding_${Date.now()}`,
    name: finalName,
    tier: 'besar',
    categoryLabel: `Holding · ${shortSummary}`,
    capital: totalCapital,
    annualProfit: holdingProfit,
    riskLevel: Math.max(0.03, Math.round((avgRisk - 0.02) * 1000) / 1000),
    legalForm: 'holding',
    nibRegistered: true,
    subsidiaryCount: totalSubs,
    holdingUnits,
    branchCount: picked.reduce((s, b) => s + (b.branchCount ?? 1), 0),
    reputation: 82,
    morale: 76,
    compliance: 88,
  };

  return {
    state: {
      ...state,
      cash: state.cash - mergeCost,
      modalEkonomi: clamp(state.modalEkonomi + 4, 0, 100),
      stats: applyStatDelta(state.stats, { jaringan: 4, popularitas: 3, integritas: 1 }),
      businesses: [...state.businesses.filter((b) => !uniqueIds.includes(b.uid)), holdingBiz],
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Merger berhasil! ${unitNames.join(', ')} disatukan menjadi ${finalName} (${totalSubs} unit, laba sinergi +${Math.round((synergy - 1) * 100)}%).`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function renameBusiness(
  state: GameState,
  bizUid: string,
  newName: string,
): { state: GameState; error?: string } {
  const target = state.businesses.find((b) => b.uid === bizUid);
  if (!target) return { state, error: 'Usaha tidak ditemukan.' };
  const cleaned = newName.trim().replace(/\s+/g, ' ').slice(0, 60);
  if (cleaned.length < 3) {
    return { state, error: 'Nama usaha/holding minimal 3 karakter.' };
  }
  const finalName =
    target.legalForm === 'holding'
      ? `PT ${cleaned.replace(/^PT\s+/i, '').replace(/\s+Holding$/i, '')} Holding`
      : cleaned;
  if (finalName === target.name) {
    return { state, error: 'Nama baru masih sama dengan nama saat ini.' };
  }
  const oldName = target.name;
  return {
    state: {
      ...state,
      businesses: state.businesses.map((b) =>
        b.uid === bizUid ? { ...b, name: finalName } : b,
      ),
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `${target.legalForm === 'holding' ? 'Nama holding' : 'Nama usaha'} diubah dari ${oldName} menjadi ${finalName}.`,
          type: 'info',
        },
      ],
    },
  };
}

export function getTrackDutiesLeft(state: GameState): number {
  const done = state.career.dutiesYear === state.year ? (state.career.dutiesDoneThisYear ?? 0) : 0;
  return Math.max(0, 3 - done);
}

export function performAgencyDuty(
  state: GameState,
  dutyId: string,
): { state: GameState; error?: string; summary?: string } {
  const trackId = state.career.bureaucracyTrack;
  if (!trackId) return { state, error: 'Belum bertugas di instansi mana pun.' };
  if (getTrackDutiesLeft(state) <= 0) {
    return { state, error: 'Kuota tugas tahun ini sudah penuh (3/3). Tekan +1 THN untuk lanjut.' };
  }
  const meta = getAgencyMeta(trackId);
  const duty = dutyId === REST_DUTY_ITEM.id ? REST_DUTY_ITEM : meta.duties.find((d) => d.id === dutyId);
  if (!duty) return { state, error: 'Tugas tidak ditemukan.' };

  const prevDone = state.career.dutiesYear === state.year ? (state.career.dutiesDoneThisYear ?? 0) : 0;
  const curStress = state.career.workStress ?? 22;
  const burnoutFactor = !duty.isRest && curStress >= 75 ? 0.5 : 1;
  const effSat = duty.satisfactionDelta > 0 ? Math.max(1, Math.round(duty.satisfactionDelta * burnoutFactor)) : duty.satisfactionDelta;
  const effPerf = duty.performanceDelta > 0 ? Math.max(1, Math.round(duty.performanceDelta * burnoutFactor)) : duty.performanceDelta;
  const effRep = duty.reputationDelta > 0 ? Math.max(1, Math.round(duty.reputationDelta * burnoutFactor)) : duty.reputationDelta;

  const nextSat = clamp((state.career.jobSatisfaction ?? 58) + effSat, 0, 100);
  const nextPerf = clamp((state.career.jobPerformance ?? 48) + effPerf, 0, 100);
  const nextStress = clamp(curStress + duty.stressDelta, 0, 100);
  const nextRep = clamp((state.career.agencyReputation ?? 48) + effRep, 0, 100);
  const burnoutNote = !duty.isRest && curStress >= 75 ? ' (hasil turun karena kelelahan)' : '';

  return {
    summary: `${duty.effectHint}${burnoutNote}`,
    state: {
      ...state,
      cash: state.cash + (duty.cashDelta ?? 0),
      publicApproval: clamp(state.publicApproval + (duty.approvalDelta ?? 0), 0, 100),
      stats: duty.statDelta ? applyStatDelta(state.stats, duty.statDelta) : state.stats,
      career: {
        ...state.career,
        jobSatisfaction: nextSat,
        jobPerformance: nextPerf,
        workStress: nextStress,
        agencyReputation: nextRep,
        dutiesYear: state.year,
        dutiesDoneThisYear: prevDone + 1,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `[${meta.shortLabel}] ${duty.label} (${duty.effectHint})${burnoutNote}.`,
          type: burnoutNote ? 'warn' : 'good',
        },
      ],
    },
  };
}

export function performPrivateDuty(
  state: GameState,
  dutyId: string,
): { state: GameState; error?: string; summary?: string } {
  if (state.career.bureaucracyTrack || !state.career.workJobId) {
    return { state, error: 'Belum bekerja di jalur swasta atau umum.' };
  }
  if (getTrackDutiesLeft(state) <= 0) {
    return { state, error: 'Kuota aksi kerja tahun ini penuh (3/3). Tekan +1 THN untuk lanjut.' };
  }
  const duty = dutyId === PRIVATE_LEAVE_DUTY.id
    ? PRIVATE_LEAVE_DUTY
    : PRIVATE_DUTIES.find((d) => d.id === dutyId);
  if (!duty) return { state, error: 'Aktivitas kerja tidak ditemukan.' };
  if (duty.cost > 0 && state.cash < duty.cost) {
    return { state, error: `Kas tidak cukup (butuh Rp ${duty.cost} jt).` };
  }
  const bonusCash = duty.cashBonusRatio
    ? Math.max(2, Math.round(state.career.workSalary * duty.cashBonusRatio))
    : 0;
  const prevDone = state.career.dutiesYear === state.year ? (state.career.dutiesDoneThisYear ?? 0) : 0;
  const nextSat = clamp((state.career.jobSatisfaction ?? 74) + duty.satDelta, 0, 100);
  const nextPerf = clamp((state.career.jobPerformance ?? 65) + duty.perfDelta, 0, 100);
  const nextStress = clamp((state.career.workStress ?? 20) + duty.stressDelta, 0, 100);
  const nextLoyalty = clamp((state.career.loyaltyScore ?? 55) + duty.loyaltyDelta, 0, 100);
  const summary = bonusCash > 0
    ? `${duty.label} selesai! Upah lembur +Rp ${bonusCash} jt.`
    : `${duty.label} selesai (${duty.shortTag}).`;
  return {
    summary,
    state: {
      ...state,
      cash: state.cash - duty.cost + bonusCash,
      stats: applyStatDelta(state.stats, {
        kesehatan: duty.healthDelta ?? 0,
        kecerdasan: duty.smartDelta ?? 0,
        jaringan: duty.netDelta ?? 0,
      }),
      career: {
        ...state.career,
        jobSatisfaction: nextSat,
        jobPerformance: nextPerf,
        workStress: nextStress,
        loyaltyScore: nextLoyalty,
        dutiesYear: state.year,
        dutiesDoneThisYear: prevDone + 1,
      },
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
  };
}

export function promotePrivateJob(state: GameState): { state: GameState; error?: string; nextTitle?: string } {
  if (state.career.bureaucracyTrack || !state.career.workJobId) {
    return { state, error: 'Belum bekerja di jalur swasta/umum.' };
  }
  const job = JOB_CATALOG.find((j) => j.id === state.career.workJobId);
  if (!job) return { state, error: 'Data pekerjaan tidak ditemukan.' };
  const curIdx = state.career.privateRankIndex ?? 0;
  if (curIdx >= PRIVATE_CAREER_RANKS.length - 1) {
    return { state, error: 'Sudah berada di level pimpinan tertinggi (VP / Direktur).' };
  }
  const next = PRIVATE_CAREER_RANKS[curIdx + 1];
  const tenure = state.career.tenureYears ?? state.career.yearsInJob ?? 0;
  const perf = state.career.jobPerformance ?? 65;
  const missing: string[] = [];
  if (tenure < next.minYears) missing.push(`Masa kerja ${tenure}/${next.minYears} thn`);
  if (perf < next.minPerf) missing.push(`KPI ${perf}/${next.minPerf}`);
  if (state.stats.kecerdasan < next.minSmart) missing.push(`Cerdas ${state.stats.kecerdasan}/${next.minSmart}`);
  if (state.stats.jaringan < next.minNet) missing.push(`Jaringan ${state.stats.jaringan}/${next.minNet}`);
  if (missing.length > 0) {
    return { state, error: `Belum memenuhi syarat promosi: ${missing.join(' · ')}.` };
  }
  const baseSalary = state.career.baseJobSalary ?? job.salary;
  const nextSalary = Math.round(baseSalary * next.salaryMult);
  const nextTitle = `${next.titlePrefix}${job.nameId}`;
  return {
    nextTitle,
    state: {
      ...state,
      stats: applyStatDelta(state.stats, { jaringan: 3, popularitas: 1 }),
      career: {
        ...state.career,
        privateRankIndex: next.index,
        workTitle: nextTitle,
        workSalary: nextSalary,
        baseJobSalary: baseSalary,
        contractType: 'PKWTT',
        jobSatisfaction: clamp((state.career.jobSatisfaction ?? 74) + 12, 0, 100),
        loyaltyScore: clamp((state.career.loyaltyScore ?? 55) + 10, 0, 100),
        workStress: clamp((state.career.workStress ?? 20) + 6, 0, 100),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Naik jabatan! Resmi menjadi ${nextTitle} (Rp ${nextSalary} jt/thn · PKWTT).`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function resignPrivateJob(state: GameState): GameState {
  const prevTitle = state.career.workTitle;
  const isPkwtt = (state.career.contractType ?? 'PKWT') === 'PKWTT';
  const tenure = state.career.tenureYears ?? state.career.yearsInJob ?? 0;
  const nextHistory = appendServiceHistoryEntry(state, 'mengundurkan_diri', 'Mengundurkan diri dari pekerjaan swasta');
  // Simplified Uang Pisah / Pesangon estimate on voluntary resignation with long PKWTT tenure
  const uangPisah = isPkwtt && tenure >= 3 ? Math.round((state.career.workSalary / 12) * Math.min(3, tenure * 0.4)) : 0;
  return {
    ...state,
    cash: state.cash + uangPisah,
    career: {
      ...state.career,
      workPath: 'none',
      workJobId: null,
      workTitle: 'Tidak Bekerja',
      workSalary: 0,
      baseJobSalary: undefined,
      yearsInJob: 0,
      tenureYears: 0,
      rankYears: 0,
      jobStartYear: undefined,
      lastPromotionYear: undefined,
      privateRankIndex: 0,
      contractType: undefined,
      loyaltyScore: undefined,
      serviceHistory: nextHistory,
    },
    log: [
      ...state.log,
      {
        year: state.year,
        age: state.age,
        text: uangPisah > 0
          ? `Resign dari ${prevTitle} (${tenure} thn). Menerima uang pisah/hak akhir Rp ${uangPisah} jt.`
          : `Resign dari ${prevTitle} (${tenure} thn).`,
        type: 'info',
      },
    ],
  };
}

export function runBusinessTender(
  state: GameState,
  uid: string,
  tenderId: string,
): { state: GameState; error?: string; won?: boolean; summary?: string } {
  const biz = state.businesses.find((b) => b.uid === uid);
  if (!biz) return { state, error: 'Usaha tidak ditemukan.' };
  if (biz.tenderYear === state.year) {
    return { state, error: `${biz.name} sudah mengikuti tender tahun ini.` };
  }
  const tender = BUSINESS_TENDERS.find((t) => t.id === tenderId);
  if (!tender) return { state, error: 'Paket tender tidak ditemukan.' };
  const form: BusinessLegalForm = biz.legalForm ?? 'umkm';
  if (LEGAL_FORM_ORDER.indexOf(form) < LEGAL_FORM_ORDER.indexOf(tender.minLegal)) {
    return { state, error: `Wajib badan hukum min. ${BUSINESS_LEGAL_FORMS[tender.minLegal].short}.` };
  }
  const comp = biz.compliance ?? 62;
  if (comp < tender.reqCompliance) {
    return { state, error: `Kepatuhan pajak/izin minimal ${tender.reqCompliance} (saat ini ${comp}).` };
  }
  if (state.cash < tender.fee) {
    return { state, error: `Kas tidak cukup untuk biaya proposal/jaminan (Rp ${tender.fee} jt).` };
  }
  const rep = biz.reputation ?? 65;
  const chance = clamp(
    tender.winBasePct + Math.round((rep - 60) * 0.4) + Math.round((state.stats.jaringan - 40) * 0.25),
    15,
    88,
  );
  const won = Math.random() * 100 < chance;
  const reward = won ? randInt(tender.rewardMin, tender.rewardMax) : 0;
  const nextOtt = clamp(state.ottRisk + (won && tender.auditRiskDelta > 0 ? tender.auditRiskDelta : 0), 0, 100);
  const summary = won
    ? `Menang ${tender.label}! Laba proyek +Rp ${reward} jt (bersih biaya ${tender.fee} jt).`
    : `Belum menang ${tender.label} (peluang ${chance}%). Biaya proposal Rp ${tender.fee} jt.`;
  return {
    won,
    summary,
    state: {
      ...state,
      cash: state.cash - tender.fee + reward,
      ottRisk: nextOtt,
      stats: won ? applyStatDelta(state.stats, { jaringan: 2, popularitas: 1 }) : state.stats,
      businesses: state.businesses.map((b) =>
        b.uid === uid
          ? {
              ...b,
              tenderYear: state.year,
              reputation: clamp((b.reputation ?? 65) + (won ? 7 : -1), 0, 100),
              morale: clamp((b.morale ?? 70) + (won ? 4 : -1), 0, 100),
              annualProfit: won ? b.annualProfit + Math.round(reward * 0.12) : b.annualProfit,
            }
          : b,
      ),
      log: [...state.log, { year: state.year, age: state.age, text: `[${biz.name}] ${summary}`, type: won ? 'milestone' : 'warn' }],
    },
  };
}

export function openBusinessBranch(
  state: GameState,
  uid: string,
): { state: GameState; error?: string } {
  const biz = state.businesses.find((b) => b.uid === uid);
  if (!biz) return { state, error: 'Usaha tidak ditemukan.' };
  const branches = biz.branchCount ?? 1;
  if (branches >= 8) return { state, error: 'Sudah mencapai batas maksimal 8 cabang untuk unit ini.' };
  const cost = Math.max(25, Math.round(biz.capital * 0.35));
  if (state.cash < cost) return { state, error: `Kas tidak cukup buka cabang baru (butuh Rp ${cost} jt).` };
  const gainProfit = Math.max(10, Math.round(biz.annualProfit * 0.24));
  return {
    state: {
      ...state,
      cash: state.cash - cost,
      modalEkonomi: clamp(state.modalEkonomi + 2, 0, 100),
      stats: applyStatDelta(state.stats, { popularitas: 1, jaringan: 1 }),
      businesses: state.businesses.map((b) =>
        b.uid === uid
          ? {
              ...b,
              branchCount: branches + 1,
              capital: b.capital + cost,
              annualProfit: b.annualProfit + gainProfit,
              employees: (b.employees ?? BUSINESS_TIER_CONFIG[b.tier].startEmployees) + 3,
              reputation: clamp((b.reputation ?? 65) + 4, 0, 100),
            }
          : b,
      ),
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Membuka cabang ke-${branches + 1} ${biz.name} (laba +Rp ${gainProfit} jt/thn).`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function fixBusinessCompliance(
  state: GameState,
  uid: string,
): { state: GameState; error?: string } {
  const biz = state.businesses.find((b) => b.uid === uid);
  if (!biz) return { state, error: 'Usaha tidak ditemukan.' };
  const cost = biz.tier === 'besar' ? 18 : biz.tier === 'menengah' ? 10 : 4;
  if (state.cash < cost) return { state, error: `Kas tidak cukup untuk rapikan pajak & NIB (Rp ${cost} jt).` };
  return {
    state: {
      ...state,
      cash: state.cash - cost,
      ottRisk: Math.max(0, state.ottRisk - 3),
      stats: applyStatDelta(state.stats, { integritas: 1 }),
      businesses: state.businesses.map((b) =>
        b.uid === uid
          ? {
              ...b,
              nibRegistered: true,
              compliance: clamp((b.compliance ?? 62) + 22, 0, 100),
              crisisNote: undefined,
            }
          : b,
      ),
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Merapikan pajak, SPT, & NIB OSS untuk ${biz.name} (Kepatuhan naik).`,
          type: 'good',
        },
      ],
    },
  };
}

export function sellBusiness(
  state: GameState,
  uid: string,
): { state: GameState; error?: string; salePrice?: number } {
  const biz = state.businesses.find((b) => b.uid === uid);
  if (!biz) return { state, error: 'Usaha tidak ditemukan.' };
  const repMult = 0.8 + ((biz.reputation ?? 65) / 100) * 0.5;
  const salePrice = Math.max(
    Math.round(biz.capital * 0.5),
    Math.round(biz.annualProfit * 2.2 * repMult),
  );
  return {
    salePrice,
    state: {
      ...state,
      cash: state.cash + salePrice,
      businesses: state.businesses.filter((b) => b.uid !== uid),
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Menjual usaha "${biz.name}" seharga Rp ${salePrice} jt.`,
          type: 'milestone',
        },
      ],
    },
  };
}

export interface LegalRiskSummary {
  level: 'aman' | 'waspada' | 'tinggi';
  label: string;
  ottRisk: number;
  dirtyFunds: number;
  lowComplianceBiz: string[];
  defenseCost: number;
  settlementCost: number;
}

export function getLegalRiskStatus(state: GameState): LegalRiskSummary {
  const lowComplianceBiz = state.businesses
    .filter((b) => (b.compliance ?? 62) < 50)
    .map((b) => b.name);
  const score = state.ottRisk + (state.dirtyFunds > 0 ? 15 : 0) + lowComplianceBiz.length * 10;
  const level: LegalRiskSummary['level'] =
    score >= 45 || state.ottRisk >= 35
      ? 'tinggi'
      : score >= 20 || state.dirtyFunds > 0 || lowComplianceBiz.length > 0
        ? 'waspada'
        : 'aman';
  const label = level === 'tinggi' ? 'Tinggi (Waspada KPK)' : level === 'waspada' ? 'Waspada Audit' : 'Aman';
  const defenseCost = Math.max(25, Math.round(state.ottRisk * 1.6));
  const settlementCost = Math.max(15, Math.round(state.dirtyFunds * 0.45 + state.ottRisk * 1.2));
  return {
    level,
    label,
    ottRisk: state.ottRisk,
    dirtyFunds: state.dirtyFunds,
    lowComplianceBiz,
    defenseCost,
    settlementCost,
  };
}

export function hireLegalDefense(state: GameState): { state: GameState; error?: string } {
  const info = getLegalRiskStatus(state);
  if (info.level === 'aman' && state.ottRisk < 10) {
    return { state, error: 'Risiko hukum Anda sedang aman.' };
  }
  if (state.cash < info.defenseCost) {
    return { state, error: `Kas tidak cukup sewa kuasa hukum (butuh Rp ${info.defenseCost} jt).` };
  }
  return {
    state: {
      ...state,
      cash: state.cash - info.defenseCost,
      ottRisk: Math.max(0, state.ottRisk - 18),
      stats: applyStatDelta(state.stats, { jaringan: 1 }),
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Menyewa tim kuasa hukum untuk pendampingan audit & pembelaan (biaya Rp ${info.defenseCost} jt, risiko turun -18).`,
          type: 'good',
        },
      ],
    },
  };
}

export function payVoluntarySettlement(state: GameState): { state: GameState; error?: string } {
  const info = getLegalRiskStatus(state);
  if (state.dirtyFunds <= 0 && state.ottRisk < 10) {
    return { state, error: 'Tidak ada temuan dana atau risiko yang perlu diklarifikasi.' };
  }
  if (state.cash < info.settlementCost) {
    return { state, error: `Kas tidak cukup untuk pengembalian/denda (Rp ${info.settlementCost} jt).` };
  }
  return {
    state: {
      ...state,
      cash: state.cash - info.settlementCost,
      dirtyFunds: 0,
      ottRisk: Math.max(0, state.ottRisk - 30),
      stats: applyStatDelta(state.stats, { integritas: 4, popularitas: 1 }),
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Klarifikasi sukarela & pengembalian temuan selesai (Rp ${info.settlementCost} jt). Integritas +4 & dana tak resmi dibersihkan.`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function getTrackCasesLeft(state: GameState): number {
  const done = state.career.casesYear === state.year ? (state.career.casesDoneThisYear ?? 0) : 0;
  return Math.max(0, 2 - done);
}

export function resolveCareerCase(
  state: GameState,
  caseId: string,
  choiceId: string,
): { state: GameState; error?: string; summary?: string } {
  const track = state.career.bureaucracyTrack;
  if (!track) return { state, error: 'Belum aktif di jalur Hankam, Lembaga, ASN, atau BUMN.' };
  if (getTrackCasesLeft(state) <= 0) {
    return { state, error: 'Kuota tugas/kasus tahun ini sudah selesai (maks 2/tahun). Tekan +1 THN untuk lanjut.' };
  }
  const pool = CAREER_CASES_BY_TRACK[track];
  const item = pool.find((c) => c.id === caseId);
  if (!item) return { state, error: 'Kasus tidak ditemukan.' };
  const choice = item.choices.find((ch) => ch.id === choiceId);
  if (!choice) return { state, error: 'Pilihan tidak valid.' };

  const prevDone = state.career.casesYear === state.year ? (state.career.casesDoneThisYear ?? 0) : 0;
  const prevResolved = state.career.casesYear === state.year ? (state.career.casesResolvedIds ?? []) : [];
  const isRisky = Boolean(choice.ottRiskDelta && choice.ottRiskDelta > 0);

  return {
    summary: choice.summary,
    state: {
      ...state,
      cash: state.cash + (choice.cashDelta ?? 0),
      dirtyFunds: state.dirtyFunds + (choice.dirtyFundDelta ?? 0),
      ottRisk: clamp(state.ottRisk + (choice.ottRiskDelta ?? 0), 0, 100),
      publicApproval: clamp(state.publicApproval + (choice.approvalDelta ?? 0), 0, 100),
      stats: applyStatDelta(state.stats, choice.statDelta),
      career: {
        ...state.career,
        casesYear: state.year,
        casesDoneThisYear: prevDone + 1,
        casesResolvedIds: [...prevResolved, caseId],
        jobPerformance: clamp((state.career.jobPerformance ?? 66) + 6, 0, 100),
        jobSatisfaction: clamp((state.career.jobSatisfaction ?? 72) + (isRisky ? -3 : 4), 0, 100),
        workStress: clamp((state.career.workStress ?? 20) + 6, 0, 100),
        agencyReputation: clamp((state.career.agencyReputation ?? 66) + (isRisky ? -4 : 5), 0, 100),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `[${item.badge}] ${item.title} — "${choice.label}".`,
          type: choice.ottRiskDelta && choice.ottRiskDelta > 0 ? 'warn' : 'good',
        },
      ],
    },
  };
}

export function buyProperty(state: GameState, catalogId: string, financed: boolean): { state: GameState; error?: string } {
  if (state.age < 18) return { state, error: 'Pembelian properti & kredit dibuka mulai usia 18 tahun.' };
  const item = PROPERTY_CATALOG.find((p) => p.id === catalogId);
  if (!item) return { state, error: 'Properti tidak ditemukan' };
  const dpRatio = financed ? (item.creditType === 'kpr' ? 0.2 : item.creditType === 'vehicle' ? 0.3 : 1) : 1;
  const downPayment = Math.round(item.price * dpRatio);
  if (state.cash < downPayment) return { state, error: `Kas tidak cukup (butuh DP Rp ${downPayment} juta)` };
  const uid = `prop_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const nextDebts = [...state.debts];
  if (financed && dpRatio < 1) {
    const principal = item.price - downPayment;
    const years = item.creditType === 'kpr' ? 10 : 3;
    nextDebts.push({
      uid: `debt_${Date.now()}`,
      type: item.creditType === 'kpr' ? 'kpr' : 'kendaraan',
      label: `${item.creditType === 'kpr' ? 'KPR' : 'Kredit'} ${item.nameId}`,
      remainingPrincipal: principal,
      annualPayment: Math.round((principal * 1.15) / years),
      yearsLeft: years,
      interestRate: item.creditType === 'kpr' ? 0.08 : 0.11,
      linkedPropertyUid: uid,
    });
  }
  return {
    state: {
      ...state,
      cash: state.cash - downPayment,
      stats: applyStatDelta(state.stats, item.bonus),
      ottRisk: clamp(state.ottRisk + (item.ottRiskDelta ?? 0), 0, 100),
      properties: [...state.properties, { uid, catalogId: item.id, name: item.nameId, category: item.category, purchasePrice: item.price, annualIncome: item.annualIncome, annualMaintenance: item.annualMaintenance, financed: financed && dpRatio < 1 }],
      debts: nextDebts,
      log: [...state.log, { year: state.year, age: state.age, text: `Membeli ${item.nameId}.`, type: 'good' }],
    },
  };
}

export function payOffDebt(state: GameState, uid: string): { state: GameState; error?: string } {
  const debt = state.debts.find((d) => d.uid === uid);
  if (!debt || state.status !== 'active') return { state, error: 'Utang tidak ditemukan.' };
  const amount = Math.ceil(debt.remainingPrincipal);
  if (state.cash < amount) return { state, error: `Kas tidak cukup (butuh Rp ${amount} juta).` };
  return {
    state: {
      ...state,
      cash: state.cash - amount,
      debts: state.debts.filter((d) => d !== debt),
      log: [...state.log, { year: state.year, age: state.age, text: `Melunasi ${debt.label} lebih awal (Rp ${amount} juta).`, type: 'good' }],
    },
  };
}

export function sellPropertyDetailed(state: GameState, uid: string): {
  state: GameState;
  salePrice: number;
  paidOffDebt: number;
  remainingDebt: number;
  netProceeds: number;
} {
  const prop = state.properties.find((p) => p.uid === uid);
  if (!prop) {
    return { state, salePrice: 0, paidOffDebt: 0, remainingDebt: 0, netProceeds: 0 };
  }
  const linkedDebt = state.debts.find((d) => d.linkedPropertyUid === uid);
  const settlement = computePropertySaleSettlement(
    prop.purchasePrice,
    linkedDebt ? linkedDebt.remainingPrincipal : 0,
  );

  // Settle linked debt honestly: proceeds pay off principal first; any shortfall remains as debt!
  const nextDebts = linkedDebt
    ? settlement.remainingDebt > 0
      ? state.debts.map((d) =>
          d.linkedPropertyUid === uid
            ? {
                ...d,
                remainingPrincipal: settlement.remainingDebt,
                annualPayment: Math.max(
                  1,
                  Math.round((settlement.remainingDebt * (1 + d.interestRate)) / Math.max(1, d.yearsLeft)),
                ),
                linkedPropertyUid: undefined,
                label: `Sisa Pinjaman ${prop.name}`,
              }
            : d,
        )
      : state.debts.filter((d) => d.linkedPropertyUid !== uid)
    : state.debts;

  const logText = linkedDebt
    ? settlement.remainingDebt > 0
      ? `Menjual ${prop.name} (Rp ${settlement.salePrice} jt). Hasil digunakan melunasi Rp ${settlement.paidOffDebt} jt pokok kredit; sisa utang Rp ${settlement.remainingDebt} jt tetap wajib dilunasi.`
      : `Menjual ${prop.name} (Rp ${settlement.salePrice} jt). Pokok kredit Rp ${settlement.paidOffDebt} jt lunas, sisa kas bersih +Rp ${settlement.netProceeds} jt.`
    : `Menjual ${prop.name} sebesar Rp ${settlement.salePrice} jt.`;

  return {
    ...settlement,
    state: {
      ...state,
      cash: state.cash + settlement.netProceeds,
      properties: state.properties.filter((p) => p.uid !== uid),
      debts: nextDebts,
      log: [...state.log, { year: state.year, age: state.age, text: logText, type: settlement.remainingDebt > 0 ? 'warn' : 'info' }],
    },
  };
}

export function sellProperty(state: GameState, uid: string): GameState {
  return sellPropertyDetailed(state, uid).state;
}

export function generatePartnerCandidates(
  state: GameState,
  source: PartnerCandidate['source'],
): { candidates: PartnerCandidate[]; error?: string } {
  if (state.age < 18) return { candidates: [], error: 'Mencari pasangan dibuka mulai usia 18 tahun.' };
  if (source === 'kampus' && state.education.currentLevel !== 'Universitas' && state.education.currentLevel !== 'S2' && state.education.currentLevel !== 'S3') {
    return { candidates: [], error: 'Harus sedang menempuh kuliah (S1/S2/S3).' };
  }
  if (source === 'kantor' && state.career.workPath === 'none') {
    return { candidates: [], error: 'Harus sedang bekerja aktif.' };
  }
  if (source === 'organisasi' && !state.education.primaryOrgId && !state.career.partyId) {
    return { candidates: [], error: 'Harus aktif di BEM, UKM, atau partai politik.' };
  }
  if (source === 'sosial' && state.stats.karisma < 35) {
    return { candidates: [], error: 'Memerlukan Karisma minimal 35.' };
  }
  if (source === 'keluarga' && state.stats.jaringan < 45) {
    return { candidates: [], error: 'Memerlukan Jaringan minimal 45.' };
  }

  const targetFemale = state.gender === 'male';
  const roleMap: Record<PartnerCandidate['source'], string[]> = {
    kampus: ['Mahasiswa Berprestasi', 'Asisten Dosen', 'Aktivis BEM', 'Peneliti Muda'],
    kantor: ['Rekan Divisi', 'Analis Kebijakan', 'Manajer Proyek', 'Staf Ahli'],
    organisasi: ['Kader Muda Partai', 'Pengurus Organisasi', 'Relawan Masyarakat', 'Koordinator Komunitas'],
    sosial: ['Guru', 'Dokter Puskesmas', 'Pengusaha Kafe', 'Pegawai Swasta'],
    keluarga: ['Putri/Putra Tokoh Daerah', 'Pengusaha Muda', 'Notaris', 'Diplomat Muda'],
  };
  const eduPool = ['SMA/SMK', 'D3', 'Sarjana (S1)', 'S2 Magister', 'S3 Doktor'];
  const usedNames = new Set<string>();
  const homeProv = getProvinceById(state.provinceId);
  const playerReligion = ensureSocialMeta(state).spiritual.religion;
  const candidates: PartnerCandidate[] = [];

  for (let i = 0; i < 3; i += 1) {
    const prov = Math.random() < 0.55 && homeProv ? homeProv : pick(PROVINCES);
    const genderKey = targetFemale ? 'female' : 'male';
    let name = generateRandomOfficialName(genderKey, {
      formalThreePart: false,
      provinceId: prov.id,
    }).fullName;
    let guard = 0;
    while (usedNames.has(name) && guard < 10) {
      name = generateRandomOfficialName(genderKey, {
        formalThreePart: false,
        provinceId: prov.id,
      }).fullName;
      guard += 1;
    }
    usedNames.add(name);

    const ageOffset = randInt(-4, 4);
    const candAge = Math.max(18, state.age + ageOffset);
    const candReligion =
      Math.random() < 0.62
        ? playerReligion
        : inferReligionForRegion(prov.id, `${name}:${i}:${state.year}:${Math.random()}`);
    const minEduIdx = source === 'kampus' ? 2 : source === 'keluarga' ? 2 : 0;
    const maxEduIdx = candAge >= 27 ? 4 : candAge >= 23 ? 3 : 2;
    const eduIdx = clamp(randInt(minEduIdx, maxEduIdx), 0, eduPool.length - 1);
    const rawRole = pick(roleMap[source]);
    const roleLabel =
      source === 'keluarga'
        ? rawRole.replace('Putri/Putra', targetFemale ? 'Putri' : 'Putra')
        : rawRole;

    // Realistic compatibility based on age gap, home province, charisma, and education alignment
    const playerEduIdx = state.education.graduatedS3 ? 4 : state.education.graduatedS2 ? 3 : state.education.graduatedUniversity ? 2 : 0;
    const eduGap = Math.abs(playerEduIdx - eduIdx);
    const ageGap = Math.abs(state.age - candAge);
    const compat = clamp(
      Math.round(
        52 +
          state.stats.karisma * 0.22 +
          (homeProv && prov.id === homeProv.id ? 8 : 0) -
          ageGap * 3 -
          eduGap * 4 -
          state.family.divorcePenaltyYears * 6 +
          randInt(-8, 12),
      ),
      20,
      96,
    );

    candidates.push({
      id: `ptn_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 5)}`,
      name,
      age: candAge,
      source,
      roleLabel,
      educationLabel: eduPool[eduIdx],
      compatibility: compat,
      bonusStat: source === 'keluarga' || source === 'organisasi' ? 'jaringan' : 'karisma',
      bonusAmount: source === 'keluarga' ? 4 : 2,
      closeness: clamp(Math.round(18 + compat * 0.25), 20, 48),
      provinceName: prov.name,
      religion: candReligion,
    });
  }

  return { candidates: candidates.sort((a, b) => (b.compatibility ?? 50) - (a.compatibility ?? 50)) };
}

export function approachPartnerCandidate(
  state: GameState,
  candidate: PartnerCandidate,
): { state: GameState; accepted: boolean; error?: string } {
  if (state.age < 18) return { state, accepted: false, error: 'Pendekatan dibuka mulai usia 18 tahun.' };
  const compat = candidate.compatibility ?? 55;
  const acceptChance = clamp(
    compat + Math.round(state.stats.karisma * 0.18 + state.stats.jaringan * 0.1) - state.family.divorcePenaltyYears * 8,
    20,
    95,
  );
  const accepted = Math.random() * 100 < acceptChance;
  if (!accepted) {
    return {
      accepted: false,
      state: {
        ...state,
        stats: applyStatDelta(state.stats, { karisma: -1 }),
        log: [
          ...state.log,
          {
            year: state.year,
            age: state.age,
            text: `${candidate.name} (${candidate.roleLabel}) belum berkenan memulai pendekatan saat ini.`,
            type: 'warn',
          },
        ],
      },
      error: `${candidate.name} dengan sopan menolak ajakan pendekatan Anda (peluang cocok ${acceptChance}%). Coba tingkatkan karisma atau pilih kandidat lain.`,
    };
  }
  return {
    accepted: true,
    state: {
      ...state,
      family: { ...state.family, dating: candidate },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Mulai pendekatan dengan ${candidate.name} (${candidate.roleLabel}, ${candidate.educationLabel ?? 'Umum'}, kecocokan ${compat}%).`,
          type: 'good',
        },
      ],
    },
  };
}

export function findPartnerCandidate(
  state: GameState,
  source: PartnerCandidate['source'],
): { candidate?: PartnerCandidate; error?: string } {
  const res = generatePartnerCandidates(state, source);
  if (res.error || res.candidates.length === 0) return { error: res.error };
  return { candidate: res.candidates[0] };
}

function getFamilyActivityQuota(state: GameState) {
  const meta = ensureWorldMeta(state);
  if (meta.familyActivity && meta.familyActivity.year === state.year) {
    return { meta, fa: meta.familyActivity };
  }
  return {
    meta,
    fa: { year: state.year, keluarga: 0, orangtua: 0, anak: 0, kencan: 0 },
  };
}

export const FAMILY_ANNUAL_LIMITS = {
  keluarga: 3,
  orangtua: 3,
  anak: 2,
  kencan: 2,
} as const;

export type ParentHomeActivityId =
  | 'kunjungi'
  | 'doa_makan'
  | 'silaturahmi'
  | 'bingkisan'
  | 'checkup_ortu';

export type HomeActivityId =
  | ParentHomeActivityId
  | 'bantu_rumah'
  | 'belajar_ortu'
  | 'main_keluarga'
  | 'cerita_ortu';

export interface ParentHomeActivityDef {
  id: HomeActivityId;
  title: string;
  paid: boolean;
  /** Cost in Rp juta when age >= 18 and independent (free while living at parents' home & in school) */
  costAdult: number;
  requiresLivingParent: boolean;
  statDelta: Partial<Stats>;
  pressureDelta: number;
  floatLabel: string;
  effectLabel: string;
  logText: string;
  spouseClosenessDelta?: number;
  datingClosenessDelta?: number;
}

const ADULT_ONLY_PARENT_HOME_IDS: ReadonlySet<HomeActivityId> = new Set([
  'kunjungi',
  'silaturahmi',
  'bingkisan',
  'checkup_ortu',
]);

/**
 * Returns true when the player is still living with parents and still in school
 * (under 18 or currently enrolled in prasekolah/PAUD/SD/SMP/SMA without their
 * own house, spouse, or children).
 */
export function isLivingAtParentsHome(state: GameState): boolean {
  const hasOwnHouse = state.properties.some((p) => p.category === 'house');
  const lvl = state.education.currentLevel;
  const inSchoolLevel =
    lvl === 'prasekolah' ||
    lvl === 'PAUD' ||
    lvl === 'SD' ||
    lvl === 'SMP' ||
    lvl === 'SMA';
  return (
    (state.age < 18 || inSchoolLevel) &&
    !hasOwnHouse &&
    !state.family.spouse &&
    state.family.children.length === 0
  );
}

export const PARENT_HOME_ACTIVITIES: ParentHomeActivityDef[] = [
  {
    id: 'kunjungi',
    title: 'Kunjungi & Berbakti',
    paid: false,
    costAdult: 0,
    requiresLivingParent: true,
    statDelta: { integritas: 2, kesehatan: 1 },
    pressureDelta: -10,
    floatLabel: '+2 Integritas · +1 Sehat',
    effectLabel: 'Integritas +2 · Sehat +1 · Tekanan -10',
    logText: 'Mengunjungi & berbakti kepada orang tua',
  },
  {
    id: 'doa_makan',
    title: 'Obrolan & Doa Bersama',
    paid: false,
    costAdult: 0,
    requiresLivingParent: true,
    statDelta: { kesehatan: 2, karisma: 1 },
    pressureDelta: -8,
    floatLabel: '+2 Sehat · +1 Karisma',
    effectLabel: 'Sehat +2 · Karisma +1 · Tekanan -8',
    logText: 'Mengobrol hangat & berdoa bersama orang tua',
  },
  {
    id: 'silaturahmi',
    title: 'Silaturahmi Keluarga',
    paid: true,
    costAdult: 5,
    requiresLivingParent: false,
    statDelta: { kesehatan: 2, karisma: 1, jaringan: 1 },
    pressureDelta: -8,
    floatLabel: '+2 Sehat · +1 Jaringan',
    effectLabel: 'Sehat +2 · Karisma +1 · Jaringan +1',
    logText: 'Mengadakan silaturahmi keluarga besar',
    spouseClosenessDelta: 12,
    datingClosenessDelta: 8,
  },
  {
    id: 'bingkisan',
    title: 'Bawa Bingkisan & Sembako',
    paid: true,
    costAdult: 3,
    requiresLivingParent: true,
    statDelta: { integritas: 2, jaringan: 1 },
    pressureDelta: -12,
    floatLabel: '+2 Integritas · -12 Tekanan',
    effectLabel: 'Integritas +2 · Jaringan +1 · Tekanan -12',
    logText: 'Membawa bingkisan & kebutuhan pokok untuk orang tua',
  },
  {
    id: 'checkup_ortu',
    title: 'Checkup Kesehatan Ortu',
    paid: true,
    costAdult: 4,
    requiresLivingParent: true,
    statDelta: { integritas: 2, kesehatan: 2 },
    pressureDelta: -10,
    floatLabel: '+2 Integritas · +2 Sehat',
    effectLabel: 'Integritas +2 · Sehat +2 · Tekanan -10',
    logText: 'Mengantar orang tua pemeriksaan kesehatan rutin',
  },
];

export const CHILD_HOME_ACTIVITIES: ParentHomeActivityDef[] = [
  {
    id: 'bantu_rumah',
    title: 'Bantu Rapikan Rumah',
    paid: false,
    costAdult: 0,
    requiresLivingParent: false,
    statDelta: { integritas: 2, kesehatan: 1 },
    pressureDelta: -8,
    floatLabel: '+2 Integritas · +1 Sehat',
    effectLabel: 'Integritas +2 · Sehat +1 · Tekanan -8',
    logText: 'Membantu merapikan rumah bersama keluarga',
  },
  {
    id: 'doa_makan',
    title: 'Makan & Doa Bersama',
    paid: false,
    costAdult: 0,
    requiresLivingParent: true,
    statDelta: { kesehatan: 2, karisma: 1 },
    pressureDelta: -8,
    floatLabel: '+2 Sehat · +1 Karisma',
    effectLabel: 'Sehat +2 · Karisma +1 · Tekanan -8',
    logText: 'Makan malam & berdoa bersama orang tua di rumah',
  },
  {
    id: 'belajar_ortu',
    title: 'Belajar Bareng Orang Tua',
    paid: false,
    costAdult: 0,
    requiresLivingParent: true,
    statDelta: { kecerdasan: 2, integritas: 1 },
    pressureDelta: -4,
    floatLabel: '+2 Cerdas · +1 Integritas',
    effectLabel: 'Cerdas +2 · Integritas +1 · Tekanan -4',
    logText: 'Belajar & mengerjakan PR didampingi orang tua di rumah',
  },
  {
    id: 'main_keluarga',
    title: 'Main & Cerita di Rumah',
    paid: false,
    costAdult: 0,
    requiresLivingParent: false,
    statDelta: { kesehatan: 2, karisma: 1 },
    pressureDelta: -10,
    floatLabel: '+2 Sehat · -10 Tekanan',
    effectLabel: 'Sehat +2 · Karisma +1 · Tekanan -10',
    logText: 'Bermain & bercerita ceria bersama keluarga di rumah',
  },
];

export const TEEN_HOME_ACTIVITIES: ParentHomeActivityDef[] = [
  {
    id: 'bantu_rumah',
    title: 'Bantu Pekerjaan Rumah',
    paid: false,
    costAdult: 0,
    requiresLivingParent: false,
    statDelta: { integritas: 2, kesehatan: 1 },
    pressureDelta: -8,
    floatLabel: '+2 Integritas · +1 Sehat',
    effectLabel: 'Integritas +2 · Sehat +1 · Tekanan -8',
    logText: 'Membantu pekerjaan rumah tangga bersama keluarga',
  },
  {
    id: 'doa_makan',
    title: 'Obrolan & Makan Bersama',
    paid: false,
    costAdult: 0,
    requiresLivingParent: true,
    statDelta: { kesehatan: 2, karisma: 1 },
    pressureDelta: -8,
    floatLabel: '+2 Sehat · +1 Karisma',
    effectLabel: 'Sehat +2 · Karisma +1 · Tekanan -8',
    logText: 'Mengobrol hangat & makan bersama orang tua di rumah',
  },
  {
    id: 'belajar_ortu',
    title: 'Belajar & Diskusi di Rumah',
    paid: false,
    costAdult: 0,
    requiresLivingParent: false,
    statDelta: { kecerdasan: 2, karisma: 1 },
    pressureDelta: -4,
    floatLabel: '+2 Cerdas · +1 Karisma',
    effectLabel: 'Cerdas +2 · Karisma +1 · Tekanan -4',
    logText: 'Belajar & berdiskusi pelajaran di rumah bersama keluarga',
  },
  {
    id: 'main_keluarga',
    title: 'Olahraga & Santai Bareng',
    paid: false,
    costAdult: 0,
    requiresLivingParent: false,
    statDelta: { kesehatan: 2, jaringan: 1 },
    pressureDelta: -10,
    floatLabel: '+2 Sehat · +1 Jaringan',
    effectLabel: 'Sehat +2 · Jaringan +1 · Tekanan -10',
    logText: 'Berolahraga & bersantai bersama keluarga di rumah',
  },
  {
    id: 'cerita_ortu',
    title: 'Dengar Pengalaman Orang Tua',
    paid: false,
    costAdult: 0,
    requiresLivingParent: true,
    statDelta: { integritas: 1, kecerdasan: 1, karisma: 1 },
    pressureDelta: -6,
    floatLabel: '+1 Integritas · +1 Cerdas',
    effectLabel: 'Integritas +1 · Cerdas +1 · Karisma +1',
    logText: 'Mendengarkan cerita & nasihat hidup dari orang tua di rumah',
  },
];

export function getHomeActivitiesForState(state: GameState): ParentHomeActivityDef[] {
  if (!isLivingAtParentsHome(state)) {
    return PARENT_HOME_ACTIVITIES;
  }
  return state.age <= 12 ? CHILD_HOME_ACTIVITIES : TEEN_HOME_ACTIVITIES;
}

export function getParentHomeQuota(state: GameState) {
  const { fa } = getFamilyActivityQuota(state);
  const limit = FAMILY_ANNUAL_LIMITS.orangtua;
  const used = fa.orangtua;
  return { used, limit, left: Math.max(0, limit - used) };
}

export function performParentHomeActivity(
  state: GameState,
  activityId: HomeActivityId,
): { state: GameState; error?: string; def?: ParentHomeActivityDef } {
  const atParentsHome = isLivingAtParentsHome(state);
  if (atParentsHome && ADULT_ONLY_PARENT_HOME_IDS.has(activityId)) {
    return {
      state,
      error: 'Kegiatan ini hanya tersedia setelah tinggal terpisah dari rumah orang tua.',
    };
  }
  const available = getHomeActivitiesForState(state);
  const def =
    available.find((a) => a.id === activityId) ??
    (!atParentsHome ? PARENT_HOME_ACTIVITIES.find((a) => a.id === activityId) : undefined);
  if (!def) return { state, error: 'Kegiatan tidak ditemukan.' };
  const { meta, fa } = getFamilyActivityQuota(state);
  const limit = FAMILY_ANNUAL_LIMITS.orangtua;
  if (fa.orangtua >= limit) {
    return {
      state,
      error: atParentsHome
        ? `Kuota kegiatan di rumah tahun ini sudah habis (${limit}/${limit}). Lanjut tahun berikutnya.`
        : `Kuota kegiatan rumah orang tua tahun ini sudah habis (${limit}/${limit}). Lanjut tahun berikutnya.`,
    };
  }
  const hasLivingParent = state.family.parentsAndSiblings.some(
    (m) => m.alive && (m.relation === 'Ayah' || m.relation === 'Ibu'),
  );
  if (def.requiresLivingParent && !hasLivingParent) {
    return { state, error: 'Tidak ada orang tua yang masih hidup untuk kegiatan ini.' };
  }
  const cost = atParentsHome || state.age < 18 ? 0 : def.costAdult;
  if (cost > 0 && state.cash < cost) {
    return { state, error: `Kas tidak cukup (butuh Rp ${cost} juta).` };
  }
  const nextSpouse =
    def.spouseClosenessDelta && state.family.spouse
      ? { ...state.family.spouse, closeness: clamp(state.family.spouse.closeness + def.spouseClosenessDelta, 0, 100) }
      : state.family.spouse;
  const nextDating =
    !nextSpouse && def.datingClosenessDelta && state.family.dating
      ? { ...state.family.dating, closeness: clamp(state.family.dating.closeness + def.datingClosenessDelta, 0, 100) }
      : state.family.dating;
  const costLabel = cost === 0 ? 'Gratis' : `Rp ${cost} jt`;
  const nextUsed = fa.orangtua + 1;
  return {
    def,
    state: {
      ...state,
      cash: state.cash - cost,
      stats: applyStatDelta(state.stats, def.statDelta),
      worldMeta: {
        ...meta,
        familyActivity: { ...fa, orangtua: nextUsed },
      },
      family: {
        ...state.family,
        spouse: nextSpouse,
        dating: nextDating,
        familyPressure: clamp(state.family.familyPressure + def.pressureDelta, 0, 100),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `${def.logText} (${costLabel}, ${nextUsed}/${limit} thn ini).`,
          type: 'good',
        },
      ],
    },
  };
}

export function getFamilyVisitQuota(state: GameState, target: 'keluarga' | 'orangtua') {
  const { fa } = getFamilyActivityQuota(state);
  const used = fa[target];
  const totalLimit = FAMILY_ANNUAL_LIMITS[target];
  return {
    used,
    freeLimit: 2,
    paidLimit: 3,
    totalLimit,
    freeLeft: Math.max(0, 2 - used),
    paidLeft: Math.max(0, 3 - Math.max(0, used - 2)),
    totalLeft: Math.max(0, totalLimit - used),
    basePaidCost: target === 'orangtua' ? 2 : 5,
    nextIsFree: state.age < 18 || used < 2,
    nextCost: state.age < 18 || used < 2 ? 0 : target === 'orangtua' ? 2 : 5,
  };
}

export function dateOrGift(state: GameState, kind: 'kencan' | 'hadiah'): { state: GameState; error?: string } {
  const { meta, fa } = getFamilyActivityQuota(state);
  if (fa.kencan >= FAMILY_ANNUAL_LIMITS.kencan) {
    return {
      state,
      error: `Batas kencan/hadiah tahun ini tercapai (${FAMILY_ANNUAL_LIMITS.kencan}x/tahun). Lanjut tahun berikutnya.`,
    };
  }
  const cost = kind === 'kencan' ? 3 : 12;
  if (state.cash < cost) return { state, error: `Kas tidak cukup (Rp ${cost} juta)` };
  const gain = kind === 'kencan' ? randInt(10, 16) : randInt(20, 28);
  const nextMeta: WorldMeta = {
    ...meta,
    familyActivity: { ...fa, kencan: fa.kencan + 1 },
  };
  if (state.family.spouse) {
    return {
      state: {
        ...state,
        cash: state.cash - cost,
        worldMeta: nextMeta,
        family: { ...state.family, spouse: { ...state.family.spouse, closeness: clamp(state.family.spouse.closeness + gain, 0, 100) } },
        log: [...state.log, { year: state.year, age: state.age, text: `${kind === 'kencan' ? 'Kencan' : 'Hadiah'} untuk pasangan: kedekatan +${gain} (${fa.kencan + 1}/${FAMILY_ANNUAL_LIMITS.kencan} thn ini).`, type: 'good' }],
      },
    };
  }
  if (!state.family.dating) return { state, error: 'Belum ada pasangan pendekatan.' };
  return {
    state: {
      ...state,
      cash: state.cash - cost,
      worldMeta: nextMeta,
      family: { ...state.family, dating: { ...state.family.dating, closeness: clamp(state.family.dating.closeness + gain, 0, 100) } },
      log: [...state.log, { year: state.year, age: state.age, text: `${kind === 'kencan' ? 'Kencan' : 'Hadiah'} dengan ${state.family.dating.name}: kedekatan +${gain} (${fa.kencan + 1}/${FAMILY_ANNUAL_LIMITS.kencan} thn ini).`, type: 'good' }],
    },
  };
}

export function proposeAndMarry(state: GameState, weddingType: 'sederhana' | 'besar'): { state: GameState; error?: string } {
  const d = state.family.dating;
  if (!d) return { state, error: 'Belum ada pasangan pendekatan.' };
  if (state.cash < 100) return { state, error: 'Lamaran membutuhkan kas minimal Rp 100 juta.' };
  if (d.closeness < 70) {
    return { state: { ...state, family: { ...state.family, dating: { ...d, closeness: Math.max(0, d.closeness - 18) } }, log: [...state.log, { year: state.year, age: state.age, text: `Lamaran ditolak karena kedekatan <70.`, type: 'warn' }] }, error: 'Lamaran ditolak! Kedekatan minimal 70.' };
  }
  const cost = weddingType === 'sederhana' ? 20 : 200;
  if (state.cash < cost) return { state, error: `Kas tidak cukup (Rp ${cost} juta).` };
  return {
    state: {
      ...state,
      cash: state.cash - cost,
      stats: applyStatDelta(state.stats, { [d.bonusStat]: d.bonusAmount, popularitas: weddingType === 'besar' ? 8 : 2 }),
      ottRisk: clamp(state.ottRisk + (weddingType === 'besar' ? 3 : 0), 0, 100),
      family: { ...state.family, dating: null, spouse: { ...d, weddingType, yearsMarried: 0, scrutiny: weddingType === 'besar' ? 15 : 0 } },
      log: [...state.log, { year: state.year, age: state.age, text: `Resmi menikah (${weddingType}) dengan ${d.name}!`, type: 'milestone' }],
    },
  };
}

export function breakupDating(state: GameState): { state: GameState; error?: string } {
  const d = state.family.dating;
  if (!d) return { state, error: 'Belum ada pasangan pendekatan.' };
  return {
    state: {
      ...state,
      family: { ...state.family, dating: null },
      log: [...state.log, { year: state.year, age: state.age, text: `Mengakhiri pendekatan dengan ${d.name}.`, type: 'info' }],
    },
  };
}

export function divorceSpouse(state: GameState): { state: GameState; error?: string } {
  const sp = state.family.spouse;
  if (!sp) return { state, error: 'Saat ini belum memiliki pasangan resmi.' };
  const legalFee = Math.min(Math.max(0, state.cash), 15);
  const popPenalty = state.career.politicalLevel >= 3 ? -6 : -2;
  return {
    state: {
      ...state,
      cash: state.cash - legalFee,
      stats: applyStatDelta(state.stats, { popularitas: popPenalty, kesehatan: -3 }),
      family: {
        ...state.family,
        spouse: null,
        divorcePenaltyYears: 2,
        familyPressure: clamp(state.family.familyPressure + 10, 0, 100),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Resmi bercerai dari ${sp.name}${legalFee > 0 ? ` (biaya sidang/nafkah Rp ${legalFee} jt)` : ''}.`,
          type: 'warn',
        },
      ],
    },
  };
}

export function tryHaveChild(state: GameState): { state: GameState; error?: string } {
  const sp = state.family.spouse;
  if (!sp) return { state, error: 'Program anak membutuhkan pasangan yang sudah menikah.' };
  if (state.family.lastChildYear === state.year) {
    return { state, error: 'Program anak hanya dapat dilakukan 1 kali per tahun. Lanjut ke tahun berikutnya.' };
  }
  if (state.family.children.length >= 4) return { state, error: 'Sudah memiliki 4 anak (batas maksimal permainan).' };
  if (state.age < 18 || state.age > 52) return { state, error: 'Program anak hanya tersedia pada usia 18–52 tahun.' };
  if (sp.closeness < 55) return { state, error: 'Kedekatan pasangan minimal 55 untuk program anak.' };
  const cost = 5;
  if (state.cash < cost) return { state, error: 'Kas tidak cukup untuk pemeriksaan & persiapan (Rp 5 juta).' };

  const gender: Gender = Math.random() < 0.5 ? 'male' : 'female';
  const childId = `cld_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const firstName = generateRandomOfficialName(gender, { formalThreePart: false, provinceId: state.provinceId }).firstName;
  const childName = `${firstName} ${state.dynastyName}`;
  const baby: ChildState = {
    id: childId,
    name: childName,
    gender,
    age: 0,
    stats: {
      kesehatan: 75,
      kecerdasan: clamp(Math.round(state.stats.kecerdasan * 0.35 + randInt(12, 22)), 10, 50),
      karisma: clamp(Math.round(state.stats.karisma * 0.3 + randInt(10, 20)), 10, 50),
      integritas: clamp(Math.round(state.stats.integritas * 0.35 + randInt(12, 22)), 10, 50),
      popularitas: clamp(Math.round(state.stats.popularitas * 0.15 + 5), 5, 35),
      jaringan: clamp(Math.round(state.stats.jaringan * 0.25 + 5), 5, 40),
    },
    schoolStatus: 'Bayi / Di rumah',
    schoolTrack: 'negeri',
    annualCost: 8,
    notableEvent: `Lahir sehat di ${state.regencyName} pada tahun ${state.year}.`,
    avatarSeed: normalizeAvatarSeed(childId),
  };

  return {
    state: {
      ...state,
      cash: state.cash - cost,
      stats: applyStatDelta(state.stats, { kesehatan: 2, popularitas: 2 }),
      family: {
        ...state.family,
        spouse: { ...sp, closeness: clamp(sp.closeness + 8, 0, 100) },
        children: [...state.family.children, baby],
        lastChildYear: state.year,
        familyPressure: clamp(state.family.familyPressure - 6, 0, 100),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Selamat! Program anak berhasil — lahir ${childName} (${gender === 'male' ? 'Laki-laki' : 'Perempuan'}).`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function spendFamilyTime(
  state: GameState,
  target: 'keluarga' | 'orangtua' | 'anak',
): { state: GameState; error?: string } {
  const { meta, fa } = getFamilyActivityQuota(state);
  const limit = FAMILY_ANNUAL_LIMITS[target];
  if (fa[target] >= limit) {
    return {
      state,
      error: `Batas aktivitas ${target} tahun ini tercapai (${limit}x/tahun). Lanjut tahun berikutnya.`,
    };
  }
  const nextMeta: WorldMeta = {
    ...meta,
    familyActivity: { ...fa, [target]: fa[target] + 1 },
  };

  if (target === 'keluarga') {
    const quota = getFamilyVisitQuota(state, 'keluarga');
    const cost = quota.nextCost;
    if (cost > 0 && state.cash < cost) return { state, error: `Kas tidak cukup (Rp ${cost} juta).` };
    const nextSpouse = state.family.spouse
      ? { ...state.family.spouse, closeness: clamp(state.family.spouse.closeness + 14, 0, 100) }
      : null;
    const nextDating = !nextSpouse && state.family.dating
      ? { ...state.family.dating, closeness: clamp(state.family.dating.closeness + 10, 0, 100) }
      : state.family.dating;
    const costLabel = cost === 0 ? 'Gratis' : `Rp ${cost} jt`;
    return {
      state: {
        ...state,
        cash: state.cash - cost,
        stats: applyStatDelta(state.stats, { kesehatan: 3, karisma: 1 }),
        worldMeta: nextMeta,
        family: {
          ...state.family,
          spouse: nextSpouse,
          dating: nextDating,
          familyPressure: clamp(state.family.familyPressure - 8, 0, 100),
        },
        log: [...state.log, { year: state.year, age: state.age, text: `Silaturahmi keluarga besar (${costLabel}, kesehatan +3, karisma +1, ${fa.keluarga + 1}/${limit} thn ini).`, type: 'good' }],
      },
    };
  }

  if (target === 'orangtua') {
    const hasLivingParent = state.family.parentsAndSiblings.some(
      (m) => m.alive && (m.relation === 'Ayah' || m.relation === 'Ibu'),
    );
    if (!hasLivingParent) {
      return {
        state,
        error: isLivingAtParentsHome(state)
          ? 'Tidak ada orang tua yang masih hidup.'
          : 'Tidak ada orang tua yang masih hidup untuk dikunjungi.',
      };
    }
    const atParentsHome = isLivingAtParentsHome(state);
    const quota = getFamilyVisitQuota(state, 'orangtua');
    const cost = atParentsHome ? 0 : quota.nextCost;
    if (cost > 0 && state.cash < cost) return { state, error: `Kas tidak cukup (Rp ${cost} juta).` };
    const costLabel = cost === 0 ? 'Gratis' : `Rp ${cost} jt`;
    return {
      state: {
        ...state,
        cash: state.cash - cost,
        stats: applyStatDelta(state.stats, { integritas: 2, kesehatan: 1 }),
        worldMeta: nextMeta,
        family: {
          ...state.family,
          familyPressure: clamp(state.family.familyPressure - 10, 0, 100),
        },
        log: [
          ...state.log,
          {
            year: state.year,
            age: state.age,
            text: atParentsHome
              ? `Membantu & menghabiskan waktu bersama orang tua di rumah (${costLabel}, integritas +2, tekanan -10, ${fa.orangtua + 1}/${limit} thn ini).`
              : `Mengunjungi & berbakti kepada orang tua (${costLabel}, integritas +2, tekanan -10, ${fa.orangtua + 1}/${limit} thn ini).`,
            type: 'good',
          },
        ],
      },
    };
  }

  if (state.family.children.length === 0) return { state, error: 'Belum memiliki anak.' };
  const cost = 3;
  if (state.cash < cost) return { state, error: 'Kas tidak cukup (Rp 3 juta).' };
  return {
    state: {
      ...state,
      cash: state.cash - cost,
      stats: applyStatDelta(state.stats, { integritas: 1, kesehatan: 1 }),
      worldMeta: nextMeta,
      family: {
        ...state.family,
        children: state.family.children.map((c) => ({
          ...c,
          stats: applyStatDelta(c.stats, { kecerdasan: 3, karisma: 2, kesehatan: 2 }),
          notableEvent: `Didampingi orang tua belajar & bermain pada usia ${c.age} thn.`,
        })),
      },
      log: [...state.log, { year: state.year, age: state.age, text: `Menemani anak belajar & bermain (kecerdasan & karisma anak naik, ${fa.anak + 1}/${limit} thn ini).`, type: 'good' }],
    },
  };
}

export function joinOrSwitchParty(state: GameState, partyId: string): { state: GameState; error?: string } {
  if (state.age < 17) return { state, error: 'Pendaftaran partai dibuka mulai usia 17 tahun.' };
  const target = state.parties.find((p) => p.id === partyId);
  if (!target) return { state, error: 'Partai tidak ditemukan.' };
  if (state.stats.jaringan + state.stats.karisma < 40) return { state, error: 'Syarat masuk partai: Jaringan + Karisma minimal 40.' };
  const switching = state.career.partyId !== null && state.career.partyId !== partyId;
  const meta = ensureWorldMeta(state);
  const becameKader = state.career.politicalLevel < 1;
  return {
    state: {
      ...state,
      stats: switching ? applyStatDelta(state.stats, { popularitas: -5 }) : state.stats,
      career: {
        ...state.career,
        partyId,
        partyRank: 'kader',
        partyLoyalty: switching ? 30 : 50,
        politicalLevel: Math.max(state.career.politicalLevel, 1),
        politicalTitle: state.career.politicalLevel < 1 ? POLITICAL_LADDER[1].titleId : state.career.politicalTitle,
        politicalHistory: pushPoliticalHistory(state.career.politicalHistory, {
          year: state.year,
          age: state.age,
          kind: switching ? 'partai_pindah' : 'partai_gabung',
          title: switching ? `Pindah ke ${target.shortName}` : `Bergabung dengan ${target.shortName}`,
          detail: switching ? `Berpindah partai ke ${target.name} (loyalitas mulai 30).` : `Resmi menjadi kader ${target.name}.`,
          officeLevel: Math.max(state.career.politicalLevel, 1),
          partyId,
        }),
      },
      worldMeta: {
        ...meta,
        governance: becameKader
          ? { ...(meta.governance ?? {}), trust: TRUST_DEFAULT, lastSanctionMessage: null }
          : meta.governance,
      },
      log: [...state.log, { year: state.year, age: state.age, text: switching ? `Pindah ke ${target.name} (loyalitas 30, popularitas -5).` : `Bergabung sebagai kader ${target.name}!`, type: switching ? 'warn' : 'milestone' }],
    },
  };
}

export function getPartyActionsUsedThisYear(state: GameState): number {
  if (state.career.partyActionsYear === state.year) {
    return state.career.partyActionsUsedThisYear ?? 0;
  }
  return state.career.partyActionThisYear ? 1 : 0;
}

export function getPartyActivityIdsUsedThisYear(state: GameState): string[] {
  if (state.career.partyActionsYear === state.year) {
    return state.career.partyActivityIdsThisYear ?? [];
  }
  return [];
}

export function performPartyActivity(
  state: GameState,
  activity: PartyActivityId,
): { state: GameState; error?: string; summary?: string } {
  if (!state.career.partyId) return { state, error: 'Belum menjadi anggota partai.' };
  const used = getPartyActionsUsedThisYear(state);
  if (used >= MAX_PARTY_ACTIONS_PER_YEAR) {
    return { state, error: `Kuota ${MAX_PARTY_ACTIONS_PER_YEAR} aktivitas partai tahun ${state.year} sudah terpakai.` };
  }
  const usedIds = getPartyActivityIdsUsedThisYear(state);
  if (activity !== 'turun_warga' && usedIds.includes(activity)) {
    return { state, error: 'Aktivitas ini sudah dilaksanakan tahun ini. Pilih kegiatan lain.' };
  }

  const def =
    activity === 'turun_warga'
      ? {
          id: 'turun_warga',
          name: 'Blusukan Warga',
          personalCostJt: 0,
          loyaltyDelta: 5,
          popularitasDelta: 2,
          jaringanDelta: 1,
          integritasDelta: 0,
          treasuryDelta: 0,
          cadreDelta: 0,
          solidarityDelta: 0,
          electabilityDelta: 0.2,
          ottRiskDelta: 0,
          effectHint: 'Loyalitas +5 · Populer +2',
          outcomeNote: 'Blusukan mendekatkan Anda kepada konstituen akar rumput.',
        }
      : PARTY_ACTIVITY_MAP[activity];

  if (!def) return { state, error: 'Jenis aktivitas partai tidak ditemukan.' };
  if (def.personalCostJt > 0 && state.cash < def.personalCostJt) {
    return {
      state,
      error: `Dana pribadi belum cukup. Butuh Rp ${def.personalCostJt} jt untuk ${def.name}.`,
    };
  }

  const nextCash = state.cash - def.personalCostJt;
  const nextLoyalty = clamp(state.career.partyLoyalty + def.loyaltyDelta, 0, 100);
  const nextStats = applyStatDelta(state.stats, {
    jaringan: def.jaringanDelta,
    popularitas: def.popularitasDelta,
    integritas: def.integritasDelta,
  });
  const nextOtt = clamp(state.ottRisk + def.ottRiskDelta, 0, 100);
  const nextParties = state.parties.map((p) => {
    if (p.id !== state.career.partyId) return p;
    return {
      ...p,
      treasury: clamp(p.treasury + def.treasuryDelta, 10, 100),
      cadreMachine: clamp(p.cadreMachine + def.cadreDelta, 10, 100),
      solidarity: clamp(p.solidarity + def.solidarityDelta, 10, 100),
      electability: Number(clamp(p.electability + def.electabilityDelta, 0.5, 45).toFixed(1)),
    };
  });

  const meta = ensureWorldMeta(state);
  const delayYears = meta.governance?.promotionDelayYears ?? 0;
  let nextRank: PartyRank = state.career.partyRank;
  let nextLevel = state.career.politicalLevel;
  let nextTitle = state.career.politicalTitle;
  let nextSalary = state.career.politicalSalary;
  let promoted = false;
  if (nextLoyalty >= 55 && nextRank === 'kader') nextRank = 'ranting';
  if (nextLoyalty >= 65 && nextRank === 'ranting' && nextStats.jaringan >= 40) {
    if (delayYears > 0 && nextLevel < 2) {
      // Sanksi Ketua DPC: tertunda naik jabatan 1 tahun
    } else {
      nextRank = 'cabang';
      if (nextLevel < 2) {
        nextLevel = 2;
        nextTitle = POLITICAL_LADDER[2].titleId;
        nextSalary = POLITICAL_LADDER[2].salary;
        promoted = true;
      }
    }
  }
  if (nextLoyalty >= 72 && nextRank === 'cabang' && nextStats.jaringan >= 48) {
    nextRank = 'wilayah';
  }
  if (nextLoyalty >= 82 && nextRank === 'wilayah' && nextStats.jaringan >= 56) {
    nextRank = 'pusat';
  }

  const nextUsed = used + 1;
  const nextUsedIds = [...usedIds, activity];
  const delayNote =
    delayYears > 0 && nextLoyalty >= 65 && nextRank === 'ranting'
      ? ' (Kenaikan tertunda sanksi Ketua DPC)'
      : '';
  const summary = promoted
    ? `${def.name} selesai (${def.effectHint}). Naik jabatan menjadi Pengurus DPC!`
    : `${def.name} selesai (${def.effectHint}).${delayNote}`;

  return {
    summary,
    state: {
      ...state,
      cash: nextCash,
      stats: nextStats,
      ottRisk: nextOtt,
      parties: nextParties,
      career: {
        ...state.career,
        partyLoyalty: nextLoyalty,
        partyRank: nextRank,
        partyActionThisYear: nextUsed >= MAX_PARTY_ACTIONS_PER_YEAR,
        partyActionsUsedThisYear: nextUsed,
        partyActionsYear: state.year,
        partyActivityIdsThisYear: nextUsedIds,
        politicalLevel: nextLevel,
        politicalTitle: nextTitle,
        politicalSalary: nextSalary,
      },
      worldMeta: {
        ...meta,
        governance: promoted
          ? { ...(meta.governance ?? {}), trust: TRUST_DEFAULT, lastSanctionMessage: null }
          : meta.governance,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `${def.name}: ${def.outcomeNote} (${def.effectHint})${promoted ? ' · Naik jabatan menjadi Pengurus DPC!' : ''}${delayNote}`,
          type: promoted ? 'milestone' : def.ottRiskDelta > 0 ? 'warn' : 'good',
        },
      ],
    },
  };
}

export function foundCustomParty(
  state: GameState,
  params: {
    name: string;
    shortName: string;
    colorHex?: string;
    ideology?: PartyIdeology;
    councilType?: PartyCouncilType;
  },
): { state: GameState; error?: string; summary?: string } {
  if (state.age < 17) {
    return { state, error: 'Minimal usia 17 tahun untuk mendirikan partai politik.' };
  }
  const cleanName = params.name.trim().replace(/\s+/g, ' ');
  const cleanShort = params.shortName.trim().replace(/\s+/g, ' ');
  if (cleanName.length < 5) {
    return { state, error: 'Nama resmi partai minimal 5 karakter.' };
  }
  if (cleanShort.length < 2 || cleanShort.length > 20) {
    return { state, error: 'Singkatan partai harus 2–20 karakter.' };
  }
  if (state.cash < PARTY_FOUNDING_COST_JT) {
    return {
      state,
      error: `Kas pribadi belum cukup. Pendirian partai memerlukan Rp ${PARTY_FOUNDING_COST_JT.toLocaleString('id-ID')} jt (Rp 10 Miliar).`,
    };
  }
  const dup = state.parties.some(
    (p) =>
      p.name.toLowerCase() === cleanName.toLowerCase() ||
      p.shortName.toLowerCase() === cleanShort.toLowerCase(),
  );
  if (dup) {
    return { state, error: 'Nama atau singkatan partai sudah terdaftar. Gunakan nama lain yang unik.' };
  }

  const ideology = params.ideology ?? 'pancasila';
  const ideologyDef = PARTY_IDEOLOGIES.find((i) => i.id === ideology) ?? PARTY_IDEOLOGIES[0];
  const councilType: PartyCouncilType = params.councilType ?? ideologyDef.defaultCouncil;
  const slug = cleanShort
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const id = `custom_${slug || 'partai'}_${Date.now().toString(36).slice(-4)}`;

  const newParty: PartyState = {
    id,
    name: cleanName,
    shortName: cleanShort,
    status: 'Verifikasi Kemenkumham & KPU',
    electability: 1.5,
    treasury: 32,
    cadreMachine: 22,
    solidarity: 88,
    relation: 100,
    isPlayerFounded: true,
    ideology,
    colorHex: params.colorHex || '#B83224',
    councilType,
    verified: false,
    coverage: {
      dpwPct: 20,
      dpdPct: 15,
      dpcPct: 10,
    },
    realCashJt: 1500,
    foundedYear: state.year,
    founderName: `${state.firstName} ${state.dynastyName}`.trim(),
  };

  const nextParties = normalizePartyElectability([...state.parties, newParty]);
  const nextLevel = Math.max(state.career.politicalLevel, 2);
  const nextTitle =
    state.career.politicalLevel < 2 ? POLITICAL_LADDER[2].titleId : state.career.politicalTitle;
  const nextSalary =
    state.career.politicalLevel < 2 ? POLITICAL_LADDER[2].salary : state.career.politicalSalary;

  const summary = `Partai ${cleanName} (${cleanShort}) resmi berdiri! Anda menjadi Ketua Umum. Lengkapi verifikasi DPW 100%, DPD 75%, & DPC 50% untuk lolos KPU.`;
  return {
    summary,
    state: {
      ...state,
      cash: state.cash - PARTY_FOUNDING_COST_JT,
      parties: nextParties,
      stats: applyStatDelta(state.stats, {
        popularitas: 8,
        jaringan: 8,
        karisma: 4,
      }),
      career: {
        ...state.career,
        partyId: id,
        partyRank: 'ketum',
        partyDppRole: undefined,
        partyOfficeSinceYear: state.year,
        partyLoyalty: 100,
        partyActionThisYear: false,
        partyActionsUsedThisYear: 0,
        partyActionsYear: state.year,
        partyActivityIdsThisYear: [],
        politicalLevel: nextLevel,
        politicalTitle: nextTitle,
        politicalSalary: nextSalary,
        politicalHistory: [
          ...(state.career.politicalHistory ?? []),
          {
            id: `pol_found_${Date.now()}`,
            year: state.year,
            age: state.age,
            kind: 'partai_gabung',
            title: `Pendiri & Ketua Umum ${cleanShort}`,
            detail: `Mendirikan ${cleanName} (Rp 10 Miliar) dan memulai verifikasi bertahap KPU.`,
            officeLevel: nextLevel,
            partyId: id,
          },
        ],
      },
      family: {
        ...state.family,
        legacyPoints: state.family.legacyPoints + 6,
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'milestone' },
      ],
    },
  };
}

export function injectPartyFunds(
  state: GameState,
  amountJt: number,
): { state: GameState; error?: string; summary?: string } {
  const partyId = state.career.partyId;
  if (!partyId) return { state, error: 'Bergabung atau dirikan partai terlebih dahulu.' };
  const amount = Math.round(amountJt);
  if (amount < 50) return { state, error: 'Minimal suntik dana partai adalah Rp 50 jt.' };
  if (state.cash < amount) {
    return { state, error: `Kas pribadi belum cukup (butuh Rp ${amount.toLocaleString('id-ID')} jt).` };
  }
  const target = state.parties.find((p) => p.id === partyId);
  if (!target) return { state, error: 'Data partai tidak ditemukan.' };

  const treasuryBoost = Math.max(1, Math.min(25, Math.round(amount / 120)));
  const cadreBoost = amount >= 1000 ? 4 : amount >= 500 ? 2 : 1;
  const loyaltyBoost = amount >= 1000 ? 10 : amount >= 500 ? 6 : 3;
  const relationBoost = amount >= 1000 ? 10 : amount >= 500 ? 6 : 3;
  const jaringanBoost = amount >= 1000 ? 3 : amount >= 500 ? 2 : 1;

  const nextParties = state.parties.map((p) =>
    p.id === partyId
      ? {
          ...p,
          realCashJt: (p.realCashJt ?? Math.max(500, p.treasury * 30)) + amount,
          treasury: clamp(p.treasury + treasuryBoost, 0, 100),
          cadreMachine: clamp(p.cadreMachine + cadreBoost, 0, 100),
          relation: clamp(p.relation + relationBoost, 0, 100),
        }
      : p,
  );

  const summary = `Suntik dana Rp ${amount.toLocaleString('id-ID')} jt ke kas ${target.shortName} (Loyalitas +${loyaltyBoost}, Hubungan +${relationBoost}, Mesin Kader +${cadreBoost}).`;
  return {
    summary,
    state: {
      ...state,
      cash: state.cash - amount,
      parties: nextParties,
      stats: applyStatDelta(state.stats, { jaringan: jaringanBoost }),
      career: {
        ...state.career,
        partyLoyalty: clamp(state.career.partyLoyalty + loyaltyBoost, 0, 100),
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'good' },
      ],
    },
  };
}

export function expandPartyStructure(
  state: GameState,
  expansionId: PartyExpansionId,
  fundingSource: 'party' | 'personal' = 'party',
): { state: GameState; error?: string; summary?: string } {
  const partyId = state.career.partyId;
  if (!partyId) return { state, error: 'Bergabung atau dirikan partai terlebih dahulu.' };
  const party = state.parties.find((p) => p.id === partyId);
  if (!party) return { state, error: 'Data partai tidak ditemukan.' };

  const canManage =
    state.career.partyRank === 'ketum' ||
    state.career.partyRank === 'pusat' ||
    Boolean(party.isPlayerFounded);
  if (!canManage) {
    return {
      state,
      error: 'Perluasan struktur partai hanya dapat dipimpin Pengurus DPP atau Ketua Umum.',
    };
  }

  const def = PARTY_EXPANSION_OPTIONS.find((e) => e.id === expansionId);
  if (!def) return { state, error: 'Program ekspansi partai tidak ditemukan.' };

  const hasBendumDiscount = state.career.partyDppRole === 'bendum';
  const effectiveCost = hasBendumDiscount ? Math.round(def.costJt * 0.85) : def.costJt;
  const currentPartyCash = party.realCashJt ?? Math.max(500, party.treasury * 30);

  if (fundingSource === 'party' && currentPartyCash < effectiveCost) {
    return {
      state,
      error: `Kas partai belum cukup (butuh Rp ${effectiveCost.toLocaleString('id-ID')} jt, tersedia Rp ${currentPartyCash.toLocaleString('id-ID')} jt). Suntik dana dulu atau pakai Kas Pribadi.`,
    };
  }
  if (fundingSource === 'personal' && state.cash < effectiveCost) {
    return {
      state,
      error: `Kas pribadi belum cukup (butuh Rp ${effectiveCost.toLocaleString('id-ID')} jt).`,
    };
  }

  const prevCoverage = party.coverage ?? {
    dpwPct: party.isPlayerFounded ? 20 : 100,
    dpdPct: party.isPlayerFounded ? 15 : 80,
    dpcPct: party.isPlayerFounded ? 10 : 60,
  };
  let nextCoverage = { ...prevCoverage };
  let electGain = 0;
  let cadreGain = 0;
  let solidarityGain = 0;
  let relationGain = 0;
  let popGain = 0;

  if (expansionId === 'dpw') {
    if (prevCoverage.dpwPct >= 100) {
      return { state, error: 'Struktur DPW sudah mencapai 100% seluruh provinsi.' };
    }
    nextCoverage = { ...nextCoverage, dpwPct: clamp(prevCoverage.dpwPct + 20, 0, 100) };
    cadreGain = 5;
    electGain = 0.5;
  } else if (expansionId === 'dpd') {
    if (prevCoverage.dpdPct >= 100) {
      return { state, error: 'Struktur DPD kabupaten/kota sudah maksimal (100%).' };
    }
    nextCoverage = { ...nextCoverage, dpdPct: clamp(prevCoverage.dpdPct + 15, 0, 100) };
    cadreGain = 6;
    electGain = 0.6;
  } else if (expansionId === 'dpc') {
    if (prevCoverage.dpcPct >= 100) {
      return { state, error: 'Struktur DPC/PAC kecamatan sudah maksimal (100%).' };
    }
    nextCoverage = { ...nextCoverage, dpcPct: clamp(prevCoverage.dpcPct + 15, 0, 100) };
    cadreGain = 7;
    electGain = 0.7;
  } else if (expansionId === 'ranting') {
    cadreGain = 10;
    electGain = 0.8;
  } else if (expansionId === 'media') {
    electGain = 1.4;
    popGain = 3;
  } else if (expansionId === 'konsolidasi') {
    solidarityGain = 12;
    relationGain = 5;
  }

  // Bonus peran DPP (Ketua Harian -> solidaritas, Sekjen -> kaderisasi)
  if (state.career.partyDppRole === 'ketua_harian') {
    solidarityGain += 2;
  } else if (state.career.partyDppRole === 'sekjen') {
    cadreGain += 2;
  }

  const wasVerified = party.verified !== false && !party.isPlayerFounded
    ? true
    : Boolean(party.verified);
  const meetsTargets =
    nextCoverage.dpwPct >= PARTY_VERIFICATION_TARGETS.dpw &&
    nextCoverage.dpdPct >= PARTY_VERIFICATION_TARGETS.dpd &&
    nextCoverage.dpcPct >= PARTY_VERIFICATION_TARGETS.dpc;
  const newlyVerified = !wasVerified && meetsTargets;

  const nextParties = normalizePartyElectability(
    state.parties.map((p) => {
      if (p.id !== partyId) return p;
      return {
        ...p,
        coverage: nextCoverage,
        verified: wasVerified || meetsTargets,
        status: wasVerified || meetsTargets ? 'Peserta Pemilu (Terverifikasi KPU)' : p.status,
        realCashJt:
          fundingSource === 'party'
            ? Math.max(0, currentPartyCash - effectiveCost)
            : currentPartyCash,
        electability: p.electability + electGain + (newlyVerified ? 1.5 : 0),
        cadreMachine: clamp(p.cadreMachine + cadreGain, 0, 100),
        solidarity: clamp(p.solidarity + solidarityGain, 0, 100),
        relation: clamp(p.relation + relationGain, 0, 100),
      };
    }),
  );

  const summary = newlyVerified
    ? `${def.label} selesai! ${party.shortName} resmi LOLOS Verifikasi KPU (DPW 100%, DPD ≥75%, DPC ≥50%) sebagai Peserta Pemilu!`
    : `${def.label} selesai (${hasBendumDiscount ? 'diskon Bendum 15% · ' : ''}biaya Rp ${effectiveCost.toLocaleString('id-ID')} jt dari ${fundingSource === 'party' ? 'Kas Partai' : 'Kas Pribadi'}).`;

  return {
    summary,
    state: {
      ...state,
      cash: fundingSource === 'personal' ? state.cash - effectiveCost : state.cash,
      parties: nextParties,
      stats: applyStatDelta(state.stats, {
        popularitas: popGain + (newlyVerified ? 5 : 0),
        jaringan: expansionId === 'dpw' || expansionId === 'dpd' || expansionId === 'dpc' ? 2 : 1,
      }),
      career: {
        ...state.career,
        partyLoyalty: clamp(state.career.partyLoyalty + 3, 0, 100),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: summary,
          type: newlyVerified ? 'milestone' : 'good',
        },
      ],
    },
  };
}

export function setPartyDppRole(
  state: GameState,
  role: PartyDppRole,
): { state: GameState; error?: string; summary?: string } {
  const partyId = state.career.partyId;
  if (!partyId) return { state, error: 'Bergabung dengan partai terlebih dahulu.' };
  if (state.career.partyRank !== 'pusat' && state.career.partyRank !== 'ketum') {
    return {
      state,
      error: 'Jabatan strategis DPP (Ketua Harian / Sekjen / Bendum) terbuka mulai tingkat Pengurus DPP.',
    };
  }
  const def = PARTY_DPP_ROLES.find((r) => r.id === role);
  if (!def) return { state, error: 'Jabatan DPP tidak valid.' };
  if (state.career.partyDppRole === role) {
    return { state, error: `Anda sudah mengemban amanah sebagai ${def.label}.` };
  }
  const summary = `Amanah DPP diperbarui: kini menjabat sebagai ${def.label} (${def.bonusText}).`;
  return {
    summary,
    state: {
      ...state,
      stats: applyStatDelta(state.stats, { jaringan: 1, karisma: 1 }),
      career: {
        ...state.career,
        partyDppRole: role,
        partyOfficeSinceYear: state.career.partyOfficeSinceYear ?? state.year,
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'good' },
      ],
    },
  };
}

export function runForPartyChairman(
  state: GameState,
): { state: GameState; error?: string; summary?: string; won?: boolean } {
  const partyId = state.career.partyId;
  if (!partyId) return { state, error: 'Bergabung dengan partai terlebih dahulu.' };
  const party = state.parties.find((p) => p.id === partyId);
  if (!party) return { state, error: 'Data partai tidak ditemukan.' };
  if (state.career.partyRank === 'ketum') {
    return { state, error: 'Anda sudah menjabat sebagai Ketua Umum partai ini.' };
  }
  if (state.career.partyRank !== 'pusat') {
    return { state, error: 'Maju Munas / Kongres Ketua Umum membutuhkan jabatan minimal Pengurus DPP.' };
  }
  if (state.career.partyLoyalty < 75 || state.stats.jaringan < 55) {
    return { state, error: 'Syarat maju Ketua Umum: Loyalitas ≥75 dan Jaringan ≥55.' };
  }
  const munasCost = 500;
  if (state.cash < munasCost) {
    return { state, error: `Konsolidasi Munas / Kongres memerlukan biaya Rp ${munasCost} jt.` };
  }

  const chance = clamp(
    0.32 +
      (state.career.partyLoyalty - 75) * 0.012 +
      (state.stats.jaringan - 55) * 0.008 +
      (state.stats.popularitas - 40) * 0.004 +
      (party.relation - 50) * 0.005,
    0.18,
    0.88,
  );
  const won = Math.random() < chance;

  if (won) {
    const nextLevel = Math.max(state.career.politicalLevel, 3);
    const nextTitle =
      state.career.politicalLevel < 3 ? POLITICAL_LADDER[3].titleId : state.career.politicalTitle;
    const nextSalary =
      state.career.politicalLevel < 3 ? POLITICAL_LADDER[3].salary : state.career.politicalSalary;
    const nextParties = state.parties.map((p) =>
      p.id === partyId
        ? { ...p, solidarity: clamp(p.solidarity + 6, 0, 100), relation: clamp(p.relation + 15, 0, 100) }
        : p,
    );
    const summary = `Selamat! Melalui Munas/Kongres ${party.shortName}, Anda terpilih secara sah sebagai Ketua Umum (peluang ${Math.round(chance * 100)}%).`;
    return {
      won: true,
      summary,
      state: {
        ...state,
        cash: state.cash - munasCost,
        parties: nextParties,
        stats: applyStatDelta(state.stats, { popularitas: 8, karisma: 5, jaringan: 5 }),
        career: {
          ...state.career,
          partyRank: 'ketum',
          partyDppRole: undefined,
          partyOfficeSinceYear: state.year,
          partyLoyalty: 100,
          politicalLevel: nextLevel,
          politicalTitle: nextTitle,
          politicalSalary: nextSalary,
          politicalHistory: [
            ...(state.career.politicalHistory ?? []),
            {
              id: `pol_munas_${Date.now()}`,
              year: state.year,
              age: state.age,
              kind: 'partai_gabung',
              title: `Ketua Umum ${party.shortName}`,
              detail: `Memenangkan pemilihan Ketua Umum di Munas/Kongres ${party.name}.`,
              officeLevel: nextLevel,
              partyId,
            },
          ],
        },
        family: {
          ...state.family,
          legacyPoints: state.family.legacyPoints + 5,
        },
        log: [
          ...state.log,
          { year: state.year, age: state.age, text: summary, type: 'milestone' },
        ],
      },
    };
  }

  const nextLoyalty = clamp(state.career.partyLoyalty - 8, 20, 100);
  const summary = `Munas/Kongres ${party.shortName}: perolehan suara belum cukup (peluang ${Math.round(chance * 100)}%). Anda tetap di DPP dan bisa maju kembali nanti.`;
  return {
    won: false,
    summary,
    state: {
      ...state,
      cash: state.cash - munasCost,
      stats: applyStatDelta(state.stats, { jaringan: 2, popularitas: 2 }),
      career: {
        ...state.career,
        partyLoyalty: nextLoyalty,
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'warn' },
      ],
    },
  };
}

export function requestPartyRecommendation(state: GameState, targetLevel: number, useMahar: boolean): { state: GameState; error?: string } {
  if (!state.career.partyId) return { state, error: 'Bergabung dengan partai terlebih dahulu.' };
  if (!useMahar && (state.career.partyLoyalty < 60 || state.stats.popularitas < 40)) return { state, error: 'Syarat rekomendasi resmi: Loyalitas ≥60 dan Popularitas ≥40.' };
  if (useMahar && state.cash < 150) return { state, error: 'Mahar politik memerlukan kas pribadi Rp 150 juta.' };
  return {
    state: {
      ...state,
      cash: useMahar ? state.cash - 150 : state.cash,
      // Mahar dibayarkan ke partai (tidak masuk ke dana simpanan/dirtyFunds pribadi), namun tetap menaikkan risiko pemeriksaan KPK
      ottRisk: useMahar ? clamp(state.ottRisk + 14, 0, 100) : state.ottRisk,
      stats: useMahar ? applyStatDelta(state.stats, { integritas: -5 }) : state.stats,
      career: {
        ...state.career,
        recommendedForOfficeLevel: targetLevel,
        maharTotalPaid: (state.career.maharTotalPaid ?? 0) + (useMahar ? 150 : 0),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: useMahar
            ? `Membayar mahar politik Rp 150 jt ke partai untuk rekomendasi ${POLITICAL_LADDER[targetLevel]?.titleId} (integritas -5, risiko pemeriksaan KPK naik).`
            : `Mendapat rekomendasi resmi partai untuk ${POLITICAL_LADDER[targetLevel]?.titleId}.`,
          type: useMahar ? 'warn' : 'milestone',
        },
      ],
    },
  };
}

export function appointToCabinet(state: GameState): { state: GameState; error?: string } {
  const activeRestricted =
    state.career.mustResignToRun ||
    (state.career.bureaucracyTrack !== null && !state.career.resignedFromRestrictedRole);
  if (activeRestricted) {
    return { state, error: 'Aparatur aktif (Hankam, Lembaga, ASN, atau BUMN) wajib mengundurkan diri terlebih dahulu sesuai aturan netralitas pemilu.' };
  }
  if (state.stats.jaringan < 65 || state.career.politicalLevel < 5) {
    return { state, error: 'Syarat penunjukan Menteri: minimal jabatan DPRD Prov/Gubernur/DPR RI dan Jaringan ≥65.' };
  }
  const title = pick(MINISTERIAL_TITLES);
  const meta = ensureWorldMeta(state);
  const termEnd = Math.max(state.year + 1, ensurePresidencyMeta(state).currentTermEnd);
  return {
    state: {
      ...state,
      career: {
        ...state.career,
        politicalLevel: 8,
        politicalTitle: 'Menteri',
        ministerialTitle: title,
        politicalSalary: POLITICAL_LADDER[8].salary,
        ministerialPerformance: 65,
        termStart: state.year,
        termEnd,
        politicalHistory: pushPoliticalHistory(state.career.politicalHistory, {
          year: state.year,
          age: state.age,
          kind: 'dilantik_menteri',
          title: `Dilantik sebagai ${title}`,
          detail: `Ditunjuk Presiden masuk jajaran kabinet (s.d. ${termEnd}).`,
          officeLevel: 8,
          partyId: state.career.partyId,
        }),
      },
      worldMeta: {
        ...meta,
        governance: { ...(meta.governance ?? {}), trust: TRUST_DEFAULT, lastSanctionMessage: null, deputy: null },
      },
      log: [...state.log, { year: state.year, age: state.age, text: `Ditunjuk Presiden sebagai ${title} (periode s.d. ${termEnd})!`, type: 'milestone' }],
      actionRecords: [...state.actionRecords, { year: state.year, age: state.age, type: 'promotion', officeLevel: 8 }],
    },
  };
}

export interface PoliticalOfficeResignInfo {
  canResign: boolean;
  officeLabel: string;
  buttonLabel: string;
  dialogTitle: string;
  description: string;
  consequences: string[];
  danger: boolean;
}

export function getPoliticalOfficeResignInfo(state: GameState): PoliticalOfficeResignInfo {
  const lvl = state.career.politicalLevel;
  const minTitle = state.career.ministerialTitle;
  const officeLabel = minTitle || state.career.politicalTitle || POLITICAL_LADDER[lvl]?.titleId || 'Jabatan Politik';

  if (lvl === 9) {
    return {
      canResign: true,
      officeLabel: 'Presiden RI',
      buttonLabel: 'Mengundurkan Diri',
      dialogTitle: 'Mundur dari Jabatan Presiden RI?',
      description: 'Anda akan mengakhiri masa jabatan Presiden secara sukarela. Sesuai Pasal 8 UUD 1945, Wakil Presiden akan melanjutkan sisa masa jabatan.',
      consequences: [
        'Tunjangan jabatan Presiden berhenti dan kabinet Anda berakhir.',
        'Status tercatat sebagai Mantan Presiden RI.',
        'Janji kampanye yang belum tercapai akan dievaluasi sebagai gagal.',
        'Popularitas (-8) dan kepuasan publik (-10) menurun.',
      ],
      danger: true,
    };
  }
  if (lvl === 8 || Boolean(minTitle)) {
    return {
      canResign: true,
      officeLabel,
      buttonLabel: 'Mengundurkan Diri',
      dialogTitle: `Mundur dari ${officeLabel}?`,
      description: 'Anda akan melepaskan kursi Menteri di kabinet dan kembali ke status politik sebelumnya.',
      consequences: [
        `Kursi ${officeLabel} dan tunjangan ${formatRpLocal(state.career.politicalSalary)}/thn dihentikan.`,
        'Riwayat pengabdian kabinet tetap tercatat sebagai Mantan Menteri.',
        'Anda bebas memilih pekerjaan baru atau mencalonkan diri pada pemilu berikutnya.',
      ],
      danger: true,
    };
  }
  if (lvl >= 3 && lvl <= 7) {
    return {
      canResign: true,
      officeLabel,
      buttonLabel: 'Mengundurkan Diri',
      dialogTitle: `Mundur dari ${officeLabel}?`,
      description: `Anda akan mengundurkan diri secara resmi dari jabatan ${officeLabel} sebelum masa jabatan berakhir.`,
      consequences: [
        `Tunjangan jabatan ${formatRpLocal(state.career.politicalSalary)}/thn dihentikan.`,
        `Status berubah menjadi Mantan ${officeLabel}.`,
        'Janji kampanye yang belum terpenuhi akan dianggap gugur.',
        'Popularitas (-5) dan kepuasan publik (-6) menurun.',
      ],
      danger: true,
    };
  }
  if (lvl === 2) {
    return {
      canResign: true,
      officeLabel: 'Pengurus DPC',
      buttonLabel: 'Mundur dari Pengurus',
      dialogTitle: 'Mundur dari Kepengurusan DPC?',
      description: 'Anda akan melepaskan jabatan Pengurus DPC dan kembali menjadi Kader Partai biasa.',
      consequences: [
        `Tunjangan kepengurusan ${formatRpLocal(state.career.politicalSalary)}/thn berhenti.`,
        'Status keanggotaan partai tetap aktif sebagai Kader.',
      ],
      danger: false,
    };
  }
  if (lvl === 1 && state.career.partyId) {
    const partyName = state.parties.find((p) => p.id === state.career.partyId)?.shortName ?? 'Partai';
    return {
      canResign: true,
      officeLabel: `Kader ${partyName}`,
      buttonLabel: 'Keluar Partai',
      dialogTitle: `Keluar dari ${partyName}?`,
      description: `Anda akan mengundurkan diri dari keanggotaan ${partyName} dan kembali menjadi warga non-partai.`,
      consequences: [
        'Rekomendasi pencalonan partai (jika ada) otomatis dibatalkan.',
        'Loyalitas partai direset menjadi 0.',
      ],
      danger: false,
    };
  }
  return {
    canResign: false,
    officeLabel,
    buttonLabel: 'Mengundurkan Diri',
    dialogTitle: '',
    description: '',
    consequences: [],
    danger: false,
  };
}

function formatRpLocal(million: number): string {
  if (million >= 1000) return `Rp ${(million / 1000).toFixed(million % 1000 === 0 ? 0 : 1)} M`;
  return `Rp ${million} jt`;
}

export function resignFromPoliticalOffice(state: GameState): GameState {
  const lvl = state.career.politicalLevel;
  const minTitle = state.career.ministerialTitle;
  const meta = ensureWorldMeta(state);
  const fullName = `${state.firstName} ${state.dynastyName}`;
  const existingSvc = state.career.serviceHistory ?? [];

  // 1. President (level 9)
  if (lvl === 9) {
    const termsServed = Math.max(1, state.career.presidentialTermsServed ?? 1);
    const prevStart = state.career.termStart ?? Math.max(1900, state.year - 1);
    const presResign = resignPlayerPresident(ensurePresidencyMeta(state), state.year, state.age, fullName);

    let publicApproval = clamp(state.publicApproval - 10, 0, 100);
    let stats = applyStatDelta(state.stats, { popularitas: -8, jaringan: -3 });
    let brokenCount = 0;
    const nextPromises: CampaignPromise[] = (meta.campaignPromises ?? []).map((p) => {
      if (p.status === 'selesai' || p.status === 'gagal') return p;
      const met = isPromiseMetricMet(
        p,
        state.modalEkonomi,
        publicApproval,
        state.budget,
        stats.integritas,
        meta.governance?.trust ?? TRUST_DEFAULT,
      );
      if (!met) brokenCount += 1;
      return { ...p, status: met ? 'selesai' : 'gagal', evaluatedYear: state.year };
    });
    if (brokenCount > 0) {
      publicApproval = clamp(publicApproval - brokenCount * 3, 0, 100);
      stats = applyStatDelta(stats, { popularitas: -brokenCount * 2 });
    }

    return {
      ...state,
      stats,
      publicApproval,
      career: {
        ...state.career,
        formerPresident: true,
        presidentialTermsServed: termsServed,
        politicalLevel: state.career.partyId ? 1 : 0,
        politicalTitle: termsServed >= 2 ? 'Mantan Presiden RI (2 Periode)' : 'Mantan Presiden RI',
        politicalSalary: 0,
        ministerialTitle: null,
        ministerialPerformance: 0,
        recommendedForOfficeLevel: null,
        workStress: 0,
        termStart: undefined,
        termEnd: undefined,
        serviceHistory: [
          ...existingSvc,
          {
            id: `svc_pol_res_${state.year}_${existingSvc.length + 1}`,
            trackId: null,
            institution: 'Kepresidenan RI',
            group: 'politik',
            lastTitle: 'Presiden RI',
            startYear: prevStart,
            endYear: state.year,
            yearsServed: Math.max(1, state.year - prevStart),
            exitStatus: 'mengundurkan_diri',
            note: `Mengundurkan diri secara sukarela; digantikan oleh ${presResign.successorName} (Pasal 8 UUD 1945).`,
          },
        ],
        politicalHistory: pushPoliticalHistory(state.career.politicalHistory, {
          year: state.year,
          age: state.age,
          kind: 'mundur_politik',
          title: 'Mengundurkan Diri dari Presiden RI',
          detail: `Melepaskan jabatan secara sukarela pada tahun ${state.year}. ${presResign.successorName} melanjutkan sisa periode.`,
          officeLevel: 9,
          partyId: state.career.partyId,
        }),
      },
      worldMeta: {
        ...meta,
        presidency: presResign.presidency,
        campaignPromises: nextPromises,
        governance: {
          ...(meta.governance ?? {}),
          trust: TRUST_DEFAULT,
          lastSanctionMessage: null,
          deputy: null,
        },
      },
      log: [
        ...state.log,
        presResign.log,
        {
          year: state.year,
          age: state.age,
          text: `Anda resmi mengundurkan diri dari jabatan Presiden RI (${prevStart}–${state.year}).${brokenCount > 0 ? ` (${brokenCount} janji belum terpenuhi.)` : ''}`,
          type: 'warn',
        },
      ],
    };
  }

  // 2. Minister (level 8 or holds ministerialTitle)
  if (lvl === 8 || Boolean(minTitle)) {
    const oldTitle = minTitle || state.career.politicalTitle || 'Menteri';
    const prevStart = state.career.termStart ?? state.career.jobStartYear ?? state.year;
    return {
      ...state,
      stats: applyStatDelta(state.stats, { popularitas: -4 }),
      publicApproval: clamp(state.publicApproval - 4, 0, 100),
      career: {
        ...state.career,
        politicalLevel: state.career.partyId ? 1 : 0,
        politicalTitle: 'Mantan Menteri',
        politicalSalary: 0,
        workTitle: state.career.workTitle === oldTitle ? 'Tidak Bekerja' : state.career.workTitle,
        ministerialTitle: null,
        ministerialPerformance: 0,
        recommendedForOfficeLevel: null,
        workStress: 0,
        termStart: undefined,
        termEnd: undefined,
        serviceHistory: [
          ...existingSvc,
          {
            id: `svc_pol_res_${state.year}_${existingSvc.length + 1}`,
            trackId: null,
            institution: 'Kabinet Pemerintahan RI',
            group: 'politik',
            lastTitle: oldTitle,
            startYear: prevStart,
            endYear: state.year,
            yearsServed: Math.max(1, state.year - prevStart),
            exitStatus: 'mengundurkan_diri',
            note: `Mengundurkan diri secara sukarela dari jabatan ${oldTitle}.`,
          },
        ],
        politicalHistory: pushPoliticalHistory(state.career.politicalHistory, {
          year: state.year,
          age: state.age,
          kind: 'mundur_politik',
          title: `Mundur dari ${oldTitle}`,
          detail: `Mengundurkan diri secara sukarela dari kabinet pada tahun ${state.year}.`,
          officeLevel: 8,
          partyId: state.career.partyId,
        }),
      },
      worldMeta: {
        ...meta,
        governance: {
          ...(meta.governance ?? {}),
          trust: TRUST_DEFAULT,
          lastSanctionMessage: null,
          deputy: null,
        },
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Resmi mengundurkan diri dari jabatan ${oldTitle} (${prevStart}–${state.year}).`,
          type: 'milestone',
        },
      ],
    };
  }

  // 3. Elected regional / parliamentary offices (levels 3-7)
  if (lvl >= 3 && lvl <= 7) {
    const oldTitle = state.career.politicalTitle || POLITICAL_LADDER[lvl]?.titleId || 'Pejabat Publik';
    const prevStart = state.career.termStart ?? state.year;
    let publicApproval = clamp(state.publicApproval - 6, 0, 100);
    let stats = applyStatDelta(state.stats, { popularitas: -5 });
    let brokenCount = 0;
    const nextPromises: CampaignPromise[] = (meta.campaignPromises ?? []).map((p) => {
      if (p.status === 'selesai' || p.status === 'gagal') return p;
      const met = isPromiseMetricMet(
        p,
        state.modalEkonomi,
        publicApproval,
        state.budget,
        stats.integritas,
        meta.governance?.trust ?? TRUST_DEFAULT,
      );
      if (!met) brokenCount += 1;
      return { ...p, status: met ? 'selesai' : 'gagal', evaluatedYear: state.year };
    });
    if (brokenCount > 0) {
      publicApproval = clamp(publicApproval - brokenCount * 2, 0, 100);
      stats = applyStatDelta(stats, { popularitas: -brokenCount });
    }

    return {
      ...state,
      stats,
      publicApproval,
      career: {
        ...state.career,
        politicalLevel: state.career.partyId ? 1 : 0,
        politicalTitle: `Mantan ${oldTitle}`,
        politicalSalary: 0,
        recommendedForOfficeLevel: null,
        workStress: 0,
        termStart: undefined,
        termEnd: undefined,
        serviceHistory: [
          ...existingSvc,
          {
            id: `svc_pol_res_${state.year}_${existingSvc.length + 1}`,
            trackId: null,
            institution: 'Pemerintahan / Legislatif',
            group: 'politik',
            lastTitle: oldTitle,
            startYear: prevStart,
            endYear: state.year,
            yearsServed: Math.max(1, state.year - prevStart),
            exitStatus: 'mengundurkan_diri',
            note: `Mengundurkan diri secara sukarela dari jabatan ${oldTitle}.`,
          },
        ],
        politicalHistory: pushPoliticalHistory(state.career.politicalHistory, {
          year: state.year,
          age: state.age,
          kind: 'mundur_politik',
          title: `Mundur dari ${oldTitle}`,
          detail: `Mengundurkan diri secara sukarela sebelum akhir masa jabatan (${state.year}).`,
          officeLevel: lvl,
          partyId: state.career.partyId,
        }),
      },
      worldMeta: {
        ...meta,
        campaignPromises: nextPromises,
        governance: {
          ...(meta.governance ?? {}),
          trust: TRUST_DEFAULT,
          lastSanctionMessage: null,
          deputy: null,
        },
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Resmi mengundurkan diri dari jabatan ${oldTitle} (${prevStart}–${state.year}).${brokenCount > 0 ? ` (${brokenCount} janji belum terpenuhi.)` : ''}`,
          type: 'milestone',
        },
      ],
    };
  }

  // 4. Branch board (level 2)
  if (lvl === 2) {
    return {
      ...state,
      career: {
        ...state.career,
        politicalLevel: 1,
        politicalTitle: POLITICAL_LADDER[1].titleId,
        politicalSalary: 0,
        partyRank: 'kader',
        politicalHistory: pushPoliticalHistory(state.career.politicalHistory, {
          year: state.year,
          age: state.age,
          kind: 'mundur_politik',
          title: 'Mundur dari Pengurus DPC',
          detail: 'Kembali menjadi kader biasa partai.',
          officeLevel: 2,
          partyId: state.career.partyId,
        }),
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: 'Mengundurkan diri dari kepengurusan DPC dan kembali menjadi Kader Partai.', type: 'info' },
      ],
    };
  }

  // 5. Party cadre (level 1 with partyId)
  if (lvl === 1 && state.career.partyId) {
    const partyName = state.parties.find((p) => p.id === state.career.partyId)?.shortName ?? 'Partai';
    return {
      ...state,
      career: {
        ...state.career,
        politicalLevel: 0,
        politicalTitle: POLITICAL_LADDER[0].titleId,
        politicalSalary: 0,
        partyId: null,
        partyRank: 'none',
        partyLoyalty: 0,
        recommendedForOfficeLevel: null,
        politicalHistory: pushPoliticalHistory(state.career.politicalHistory, {
          year: state.year,
          age: state.age,
          kind: 'mundur_politik',
          title: `Keluar dari ${partyName}`,
          detail: 'Mengundurkan diri dari keanggotaan partai politik.',
          officeLevel: 1,
          partyId: state.career.partyId,
        }),
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: `Resmi mengundurkan diri dari keanggotaan ${partyName}.`, type: 'info' },
      ],
    };
  }

  return state;
}

export function getElectionAgeRequirement(targetLevel: number): number {
  if (targetLevel === 3 || targetLevel === 5 || targetLevel === 7) return 21;
  if (targetLevel === 4) return 25;
  if (targetLevel === 6) return 30;
  if (targetLevel === 9) return 40;
  return 18;
}

export function getElectionCalendar(year: number, targetLevel: number): ElectionCalendarInfo {
  // Indonesia 5-year cycle anchored at 2029 (national/pileg/pilpres) and 2029 (pilkada serentak cycle)
  const isPilkada = targetLevel === 4 || targetLevel === 6;
  const anchor = isPilkada ? 2024 : 2024;
  const mod = ((year - anchor) % 5 + 5) % 5;
  const electionYear = mod === 0 ? year : year + (5 - mod);
  const yearsUntil = electionYear - year;
  const cycleStart = electionYear - 5;

  if (mod === 0) {
    return {
      electionYear,
      yearsUntil: 0,
      isElectionYear: true,
      cycleStart,
      stage: 'pendaftaran',
      stageLabel: 'Tahun Pemilu (Pendaftaran & Kampanye)',
      canRegister: true,
      reason: `Tahun ${year} adalah tahun pemilu 5-tahunan.`,
    };
  }
  if (mod === 4) {
    return {
      electionYear,
      yearsUntil: 1,
      isElectionYear: false,
      cycleStart,
      stage: 'pendaftaran',
      stageLabel: 'Masa Pra-Pendaftaran',
      canRegister: true,
      reason: `Pendaftaran dibuka untuk persiapan pemilu ${electionYear} (${yearsUntil} tahun lagi).`,
    };
  }
  return {
    electionYear,
    yearsUntil,
    isElectionYear: false,
    cycleStart,
    stage: 'hasil',
    stageLabel: 'Masa Pemerintahan Aktif',
    canRegister: false,
    reason: `Pemilu berikutnya berlangsung pada ${electionYear} (${yearsUntil} tahun lagi). Gunakan waktu ini untuk membangun dukungan & partai.`,
  };
}

export function startElection(
  state: GameState,
  targetLevel: 3 | 4 | 5 | 6 | 7 | 9,
  independent: boolean,
): { state: GameState; error?: string } {
  const minAge = getElectionAgeRequirement(targetLevel);
  const hasRegionalExp = state.career.politicalLevel === 4 || state.career.politicalLevel === 6;
  if (state.age < 18) return { state, error: 'Pemilu dibuka mulai usia 18 tahun.' };

  // Block sitting President from registering for lower offices
  if (state.career.politicalLevel === 9 && targetLevel < 9) {
    return {
      state,
      error: 'Presiden yang sedang menjabat tidak dapat mendaftar jabatan di bawahnya (DPRD, Kepala Daerah, atau DPR).',
    };
  }
  // Block downgrading to much lower offices while holding a higher office
  if (state.career.politicalLevel >= 6 && targetLevel < state.career.politicalLevel && targetLevel !== 9) {
    return {
      state,
      error: 'Tidak dapat mendaftar ke jabatan yang lebih rendah saat masih menjabat di posisi yang lebih tinggi.',
    };
  }
  // 2-term presidential limit (Pasal 7 UUD 1945)
  if (targetLevel === 9 && (state.career.presidentialTermsServed ?? 0) >= 2) {
    return {
      state,
      error: 'Batas konstitusional tercapai: maksimal 2 periode sebagai Presiden RI (Pasal 7 UUD 1945).',
    };
  }

  // Enforce 5-year election calendar
  const cal = getElectionCalendar(state.year, targetLevel);
  if (!cal.canRegister) {
    return { state, error: cal.reason };
  }

  if (state.career.politicalLevel === 1 && (state.worldMeta?.governance?.promotionDelayYears ?? 0) > 0) {
    return {
      state,
      error: 'Pencalonan ditunda 1 tahun akibat sanksi Ketua DPC. Pulihkan kepercayaan dan lanjut +1 THN.',
    };
  }
  if (targetLevel === 9 && state.age < 40 && !hasRegionalExp) {
    return { state, error: 'Syarat Pilpres: usia minimal 40 tahun (atau pernah/sedang menjabat Kepala Daerah).' };
  }
  if (targetLevel !== 9 && state.age < minAge) {
    return { state, error: `Syarat usia minimal untuk pemilu ini adalah ${minAge} tahun.` };
  }
  // Cek wajib mundur untuk seluruh aparatur aktif & BUMN
  const activeRestricted =
    state.career.mustResignToRun ||
    (state.career.bureaucracyTrack !== null && !state.career.resignedFromRestrictedRole);
  if (activeRestricted) {
    return {
      state,
      error: 'ASN/PNS, TNI, Polri, Jaksa, Hakim, BIN, Lembaga, dan BUMN wajib mengundurkan diri sebelum mendaftar pemilu.',
    };
  }
  if (!independent) {
    if (!state.career.partyId) {
      return { state, error: 'Wajib bergabung dengan partai dan meminta rekomendasi (atau pilih jalur Independen khusus Pilkada).' };
    }
    if (state.career.recommendedForOfficeLevel !== targetLevel) {
      return {
        state,
        error: `Belum ada rekomendasi partai untuk ${POLITICAL_LADDER[targetLevel]?.titleId}. Ajukan Rekomendasi Partai terlebih dahulu.`,
      };
    }
  }
  if (independent && targetLevel !== 4 && targetLevel !== 6) {
    return { state, error: 'Jalur perseorangan (independen) hanya tersedia untuk Pilkada Bupati/Wali Kota & Pilgub.' };
  }
  if (independent && state.cash < 50) {
    return { state, error: 'Jalur independen memerlukan biaya verifikasi KTP dukungan minimal Rp 50 juta.' };
  }

  const map: Record<number, Omit<ElectionState, 'id' | 'year' | 'round' | 'independent' | 'fundingSource' | 'campaignBoost' | 'debateDone' | 'fieldDone' | 'adsDone' | 'runningMateName' | 'runningMateProvince' | 'runningMateBoost' | 'coalition' | 'candidateElectability'>> = {
    3: { type: 'pileg_dprd_kab', targetLevel: 3, title: `Pileg DPRD ${state.regencyName}`, basePopularity: 30, winThreshold: 25, lossPenalty: 5, candidateCount: 6 },
    4: { type: 'pilkada_kab', targetLevel: 4, title: `Pilkada ${state.regencyName}`, basePopularity: 40, winThreshold: 38, lossPenalty: 10, candidateCount: 3 },
    5: { type: 'pileg_dprd_prov', targetLevel: 5, title: `Pileg DPRD ${state.provinceName}`, basePopularity: 35, winThreshold: 25, lossPenalty: 5, candidateCount: 6 },
    6: { type: 'pilkada_prov', targetLevel: 6, title: `Pilgub ${state.provinceName}`, basePopularity: 45, winThreshold: 40, lossPenalty: 10, candidateCount: 3 },
    7: { type: 'pileg_dpr', targetLevel: 7, title: 'Pileg DPR RI Nasional', basePopularity: 48, winThreshold: 25, lossPenalty: 8, candidateCount: 6 },
    9: { type: 'pilpres', targetLevel: 9, title: 'Pemilihan Presiden RI (Pilpres)', basePopularity: 58, winThreshold: 50, lossPenalty: 15, candidateCount: 3 },
  };
  const cfg = map[targetLevel];
  return {
    state: {
      ...state,
      cash: independent ? state.cash - 50 : state.cash,
      activeElection: {
        id: `el_${cal.electionYear}_${targetLevel}`,
        ...cfg,
        year: cal.electionYear,
        round: 1,
        independent,
        fundingSource: 'pribadi',
        campaignBoost: 0,
        debateDone: false,
        fieldDone: false,
        adsDone: false,
        fieldCount: 0,
        adsCount: 0,
        stage: 'kampanye',
        runningMateName: null,
        runningMateProvince: null,
        runningMateBoost: 0,
        coalition: [],
        rejectedCoalitionPartyIds: [],
        promises: [],
        candidateElectability: clamp(Math.round(state.stats.popularitas * 0.75 + state.stats.jaringan * 0.25), 5, 100),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: independent
            ? `Mendaftarkan diri maju ${cfg.title} jalur perseorangan (verifikasi dukungan Rp 50 jt).`
            : targetLevel === 9
              ? `Mendaftarkan diri maju ${cfg.title} (Putusan MK 62/2024: seluruh parpol berhak mengusung Capres).`
              : `Mendaftarkan diri maju dalam ${cfg.title}.`,
          type: 'milestone',
        },
      ],
    },
  };
}

export function inviteCoalitionParty(state: GameState, partyId: string, promisedSeats: number): { state: GameState; accepted: boolean; chance: number; error?: string } {
  const el = state.activeElection;
  if (!el) return { state, accepted: false, chance: 0, error: 'Tidak ada pemilu aktif' };
  const party = state.parties.find((p) => p.id === partyId);
  if (!party) return { state, accepted: false, chance: 0, error: 'Partai tidak ditemukan' };
  if (el.coalition.some((c) => c.partyId === partyId)) return { state, accepted: false, chance: 0, error: 'Sudah tergabung' };
  const rejectedIds = el.rejectedCoalitionPartyIds ?? [];
  if (rejectedIds.includes(partyId)) {
    return { state, accepted: false, chance: 0, error: `${party.shortName} sudah menolak koalisi dan tetap pada pendiriannya.` };
  }
  const chance = computeCoalitionChance(state.stats.jaringan, el.candidateElectability, promisedSeats, party.relation);
  const nextRejected = [...rejectedIds, partyId];
  if (party.relation < 20) {
    return {
      accepted: false,
      chance: 0,
      error: `${party.shortName} menolak koalisi (hubungan < 20) dan tetap pada pendiriannya.`,
      state: {
        ...state,
        activeElection: { ...el, rejectedCoalitionPartyIds: nextRejected },
        log: [...state.log, { year: state.year, age: state.age, text: `${party.shortName} menolak koalisi (hubungan < 20).`, type: 'warn' }],
      },
    };
  }
  const accepted = Math.random() * 100 < chance;
  if (accepted) {
    return { accepted: true, chance, state: { ...state, activeElection: { ...el, coalition: [...el.coalition, { partyId, promisedSeats, keptPromise: null }] }, log: [...state.log, { year: state.year, age: state.age, text: `${party.shortName} menerima koalisi (peluang ${chance}%).`, type: 'good' }] } };
  }
  return {
    accepted: false,
    chance,
    state: {
      ...state,
      activeElection: { ...el, rejectedCoalitionPartyIds: nextRejected },
      log: [...state.log, { year: state.year, age: state.age, text: `${party.shortName} menolak koalisi dan tetap pada pendiriannya.`, type: 'warn' }],
    },
  };
}

export function getFundingOptions(kind: 'lapangan' | 'iklan' | 'debat') {
  const baseCost = kind === 'lapangan' ? 40 : kind === 'iklan' ? 120 : 15;
  return [
    {
      id: 'pribadi' as const,
      label: 'Dana Pribadi',
      cost: baseCost,
      riskLabel: 'Risiko KPK: 0 (Bersih)',
      note: 'Mandiri tanpa hutang budi donatur atau tekanan politik.',
    },
    {
      id: 'sumbangan' as const,
      label: 'Dana Sumbangan',
      cost: Math.round(baseCost * 0.45),
      riskLabel: 'Risiko KPK +4 · Integritas -1',
      note: 'Lebih ringan secara kas, namun membawa kewajiban politik & sorotan auditor.',
    },
    {
      id: 'mahar' as const,
      label: 'Mahar / Dana Gelap',
      cost: baseCost,
      riskLabel: 'Risiko KPK +12 · Integritas -4',
      note: 'Efek cepat namun melanggar aturan dan berisiko tinggi pemeriksaan KPK.',
    },
  ];
}

export function runCampaignAction(
  state: GameState,
  kind: 'lapangan' | 'iklan' | 'debat',
  funding: 'pribadi' | 'sumbangan' | 'mahar',
): { state: GameState; error?: string } {
  const el = state.activeElection;
  if (!el) return { state, error: 'Tidak ada pemilu aktif.' };

  const fieldCount = el.fieldCount ?? (el.fieldDone ? 1 : 0);
  const adsCount = el.adsCount ?? (el.adsDone ? 1 : 0);
  if (kind === 'lapangan' && (el.fieldDone || fieldCount >= 1)) {
    return { state, error: 'Blusukan hanya dapat dilakukan 1x per masa kampanye.' };
  }
  if (kind === 'iklan' && adsCount >= 2) {
    return { state, error: 'Kampanye iklan sudah mencapai batas maksimal (2x per pemilu).' };
  }
  if (kind === 'debat' && el.debateDone) {
    return { state, error: 'Debat kandidat hanya dapat dilakukan 1x per masa kampanye.' };
  }

  const baseCost = kind === 'lapangan' ? 40 : kind === 'iklan' ? 120 : 15;
  const personalPay =
    funding === 'pribadi'
      ? baseCost
      : funding === 'sumbangan'
        ? Math.round(baseCost * 0.45)
        : baseCost;
  if (state.cash < personalPay) return { state, error: `Kas pribadi tidak cukup (Rp ${personalPay} juta).` };

  let boost = 0;
  let popDelta = 0;
  let hoaxDelta = 0;
  let logText = '';
  if (kind === 'lapangan') {
    boost = 7 + (state.properties.some((p) => p.catalogId === 'motor') ? 2 : 0);
    popDelta = 4;
    logText = `Kampanye lapangan (${state.regionalLanguage}): elektabilitas +${boost}.`;
  } else if (kind === 'iklan') {
    boost = 11;
    popDelta = 5;
    hoaxDelta = 8;
    logText = `Iklan & media sosial: elektabilitas +${boost}, hoaks +8.`;
  } else {
    const score = state.stats.karisma * 0.55 + state.stats.kecerdasan * 0.45 + randInt(-12, 12);
    if (score >= 38) {
      boost = 10;
      popDelta = 5;
      logText = `Menang debat kandidat! Elektabilitas +${boost}.`;
    } else {
      boost = -4;
      popDelta = -3;
      logText = 'Kalah debat kandidat. Elektabilitas -4.';
    }
  }

  const ottDelta = funding === 'mahar' ? 12 : funding === 'sumbangan' ? 4 : 0;
  const intDelta = funding === 'mahar' ? -4 : funding === 'sumbangan' ? -1 : 0;
  const meta = ensureWorldMeta(state);
  const nextDelayed =
    funding === 'sumbangan' && Math.random() < 0.55
      ? [
          ...state.delayedEffects,
          {
            id: `donor_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            triggerYear: state.year + 2,
            label: 'Tagihan Donatur Kampanye',
            description: 'Kelompok penyandang dana menagih prioritas proyek. Kepercayaan publik dan kas tertekan.',
            statDelta: { integritas: -2 },
            cashDelta: -20,
            approvalDelta: -3,
            economyDelta: 0,
            ottRiskDelta: 4,
          },
        ]
      : state.delayedEffects;

  return {
    state: {
      ...state,
      cash: state.cash - personalPay,
      ottRisk: clamp(state.ottRisk + ottDelta, 0, 100),
      hoaxPressure: clamp(state.hoaxPressure + hoaxDelta, 0, 100),
      stats: applyStatDelta(state.stats, { popularitas: popDelta, integritas: intDelta }),
      delayedEffects: nextDelayed,
      career: {
        ...state.career,
        maharTotalPaid: (state.career.maharTotalPaid ?? 0) + (funding === 'mahar' ? baseCost : 0),
      },
      activeElection: {
        ...el,
        fundingSource: funding,
        campaignBoost: el.campaignBoost + boost,
        fieldDone: kind === 'lapangan' ? true : el.fieldDone,
        adsDone: kind === 'iklan' ? adsCount + 1 >= 2 : el.adsDone,
        fieldCount: kind === 'lapangan' ? fieldCount + 1 : fieldCount,
        adsCount: kind === 'iklan' ? adsCount + 1 : adsCount,
        debateDone: kind === 'debat' ? true : el.debateDone,
        donorRiskNote:
          funding === 'sumbangan'
            ? 'Donatur mengharapkan timbal balik kebijakan di masa depan.'
            : funding === 'mahar'
              ? 'Dana gelap tercatat sebagai risiko tinggi KPK.'
              : el.donorRiskNote,
      },
      worldMeta: {
        ...meta,
        donorPressureTriggered: meta.donorPressureTriggered || funding === 'sumbangan',
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text:
            funding === 'mahar'
              ? `${logText} (Mahar Rp ${baseCost} jt · risiko KPK +12, integritas -4)`
              : funding === 'sumbangan'
                ? `${logText} (Sumbangan · risiko KPK +4, integritas -1)`
                : logText,
          type: boost >= 0 && funding === 'pribadi' ? 'good' : 'warn',
        },
      ],
    },
  };
}

export type CampaignManeuverId =
  | 'endorse_third_camp'
  | 'counter_opposition'
  | 'consolidate_coalition'
  | 'flip_opposition';

export interface CampaignManeuverDef {
  id: CampaignManeuverId;
  label: string;
  cost: number;
  effectHint: string;
  needsCoalition?: boolean;
  needsRejectedParty?: boolean;
}

export function getCampaignManeuvers(round: 1 | 2 = 1): CampaignManeuverDef[] {
  return [
    {
      id: 'endorse_third_camp',
      label: round === 2 ? 'Rangkul Poros Ketiga' : 'Dekati Suara Mengambang',
      cost: 35,
      effectHint: round === 2 ? 'Elektabilitas +10 · Populer +3' : 'Elektabilitas +6 · Populer +2',
    },
    {
      id: 'counter_opposition',
      label: 'Kontra-Narasi Oposisi',
      cost: 25,
      effectHint: 'Hoaks -14 · Elektabilitas +4',
    },
    {
      id: 'consolidate_coalition',
      label: 'Konsolidasi Koalisi',
      cost: 30,
      effectHint: 'Boost +2 per partai koalisi (maks +10)',
      needsCoalition: true,
    },
    {
      id: 'flip_opposition',
      label: 'Lobi Khusus Oposisi',
      cost: 45,
      effectHint: 'Coba rangkul 1 partai penolak (1x/putaran)',
      needsRejectedParty: true,
    },
  ];
}

export function performCampaignManeuver(
  state: GameState,
  maneuverId: CampaignManeuverId,
  targetPartyId?: string,
): { state: GameState; accepted?: boolean; error?: string; message?: string } {
  const el = state.activeElection;
  if (!el) return { state, error: 'Tidak ada pemilu aktif.' };

  const used = el.maneuversUsed ?? [];
  if (used.includes(maneuverId)) {
    return { state, error: 'Manuver ini sudah digunakan pada putaran ini.' };
  }

  const def = getCampaignManeuvers(el.round).find((m) => m.id === maneuverId);
  if (!def) return { state, error: 'Manuver tidak dikenal.' };
  if (state.cash < def.cost) {
    return { state, error: `Kas pribadi tidak cukup (Rp ${def.cost} juta).` };
  }

  if (maneuverId === 'endorse_third_camp') {
    const boost = el.round === 2 ? 10 : 6;
    const popGain = el.round === 2 ? 3 : 2;
    const nextParties = state.parties.map((p) =>
      p.id === state.career.partyId || el.coalition.some((c) => c.partyId === p.id)
        ? p
        : { ...p, relation: clamp(p.relation + 3, 0, 100) },
    );
    const msg = `${def.label} berhasil: suara swing merapat (+${boost} elektabilitas).`;
    return {
      accepted: true,
      message: msg,
      state: {
        ...state,
        cash: state.cash - def.cost,
        parties: nextParties,
        stats: applyStatDelta(state.stats, { popularitas: popGain }),
        activeElection: {
          ...el,
          campaignBoost: el.campaignBoost + boost,
          maneuversUsed: [...used, maneuverId],
        },
        log: [...state.log, { year: state.year, age: state.age, text: msg, type: 'good' }],
      },
    };
  }

  if (maneuverId === 'counter_opposition') {
    const msg = 'Kontra-narasi oposisi menekan hoaks (-14) dan mengangkat elektabilitas (+4).';
    return {
      accepted: true,
      message: msg,
      state: {
        ...state,
        cash: state.cash - def.cost,
        hoaxPressure: clamp(state.hoaxPressure - 14, 0, 100),
        stats: applyStatDelta(state.stats, { popularitas: 2 }),
        activeElection: {
          ...el,
          campaignBoost: el.campaignBoost + 4,
          maneuversUsed: [...used, maneuverId],
        },
        log: [...state.log, { year: state.year, age: state.age, text: msg, type: 'good' }],
      },
    };
  }

  if (maneuverId === 'consolidate_coalition') {
    if (el.coalition.length === 0) {
      return { state, error: 'Ajak minimal 1 partai ke koalisi terlebih dahulu.' };
    }
    const partnerCount = Math.min(5, el.coalition.length);
    const boost = partnerCount * 2;
    const nextParties = state.parties.map((p) =>
      el.coalition.some((c) => c.partyId === p.id)
        ? { ...p, relation: clamp(p.relation + 4, 0, 100) }
        : p,
    );
    const msg = `Konsolidasi ${el.coalition.length} partai koalisi menggerakkan mesin suara (+${boost} elektabilitas).`;
    return {
      accepted: true,
      message: msg,
      state: {
        ...state,
        cash: state.cash - def.cost,
        parties: nextParties,
        stats: applyStatDelta(state.stats, { jaringan: 2 }),
        activeElection: {
          ...el,
          campaignBoost: el.campaignBoost + boost,
          maneuversUsed: [...used, maneuverId],
        },
        log: [...state.log, { year: state.year, age: state.age, text: msg, type: 'good' }],
      },
    };
  }

  // flip_opposition: deliberate one-time high-level negotiation targeting 1 rejected party
  const rejectedIds = el.rejectedCoalitionPartyIds ?? [];
  if (rejectedIds.length === 0) {
    return { state, error: 'Tidak ada partai oposisi/penolak untuk dilobi khusus.' };
  }
  const chosenId = targetPartyId && rejectedIds.includes(targetPartyId) ? targetPartyId : rejectedIds[0];
  const party = state.parties.find((p) => p.id === chosenId);
  if (!party) return { state, error: 'Partai target tidak ditemukan.' };

  const chance = clamp(
    25 +
      Math.round(state.stats.jaringan * 0.35 + state.stats.karisma * 0.25) +
      (el.round === 2 ? 15 : 0) +
      Math.round(party.relation * 0.15),
    15,
    88,
  );
  const accepted = Math.random() * 100 < chance;
  if (accepted) {
    const nextRejected = rejectedIds.filter((id) => id !== chosenId);
    const msg = `Lobi khusus berhasil! ${party.shortName} sepakat mendukung (+4 elektabilitas).`;
    return {
      accepted: true,
      message: msg,
      state: {
        ...state,
        cash: state.cash - def.cost,
        parties: state.parties.map((p) =>
          p.id === chosenId ? { ...p, relation: clamp(p.relation + 8, 0, 100) } : p,
        ),
        activeElection: {
          ...el,
          campaignBoost: el.campaignBoost + 4,
          coalition: [...el.coalition, { partyId: chosenId, promisedSeats: 2, keptPromise: null }],
          rejectedCoalitionPartyIds: nextRejected,
          maneuversUsed: [...used, maneuverId],
        },
        log: [...state.log, { year: state.year, age: state.age, text: msg, type: 'milestone' }],
      },
    };
  }

  const msg = `Lobi khusus ditolak: ${party.shortName} tetap memilih menjadi oposisi.`;
  return {
    accepted: false,
    message: msg,
    state: {
      ...state,
      cash: state.cash - def.cost,
      hoaxPressure: clamp(state.hoaxPressure + 4, 0, 100),
      activeElection: {
        ...el,
        maneuversUsed: [...used, maneuverId],
      },
      log: [...state.log, { year: state.year, age: state.age, text: msg, type: 'warn' }],
    },
  };
}

function sampleNormal(mean: number, sigma: number): number {
  const u1 = Math.max(1e-7, Math.random());
  const u2 = Math.random();
  const z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return mean + z * sigma;
}

export function resolveElection(state: GameState): { state: GameState; won: boolean; voteShare: number; runoff?: boolean; error?: string } {
  const el = state.activeElection;
  if (!el) return { state, won: false, voteShare: 0, error: 'Tidak ada pemilu aktif.' };
  if (state.year !== el.year) {
    return {
      state,
      won: false,
      voteShare: 0,
      error: `Pemungutan suara hanya dapat dilakukan pada tahun ${el.year}. Tahun permainan saat ini ${state.year}.`,
    };
  }

  // Pasangan calon wajib pilih Calon Wakil untuk Pilkada & Pilpres
  if ((el.targetLevel === 4 || el.targetLevel === 6 || el.targetLevel === 9) && !el.runningMateName) {
    return {
      state,
      won: false,
      voteShare: 0,
      error: 'Wajib memilih Calon Wakil terlebih dahulu sebelum pemungutan suara.',
    };
  }

  // Putusan MK No. 60/2024: Cek ambang batas Pilkada untuk jalur partai
  if ((el.targetLevel === 4 || el.targetLevel === 6) && !el.independent) {
    const threshold = getProvinceRealInfo(state.provinceId).pilkadaThresholdPct;
    const coalitionSupport = getCoalitionSupportPct(state, el);
    if (coalitionSupport < threshold) {
      return {
        state,
        won: false,
        voteShare: 0,
        error: `Belum lolos ambang batas Pilkada MK 60/2024 (${coalitionSupport}% / syarat min. ${threshold}% DPT). Ajak partai lain berkoalisi!`,
      };
    }
  }

  // Draw voteShare from the EXACT same N(expectedVoteShare, sigma^2) model displayed in UI
  const forecast = computeElectionForecast(state, el);
  const rawVote = sampleNormal(forecast.expectedVoteShare, forecast.sigma);
  const maxVote = el.type.startsWith('pileg') ? 52 : 85;
  const voteShare = clamp(Math.round(rawVote), 5, maxVote);

  if (el.type === 'pilpres' && el.round === 1 && voteShare < 50 && voteShare >= 32) {
    const meta = ensureWorldMeta(state);
    const topRival = [...meta.rivals].sort((a, b) => b.electability - a.electability)[0];
    const r2Id = `${el.id.replace(/_r2$/, '')}_r2`;
    return {
      won: false,
      voteShare,
      runoff: true,
      state: {
        ...state,
        activeElection: {
          ...el,
          id: r2Id,
          round: 2,
          stage: 'kampanye',
          candidateCount: 2,
          winThreshold: 50,
          campaignBoost: Math.max(0, Math.round(el.campaignBoost * 0.55)),
          debateDone: false,
          fieldDone: false,
          fieldCount: 0,
          adsDone: false,
          adsCount: 0,
          maneuversUsed: [],
          runoffFromRound1Vote: voteShare,
          runoffRivalName: topRival?.name ?? 'Kandidat Oposisi',
        },
        log: [
          ...state.log,
          {
            year: state.year,
            age: state.age,
            text: `Pilpres Putaran I: ${voteShare}% (peluang awal ${forecast.winProbability}%). Lanjut Putaran Kedua head-to-head melawan ${topRival?.name ?? 'Kandidat Oposisi'}! Kuota debat, blusukan, dan manuver koalisi dibuka kembali.`,
            type: 'milestone',
          },
        ],
      },
    };
  }

  const won = voteShare >= el.winThreshold;
  const ladder = POLITICAL_LADDER[el.targetLevel];
  if (won) {
    const updatedParties = state.parties.map((p) => (el.coalition.some((c) => c.partyId === p.id) ? { ...p, relation: clamp(p.relation + 10, 0, 100) } : p));
    const meta = ensureWorldMeta(state);
    const termStart = state.year;
    const termEnd = state.year + 5;
    const nextPresidency =
      el.targetLevel === 9
        ? crownPlayerPresident(
            ensurePresidencyMeta(state),
            state.year,
            state.age,
            `${state.firstName} ${state.dynastyName}`,
            el.runningMateName,
            state.career.partyId,
          )
        : meta.presidency;
    const activatedPromises: CampaignPromise[] = (el.promises ?? []).map((p) => ({
      ...p,
      termStart,
      termEnd,
      status: 'belum_dikerjakan',
      progress: 0,
      executedSteps: 0,
      requiredSteps: p.requiredSteps ?? 2,
    }));
    const nextTermsServed =
      el.targetLevel === 9
        ? (state.career.presidentialTermsServed ?? 0) + 1
        : state.career.presidentialTermsServed;

    const runningMateMatch = el.runningMateName
      ? RUNNING_MATE_POOL.find((c) => c.name === el.runningMateName)
      : undefined;
    const electedDeputyTitle =
      el.targetLevel === 9
        ? 'Wakil Presiden RI'
        : el.targetLevel === 6
          ? 'Wakil Gubernur'
          : state.regencyName.trim().toLowerCase().startsWith('kota')
            ? 'Wakil Wali Kota'
            : 'Wakil Bupati';
    const electedDeputy: AppointedDeputy | null =
      (el.targetLevel === 4 || el.targetLevel === 6 || el.targetLevel === 9) && el.runningMateName
        ? {
            id: runningMateMatch
              ? `paslon_${runningMateMatch.id}`
              : `paslon_${state.year}_${el.targetLevel}`,
            name: el.runningMateName,
            source: 'kader',
            title: electedDeputyTitle,
            relationLabel: runningMateMatch
              ? `Paslon · ${runningMateMatch.roleLabel}`
              : 'Pasangan Pemilu',
            appointedYear: state.year,
            gender: runningMateMatch?.gender ?? (state.gender === 'male' ? 'female' : 'male'),
            age: Math.min(72, Math.max(32, state.age + 2)),
          }
        : null;

    return {
      won: true,
      voteShare,
      state: {
        ...state,
        electionWins: state.electionWins + 1,
        stats: applyStatDelta(state.stats, { popularitas: 8, jaringan: 6 }),
        parties: updatedParties,
        publicApproval: 65,
        career: {
          ...state.career,
          politicalLevel: el.targetLevel,
          politicalTitle: ladder.titleId,
          politicalSalary: ladder.salary,
          recommendedForOfficeLevel: null,
          termStart,
          termEnd,
          presidentialTermsServed: nextTermsServed,
          politicalHistory: pushPoliticalHistory(state.career.politicalHistory, {
            year: state.year,
            age: state.age,
            kind: el.targetLevel === 9 ? 'jabat_presiden' : 'pemilu_menang',
            title: `Menang ${el.title}`,
            detail: `Terpilih menjadi ${ladder.titleId}${el.runningMateName ? ` bersama ${el.runningMateName}` : ''} (${voteShare}% suara, periode ${termStart}–${termEnd}).`,
            officeLevel: el.targetLevel,
            voteShare,
            partyId: state.career.partyId,
          }),
        },
        worldMeta: {
          ...meta,
          presidency: nextPresidency,
          campaignPromises:
            activatedPromises.length > 0 ? activatedPromises : meta.campaignPromises,
          governance: {
            ...(meta.governance ?? {}),
            trust: TRUST_DEFAULT,
            lastSanctionMessage: null,
            deputy: electedDeputy,
          },
        },
        activeElection: null,
        log: [
          ...state.log,
          {
            year: state.year,
            age: state.age,
            text: `MENANG ${el.title}${el.runningMateName ? ` bersama ${el.runningMateName}` : ''}! Meraih ${voteShare}% suara (masa jabatan ${termStart}–${termEnd}).`,
            type: 'milestone',
          },
        ],
        actionRecords: [
          ...state.actionRecords,
          { year: state.year, age: state.age, type: 'election_win', officeLevel: el.targetLevel },
        ],
      },
    };
  }
  return {
    won: false,
    voteShare,
    state: {
      ...state,
      electionLosses: state.electionLosses + 1,
      stats: applyStatDelta(state.stats, { popularitas: -el.lossPenalty }),
      career: {
        ...state.career,
        recommendedForOfficeLevel: null,
        politicalHistory: pushPoliticalHistory(state.career.politicalHistory, {
          year: state.year,
          age: state.age,
          kind: 'pemilu_kalah',
          title: `Kalah ${el.title}`,
          detail: `Meraih ${voteShare}% suara (target minimal ${el.winThreshold}%).`,
          officeLevel: el.targetLevel,
          voteShare,
          partyId: state.career.partyId,
        }),
      },
      activeElection: null,
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `KALAH ${el.title} (${voteShare}%, syarat ${el.winThreshold}%, peluang awal ${forecast.winProbability}%).`,
          type: 'bad',
        },
      ],
    },
  };
}

export function applyAnnualBudget(state: GameState, budget: BudgetAllocation): GameState {
  if (state.budgetSetYear === state.year) {
    return state; // Terkunci 1x per tahun agar tidak bisa farming kepuasan publik
  }
  const sum = budget.pendidikan + budget.kesehatan + budget.infrastruktur + budget.pertanian + budget.bansos;
  if (sum !== 100) return state;
  let approvalDelta = 0;
  if (budget.bansos >= 25) approvalDelta += 5;
  if (budget.kesehatan >= 20) approvalDelta += 2;
  if (budget.pendidikan >= 22) approvalDelta += 2;
  if (budget.infrastruktur >= 28) approvalDelta += 3;
  return {
    ...state,
    budget,
    budgetSetYear: state.year,
    publicApproval: clamp(state.publicApproval + approvalDelta, 0, 100),
    stats: applyStatDelta(state.stats, { kecerdasan: budget.pendidikan >= 25 ? 1 : 0, kesehatan: budget.kesehatan >= 22 ? 1 : 0, popularitas: budget.bansos >= 25 ? 2 : 0 }),
    modalEkonomi: clamp(state.modalEkonomi + (budget.infrastruktur >= 28 ? 1 : 0), 0, 100),
    log: [...state.log, { year: state.year, age: state.age, text: `Anggaran APBD/APBN tahun ${state.year} resmi ditetapkan.`, type: 'good' }],
  };
}

export function getFamilyInteractionUsedKeys(state: GameState): string[] {
  const fi = ensureWorldMeta(state).familyInteractions;
  if (!fi || fi.year !== state.year) return [];
  return fi.usedKeys;
}

export function askFamilyAdvice(
  state: GameState,
  memberKey: string,
  memberName: string,
  role: 'parent' | 'sibling' | 'spouse',
): { state: GameState; summary?: string; error?: string } {
  const meta = ensureWorldMeta(state);
  const used = getFamilyInteractionUsedKeys(state);
  const actionKey = `advice:${memberKey}`;
  if (used.includes(actionKey)) {
    return { state, error: `Sudah berdiskusi dengan ${memberName} tahun ini.` };
  }
  const statDelta =
    role === 'parent'
      ? { integritas: 3, kecerdasan: 2 }
      : role === 'spouse'
        ? { karisma: 2, kesehatan: 3 }
        : { jaringan: 2, kesehatan: 2 };
  const trustDelta = role === 'parent' || role === 'spouse' ? 2 : 0;
  const currentTrust = Math.round(meta.governance?.trust ?? 60);
  const nextGov =
    state.career.politicalLevel >= 1
      ? {
          ...(meta.governance ?? {}),
          trust: clamp(currentTrust + trustDelta, 0, 100),
        }
      : meta.governance;
  const summary =
    role === 'parent'
      ? `Nasihat ${memberName}: Integritas +3, Cerdas +2${trustDelta > 0 ? ', Kepercayaan +2' : ''}.`
      : role === 'spouse'
        ? `Dukungan ${memberName}: Karisma +2, Sehat +3${trustDelta > 0 ? ', Kepercayaan +2' : ''}.`
        : `Obrolan bersama ${memberName}: Jaringan +2, Sehat +2.`;

  return {
    state: {
      ...state,
      stats: applyStatDelta(state.stats, statDelta),
      worldMeta: {
        ...meta,
        governance: nextGov,
        familyInteractions: {
          year: state.year,
          usedKeys: [...used, actionKey],
        },
      },
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

export function requestFamilyCampaignHelp(
  state: GameState,
  memberKey: string,
  memberName: string,
): { state: GameState; summary?: string; error?: string } {
  if (state.career.politicalLevel < 1 && !state.activeElection) {
    return { state, error: 'Terbuka saat aktif di politik atau sedang mencalonkan diri.' };
  }
  const meta = ensureWorldMeta(state);
  const used = getFamilyInteractionUsedKeys(state);
  const actionKey = `campaign:${memberKey}`;
  if (used.includes(actionKey)) {
    return { state, error: `${memberName} sudah membantu kampanye tahun ini.` };
  }
  const hasElection = Boolean(state.activeElection);
  const boostText = hasElection
    ? `Dukungan ${memberName}: Kampanye +4, Populer +3, Publik +2.`
    : `Dukungan ${memberName}: Populer +3, Jaringan +2, Publik +2.`;

  return {
    state: {
      ...state,
      publicApproval: clamp(state.publicApproval + 2, 0, 100),
      stats: applyStatDelta(state.stats, { popularitas: 3, jaringan: 2 }),
      activeElection: state.activeElection
        ? {
            ...state.activeElection,
            campaignBoost: state.activeElection.campaignBoost + 4,
          }
        : null,
      worldMeta: {
        ...meta,
        familyInteractions: {
          year: state.year,
          usedKeys: [...used, actionKey],
        },
      },
      log: [...state.log, { year: state.year, age: state.age, text: boostText, type: 'good' }],
    },
    summary: boostText,
  };
}

export interface FamilyOfficeOption {
  id: string;
  title: string;
  shortTitle: string;
  tier: string;
  minAge: number;
  cost: number; // Rp juta
  termYears: number;
  baseDifficulty: number;
  campaignBoostBonus: number;
  trustBonus: number;
  rank: number;
  description: string;
}

export const FAMILY_OFFICE_OPTIONS: FamilyOfficeOption[] = [
  {
    id: 'kades',
    title: 'Kepala Desa / Lurah',
    shortTitle: 'Kades',
    tier: 'Desa / Kelurahan',
    minAge: 25,
    cost: 25,
    termYears: 6,
    baseDifficulty: 28,
    campaignBoostBonus: 2,
    trustBonus: 2,
    rank: 1,
    description: 'Basis massa akar rumput, memperkuat citra keluarga di desa/kelurahan.',
  },
  {
    id: 'dprd_kab',
    title: 'Anggota DPRD Kab/Kota',
    shortTitle: 'DPRD Kab',
    tier: 'Legislatif Kab/Kota',
    minAge: 21,
    cost: 80,
    termYears: 5,
    baseDifficulty: 36,
    campaignBoostBonus: 3,
    trustBonus: 3,
    rank: 2,
    description: 'Akses jaringan parlemen daerah dan rekomendasi politik lokal.',
  },
  {
    id: 'dprd_prov',
    title: 'Anggota DPRD Provinsi',
    shortTitle: 'DPRD Prov',
    tier: 'Legislatif Provinsi',
    minAge: 21,
    cost: 180,
    termYears: 5,
    baseDifficulty: 45,
    campaignBoostBonus: 4,
    trustBonus: 4,
    rank: 3,
    description: 'Memperluas pengaruh legislatif lintas kabupaten/kota di provinsi.',
  },
  {
    id: 'bupati',
    title: 'Bupati / Wali Kota',
    shortTitle: 'Bupati',
    tier: 'Kepala Daerah Kab/Kota',
    minAge: 25,
    cost: 420,
    termYears: 5,
    baseDifficulty: 54,
    campaignBoostBonus: 6,
    trustBonus: 5,
    rank: 4,
    description: 'Memimpin eksekutif daerah dan mengerek pengaruh keluarga secara besar.',
  },
  {
    id: 'dpr_ri',
    title: 'Anggota DPR RI',
    shortTitle: 'DPR RI',
    tier: 'Legislatif Nasional',
    minAge: 21,
    cost: 700,
    termYears: 5,
    baseDifficulty: 60,
    campaignBoostBonus: 7,
    trustBonus: 6,
    rank: 5,
    description: 'Kursi Senayan yang menaikkan reputasi dan lobi politik nasional.',
  },
  {
    id: 'gubernur',
    title: 'Gubernur',
    shortTitle: 'Gubernur',
    tier: 'Kepala Daerah Provinsi',
    minAge: 30,
    cost: 1200,
    termYears: 5,
    baseDifficulty: 68,
    campaignBoostBonus: 9,
    trustBonus: 8,
    rank: 6,
    description: 'Jabatan kepala daerah puncak provinsi yang mengokohkan dinasti politik.',
  },
];

export function getActiveFamilyOffices(
  state: GameState,
): Record<string, import('../types/game').FamilyPoliticalOffice> {
  const offices = ensureWorldMeta(state).familyOffices ?? {};
  const active: Record<string, import('../types/game').FamilyPoliticalOffice> = {};
  for (const [key, office] of Object.entries(offices)) {
    if (office && office.termEnd >= state.year) {
      active[key] = office;
    }
  }
  return active;
}

export function getFamilyOfficeAttemptedKeys(state: GameState): string[] {
  const attempts = ensureWorldMeta(state).familyOfficeAttempts;
  if (!attempts || attempts.year !== state.year) return [];
  return attempts.memberKeys;
}

export function getFamilyPoliticalSynergy(state: GameState): {
  count: number;
  campaignBoost: number;
  trustBonus: number;
  labels: string[];
} {
  const active = Object.values(getActiveFamilyOffices(state));
  const campaignBoost = Math.min(
    18,
    active.reduce((sum, o) => sum + (o.campaignBoostBonus ?? 0), 0),
  );
  const trustBonus = Math.min(
    16,
    active.reduce((sum, o) => sum + (o.trustBonus ?? 0), 0),
  );
  return {
    count: active.length,
    campaignBoost,
    trustBonus,
    labels: active.map((o) => `${o.memberName} (${o.shortTitle})`),
  };
}

export function computeFamilyOfficeChance(
  state: GameState,
  memberAge: number,
  role: 'parent' | 'sibling' | 'spouse' | 'child',
  officeId: string,
  memberStats?: Partial<Stats>,
): number {
  const opt = FAMILY_OFFICE_OPTIONS.find((o) => o.id === officeId);
  if (!opt) return 0;
  const meta = ensureWorldMeta(state);
  const homeSupport = meta.regionalSupport[String(state.provinceId)] ?? 18;
  const activeCount = Object.keys(getActiveFamilyOffices(state)).length;

  let score = 48;
  score += (state.stats.jaringan - 40) * 0.42;
  score += (state.stats.popularitas - 35) * 0.38;
  score += (state.stats.karisma - 45) * 0.16;
  score += state.career.politicalLevel * 3.8;
  score += (homeSupport - 20) * 0.25;
  score += state.career.partyId ? 6 : -4;
  score += Math.min(9, activeCount * 3);

  // Member readiness bonus (age experience + child's nurtured stats if available)
  if (memberAge >= 35 && memberAge <= 62) score += 4;
  else if (memberAge >= 70) score -= 6;
  if (role === 'spouse') score += 3;
  if (memberStats) {
    const avgMemberStat =
      ((memberStats.kecerdasan ?? 50) +
        (memberStats.karisma ?? 50) +
        (memberStats.jaringan ?? 45) +
        (memberStats.integritas ?? 55)) /
      4;
    score += (avgMemberStat - 50) * 0.32;
  }

  score -= opt.baseDifficulty;
  return clamp(Math.round(score), 12, 92);
}

export function supportFamilyForOffice(
  state: GameState,
  params: {
    memberKey: string;
    memberName: string;
    memberAge: number;
    role: 'parent' | 'sibling' | 'spouse' | 'child';
    officeId: string;
    memberStats?: Partial<Stats>;
    roll?: number;
  },
): {
  state: GameState;
  won?: boolean;
  chance?: number;
  summary?: string;
  error?: string;
} {
  if (state.age < 18) {
    return { state, error: 'Dukungan pencalonan keluarga terbuka setelah Anda berusia 18 tahun.' };
  }
  const opt = FAMILY_OFFICE_OPTIONS.find((o) => o.id === params.officeId);
  if (!opt) return { state, error: 'Jabatan politik tidak ditemukan.' };
  if (params.memberAge < opt.minAge) {
    return { state, error: `${params.memberName} belum cukup umur untuk ${opt.title} (minimal ${opt.minAge} thn).` };
  }
  const activeOffices = getActiveFamilyOffices(state);
  const currentOffice = activeOffices[params.memberKey];
  if (currentOffice) {
    const currentOpt = FAMILY_OFFICE_OPTIONS.find((o) => o.id === currentOffice.officeId);
    if (currentOpt && currentOpt.rank >= opt.rank) {
      return {
        state,
        error: `${params.memberName} sedang menjabat ${currentOffice.officeTitle} s.d. ${currentOffice.termEnd}.`,
      };
    }
  }
  const attempted = getFamilyOfficeAttemptedKeys(state);
  if (attempted.includes(params.memberKey)) {
    return { state, error: `${params.memberName} sudah didukung mencalonkan diri tahun ini.` };
  }
  if (state.cash < opt.cost) {
    return { state, error: `Dana tidak cukup. Butuh Rp ${opt.cost} jt untuk mendukung pencalonan ${opt.shortTitle}.` };
  }

  const meta = ensureWorldMeta(state);
  const chance = computeFamilyOfficeChance(
    state,
    params.memberAge,
    params.role,
    params.officeId,
    params.memberStats,
  );
  const roll = params.roll ?? Math.random();
  const won = roll < chance / 100;
  const nextOffices = { ...activeOffices };
  const nextAttempts = {
    year: state.year,
    memberKeys: [...attempted, params.memberKey],
  };

  if (won) {
    const termEnd = state.year + opt.termYears;
    nextOffices[params.memberKey] = {
      memberKey: params.memberKey,
      memberName: params.memberName,
      officeId: opt.id,
      officeTitle: opt.title,
      shortTitle: opt.shortTitle,
      electedYear: state.year,
      termEnd,
      campaignBoostBonus: opt.campaignBoostBonus,
      trustBonus: opt.trustBonus,
    };
    const nextTrust = clamp(Math.round(meta.governance?.trust ?? 60) + opt.trustBonus, 0, 100);
    const summary = `Selamat! ${params.memberName} terpilih sebagai ${opt.title} (${state.year}–${termEnd}). Peluang ${chance}% · Jaringan +${opt.campaignBoostBonus + 2}, Populer +${opt.campaignBoostBonus}.`;
    return {
      state: {
        ...state,
        cash: state.cash - opt.cost,
        publicApproval: clamp(state.publicApproval + Math.min(6, opt.trustBonus), 0, 100),
        stats: applyStatDelta(state.stats, {
          jaringan: opt.campaignBoostBonus + 2,
          popularitas: opt.campaignBoostBonus,
        }),
        family: {
          ...state.family,
          legacyPoints: state.family.legacyPoints + opt.rank * 6,
        },
        activeElection: state.activeElection
          ? {
              ...state.activeElection,
              campaignBoost: state.activeElection.campaignBoost + Math.min(5, opt.campaignBoostBonus),
            }
          : null,
        worldMeta: {
          ...meta,
          governance:
            state.career.politicalLevel >= 1
              ? { ...(meta.governance ?? {}), trust: nextTrust }
              : meta.governance,
          familyOffices: nextOffices,
          familyOfficeAttempts: nextAttempts,
        },
        log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
      },
      won: true,
      chance,
      summary,
    };
  }

  const summary = `Belum berhasil: ${params.memberName} gagal meraih kursi ${opt.title} (peluang ${chance}%). Nama keluarga makin dikenal (Populer +2, Jaringan +1).`;
  return {
    state: {
      ...state,
      cash: state.cash - opt.cost,
      stats: applyStatDelta(state.stats, { popularitas: 2, jaringan: 1 }),
      worldMeta: {
        ...meta,
        familyOffices: nextOffices,
        familyOfficeAttempts: nextAttempts,
      },
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'warn' }],
    },
    won: false,
    chance,
    summary,
  };
}

export interface FamilyOfficeActionOption {
  id: import('../types/game').FamilyOfficeActionId;
  label: string;
  shortLabel: string;
  cost: number;
  desc: string;
  effectHint: string;
}

export const FAMILY_OFFICE_ACTION_OPTIONS: FamilyOfficeActionOption[] = [
  {
    id: 'koordinasi_anggaran',
    label: 'Koordinasi Program & Anggaran',
    shortLabel: 'Koordinasi',
    cost: 15,
    desc: 'Sinkronisasi program kerja kerabat dengan agenda pembangunan Anda.',
    effectHint: 'Kepercayaan +3 · Basis +3% · Sorotan +4',
  },
  {
    id: 'konsolidasi_basis',
    label: 'Konsolidasi Basis Daerah',
    shortLabel: 'Basis Daerah',
    cost: 25,
    desc: 'Turun bersama ke dapil kerabat untuk merawat dukungan akar rumput.',
    effectHint: 'Populer +3 · Jaringan +2 · Basis +5% · Sorotan +5',
  },
  {
    id: 'klarifikasi_isu',
    label: 'Klarifikasi & Transparansi',
    shortLabel: 'Tepis Isu',
    cost: 10,
    desc: 'Buka laporan kinerja & LHKPN kerabat untuk meredam kritik politik dinasti.',
    effectHint: 'Sorotan -14 · Risiko OTT -2 · Kepercayaan +2',
  },
];

export function getFamilyOfficeActionUsedKeys(state: GameState): string[] {
  const actions = ensureWorldMeta(state).familyOfficeActions;
  if (!actions || actions.year !== state.year) return [];
  return actions.usedKeys;
}

export function getDynastyScrutinyLevel(state: GameState): {
  value: number;
  label: string;
  tone: 'low' | 'mid' | 'high' | 'critical';
  note: string;
} {
  const value = clamp(Math.round(ensureWorldMeta(state).dynastyScrutiny ?? 0), 0, 100);
  if (value >= 75) {
    return {
      value,
      label: 'Kritis',
      tone: 'critical',
      note: 'Sorotan media, LSM, dan aparat tinggi. Risiko skandal kerabat & oposisi internal.',
    };
  }
  if (value >= 50) {
    return {
      value,
      label: 'Tinggi',
      tone: 'high',
      note: 'Isu politik dinasti mulai ramai dibahas publik. Utamakan klarifikasi transparan.',
    };
  }
  if (value >= 25) {
    return {
      value,
      label: 'Waspada',
      tone: 'mid',
      note: 'Pengamat memantau kinerja kerabat Anda yang sedang menjabat publik.',
    };
  }
  return {
    value,
    label: 'Rendah',
    tone: 'low',
    note: 'Citra keluarga relatif terkendali di mata publik.',
  };
}

export function performFamilyOfficeAction(
  state: GameState,
  memberKey: string,
  actionId: import('../types/game').FamilyOfficeActionId,
): { state: GameState; summary?: string; error?: string } {
  const activeOffices = getActiveFamilyOffices(state);
  const office = activeOffices[memberKey];
  if (!office) {
    return { state, error: 'Kerabat ini sedang tidak aktif menjabat publik.' };
  }
  const opt = FAMILY_OFFICE_ACTION_OPTIONS.find((o) => o.id === actionId);
  if (!opt) {
    return { state, error: 'Aksi koordinasi tidak ditemukan.' };
  }
  const used = getFamilyOfficeActionUsedKeys(state);
  if (used.includes(memberKey)) {
    return { state, error: `Koordinasi dengan ${office.memberName} sudah dilakukan tahun ini.` };
  }
  if (state.cash < opt.cost) {
    return { state, error: `Dana tidak cukup. Butuh Rp ${opt.cost} jt.` };
  }

  const meta = ensureWorldMeta(state);
  const homeProvKey = String(state.provinceId);
  const prevScrutiny = meta.dynastyScrutiny ?? 0;
  let nextScrutiny = prevScrutiny;
  let nextRegional = meta.regionalSupport;
  let nextStats = state.stats;
  let nextApproval = state.publicApproval;
  let nextOtt = state.ottRisk;
  let nextTrust = Math.round(meta.governance?.trust ?? TRUST_DEFAULT);
  let nextElection = state.activeElection;

  if (actionId === 'koordinasi_anggaran') {
    nextTrust = clamp(nextTrust + 3, 0, 100);
    nextRegional = {
      ...nextRegional,
      [homeProvKey]: clamp((nextRegional[homeProvKey] ?? 18) + 3, 0, 100),
    };
    nextScrutiny = clamp(prevScrutiny + 4, 0, 100);
    nextApproval = clamp(nextApproval + 1, 0, 100);
  } else if (actionId === 'konsolidasi_basis') {
    nextStats = applyStatDelta(nextStats, { popularitas: 3, jaringan: 2 });
    nextRegional = {
      ...nextRegional,
      [homeProvKey]: clamp((nextRegional[homeProvKey] ?? 18) + 5, 0, 100),
    };
    nextScrutiny = clamp(prevScrutiny + 5, 0, 100);
    if (nextElection) {
      nextElection = {
        ...nextElection,
        campaignBoost: nextElection.campaignBoost + 3,
      };
    }
  } else {
    nextScrutiny = clamp(prevScrutiny - 14, 0, 100);
    nextOtt = clamp(nextOtt - 2, 0, 100);
    nextTrust = clamp(nextTrust + 2, 0, 100);
    nextApproval = clamp(nextApproval + 1, 0, 100);
  }

  const summary = `${opt.label} bersama ${office.memberName} (${office.shortTitle}): ${opt.effectHint}.`;
  return {
    state: {
      ...state,
      cash: state.cash - opt.cost,
      stats: nextStats,
      publicApproval: nextApproval,
      ottRisk: nextOtt,
      activeElection: nextElection,
      worldMeta: {
        ...meta,
        regionalSupport: nextRegional,
        dynastyScrutiny: nextScrutiny,
        governance:
          state.career.politicalLevel >= 1
            ? { ...(meta.governance ?? {}), trust: nextTrust }
            : meta.governance,
        familyOfficeActions: {
          year: state.year,
          usedKeys: [...used, memberKey],
        },
      },
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

export function resignFamilyOffice(
  state: GameState,
  memberKey: string,
): { state: GameState; summary?: string; error?: string } {
  const activeOffices = getActiveFamilyOffices(state);
  const office = activeOffices[memberKey];
  if (!office) {
    return { state, error: 'Kerabat ini sedang tidak menjabat.' };
  }
  const meta = ensureWorldMeta(state);
  const nextOffices = { ...activeOffices };
  delete nextOffices[memberKey];
  const nextScrutiny = clamp((meta.dynastyScrutiny ?? 0) - 22, 0, 100);
  const summary = `${office.memberName} mengundurkan diri dari jabatan ${office.officeTitle} demi menjaga integritas keluarga (Sorotan -22, OTT -3, Kepercayaan +3).`;
  return {
    state: {
      ...state,
      publicApproval: clamp(state.publicApproval + 2, 0, 100),
      ottRisk: clamp(state.ottRisk - 3, 0, 100),
      worldMeta: {
        ...meta,
        dynastyScrutiny: nextScrutiny,
        familyOffices: nextOffices,
        governance:
          state.career.politicalLevel >= 1
            ? {
                ...(meta.governance ?? {}),
                trust: clamp(Math.round((meta.governance?.trust ?? TRUST_DEFAULT) + 3), 0, 100),
              }
            : meta.governance,
      },
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'info' }],
    },
    summary,
  };
}

export function reconcileFamilyOpposition(
  state: GameState,
  memberKey: string,
): { state: GameState; summary?: string; error?: string } {
  const meta = ensureWorldMeta(state);
  const opp = meta.familyOpposition?.[memberKey];
  if (!opp) {
    return { state, error: 'Tidak ada konflik oposisi aktif dengan kerabat ini.' };
  }
  const cost = 20;
  if (state.cash < cost) {
    return { state, error: `Dana tidak cukup. Butuh Rp ${cost} jt untuk mediasi keluarga.` };
  }
  const nextOpp = { ...(meta.familyOpposition ?? {}) };
  delete nextOpp[memberKey];
  const summary = `Rekonsiliasi keluarga tercapai dengan ${opp.memberName}. Oposisi internal berakhir (Kepuasan +2, Sorotan -6).`;
  return {
    state: {
      ...state,
      cash: state.cash - cost,
      publicApproval: clamp(state.publicApproval + 2, 0, 100),
      worldMeta: {
        ...meta,
        dynastyScrutiny: clamp((meta.dynastyScrutiny ?? 0) - 6, 0, 100),
        familyOpposition: nextOpp,
      },
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

function buildFamilyDynastyConflictEvent(
  state: GameState,
  year: number,
  age: number,
): import('../types/game').GameEvent | null {
  const meta = ensureWorldMeta(state);
  const activeOffices = Object.values(meta.familyOffices ?? {}).filter(
    (o) => o && o.termEnd >= year,
  );
  if (activeOffices.length === 0) return null;

  const scrutiny = meta.dynastyScrutiny ?? 0;
  const triggerChance =
    scrutiny >= 75 ? 0.58 : scrutiny >= 50 ? 0.36 : scrutiny >= 30 ? 0.18 : 0.08;
  if (Math.random() >= triggerChance) return null;

  const target = activeOffices[Math.floor(Math.random() * activeOffices.length)];
  const alreadyOpposing = Boolean(meta.familyOpposition?.[target.memberKey]);
  const roll = Math.random();

  if (roll < 0.36) {
    return {
      id: `dyn_criticism_${year}_${target.memberKey}`,
      year,
      age,
      category: 'family',
      title: 'Sorotan Tajam Politik Dinasti',
      description: `Media nasional dan koalisi masyarakat sipil menyoroti penempatan ${target.memberName} (${target.officeTitle}) di tengah kiprah politik Dinasti ${state.dynastyName}. Desakan transparansi rekam jejak dan LHKPN menguat.`,
      choices: [
        {
          id: 'dyn_audit_open',
          label: 'Buka audit & konferensi pers terbuka',
          summary: `${target.memberName} memaparkan kinerja & laporan kekayaan ke publik.`,
          effectHint: 'Sorotan -18 · Kepercayaan +4 · Integritas +2 · Kas -Rp 15 jt',
          cashDelta: -15,
          trustDelta: 4,
          approvalDelta: 2,
          dynastyScrutinyDelta: -18,
          ottRiskDelta: -3,
          statDelta: { integritas: 2 },
        },
        {
          id: 'dyn_defend_loyal',
          label: 'Pasang badan & gerakkan lobi politik',
          summary: 'Anda menegaskan bahwa jabatan diraih lewat prosedur sah tanpa kompromi.',
          effectHint: 'Basis tetap kuat · Sorotan +8 · Populer -2 · OTT +2',
          approvalDelta: -2,
          dynastyScrutinyDelta: 8,
          ottRiskDelta: 2,
          statDelta: { jaringan: 2 },
        },
        {
          id: 'dyn_step_down',
          label: `Minta ${target.memberName} mundur sementara`,
          summary: 'Langkah tegas meredam badai politik sekaligus menyelamatkan citra utama.',
          effectHint: `${target.shortTitle} dilepas · Sorotan -26 · Kepercayaan +5 · Kepuasan +3`,
          trustDelta: 5,
          approvalDelta: 3,
          ottRiskDelta: -4,
          dynastyScrutinyDelta: -26,
          resignFamilyMemberKey: target.memberKey,
        },
      ],
    };
  }

  if (roll < 0.7) {
    return {
      id: `dyn_project_${year}_${target.memberKey}`,
      year,
      age,
      category: 'crisis',
      title: `Isu Proyek di Wilayah ${target.shortTitle}`,
      description: `Investigasi media lokal mengendus dugaan kejanggalan tender proyek daerah di lingkungan kerja ${target.memberName} (${target.officeTitle}). Pihak oposisi mulai menuding adanya perlindungan dari Anda.`,
      choices: [
        {
          id: 'dyn_proj_freeze',
          label: 'Bekukan proyek & libatkan inspektorat',
          summary: 'Anda menolak intervensi dan meminta pemeriksaan menyeluruh tanpa pandang bulu.',
          effectHint: 'Integritas +3 · OTT -4 · Sorotan -12 · Kepuasan +1',
          trustDelta: 4,
          approvalDelta: 1,
          ottRiskDelta: -4,
          dynastyScrutinyDelta: -12,
          statDelta: { integritas: 3 },
        },
        {
          id: 'dyn_proj_mediate',
          label: 'Tutup celah diam-diam dengan kompensasi',
          summary: 'Tender direvisi cepat tanpa sorotan media, namun memakan dana besar.',
          effectHint: 'Kas -Rp 45 jt · Sorotan +6 · OTT +5',
          cashDelta: -45,
          ottRiskDelta: 5,
          dynastyScrutinyDelta: 6,
          approvalDelta: -1,
        },
        {
          id: 'dyn_proj_sacrifice',
          label: 'Tarik dukungan & minta pertanggungjawaban',
          summary: `${target.memberName} melepas jabatan dan Anda menjaga jarak tegas di publik.`,
          effectHint: `${target.shortTitle} mundur · OTT -5 · Sorotan -24 · Konflik keluarga`,
          ottRiskDelta: -5,
          trustDelta: 3,
          approvalDelta: 2,
          dynastyScrutinyDelta: -24,
          resignFamilyMemberKey: target.memberKey,
          setFamilyOpposition: {
            memberKey: target.memberKey,
            memberName: target.memberName,
            reason: 'Kecewa karena merasa dikorbankan dalam isu proyek daerah.',
          },
        },
      ],
    };
  }

  return {
    id: `dyn_opp_${year}_${target.memberKey}`,
    year,
    age,
    category: 'family',
    title: alreadyOpposing
      ? `Pernyataan Terbuka ${target.memberName}`
      : `Keretakan Internal Dinasti ${state.dynastyName}`,
    description: `${target.memberName} (${target.officeTitle}) berbeda tajam soal arah kebijakan Anda dan mengancam membangun faksi oposisi internal di basis daerah keluarga.`,
    choices: [
      {
        id: 'dyn_opp_reconcile',
        label: 'Ajak musyawarah & bagi porsi kebijakan',
        summary: 'Anda meredam ambisi terpisah lewat kompromi program bersama.',
        effectHint: 'Kas -Rp 20 jt · Oposisi reda · Kepuasan +2 · Sorotan -6',
        cashDelta: -20,
        approvalDelta: 2,
        dynastyScrutinyDelta: -6,
        statDelta: { jaringan: 1 },
        clearFamilyOppositionKey: target.memberKey,
      },
      {
        id: 'dyn_opp_ignore',
        label: 'Tetap teguh pada garis kebijakan sendiri',
        summary: 'Anda menolak didikte kerabat, meski hubungan politik keluarga memanas.',
        effectHint: 'Integritas +2 · Konflik oposisi aktif · Sorotan +8',
        statDelta: { integritas: 2 },
        dynastyScrutinyDelta: 8,
        approvalDelta: -3,
        setFamilyOpposition: {
          memberKey: target.memberKey,
          memberName: target.memberName,
          reason: 'Beda arah kebijakan dan membangun faksi penyeimbang internal.',
        },
      },
    ],
  };
}

// ==========================================
// Family Background Roles, Inheritance & Coming-of-Age
// ==========================================

export function getEffectiveFamilyBusiness(state: GameState): FamilyBusinessInfo | null {
  if (state.family.background !== 'pedagang') return null;
  if (state.family.familyBusiness) return state.family.familyBusiness;
  // Deterministic fallback for existing saves
  let hash = 0;
  const seed = `${state.id}:${state.dynastyName}`;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  const tpl = FAMILY_BUSINESS_TEMPLATES[hash % FAMILY_BUSINESS_TEMPLATES.length];
  return {
    name: tpl.nameTemplate.replace('{dynasty}', state.dynastyName || 'Mandiri'),
    sector: tpl.sector,
    tier: tpl.tier,
    capital: tpl.capital,
    annualProfit: tpl.annualProfit,
    employees: tpl.employees,
    inheritAge: tpl.inheritAge,
    description: tpl.description,
  };
}

export function inheritFamilyBusiness(
  state: GameState,
  choice: 'ambil_alih' | 'kelola_bersama' | 'dividen',
): { state: GameState; error?: string; summary?: string } {
  if (state.family.background !== 'pedagang') {
    return { state, error: 'Warisan usaha keluarga hanya tersedia untuk latar Keluarga Pedagang.' };
  }
  const biz = getEffectiveFamilyBusiness(state);
  if (!biz) return { state, error: 'Data usaha keluarga tidak ditemukan.' };
  if (state.age < biz.inheritAge) {
    return { state, error: `Anda baru dapat mewarisi usaha keluarga pada usia ${biz.inheritAge} tahun.` };
  }
  if (state.family.inheritedBusinessYear) {
    return { state, error: `Estafet usaha keluarga sudah ditetapkan pada tahun ${state.family.inheritedBusinessYear}.` };
  }

  let nextCash = state.cash;
  let nextBusinesses = [...state.businesses];
  let nextStats = state.stats;
  let nextPressure = state.family.familyPressure;
  let summary = '';

  if (choice === 'ambil_alih') {
    const workingCash = 40;
    const inheritedBiz: OwnedBusiness = {
      uid: `biz_warisan_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: biz.name,
      tier: biz.tier,
      categoryLabel: `${biz.sector} (Warisan Keluarga)`,
      capital: biz.capital,
      annualProfit: biz.annualProfit,
      riskLevel: 26,
      legalForm: 'cv',
      nibRegistered: true,
      employees: biz.employees,
      reputation: 74,
      morale: 76,
      compliance: 78,
    };
    nextBusinesses = [...nextBusinesses, inheritedBiz];
    nextCash += workingCash;
    nextStats = applyStatDelta(nextStats, { jaringan: 3, kecerdasan: 1 });
    nextPressure = clamp(nextPressure + 4, 0, 100);
    summary = `Anda resmi mengambil alih ${biz.name} (laba awal Rp ${biz.annualProfit} jt/thn) plus modal kerja Rp ${workingCash} jt.`;
  } else if (choice === 'kelola_bersama') {
    const scaledCap = Math.round(biz.capital * 0.7);
    const scaledProfit = Math.round(biz.annualProfit * 0.75);
    const sharedBiz: OwnedBusiness = {
      uid: `biz_keluarga_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: `${biz.name} (Mitra Ortu)`,
      tier: biz.tier,
      categoryLabel: `${biz.sector} (Kelola Bersama)`,
      capital: scaledCap,
      annualProfit: scaledProfit,
      riskLevel: 18,
      legalForm: 'cv',
      nibRegistered: true,
      employees: Math.max(6, Math.round(biz.employees * 0.8)),
      reputation: 78,
      morale: 82,
      compliance: 84,
    };
    nextBusinesses = [...nextBusinesses, sharedBiz];
    nextStats = applyStatDelta(nextStats, { jaringan: 2, integritas: 2, karisma: 1 });
    nextPressure = clamp(nextPressure - 6, 0, 100);
    summary = `Anda mengelola ${biz.name} bersama orang tua (laba bagian Rp ${scaledProfit} jt/thn, risiko lebih rendah, integritas +2).`;
  } else {
    const firstDiv = Math.max(12, Math.round(biz.annualProfit * 0.45));
    nextCash += firstDiv;
    nextStats = applyStatDelta(nextStats, { jaringan: 1, integritas: 1 });
    nextPressure = clamp(nextPressure - 4, 0, 100);
    summary = `Anda menyerahkan operasional ke keluarga & menerima dividen pasif Rp ${firstDiv} jt/thn agar fokus berkarier.`;
  }

  return {
    state: {
      ...state,
      cash: nextCash,
      stats: nextStats,
      businesses: nextBusinesses,
      family: {
        ...state.family,
        familyBusiness: biz,
        inheritedBusinessYear: state.year,
        inheritedBusinessChoice: choice,
        familyPressure: nextPressure,
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `Estafet Usaha Keluarga: ${summary}`,
          type: 'milestone',
        },
      ],
    },
    summary,
  };
}

export function performFamilyResponsibilityAction(
  state: GameState,
  actionId: string,
): { state: GameState; error?: string; summary?: string } {
  const act = COMING_OF_AGE_FAMILY_ACTIONS.find((a) => a.id === actionId);
  if (!act) return { state, error: 'Aksi tanggung jawab keluarga tidak ditemukan.' };
  if (!act.backgrounds.includes(state.family.background)) {
    return { state, error: 'Aksi ini tidak sesuai dengan latar belakang keluarga Anda.' };
  }
  if (state.age < act.minAge) {
    return { state, error: `Aksi ini terbuka mulai usia ${act.minAge} tahun.` };
  }
  const hasLivingParent = state.family.parentsAndSiblings.some(
    (m) => m.alive && (m.relation === 'Ayah' || m.relation === 'Ibu'),
  );
  if (act.requiresLivingParent && !hasLivingParent) {
    return { state, error: 'Orang tua sudah tiada.' };
  }
  const meta = ensureWorldMeta(state);
  const usedKeys = getFamilyInteractionUsedKeys(state);
  const actionKey = `resp:${act.id}`;
  if (act.oncePerYear && usedKeys.includes(actionKey)) {
    return { state, error: `"${act.title}" sudah dilakukan tahun ini.` };
  }
  if (state.cash < act.cost) {
    return { state, error: `Kas belum cukup (butuh Rp ${act.cost} jt).` };
  }

  const nextPressure = clamp(state.family.familyPressure + act.pressureDelta, 0, 100);
  const nextStats = applyStatDelta(state.stats, act.statDelta);
  const nextApproval = clamp(state.publicApproval + (act.approvalDelta ?? 0), 0, 100);
  const isSupportAction = state.family.background === 'biasa';
  const summary = `${act.title} selesai (${act.effectHint}).`;

  return {
    state: {
      ...state,
      cash: state.cash - act.cost,
      stats: nextStats,
      publicApproval: nextApproval,
      family: {
        ...state.family,
        familyPressure: nextPressure,
        familySupportPaidYear: isSupportAction ? state.year : state.family.familySupportPaidYear,
        familySupportStreak: isSupportAction ? (state.family.familySupportStreak ?? 0) + 1 : state.family.familySupportStreak,
      },
      worldMeta: {
        ...meta,
        familyInteractions: {
          year: state.year,
          usedKeys: [...usedKeys, actionKey],
        },
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: summary,
          type: 'good',
        },
      ],
    },
    summary,
  };
}

export function buildComingOfAgeFamilyEvent(
  state: GameState,
  year: number,
  age: number,
): GameEvent | null {
  const livingParents = state.family.parentsAndSiblings.filter(
    (m) => m.alive && (m.relation === 'Ayah' || m.relation === 'Ibu'),
  );
  if (livingParents.length === 0) return null;

  if (
    state.family.background === 'pedagang' &&
    age === (getEffectiveFamilyBusiness(state)?.inheritAge ?? 22) &&
    !state.family.inheritedBusinessYear
  ) {
    const biz = getEffectiveFamilyBusiness(state);
    if (!biz) return null;
    return {
      id: `warisan_usaha_${year}`,
      year,
      age,
      category: 'family',
      title: `Estafet Usaha Keluarga: ${biz.name}`,
      description: `Anda genap berusia ${age} tahun. Orang tua mengajak Anda membicarakan masa depan ${biz.name} (${biz.sector}, modal Rp ${biz.capital} jt, laba ±Rp ${biz.annualProfit} jt/thn). Bagaimana keputusan Anda?`,
      choices: [
        {
          id: 'inherit_full',
          label: 'Ambil alih penuh usaha keluarga',
          summary: `${biz.name} resmi menjadi milik Anda beserta modal kerja awal Rp 40 jt.`,
          effectHint: `Usaha masuk portofolio · Kas +Rp 40 jt · Jaringan +3`,
          inheritBusinessChoice: 'ambil_alih',
        },
        {
          id: 'inherit_shared',
          label: 'Kelola bersama orang tua',
          summary: 'Membagi tanggung jawab operasional dan keuntungan agar risiko lebih rendah.',
          effectHint: `Mitra usaha aktif · Tekanan -6 · Integritas +2`,
          inheritBusinessChoice: 'kelola_bersama',
        },
        {
          id: 'inherit_dividend',
          label: 'Terima dividen pasif & fokus karier',
          summary: 'Operasional tetap dijalankan keluarga, Anda menerima dividen tahunan ±45% laba.',
          effectHint: `Dividen rutin Rp ${Math.round(biz.annualProfit * 0.45)} jt/thn · Bebas urus usaha`,
          inheritBusinessChoice: 'dividen',
        },
      ],
    };
  }

  if (state.family.background === 'biasa' && age === 20) {
    return {
      id: `sandwich_gen_${year}`,
      year,
      age,
      category: 'family',
      title: 'Tanggung Jawab Anak Dewasa',
      description: `Orang tua makin menua tanpa dana pensiun tetap, sementara biaya hidup dan sekolah adik terus berjalan. Sebagai anak yang mulai dewasa di keluarga sederhana, langkah apa yang Anda pilih?`,
      choices: [
        {
          id: 'biasa_evt_bantu',
          label: 'Sisihkan penghasilan untuk bantu rumah',
          summary: 'Anda memprioritaskan kebutuhan dapur dan BPJS orang tua meski tabungan tipis.',
          effectHint: 'Kas -Rp 10 jt · Tekanan -12 · Integritas +2 · Karisma +1',
          cashDelta: -10,
          familyPressureDelta: -12,
          statDelta: { integritas: 2, karisma: 1 },
        },
        {
          id: 'biasa_evt_atur',
          label: 'Ajak keluarga menyusun anggaran darurat',
          summary: 'Anda mengatur pengeluaran bersama dan mencari beasiswa atau kerja sambilan.',
          effectHint: 'Tekanan -5 · Cerdas +2 · Integritas +1',
          familyPressureDelta: -5,
          statDelta: { kecerdasan: 2, integritas: 1 },
        },
        {
          id: 'biasa_evt_fokus',
          label: 'Fokus menabung untuk lompatan karier dulu',
          summary: 'Anda berjanji membantu lebih besar setelah penghasilan mapan, meski beban batin terasa.',
          effectHint: 'Tekanan +8 · Jaringan +1 · Cerdas +1',
          familyPressureDelta: 8,
          statDelta: { jaringan: 1, kecerdasan: 1 },
        },
      ],
    };
  }

  if (state.family.background === 'dinasti' && age === 21) {
    const activeOffs = Object.values(getActiveFamilyOffices(state));
    const officeNote = activeOffs[0]
      ? `berbekal posisi ${activeOffs[0].memberName} sebagai ${activeOffs[0].officeTitle}`
      : 'berbekal jaringan tokoh senior keluarga besar';
    return {
      id: `musyawarah_dinasti_${year}`,
      year,
      age,
      category: 'family',
      title: `Musyawarah Estafet Politik ${state.dynastyName}`,
      description: `Di usia 21 tahun, keluarga besar memanggil Anda untuk membahas arah karier politik, ${officeNote}.`,
      choices: [
        {
          id: 'dinasti_evt_siap',
          label: 'Siap meneruskan tradisi keluarga',
          summary: 'Anda menerima arahan jaringan daerah dan basis pendukung orang tua.',
          effectHint: 'Jaringan +4 · Populer +2 · Tekanan +6',
          familyPressureDelta: 6,
          statDelta: { jaringan: 4, popularitas: 2 },
        },
        {
          id: 'dinasti_evt_mandiri',
          label: 'Minta ruang membangun reputasi mandiri',
          summary: 'Anda tetap menghormati keluarga namun memilih jalur prestasi sendiri terlebih dahulu.',
          effectHint: 'Integritas +3 · Tekanan -8 · Cerdas +1',
          familyPressureDelta: -8,
          statDelta: { integritas: 3, kecerdasan: 1 },
        },
      ],
    };
  }

  if (state.family.background === 'pns' && age === 21) {
    return {
      id: `pesan_asn_${year}`,
      year,
      age,
      category: 'family',
      title: 'Pesan Integritas Keluarga ASN',
      description: `Orang tua memberi wejangan panjang tentang pengabdian, disiplin birokrasi, dan pentingnya menjaga nama baik keluarga.`,
      choices: [
        {
          id: 'pns_evt_ikuti',
          label: 'Pegangi nasihat & siapkan seleksi ASN',
          summary: 'Anda memperkuat pemahaman hukum administrasi dan tata kelola pemerintahan.',
          effectHint: 'Integritas +2 · Jaringan +2 · Cerdas +1 · Tekanan -6',
          familyPressureDelta: -6,
          statDelta: { integritas: 2, jaringan: 2, kecerdasan: 1 },
        },
        {
          id: 'pns_evt_eksplor',
          label: 'Pilih jalur luar birokrasi terlebih dahulu',
          summary: 'Anda mencoba memperluas pengalaman di sektor swasta atau organisasi masyarakat.',
          effectHint: 'Karisma +2 · Populer +1 · Tekanan +4',
          familyPressureDelta: 4,
          statDelta: { karisma: 2, popularitas: 1 },
        },
      ],
    };
  }

  return null;
}

