import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceOneYear,
  applyMiniGameResult,
  applyStatDelta,
  autoCompleteYearActions,
  computeCoalitionChance,
  computeInheritancePreview,
  createNewGame,
  createNextGenerationGame,
  deferUniversity,
  divorceSpouse,
  enrollNextDegree,
  enterBureaucracyTrack,
  getActiveFamilyOffices,
  getCampaignManeuvers,
  getChildAnnualCost,
  getDynastyScrutinyLevel,
  getElectionAgeRequirement,
  getFamilyPoliticalSynergy,
  getHomeActivitiesForState,
  getManualYearPendingTasks,
  getParentHomeQuota,
  getWealthSummary,
  guardTransition,
  inviteCoalitionParty,
  isLivingAtParentsHome,
  payOffDebt,
  PARENT_HOME_ACTIVITIES,
  performCampaignManeuver,
  performFamilyOfficeAction,
  performParentHomeActivity,
  promoteBureaucracy,
  reconcileFamilyOpposition,
  resignFamilyOffice,
  resolveElection,
  reopenUniversityEnrollment,
  runCampaignAction,
  expandPartyStructure,
  foundCustomParty,
  injectPartyFunds,
  runForPartyChairman,
  setPartyDppRole,
  selectSchool,
  supportFamilyForOffice,
} from './gameEngine';
import {
  assignFoundationMember,
  auditFoundation,
  buildSocialFacility,
  convertReligionBySpouse,
  departHajiFromQueue,
  ensureSocialMeta,
  enrollFosterChild,
  foundFoundation,
  interactCommunityContact,
  isPlayerStudent,
  openAnimalShelter,
  openOrphanage,
  performPilgrimage,
  performPublicAction,
  recruitCommunityContact,
  registerHajiQueue,
  renameAnimalShelter,
  renameFoundation,
  renameOrphanage,
  renameSocialFacility,
  rescueAnimals,
  tickSocialYear,
  upgradeSocialFacility,
} from './socialEngine';
import { pickRandomName } from '../data/social';
import {
  getAllUniformHeadMetaEntries,
  getPresetById,
  getSelectablePresetsForGender,
  normalizeAvatarSeed,
  normalizeUniformHeadMeta,
  pickCharacterAvatarConfig,
} from '../data/avatarPresets';
import { calcNetSalaryBreakdown } from '../data/indonesiaLife';
import { generateRandomOfficialName, MAJORS, MAJOR_DEGREES } from '../data/catalog';
import headMeta from '../data/headMeta.json';
import { getAvatarAgeStage, getCompositeCacheKey } from '../components/avatar/compositeAvatar';
import { getFigureDisplayAge } from './presidencyEngine';
import { getDeputyCandidates } from './governanceEngine';
import { PRESIDENTIAL_CONTENDER_POOL } from '../data/indonesiaArchive';
import { getYearlyGoals } from './yearlyGoals';
import { ChildState, GameState } from '../types/game';

function makeAdultBase(age = 18, cash = 100): GameState {
  const base = createNewGame({
    firstName: 'Bima',
    dynastyName: 'Pratama',
    gender: 'male',
    provinceId: 31,
    regencyName: 'Jakarta Pusat',
    background: 'biasa',
  });
  return {
    ...base,
    age,
    year: 2026 + age,
    cash,
    pendingEvent: null,
    stats: {
      kesehatan: 72,
      kecerdasan: 70,
      karisma: 60,
      integritas: 70,
      popularitas: 40,
      jaringan: 45,
    },
    education: {
      ...base.education,
      currentLevel: 'Universitas',
      currentSchoolId: null,
      lockedSchools: {},
      yearsInLevel: 0,
      grade: 82,
      completedLevels: ['PAUD', 'SD', 'SMP', 'SMA'],
      highestDegree: 'Lulusan SMA/SMK',
    },
  };
}

test('Education: enroll, gap year, reopen, and graduate S1 at Year 4 even with low cash', () => {
  const at18 = makeAdultBase(18, 120);

  // Defer S1 (gap year)
  const deferred = deferUniversity(at18);
  assert.equal(deferred.error, undefined);
  assert.equal(deferred.state.education.currentLevel, 'selesai');
  assert.equal(deferred.state.education.enrolledYear, undefined);

  // Reopen S1 at age 20
  const at20: GameState = { ...deferred.state, age: 20, year: 2046 };
  const reopened = reopenUniversityEnrollment(at20);
  assert.equal(reopened.error, undefined);
  assert.equal(reopened.state.education.currentLevel, 'Universitas');
  assert.equal(reopened.state.education.yearsInLevel, 0);

  // Enroll in PTN Top (annualCost = 15, paid year 1 on enroll)
  const enrolled = selectSchool(reopened.state, 'uni_ternama', false);
  assert.equal(enrolled.error, undefined);
  assert.equal(enrolled.state.education.enrolledYear, 2046);
  assert.equal(enrolled.state.education.yearsInLevel, 0);
  assert.equal(enrolled.state.cash, 120 - 15);

  // Advance Years 1->2, 2->3, 3->4 (paying years 2, 3, 4)
  let s: GameState = { ...enrolled.state, pendingEvent: null };
  for (let i = 0; i < 3; i += 1) {
    s = advanceOneYear({ ...s, pendingEvent: null });
    assert.equal(s.education.currentLevel, 'Universitas');
    assert.equal(s.education.yearsInLevel, i + 1);
  }
  assert.equal(s.education.yearsInLevel, 3); // Tahun ke-4 / 4

  // Drop cash below annual tuition on final year -> MUST STILL GRADUATE (no unpaid block on graduation turn!)
  const lowCashFinalYear: GameState = { ...s, cash: 1, pendingEvent: null };
  const graduated = advanceOneYear(lowCashFinalYear);
  assert.equal(graduated.education.graduatedUniversity, true);
  assert.equal(graduated.education.currentLevel, 'selesai');
  assert.equal(graduated.education.enrolledYear, undefined);
  assert.equal(graduated.education.tuitionUnpaid, false);
  assert.ok(graduated.education.completedLevels.includes('Universitas'));
});

test('Education: forced academic leave does not double-deduct tuition from cash', () => {
  const enrolled = selectSchool(makeAdultBase(18, 25), 'uni_ternama', false);
  assert.equal(enrolled.error, undefined);
  // Force cash below annualCost (15) with no salary/income
  const broke: GameState = {
    ...enrolled.state,
    cash: 5,
    pendingEvent: null,
    career: {
      ...enrolled.state.career,
      workPath: 'none',
      workSalary: 0,
      sideJobSalary: 0,
      politicalSalary: 0,
    },
  };
  const next = advanceOneYear(broke);
  assert.equal(next.education.tuitionUnpaid, true);
  assert.equal(next.education.yearsInLevel, 0);
  // Tuition must NOT be subtracted during forced leave
  assert.equal(getWealthSummary(next).tuition, 0);
  assert.equal(next.cash, 5);
});

test('Education: S2 graduates at Year 2 even with low cash on graduation turn', () => {
  const gradS1: GameState = {
    ...makeAdultBase(22, 100),
    education: {
      ...makeAdultBase(22, 100).education,
      currentLevel: 'selesai',
      graduatedUniversity: true,
      completedLevels: ['PAUD', 'SD', 'SMP', 'SMA', 'Universitas'],
      grade: 85,
    },
  };
  const enrolledS2 = enrollNextDegree(gradS1, 'S2', 's2_negeri');
  assert.equal(enrolledS2.error, undefined);
  assert.equal(enrolledS2.state.education.currentLevel, 'S2');
  assert.equal(enrolledS2.state.education.enrolledYear, gradS1.year);

  // Advance Year 1 -> Year 2
  const yr2 = advanceOneYear({ ...enrolledS2.state, pendingEvent: null });
  assert.equal(yr2.education.currentLevel, 'S2');
  assert.equal(yr2.education.yearsInLevel, 1);

  // Drop cash below tuition on graduation year -> MUST STILL GRADUATE
  const gradS2 = advanceOneYear({ ...yr2, cash: 0, pendingEvent: null });
  assert.equal(gradS2.education.graduatedS2, true);
  assert.equal(gradS2.education.currentLevel, 'selesai');
  assert.equal(gradS2.education.enrolledYear, undefined);
});

test('Education: graduating from Akpol closes active Universitas enrollment', () => {
  const state = makeAdultBase(19, 100);
  state.education.grade = 90;
  state.stats.kesehatan = 90;
  state.stats.integritas = 90;
  state.stats.kecerdasan = 90;
  state.stats.jaringan = 90;
  const joined = enterBureaucracyTrack(state, 'polri_akpol');
  assert.equal(joined.error, undefined, `Expected Akpol join to succeed, got: ${joined.error}`);
  const ready: GameState = {
    ...joined.state,
    age: 22,
    year: joined.state.year + 3,
    career: {
      ...joined.state.career,
      tenureYears: 5,
      rankYears: 5,
      jobPerformance: 98,
      agencyReputation: 98,
      jobSatisfaction: 95,
    },
    education: {
      ...joined.state.education,
      currentLevel: 'Universitas',
      graduatedUniversity: false,
    },
  };
  const promoted = promoteBureaucracy(ready);
  assert.equal(promoted.error, undefined, `Expected Akpol graduation to succeed, got: ${promoted.error}`);
  assert.equal(promoted.state.education.graduatedUniversity, true);
  assert.equal(promoted.state.education.currentLevel, 'selesai');
  assert.equal(promoted.state.education.enrolledYear, undefined);
});

test('Stats: positive gains diminish, penalties apply full strength, and senior age declines health', () => {
  const highStats = {
    kesehatan: 85,
    kecerdasan: 85,
    karisma: 85,
    integritas: 85,
    popularitas: 85,
    jaringan: 85,
  };
  const boosted = applyStatDelta(highStats, { kecerdasan: 10 });
  const gained = boosted.kecerdasan - highStats.kecerdasan;
  assert.ok(gained > 0 && gained < 10, `Expected diminished gain < 10, got ${gained}`);

  const penalized = applyStatDelta(highStats, { kesehatan: -10 });
  assert.equal(penalized.kesehatan, 75);

  const seniorBase: GameState = {
    ...makeAdultBase(65, 200),
    education: { ...makeAdultBase(65, 200).education, currentLevel: 'selesai', graduatedUniversity: true },
    stats: { ...makeAdultBase(65, 200).stats, kesehatan: 80 },
  };
  const nextSenior = advanceOneYear({ ...seniorBase, pendingEvent: null });
  assert.ok(
    nextSenior.stats.kesehatan < seniorBase.stats.kesehatan,
    `Expected senior health to decline from 80, got ${nextSenior.stats.kesehatan}`,
  );
});

test('Finance & Tax: BPJS Kes, BPJS TK, PPh 21, and net salary breakdown are valid', () => {
  const zero = calcNetSalaryBreakdown(0, 31, false, 0);
  assert.equal(zero.gross, 0);
  assert.equal(zero.net, 0);
  assert.equal(zero.pph21, 0);

  const high = calcNetSalaryBreakdown(240, 31, true, 2);
  assert.equal(high.gross, 240);
  assert.ok(high.bpjsKes > 0);
  assert.ok(high.bpjsTk > 0);
  assert.ok(high.pph21 >= 0);
  assert.equal(high.net, high.gross - high.bpjsKes - high.bpjsTk - high.pph21);
});

test('Family: parent-home has 5 cards (2 free, 3 paid) with shared 3x/year quota', () => {
  assert.equal(PARENT_HOME_ACTIVITIES.length, 5);
  assert.equal(PARENT_HOME_ACTIVITIES.filter((a) => !a.paid).length, 2);
  assert.equal(PARENT_HOME_ACTIVITIES.filter((a) => a.paid).length, 3);

  let s = makeAdultBase(25, 50);
  // Ensure at least one living parent
  if (!s.family.parentsAndSiblings.some((p) => p.relation === 'Ayah' || p.relation === 'Ibu')) {
    s = {
      ...s,
      family: {
        ...s.family,
        parentsAndSiblings: [
          {
            relation: 'Ayah',
            name: 'Bapak Pratama',
            age: 55,
            alive: true,
            note: 'Orang tua kandung',
          },
        ],
      },
    };
  }
  assert.equal(getParentHomeQuota(s).left, 3);

  const r1 = performParentHomeActivity(s, 'kunjungi');
  assert.equal(r1.error, undefined);
  assert.equal(getParentHomeQuota(r1.state).left, 2);

  const r2 = performParentHomeActivity(r1.state, 'doa_makan');
  assert.equal(r2.error, undefined);
  assert.equal(getParentHomeQuota(r2.state).left, 1);

  const r3 = performParentHomeActivity(r2.state, 'bingkisan');
  assert.equal(r3.error, undefined);
  assert.equal(getParentHomeQuota(r3.state).left, 0);

  const r4 = performParentHomeActivity(r3.state, 'silaturahmi');
  assert.ok(r4.error, '4th activity in same year must be blocked');
});

test('Family: school-age at parents home gets free age-appropriate activities without visit/checkup/silaturahmi', () => {
  const base = createNewGame({
    firstName: 'Nadia',
    dynastyName: 'Putri',
    gender: 'female',
    provinceId: 31,
    regencyName: 'Jakarta Selatan',
    background: 'biasa',
  });
  const childSD: GameState = {
    ...base,
    age: 10,
    year: 2036,
    properties: [],
    education: { ...base.education, currentLevel: 'SD' },
  };
  assert.equal(isLivingAtParentsHome(childSD), true);
  const childActs = getHomeActivitiesForState(childSD);
  assert.ok(childActs.length >= 4);
  assert.ok(childActs.every((a) => !a.paid && a.costAdult === 0));
  for (const forbidden of ['kunjungi', 'silaturahmi', 'bingkisan', 'checkup_ortu'] as const) {
    assert.ok(!childActs.some((a) => a.id === forbidden), `${forbidden} must not appear for SD student at home`);
    const blocked = performParentHomeActivity(childSD, forbidden);
    assert.ok(blocked.error, `${forbidden} must be blocked while living at home`);
  }
  const doHelp = performParentHomeActivity(childSD, 'bantu_rumah');
  assert.equal(doHelp.error, undefined);
  assert.equal(doHelp.state.cash, childSD.cash);
  assert.equal(getParentHomeQuota(doHelp.state).left, 2);

  const teenSMA: GameState = {
    ...childSD,
    age: 18,
    year: 2044,
    education: { ...base.education, currentLevel: 'SMA' },
  };
  assert.equal(isLivingAtParentsHome(teenSMA), true);
  const teenActs = getHomeActivitiesForState(teenSMA);
  assert.ok(teenActs.every((a) => !a.paid && a.costAdult === 0));
  assert.ok(!teenActs.some((a) => a.id === 'kunjungi' || a.id === 'silaturahmi' || a.id === 'checkup_ortu'));
  const doStudy = performParentHomeActivity(teenSMA, 'belajar_ortu');
  assert.equal(doStudy.error, undefined);
  assert.equal(doStudy.state.cash, teenSMA.cash);
});

test('Auto-fill completes all pending tasks (school, quick activities, home activities) with zero remaining manual tasks', () => {
  const base = createNewGame({
    firstName: 'Raka',
    dynastyName: 'Wijaya',
    gender: 'male',
    provinceId: 31,
    regencyName: 'Jakarta Barat',
    background: 'biasa',
  });
  const pendingChild: GameState = {
    ...base,
    age: 7,
    year: 2033,
    education: { ...base.education, currentLevel: 'SD', lockedSchools: {} },
  };
  const before = getManualYearPendingTasks(pendingChild);
  assert.ok(before.some((t) => t.key === 'school'));
  assert.ok(before.some((t) => t.key === 'activities'));
  assert.ok(before.some((t) => t.key === 'home'));

  const filled = autoCompleteYearActions(pendingChild);
  assert.ok(filled.schoolPickedName, 'auto-fill must pick a school');
  assert.ok(filled.activitiesFilled > 0, 'auto-fill must complete quick activities');
  assert.equal(filled.homeActivitiesFilled, 3, 'auto-fill must complete all 3 free home activities');
  const after = getManualYearPendingTasks(filled.state);
  assert.equal(after.length, 0, `expected zero pending manual tasks after auto-fill, got: ${after.map((t) => t.key).join(',')}`);

  // 18-year-old SMA student living at parents' home has only 4 visible free adult activities, never deadlocks on quota 5
  const teenSMA18: GameState = {
    ...pendingChild,
    age: 18,
    year: 2044,
    properties: [],
    education: { ...base.education, currentLevel: 'SMA', lockedSchools: { SMA: 'sma_negeri_favorit' } },
  };
  const filledTeen = autoCompleteYearActions(teenSMA18);
  assert.equal(getManualYearPendingTasks(filledTeen.state).length, 0);
});

test('Family: child annual cost scales by age and divorce applies penalty', () => {
  const baby: ChildState = {
    id: 'c1',
    name: 'Anak 1',
    gender: 'male',
    age: 1,
    stats: { kesehatan: 50, kecerdasan: 50, karisma: 50, integritas: 50, popularitas: 20, jaringan: 20 },
    schoolStatus: 'Bayi',
    schoolTrack: 'negeri',
    annualCost: 8,
    notableEvent: '',
  };
  const college: ChildState = { ...baby, age: 19, schoolTrack: 'swasta' };
  const independent: ChildState = { ...baby, age: 23 };
  assert.equal(getChildAnnualCost(baby), 8);
  assert.ok(getChildAnnualCost(college) > getChildAnnualCost(baby));
  assert.equal(getChildAnnualCost(independent), 0);

  const married: GameState = {
    ...makeAdultBase(32, 100),
    family: {
      ...makeAdultBase(32, 100).family,
      spouse: {
        id: 'sp_1',
        name: 'Sari',
        age: 30,
        source: 'kampus',
        roleLabel: 'Guru',
        provinceName: 'DKI Jakarta',
        bonusStat: 'jaringan',
        bonusAmount: 2,
        closeness: 40,
        weddingType: 'sederhana',
        yearsMarried: 4,
        scrutiny: 5,
      },
    },
  };
  const divorced = divorceSpouse(married);
  assert.equal(divorced.error, undefined);
  assert.equal(divorced.state.family.spouse, null);
  assert.equal(divorced.state.cash, 85);
});

test('Politics: coalition chance & election age requirements obey rules', () => {
  assert.equal(computeCoalitionChance(80, 50, 2, 10), 0); // relation < 20 -> rejected
  const highChance = computeCoalitionChance(80, 60, 2, 70);
  assert.ok(highChance >= 10 && highChance <= 90);

  assert.equal(getElectionAgeRequirement(3), 21);
  assert.equal(getElectionAgeRequirement(4), 25);
  assert.equal(getElectionAgeRequirement(6), 30);
  assert.equal(getElectionAgeRequirement(9), 40);

  // Rejected coalition party must remain locked and cannot be flipped on retry
  const base = makeAdultBase(35, 500);
  const partyA = base.parties[0];
  const partyB = base.parties[1];
  const electionState: GameState = {
    ...base,
    parties: base.parties.map((p, idx) =>
      idx === 0 ? { ...p, relation: 10 } : idx === 1 ? { ...p, relation: 60 } : p,
    ),
    activeElection: {
      id: 'el_test_coal',
      type: 'pilkada_kab',
      targetLevel: 4,
      title: 'Pilkada Uji Koalisi',
      basePopularity: 40,
      winThreshold: 38,
      lossPenalty: 10,
      year: base.year,
      round: 1,
      independent: false,
      fundingSource: 'pribadi',
      campaignBoost: 0,
      debateDone: false,
      fieldDone: false,
      adsDone: false,
      runningMateName: null,
      runningMateProvince: null,
      runningMateBoost: 0,
      coalition: [],
      rejectedCoalitionPartyIds: [],
      candidateElectability: 50,
      stage: 'kampanye',
    },
  };

  // Low relation refusal persists even if relation later rises
  const lowRefusal = inviteCoalitionParty(electionState, partyA.id, 1);
  assert.equal(lowRefusal.accepted, false);
  assert.ok(lowRefusal.state.activeElection?.rejectedCoalitionPartyIds?.includes(partyA.id));
  const retryLow = inviteCoalitionParty(
    { ...lowRefusal.state, parties: lowRefusal.state.parties.map((p) => (p.id === partyA.id ? { ...p, relation: 90 } : p)) },
    partyA.id,
    3,
  );
  assert.equal(retryLow.accepted, false);
  assert.match(retryLow.error ?? '', /pendiriannya/i);

  // Random roll refusal also persists and stays rejected on retry
  const origRandom = Math.random;
  try {
    Math.random = () => 0.99;
    const rollRefusal = inviteCoalitionParty(electionState, partyB.id, 1);
    assert.equal(rollRefusal.accepted, false);
    assert.ok(rollRefusal.state.activeElection?.rejectedCoalitionPartyIds?.includes(partyB.id));
    Math.random = () => 0.0;
    const retryRoll = inviteCoalitionParty(rollRefusal.state, partyB.id, 3);
    assert.equal(retryRoll.accepted, false);
    assert.match(retryRoll.error ?? '', /pendiriannya/i);
    assert.equal(retryRoll.state.activeElection?.coalition.length, 0);
  } finally {
    Math.random = origRandom;
  }
});

test('Politics: active election can only be resolved in its scheduled year and blocks extra year advances', () => {
  const base = makeAdultBase(30, 200);
  const electionYear = base.year + 1;
  const campaignState: GameState = {
    ...base,
    activeElection: {
      id: 'el_test_3',
      type: 'pileg_dprd_kab',
      targetLevel: 3,
      title: 'Pileg DPRD Uji',
      basePopularity: 30,
      winThreshold: 25,
      lossPenalty: 5,
      year: electionYear,
      round: 1,
      independent: true,
      fundingSource: 'pribadi',
      campaignBoost: 0,
      debateDone: false,
      fieldDone: false,
      adsDone: false,
      runningMateName: null,
      runningMateProvince: null,
      runningMateBoost: 0,
      coalition: [],
      candidateElectability: 40,
      stage: 'kampanye',
    },
  };

  const earlyVote = resolveElection(campaignState);
  assert.match(earlyVote.error ?? '', new RegExp(String(electionYear)));
  assert.equal(earlyVote.won, false);

  const electionDay = advanceOneYear(campaignState);
  assert.equal(electionDay.year, electionYear);
  assert.equal(electionDay.activeElection?.year, electionYear);

  const blockedAdvance = advanceOneYear(electionDay);
  assert.equal(blockedAdvance, electionDay);
});

test('Yearly Goals: returns at most 3 contextual actionable goals', () => {
  const fresh18 = makeAdultBase(18, 80);
  const goals18 = getYearlyGoals(fresh18);
  assert.ok(goals18.length > 0 && goals18.length <= 3);
  assert.ok(goals18.some((g) => g.id === 'pick_school'));

  const negativeCash = { ...fresh18, cash: -10 };
  const goalsNeg = getYearlyGoals(negativeCash);
  assert.equal(goalsNeg[0]?.id, 'cash_negative');

  const senior = {
    ...makeAdultBase(62, 200),
    education: { ...makeAdultBase(62, 200).education, currentLevel: 'selesai' as const, graduatedUniversity: true },
  };
  assert.ok(getYearlyGoals(senior).some((g) => g.id === 'legacy_prep'));
});

test('Debt: early payoff deducts principal once and refuses when cash is short', () => {
  const debt = { uid: 'd1', type: 'kpr' as const, label: 'KPR', remainingPrincipal: 80, annualPayment: 10, yearsLeft: 10, interestRate: 0.08 };
  const rich = { ...makeAdultBase(30, 100), debts: [debt] };
  const paid = payOffDebt(rich, 'd1').state;
  assert.equal(paid.cash, 20);
  assert.equal(paid.debts.length, 0);
  assert.ok(payOffDebt(paid, 'd1').error);
  assert.ok(payOffDebt({ ...rich, cash: 79 }, 'd1').error);
});

test('Guard: stat 100 hanya untuk riwayat bersih, karakter berakhir terkunci', () => {
  const base = makeAdultBase(30);
  const at = (v: number, extra: Partial<GameState> = {}): GameState => ({ ...base, ...extra, stats: { ...base.stats, karisma: v } });
  const always = () => 0;
  assert.equal(guardTransition(at(90), at(120), always).stats.karisma, 100);
  assert.equal(guardTransition(at(90), at(120, { dirtyFunds: 5 }), always).stats.karisma, 95);
  assert.equal(guardTransition(at(90, { tainted: true }), at(120), always).stats.karisma, 95);
  assert.equal(guardTransition(at(90), at(100), () => 0.5).stats.karisma, 90);
  assert.equal(guardTransition(at(98, { tainted: true }), at(99), always).stats.karisma, 98);
  const dead = at(50, { status: 'deceased' });
  assert.equal(guardTransition(dead, at(60)), dead);
});

test('Family Politics: endorse adult relative for DPRD/Bupati/Gubernur with age, cash, synergy, and annual limit checks', () => {
  const rich = makeAdultBase(34, 1500);
  // Underage blocked
  const under = supportFamilyForOffice(rich, {
    memberKey: 'Saudara:Adi',
    memberName: 'Adi',
    memberAge: 19,
    role: 'sibling',
    officeId: 'dprd_kab',
    roll: 0,
  });
  assert.ok(under.error);

  // Insufficient cash blocked
  const poor = supportFamilyForOffice({ ...rich, cash: 50 }, {
    memberKey: 'Saudara:Adi',
    memberName: 'Adi',
    memberAge: 32,
    role: 'sibling',
    officeId: 'dprd_kab',
    roll: 0,
  });
  assert.ok(poor.error);

  // Winning DPRD Kab/Kota
  const won = supportFamilyForOffice(rich, {
    memberKey: 'Saudara:Adi',
    memberName: 'Adi',
    memberAge: 32,
    role: 'sibling',
    officeId: 'dprd_kab',
    roll: 0,
  });
  assert.equal(won.error, undefined);
  assert.equal(won.won, true);
  assert.equal(won.state.cash, 1500 - 80);
  assert.equal(getActiveFamilyOffices(won.state)['Saudara:Adi']?.shortTitle, 'DPRD Kab');
  assert.ok(getFamilyPoliticalSynergy(won.state).campaignBoost >= 3);

  // Duplicate attempt same year blocked
  const dup = supportFamilyForOffice(won.state, {
    memberKey: 'Saudara:Adi',
    memberName: 'Adi',
    memberAge: 32,
    role: 'sibling',
    officeId: 'bupati',
    roll: 0,
  });
  assert.ok(dup.error);

  // Loss still deducts cost and boosts minor popularity/network
  const lost = supportFamilyForOffice(rich, {
    memberKey: 'Saudara:Budi',
    memberName: 'Budi',
    memberAge: 35,
    role: 'sibling',
    officeId: 'gubernur',
    roll: 0.99,
  });
  assert.equal(lost.error, undefined);
  assert.equal(lost.won, false);
  assert.equal(lost.state.cash, 1500 - 1200);
  assert.equal(getActiveFamilyOffices(lost.state)['Saudara:Budi'], undefined);
});

test('Dynasty Coordination: annual official actions, scrutiny meter, resignation, opposition mediation, and yearly tick', () => {
  const base = makeAdultBase(36, 800);
  const elected = supportFamilyForOffice(base, {
    memberKey: 'Saudara:Adi',
    memberName: 'Adi',
    memberAge: 34,
    role: 'sibling',
    officeId: 'bupati',
    roll: 0,
  });
  assert.equal(elected.won, true);

  // Advance one year -> passive dynasty scrutiny increases and action quota resets
  const nextYr = advanceOneYear(elected.state);
  assert.ok(getDynastyScrutinyLevel(nextYr).value > 0);

  // Konsolidasi basis succeeds once and blocks duplicate in same year
  const cons = performFamilyOfficeAction(nextYr, 'Saudara:Adi', 'konsolidasi_basis');
  assert.equal(cons.error, undefined);
  assert.ok(cons.state.cash < nextYr.cash);
  const dupAct = performFamilyOfficeAction(cons.state, 'Saudara:Adi', 'klarifikasi_isu');
  assert.ok(dupAct.error);

  // Klarifikasi reduces scrutiny when allowed in fresh year
  const yr2 = advanceOneYear({ ...cons.state, pendingEvent: null });
  const beforeClear = getDynastyScrutinyLevel(yr2).value;
  const cleared = performFamilyOfficeAction(yr2, 'Saudara:Adi', 'klarifikasi_isu');
  assert.equal(cleared.error, undefined);
  assert.ok(getDynastyScrutinyLevel(cleared.state).value < beforeClear);

  // Opposition mediation clears active conflict
  const withOpp: GameState = {
    ...cleared.state,
    worldMeta: {
      ...cleared.state.worldMeta!,
      familyOpposition: {
        'Saudara:Adi': {
          memberName: 'Adi',
          sinceYear: cleared.state.year,
          reason: 'Beda arah kebijakan.',
        },
      },
    },
  };
  const mediated = reconcileFamilyOpposition(withOpp, 'Saudara:Adi');
  assert.equal(mediated.error, undefined);
  assert.equal(Object.keys(mediated.state.worldMeta?.familyOpposition ?? {}).length, 0);

  // Resignation removes active office and drops scrutiny
  const beforeResign = getDynastyScrutinyLevel(mediated.state).value;
  const resigned = resignFamilyOffice(mediated.state, 'Saudara:Adi');
  assert.equal(resigned.error, undefined);
  assert.equal(getActiveFamilyOffices(resigned.state)['Saudara:Adi'], undefined);
  assert.ok(getDynastyScrutinyLevel(resigned.state).value <= beforeResign);
});

test('Social & Amal: UU Yayasan organ separation, orphanage graduation, facilities, and Haji queue', () => {
  const base = makeAdultBase(30, 1500);
  assert.equal(ensureSocialMeta(base).foundation.established, false);

  const founded = foundFoundation(base, 'Yayasan Harapan', 'pendidikan', 150);
  assert.equal(founded.error, undefined);
  const father = founded.state.family.parentsAndSiblings.find((m) => m.relation === 'Ayah')!;
  const mother = founded.state.family.parentsAndSiblings.find((m) => m.relation === 'Ibu')!;
  const a1 = assignFoundationMember(founded.state, 'pembina', `Ayah:${father.name}`);
  assert.equal(a1.error, undefined);
  const bad = assignFoundationMember(a1.state, 'ketua', `Ayah:${father.name}`);
  assert.ok(bad.error);
  const a2 = assignFoundationMember(a1.state, 'ketua', `Ibu:${mother.name}`);
  assert.equal(a2.error, undefined);
  const audited = auditFoundation(a2.state);
  assert.equal(audited.error, undefined);

  const orp = openOrphanage(audited.state, 'Panti Ceria');
  assert.equal(orp.error, undefined);
  const enrolled = enrollFosterChild(orp.state, 'smk');
  assert.equal(enrolled.error, undefined);
  const agedSetup: GameState = {
    ...enrolled.state,
    worldMeta: {
      ...enrolled.state.worldMeta!,
      social: {
        ...ensureSocialMeta(enrolled.state),
        orphanage: {
          ...ensureSocialMeta(enrolled.state).orphanage,
          children: ensureSocialMeta(enrolled.state).orphanage.children.map((c) => ({ ...c, age: 17, level: 'SMA/SMK' })),
        },
      },
    },
  };
  const ticked = tickSocialYear(agedSetup, agedSetup.year + 1, agedSetup.age + 1);
  assert.equal(ensureSocialMeta(ticked).orphanage.alumni.length, 1);

  const shelter = openAnimalShelter(ticked, 'Rumah Satwa');
  assert.equal(shelter.error, undefined);
  const rescued = rescueAnimals(shelter.state);
  assert.equal(rescued.error, undefined);
  const built = buildSocialFacility(rescued.state, 'masjid', 'Masjid Al-Ikhlas');
  assert.equal(built.error, undefined);
  const dup = buildSocialFacility(built.state, 'masjid', 'Masjid Kedua');
  assert.match(dup.error ?? '', /maksimal 1/i);
  const facId = ensureSocialMeta(built.state).facilities[0].id;
  const up = upgradeSocialFacility(built.state, facId);
  assert.equal(up.error, undefined);
  assert.equal(ensureSocialMeta(up.state).facilities[0].level, 2);

  const reg = registerHajiQueue(up.state, 'haji_reguler', false);
  assert.equal(reg.error, undefined);
  const readyState: GameState = {
    ...reg.state,
    cash: 200,
    worldMeta: {
      ...reg.state.worldMeta!,
      social: {
        ...ensureSocialMeta(reg.state),
        spiritual: {
          ...ensureSocialMeta(reg.state).spiritual,
          hajiQueue: { ...ensureSocialMeta(reg.state).spiritual.hajiQueue!, yearsRemaining: 1 },
        },
      },
    },
  };
  const tickedReady = tickSocialYear(readyState, readyState.year + 1, readyState.age + 1);
  assert.equal(ensureSocialMeta(tickedReady).spiritual.hajiQueue?.yearsRemaining, 0);
  const dep = departHajiFromQueue(tickedReady);
  assert.equal(dep.error, undefined);
  assert.equal(ensureSocialMeta(dep.state).spiritual.hajiCompleted, true);
  assert.equal(ensureSocialMeta(dep.state).spiritual.hajiCount, 1);

  const nextYrRetreat = tickSocialYear({ ...dep.state, year: dep.state.year + 1, age: dep.state.age + 1 }, dep.state.year + 1, dep.state.age + 1);
  const retreat = performPilgrimage({ ...nextYrRetreat, year: dep.state.year + 1, age: dep.state.age + 1 }, 'retreat_ketenangan', false);
  assert.equal(retreat.error, undefined);
  assert.equal(ensureSocialMeta(retreat.state).spiritual.pilgrimageCount, 1);
});

test('Social & Amal: random name picker and rename helpers enforce min length', () => {
  assert.equal(pickRandomName(['A', 'B'], 'A'), 'B');
  assert.equal(pickRandomName(['Satu'], 'Satu'), 'Satu');

  const base = makeAdultBase(32, 1500);
  const founded = foundFoundation(base, 'Yayasan Awal', 'pendidikan', 150).state;
  assert.ok(renameFoundation(founded, 'ab').error);
  const rFound = renameFoundation(founded, 'Yayasan Nusantara Baru');
  assert.equal(rFound.error, undefined);
  assert.equal(ensureSocialMeta(rFound.state).foundation.name, 'Yayasan Nusantara Baru');

  const orp = openOrphanage(rFound.state, 'Panti Lama').state;
  assert.ok(renameOrphanage(orp, 'x').error);
  const rOrp = renameOrphanage(orp, 'Panti Bintang Kecil');
  assert.equal(rOrp.error, undefined);
  assert.equal(ensureSocialMeta(rOrp.state).orphanage.name, 'Panti Bintang Kecil');

  const shelter = openAnimalShelter(rOrp.state, 'Rumah Lama').state;
  assert.ok(renameAnimalShelter(shelter, 'hi').error);
  const rShelter = renameAnimalShelter(shelter, 'Suaka Sahabat Satwa');
  assert.equal(rShelter.error, undefined);
  assert.equal(ensureSocialMeta(rShelter.state).animalShelter.name, 'Suaka Sahabat Satwa');

  const built = buildSocialFacility(rShelter.state, 'masjid', 'Masjid Lama').state;
  const facId = ensureSocialMeta(built).facilities[0].id;
  assert.ok(renameSocialFacility(built, facId, '  ').error);
  const rFac = renameSocialFacility(built, facId, 'Masjid Cahaya Bangsa');
  assert.equal(rFac.error, undefined);
  assert.equal(ensureSocialMeta(rFac.state).facilities[0].name, 'Masjid Cahaya Bangsa');
});

test('Avatar Audit: canonical seed normalization, locked face/hair across ages, and all 252 uniform bounds', () => {
  assert.equal(normalizeAvatarSeed('spouse:gita-1'), normalizeAvatarSeed('gita-1'));
  assert.equal(normalizeAvatarSeed('child:Budi-2'), normalizeAvatarSeed('budi-2'));
  assert.equal(normalizeAvatarSeed('Ayah:Hendra'), 'ayah:hendra');

  // Same spouse in card vs Dukung Jabatan modal (with prefix) must produce identical avatar config
  const cardSpouse = pickCharacterAvatarConfig('gita-1', 'female', 'partner', 23);
  const modalSpouse = pickCharacterAvatarConfig('spouse:gita-1', 'female', 'partner', 23);
  assert.deepEqual(cardSpouse, modalSpouse);

  // Aging adult keeps identical face, hair, skin, accessory, and presetId
  const youngSpouse = pickCharacterAvatarConfig('gita-1', 'female', 'partner', 23);
  const midSpouse = pickCharacterAvatarConfig('gita-1', 'female', 'partner', 48);
  const seniorSpouse = pickCharacterAvatarConfig('gita-1', 'female', 'partner', 68);
  const elderSpouse = pickCharacterAvatarConfig('gita-1', 'female', 'partner', 80);
  assert.deepEqual(youngSpouse, midSpouse);
  assert.deepEqual(youngSpouse, seniorSpouse);
  assert.deepEqual(youngSpouse, elderSpouse);

  const youngParent = pickCharacterAvatarConfig('Ayah:Hendra', 'male', 'parent', 42);
  const oldParent = pickCharacterAvatarConfig('Ayah:Hendra', 'male', 'parent', 79);
  assert.deepEqual(youngParent, oldParent);

  const youngMin = pickCharacterAvatarConfig('min:Ratna', 'female', 'minister', 39);
  const oldMin = pickCharacterAvatarConfig('min:Ratna', 'female', 'minister', 70);
  assert.deepEqual(youngMin, oldMin);

  // All 252 uniform head entries normalize cleanly into proportional anatomical bounds
  const entries = getAllUniformHeadMetaEntries();
  assert.equal(entries.length, 252);
  for (const [id, raw] of entries) {
    const n = normalizeUniformHeadMeta(raw);
    const chinY = n.hy + n.hh;
    assert.ok(n.hx >= 0.08 && n.hx + n.hw <= 0.9201, `${id}: hx/hw out of bounds`);
    assert.ok(n.hy >= 0 && chinY <= 0.3, `${id}: hy/chinY out of bounds`);
    if (n.h <= 235) {
      assert.ok(n.hh >= 0.21 && n.hh <= 0.26, `${id}: baby hh ${n.hh}`);
    } else if (n.h <= 285) {
      assert.ok(n.hh >= 0.185 && n.hh <= 0.24, `${id}: child hh ${n.hh}`);
    } else if (n.hat) {
      assert.ok(n.hh >= 0.148 && n.hh <= 0.19, `${id}: hat hh ${n.hh}`);
      assert.ok(chinY >= 0.188 && chinY <= 0.2201, `${id}: hat chinY ${chinY}`);
    } else {
      assert.ok(n.hh >= 0.148 && n.hh <= 0.205, `${id}: adult hh ${n.hh}`);
      assert.ok(chinY >= 0.162 && chinY <= 0.2381, `${id}: adult chinY ${chinY}`);
    }
  }
});

test('Yayasan: family Pembina/Pengurus stay assigned across ticks and title updates, dropped only on death', () => {
  const base = makeAdultBase(30, 1000);
  const sibling = base.family.parentsAndSiblings.find((m) => m.relation === 'Saudara');
  const father = base.family.parentsAndSiblings.find((m) => m.relation === 'Ayah');
  assert.ok(sibling && father);

  // Ensure sibling is adult and father is alive
  const prep = {
    ...base,
    family: {
      ...base.family,
      parentsAndSiblings: base.family.parentsAndSiblings.map((m) => {
        if (m.relation === 'Saudara') return { ...m, name: 'Raka Pratama', age: 21, alive: true };
        if (m.relation === 'Ayah') return { ...m, name: 'Drs. Hendra Pratama', age: 55, alive: true };
        return m;
      }),
    },
  };

  let state = foundFoundation(prep, 'Yayasan Harapan', 'pendidikan', 150).state;
  const assignPembina = assignFoundationMember(state, 'pembina', 'Saudara:Raka Pratama');
  assert.equal(assignPembina.error, undefined);
  state = assignPembina.state;

  const assignKetua = assignFoundationMember(state, 'ketua', 'Ayah:Drs. Hendra Pratama');
  assert.equal(assignKetua.error, undefined);
  state = assignKetua.state;

  // Simulate sibling graduating with academic suffix next year while still alive
  const afterTitleUpgrade = {
    ...state,
    family: {
      ...state.family,
      parentsAndSiblings: state.family.parentsAndSiblings.map((m) =>
        m.relation === 'Saudara'
          ? { ...m, name: 'Raka Pratama, S.E.', age: 22 }
          : m.relation === 'Ayah'
            ? { ...m, age: 56 }
            : m,
      ),
    },
  };

  const ticked = tickSocialYear(afterTitleUpgrade, afterTitleUpgrade.year + 1, afterTitleUpgrade.age + 1);
  const soc = ensureSocialMeta(ticked);
  assert.ok(soc.foundation.members.pembina, 'Pembina saudara tidak boleh keluar saat gelar bertambah');
  assert.equal(soc.foundation.members.pembina?.name, 'Raka Pratama, S.E.');
  assert.equal(soc.foundation.members.pembina?.sourceKey, 'Saudara:Raka Pratama, S.E.');
  assert.ok(soc.foundation.members.ketua, 'Ketua ayah tidak boleh keluar saat masih hidup');
  assert.equal(soc.foundation.members.ketua?.relationLabel, 'Ayah (56 thn)');

  // Verify deceased family member IS removed cleanly
  const withDeceased = {
    ...ticked,
    family: {
      ...ticked.family,
      parentsAndSiblings: ticked.family.parentsAndSiblings.map((m) =>
        m.relation === 'Ayah' ? { ...m, alive: false } : m,
      ),
    },
  };
  const tickedDeath = tickSocialYear(withDeceased, withDeceased.year + 1, withDeceased.age + 1);
  const socDeath = ensureSocialMeta(tickedDeath);
  assert.ok(socDeath.foundation.members.pembina, 'Pembina yang masih hidup tetap menjabat');
  assert.equal(socDeath.foundation.members.ketua, undefined, 'Anggota yang wafat dilepas');
});

test('Perkuliahan: expanded realistic majors all have degree metadata and unique IDs', () => {
  const ids = new Set<string>();
  for (const m of MAJORS) {
    assert.ok(!ids.has(m.id), `Duplicate major id: ${m.id}`);
    ids.add(m.id);
    assert.ok(m.category, `Missing category for ${m.id}`);
    assert.ok(MAJOR_DEGREES[m.id], `Missing MAJOR_DEGREES for ${m.id}`);
  }
  for (const expected of [
    'informatika',
    'sistem_informasi',
    'sains_data',
    'teknik',
    'teknik_elektro',
    'teknik_mesin',
    'kedokteran',
    'kedokteran_gigi',
    'farmasi',
    'keperawatan',
    'kesehatan_masyarakat',
    'hukum',
    'politik',
    'hubungan_internasional',
    'ekonomi',
    'akuntansi',
    'psikologi',
    'pendidikan',
    'agama',
  ]) {
    assert.ok(ids.has(expected), `Expected major ${expected}`);
  }
});

test('Identitas & Ibadah: createNewGame syncs chosen religion and defaults to islam', () => {
  const defaultGame = createNewGame({
    firstName: 'Budi',
    dynastyName: 'Santoso',
    gender: 'male',
    provinceId: 12,
    regencyName: 'Jakarta Pusat',
    background: 'biasa',
  });
  assert.equal(ensureSocialMeta(defaultGame).spiritual.religion, 'islam');

  const katolikGame = createNewGame({
    firstName: 'Maria',
    dynastyName: 'Wijaya',
    gender: 'female',
    provinceId: 12,
    regencyName: 'Jakarta Selatan',
    background: 'pedagang',
    religion: 'katolik',
  });
  assert.equal(ensureSocialMeta(katolikGame).spiritual.religion, 'katolik');
});

test('Agama Terkunci: convertReligionBySpouse hanya diizinkan saat menikah beda agama', () => {
  const single = createNewGame({
    firstName: 'Raka',
    dynastyName: 'Wijaya',
    gender: 'male',
    provinceId: 12,
    regencyName: 'Jakarta Pusat',
    background: 'biasa',
    religion: 'islam',
  });
  const resSingle = convertReligionBySpouse(single);
  assert.ok(resSingle.error);
  assert.equal(ensureSocialMeta(resSingle.state).spiritual.religion, 'islam');

  const marriedSame: GameState = {
    ...single,
    family: {
      ...single.family,
      spouse: {
        id: 'sp_1',
        name: 'Sari Lestari',
        age: 26,
        source: 'sosial',
        roleLabel: 'Guru',
        bonusStat: 'karisma',
        bonusAmount: 2,
        closeness: 75,
        provinceName: 'DKI Jakarta',
        religion: 'islam',
        weddingType: 'sederhana',
        yearsMarried: 1,
        scrutiny: 0,
      },
    },
  };
  const resSame = convertReligionBySpouse(marriedSame);
  assert.ok(resSame.error);
  assert.equal(ensureSocialMeta(resSame.state).spiritual.religion, 'islam');

  const marriedDiff: GameState = {
    ...marriedSame,
    family: {
      ...marriedSame.family,
      spouse: {
        ...marriedSame.family.spouse!,
        name: 'Yolanda Wenda',
        provinceName: 'Papua',
        religion: 'kristen',
      },
    },
  };
  const resDiff = convertReligionBySpouse(marriedDiff);
  assert.equal(resDiff.error, undefined);
  assert.equal(ensureSocialMeta(resDiff.state).spiritual.religion, 'kristen');
  assert.ok(ensureSocialMeta(resDiff.state).spiritual.religionChangedReason?.includes('Yolanda Wenda'));
});

test('Nama Daerah: generateRandomOfficialName menghasilkan nama khas Bali, Aceh, dan Papua', () => {
  for (let i = 0; i < 15; i += 1) {
    const baliM = generateRandomOfficialName('male', { provinceId: 17 });
    assert.ok(/^(I |Ida |Anak Agung )/.test(baliM.firstName), `Unexpected Bali male name: ${baliM.fullName}`);
    const baliF = generateRandomOfficialName('female', { provinceId: 17 });
    assert.ok(/^(Ni |Ida Ayu|Anak Agung Ayu)/.test(baliF.firstName), `Unexpected Bali female name: ${baliF.fullName}`);
  }
  const acehNames = Array.from({ length: 30 }, () => generateRandomOfficialName('female', { provinceId: 1 }).fullName);
  assert.ok(acehNames.some((n) => n.startsWith('Cut ') || n.startsWith('Pocut ')), 'Expected Cut/Pocut in Aceh pool');

  const papuaLasts = ['Wenda', 'Tabuni', 'Kogoya', 'Yoman', 'Numberi', 'Rumbiak', 'Rumkorem', 'Fakdawer', 'Wanimbo', 'Kaisepo', 'Suebu', 'Mote', 'Gebze', 'Kambuaya', 'Solossa', 'Komba', 'Imbiri', 'Wamafma', 'Korwa', 'Yoku', 'Wanggai', 'Mandowen'];
  for (let i = 0; i < 15; i += 1) {
    const papuaM = generateRandomOfficialName('male', { provinceId: 33 });
    assert.ok(papuaLasts.includes(papuaM.lastName), `Unexpected Papua surname: ${papuaM.fullName}`);
  }
});

test('Avatar Papua: preset pria & wanita tersedia dengan gaya afro dan metadata kepala valid', () => {
  const malePresets = getSelectablePresetsForGender('male');
  const femalePresets = getSelectablePresetsForGender('female');
  assert.equal(malePresets.length, 6);
  assert.equal(femalePresets.length, 6);
  assert.equal(getPresetById('pria_papua')?.hairStyle, 'afro');
  assert.equal(getPresetById('wanita_papua')?.hairStyle, 'afro');
  assert.equal(getPresetById('pria_papua')?.skinTone, '#6A3E26');
  assert.equal(getPresetById('wanita_papua')?.skinTone, '#6A3E26');
  assert.ok((headMeta as Record<string, unknown>)['pria/papua_afro']);
  assert.ok((headMeta as Record<string, unknown>)['wanita/papua_ikal']);
});

test('Avatar Berusia (Batasan Terkunci): tahap usia muda, matang, tua, sangat tua menghasilkan cache key & head berbeda', () => {
  assert.equal(getAvatarAgeStage(18), 'young');
  assert.equal(getAvatarAgeStage(39), 'young');
  assert.equal(getAvatarAgeStage(40), 'mature');
  assert.equal(getAvatarAgeStage(54), 'mature');
  assert.equal(getAvatarAgeStage(55), 'senior');
  assert.equal(getAvatarAgeStage(69), 'senior');
  assert.equal(getAvatarAgeStage(70), 'elder');
  assert.equal(getAvatarAgeStage(88), 'elder');

  const base = { uniformId: 'pria_r5_c02', gender: 'male' as const, skinTone: '#E3AD82', hairStyle: 'belah' as const };
  const keys = new Set([22, 45, 62, 78].map((age) => getCompositeCacheKey({ ...base, age })));
  assert.equal(keys.size, 4);

  const meta = headMeta as Record<string, unknown>;
  for (const key of [
    'pria/mature_kumis',
    'pria/pejabat_senior',
    'pria/senior_grey',
    'pria/senior_kacamata',
    'pria/senior_peci',
    'pria/elder_white',
    'pria/elder_peci',
    'wanita/mature_cepuk',
    'wanita/mature_hijab',
    'wanita/senior_cepuk',
    'wanita/senior_hijab',
    'wanita/elder_hijab',
    'pria/papua_afro_senior',
    'pria/papua_afro_elder',
    'wanita/papua_ikal_senior',
    'wanita/papua_ikal_elder',
    'pria/udeng_young',
    'pria/udeng_elder',
  ]) {
    assert.ok(meta[key], `Missing aged head metadata for ${key}`);
  }
});

test('Kampanye: debat & blusukan dibatasi 1x per masa kampanye', () => {
  const base = makeAdultBase(35, 500);
  const campaignState: GameState = {
    ...base,
    activeElection: {
      id: 'el_limit_test',
      type: 'pilkada_kab',
      targetLevel: 4,
      title: 'Pilkada Uji Batas',
      basePopularity: 40,
      winThreshold: 38,
      lossPenalty: 10,
      year: base.year,
      round: 1,
      independent: true,
      fundingSource: 'pribadi',
      campaignBoost: 0,
      debateDone: false,
      fieldDone: false,
      adsDone: false,
      fieldCount: 0,
      adsCount: 0,
      runningMateName: null,
      runningMateProvince: null,
      runningMateBoost: 0,
      coalition: [],
      candidateElectability: 45,
      stage: 'kampanye',
    },
  };

  const firstField = runCampaignAction(campaignState, 'lapangan', 'pribadi');
  assert.equal(firstField.error, undefined);
  assert.equal(firstField.state.activeElection?.fieldDone, true);
  const secondField = runCampaignAction(firstField.state, 'lapangan', 'pribadi');
  assert.match(secondField.error ?? '', /1x/i);

  const firstDebate = runCampaignAction(firstField.state, 'debat', 'pribadi');
  assert.equal(firstDebate.error, undefined);
  assert.equal(firstDebate.state.activeElection?.debateDone, true);
  const secondDebate = runCampaignAction(firstDebate.state, 'debat', 'pribadi');
  assert.match(secondDebate.error ?? '', /1x/i);

  // Mini-games also locked to 1x per election id
  const afterMiniDebate = applyMiniGameResult(campaignState, 'debate', 65, true);
  assert.equal(afterMiniDebate.worldMeta?.miniGames.debateDoneElectionId, 'el_limit_test');
  const boostAfterFirstDebate = afterMiniDebate.activeElection?.campaignBoost ?? 0;
  const repeatMiniDebate = applyMiniGameResult(afterMiniDebate, 'debate', 80, true);
  assert.equal(repeatMiniDebate.activeElection?.campaignBoost, boostAfterFirstDebate);

  const afterMiniBlitz = applyMiniGameResult(afterMiniDebate, 'blitz', 10, true);
  assert.equal(afterMiniBlitz.worldMeta?.miniGames.blitzDoneElectionId, 'el_limit_test');
  const boostAfterFirstBlitz = afterMiniBlitz.activeElection?.campaignBoost ?? 0;
  const repeatMiniBlitz = applyMiniGameResult(afterMiniBlitz, 'blitz', 12, true);
  assert.equal(repeatMiniBlitz.activeElection?.campaignBoost, boostAfterFirstBlitz);
});

test('Kabinet & Tokoh NPC: usia terbagi campur muda, matang, dan tua/sangat tua', () => {
  const poolStages = new Set(
    PRESIDENTIAL_CONTENDER_POOL.map((t) => getAvatarAgeStage(2026 - t.birthYear)),
  );
  assert.ok(poolStages.has('young'), 'Kabinet harus memiliki tokoh muda (<40)');
  assert.ok(poolStages.has('mature'), 'Kabinet harus memiliki tokoh matang (40-54)');
  assert.ok(poolStages.has('senior'), 'Kabinet harus memiliki tokoh tua (55-69)');
  assert.ok(poolStages.has('elder'), 'Kabinet harus memiliki tokoh sangat tua (70+)');

  // Honorific prefix stripping matches real person age instead of colliding on "Dr."/"Ir."/"H."
  const ageRatna = getFigureDisplayAge('Prof. Ratna Sari', 2026);
  const ageKartika = getFigureDisplayAge('Dr. Kartika Putri', 2026);
  assert.equal(ageRatna, 70);
  assert.equal(ageKartika, 38);

  const base = makeAdultBase(35, 300);
  const startYearState = { ...base, year: 2026 };
  const cadre2026 = getDeputyCandidates(startYearState).filter((c) => c.source === 'kader');
  const cadreStages2026 = cadre2026.map((c) => getAvatarAgeStage(c.age));
  assert.ok(cadreStages2026.includes('young'));
  assert.ok(cadreStages2026.includes('mature'));
  assert.ok(cadreStages2026.includes('senior'));

  const cadre2036 = getDeputyCandidates({ ...base, year: 2036 }).filter((c) => c.source === 'kader');
  assert.equal(cadre2036[0].age, cadre2026[0].age + 10);
});

test('Pilpres Putaran Kedua: memicu head-to-head dengan id _r2, ambang 50%, dan reset kuota', () => {
  const base = makeAdultBase(45, 2000);
  const pilpresState: GameState = {
    ...base,
    stats: { ...base.stats, popularitas: 55, jaringan: 50, karisma: 55 },
    activeElection: {
      id: 'el_pilpres_2029',
      type: 'pilpres',
      targetLevel: 9,
      title: 'Pilpres RI 2029',
      basePopularity: 50,
      winThreshold: 50,
      lossPenalty: 12,
      year: base.year,
      round: 1,
      candidateCount: 3,
      independent: false,
      fundingSource: 'pribadi',
      campaignBoost: 12,
      debateDone: true,
      fieldDone: true,
      adsDone: true,
      fieldCount: 1,
      adsCount: 2,
      runningMateName: 'Siti Rahma',
      runningMateProvince: 'Jawa Barat',
      runningMateBoost: 4,
      coalition: [],
      maneuversUsed: ['counter_opposition'],
      candidateElectability: 42,
      stage: 'kampanye',
    },
  };

  // Force Box-Muller sampleNormal -> z = 0 so voteShare === expectedVoteShare (around 38-45%)
  const origRandom = Math.random;
  Math.random = () => 0.5;
  let res;
  try {
    res = resolveElection(pilpresState);
  } finally {
    Math.random = origRandom;
  }

  assert.equal(res.error, undefined);
  assert.equal(res.runoff, true);
  assert.equal(res.won, false);
  const r2 = res.state.activeElection;
  assert.ok(r2, 'Putaran kedua harus tetap aktif');
  assert.equal(r2.round, 2);
  assert.equal(r2.id, 'el_pilpres_2029_r2');
  assert.equal(r2.candidateCount, 2);
  assert.equal(r2.winThreshold, 50);
  assert.equal(r2.debateDone, false);
  assert.equal(r2.fieldDone, false);
  assert.equal(r2.fieldCount, 0);
  assert.equal(r2.adsDone, false);
  assert.equal(r2.adsCount, 0);
  assert.deepEqual(r2.maneuversUsed, []);
  assert.equal(r2.runoffFromRound1Vote, res.voteShare);
  assert.ok(r2.runoffRivalName && r2.runoffRivalName.length > 0);
});

test('Manuver Koalisi & Oposisi: rangkul swing, kontra-narasi, konsolidasi, dan lobi khusus 1x/putaran', () => {
  const base = makeAdultBase(40, 1000);
  const partner = base.parties.find((p) => p.id !== base.career.partyId)!;
  const rejected = base.parties.find((p) => p.id !== base.career.partyId && p.id !== partner.id)!;

  assert.equal(getCampaignManeuvers(2)[0].id, 'endorse_third_camp');
  assert.match(getCampaignManeuvers(2)[0].effectHint, /\+10/);

  const state: GameState = {
    ...base,
    hoaxPressure: 40,
    activeElection: {
      id: 'el_maneuver_test',
      type: 'pilpres',
      targetLevel: 9,
      title: 'Pilpres Uji Manuver',
      basePopularity: 40,
      winThreshold: 50,
      lossPenalty: 10,
      year: base.year,
      round: 2,
      independent: false,
      fundingSource: 'pribadi',
      campaignBoost: 0,
      debateDone: false,
      fieldDone: false,
      adsDone: false,
      fieldCount: 0,
      adsCount: 0,
      runningMateName: 'Budi Santoso',
      runningMateProvince: 'Jawa Timur',
      runningMateBoost: 3,
      coalition: [{ partyId: partner.id, promisedSeats: 1, keptPromise: null }],
      rejectedCoalitionPartyIds: [rejected.id],
      candidateElectability: 45,
      stage: 'kampanye',
    },
  };

  // Endorse third camp in round 2 gives +10 boost
  const m1 = performCampaignManeuver(state, 'endorse_third_camp');
  assert.equal(m1.error, undefined);
  assert.equal(m1.state.activeElection?.campaignBoost, 10);
  const m1Repeat = performCampaignManeuver(m1.state, 'endorse_third_camp');
  assert.ok(m1Repeat.error);

  // Counter opposition reduces hoaxPressure by 14
  const m2 = performCampaignManeuver(m1.state, 'counter_opposition');
  assert.equal(m2.error, undefined);
  assert.equal(m2.state.hoaxPressure, 26);

  // Consolidate coalition fails when empty, succeeds with coalition partners
  const noCoalState: GameState = {
    ...m2.state,
    activeElection: { ...m2.state.activeElection!, coalition: [] },
  };
  assert.ok(performCampaignManeuver(noCoalState, 'consolidate_coalition').error);
  const m3 = performCampaignManeuver(m2.state, 'consolidate_coalition');
  assert.equal(m3.error, undefined);
  assert.equal(m3.state.activeElection?.campaignBoost, 16); // 10 + 4 + 2

  // Flip opposition: accepted path moves rejected party into coalition
  const origRandom = Math.random;
  try {
    Math.random = () => 0.01;
    const m4Accept = performCampaignManeuver(m3.state, 'flip_opposition', rejected.id);
    assert.equal(m4Accept.error, undefined);
    assert.equal(m4Accept.accepted, true);
    assert.ok(m4Accept.state.activeElection?.coalition.some((c) => c.partyId === rejected.id));
    assert.ok(!m4Accept.state.activeElection?.rejectedCoalitionPartyIds?.includes(rejected.id));

    // Rejected path increases hoaxPressure and locks maneuver for this round
    Math.random = () => 0.99;
    const m4Reject = performCampaignManeuver(m3.state, 'flip_opposition', rejected.id);
    assert.equal(m4Reject.error, undefined);
    assert.equal(m4Reject.accepted, false);
    assert.equal(m4Reject.state.hoaxPressure, 30);
    assert.ok(m4Reject.state.activeElection?.rejectedCoalitionPartyIds?.includes(rejected.id));
    assert.ok(performCampaignManeuver(m4Reject.state, 'flip_opposition', rejected.id).error);
  } finally {
    Math.random = origRandom;
  }
});

test('Estafet Dinasti: lanjut sebagai anak membawa avatar, usia, tahun, keluarga asli, pendidikan & warisan tanpa hitung ganda', () => {
  const parent = createNewGame({
    firstName: 'Hendra',
    dynastyName: 'Wijaya',
    gender: 'male',
    provinceId: 12,
    regencyName: 'Jakarta Selatan',
    background: 'pedagang',
    religion: 'islam',
  });
  const heirChild: ChildState = {
    id: 'ch_heir_1',
    name: 'Raka Wijaya',
    gender: 'male',
    age: 24,
    stats: {
      kesehatan: 78,
      kecerdasan: 68,
      karisma: 64,
      integritas: 72,
      popularitas: 28,
      jaringan: 40,
    },
    schoolStatus: 'Lulus S1 / Siap Meneruskan',
    schoolTrack: 'unggulan',
    annualCost: 0,
    notableEvent: 'Aktif berorganisasi di kampus.',
    avatarSeed: 'ch_heir_1',
  };
  const siblingChild: ChildState = {
    id: 'ch_sib_2',
    name: 'Nadia Wijaya',
    gender: 'female',
    age: 19,
    stats: {
      kesehatan: 80,
      kecerdasan: 62,
      karisma: 60,
      integritas: 70,
      popularitas: 20,
      jaringan: 28,
    },
    schoolStatus: 'Mahasiswa (Negeri)',
    schoolTrack: 'negeri',
    annualCost: 18,
    notableEvent: 'Kuliah semester awal.',
    avatarSeed: 'ch_sib_2',
  };
  const parentRetired: GameState = {
    ...parent,
    status: 'retired',
    endReason: 'Pensiun dengan hormat',
    age: 64,
    year: 2090,
    cash: 1000,
    properties: [
      {
        uid: 'prop_1',
        catalogId: 'rumah_mewah',
        name: 'Rumah Keluarga',
        category: 'house',
        purchasePrice: 500,
        annualIncome: 0,
        annualMaintenance: 10,
        financed: false,
      },
    ],
    businesses: [
      {
        uid: 'biz_1',
        name: 'CV Wijaya Mandiri',
        tier: 'menengah',
        categoryLabel: 'Perdagangan',
        capital: 400,
        annualProfit: 80,
        riskLevel: 25,
      },
    ],
    investments: [],
    debts: [
      {
        uid: 'debt_1',
        label: 'Sisa KPR',
        type: 'kpr',
        remainingPrincipal: 200,
        annualPayment: 50,
        yearsLeft: 4,
        interestRate: 6,
      },
    ],
    career: {
      ...parent.career,
      politicalLevel: 4,
      politicalTitle: 'Bupati',
    },
    family: {
      ...parent.family,
      spouse: {
        id: 'sp_ibu_1',
        name: 'Sari Lestari',
        age: 60,
        source: 'sosial',
        roleLabel: 'Dokter',
        educationLabel: 'S1 Kedokteran',
        bonusStat: 'karisma',
        bonusAmount: 2,
        closeness: 85,
        provinceName: 'DKI Jakarta',
        religion: 'islam',
        weddingType: 'besar',
        yearsMarried: 30,
        scrutiny: 0,
      },
      children: [heirChild, siblingChild],
    },
  };

  // Liquid net = 1000 (cash) + 0 (inv) - 200 (debt) = 800; 70% = 560 (properties 500*0.7 & business 400 NOT double-counted)
  const preview = computeInheritancePreview(parentRetired, 70);
  assert.equal(preview.liquidNet, 800);
  assert.equal(preview.inheritedCash, 560);
  assert.equal(preview.propertiesCount, 1);
  assert.equal(preview.businessesCount, 1);
  assert.equal(preview.nextBackground, 'dinasti');

  const nextGen = createNextGenerationGame({
    previousGame: parentRetired,
    heirId: heirChild.id,
    inheritRatio: 70,
  });

  // Identity, exact avatar, age & year preserved directly
  assert.equal(nextGen.generation, 2);
  assert.equal(nextGen.firstName, 'Raka');
  assert.equal(nextGen.dynastyName, 'Wijaya');
  assert.equal(nextGen.gender, 'male');
  assert.equal(nextGen.age, 24);
  assert.equal(nextGen.year, 2090);
  const expectedHeirAvatar = pickCharacterAvatarConfig(
    normalizeAvatarSeed(heirChild.avatarSeed!),
    heirChild.gender,
    'child',
    heirChild.age,
  );
  assert.deepEqual(nextGen.avatar, expectedHeirAvatar);

  // Estate inherited without double-counting
  assert.equal(nextGen.cash, 560);
  assert.equal(nextGen.properties.length, 1);
  assert.equal(nextGen.properties[0].name, 'Rumah Keluarga');
  assert.equal(nextGen.businesses.length, 1);
  assert.equal(nextGen.businesses[0].name, 'CV Wijaya Mandiri');
  assert.equal(nextGen.debts.length, 0);

  // Family contains previous player (alive/retired), spouse, and sibling
  const father = nextGen.family.parentsAndSiblings.find((m) => m.relation === 'Ayah');
  const mother = nextGen.family.parentsAndSiblings.find((m) => m.relation === 'Ibu');
  const sibling = nextGen.family.parentsAndSiblings.find((m) => m.relation === 'Saudara');
  assert.ok(father);
  assert.equal(father.alive, true);
  assert.equal(father.age, 64);
  assert.equal(father.preserveProfile, true);
  assert.ok(father.occupationLabel?.includes('Pensiunan'));
  assert.deepEqual(father.avatar, parentRetired.avatar);
  assert.ok(mother);
  assert.equal(mother.name, 'Sari Lestari');
  assert.equal(mother.age, 60);
  assert.ok(sibling);
  assert.equal(sibling.name, 'Nadia Wijaya');
  assert.equal(sibling.age, 19);
  assert.equal(sibling.gender, 'female');

  // Education synced for age 24 + unggulan track
  assert.equal(nextGen.education.currentLevel, 'selesai');
  assert.equal(nextGen.education.graduatedUniversity, true);
  assert.equal(nextGen.education.currentSchoolId, 'uni_ternama');
  assert.ok(nextGen.education.completedLevels.includes('Universitas'));

  // Deceased parent + teen heir (age 16, internasional)
  const parentDeceased: GameState = {
    ...parentRetired,
    status: 'deceased',
    endReason: 'Wafat karena usia lanjut',
    family: {
      ...parentRetired.family,
      children: [{ ...heirChild, id: 'ch_teen', name: 'Dina Wijaya', gender: 'female', age: 16, schoolTrack: 'internasional' }],
    },
  };
  const teenGen = createNextGenerationGame({
    previousGame: parentDeceased,
    heirId: 'ch_teen',
    inheritRatio: 100,
  });
  const deceasedFather = teenGen.family.parentsAndSiblings.find((m) => m.relation === 'Ayah');
  assert.ok(deceasedFather);
  assert.equal(deceasedFather.alive, false);
  assert.ok(deceasedFather.occupationLabel?.includes('Almarhum'));
  assert.equal(teenGen.age, 16);
  assert.equal(teenGen.education.currentLevel, 'SMA');
  assert.equal(teenGen.education.currentSchoolId, 'sma_inter');
  assert.equal(teenGen.worldMeta?.childhood.stage, 'remaja_akhir');
});

test('Partai Politik Mandiri: dirikan Rp 10M, suntik dana, verifikasi DPW/DPD/DPC, jabatan DPP & Munas Ketum', () => {
  const broke = makeAdultBase(30, 5000);
  const failFound = foundCustomParty(broke, {
    name: 'Partai Nusantara Maju',
    shortName: 'PNM',
  });
  assert.ok(failFound.error, 'Kas < Rp 10 Miliar harus ditolak');

  const rich = makeAdultBase(30, 20000);
  const okFound = foundCustomParty(rich, {
    name: 'Partai Nusantara Maju',
    shortName: 'PNM',
    colorHex: '#1F5D8A',
    ideology: 'religius',
  });
  assert.equal(okFound.error, undefined);
  assert.equal(okFound.state.cash, 10000);
  assert.equal(okFound.state.career.partyRank, 'ketum');
  const myParty = okFound.state.parties.find((p) => p.id === okFound.state.career.partyId)!;
  assert.equal(myParty.isPlayerFounded, true);
  assert.equal(myParty.verified, false);
  assert.equal(myParty.councilType, 'dewan_syuro');
  assert.equal(myParty.colorHex, '#1F5D8A');

  // Duplicate shortName rejected
  const dup = foundCustomParty(okFound.state, {
    name: 'Partai Baru Lainnya',
    shortName: 'PNM',
  });
  assert.ok(dup.error, 'Singkatan duplikat harus ditolak');

  // Inject funds + Bendum role discount
  const inj = injectPartyFunds(okFound.state, 5000);
  assert.equal(inj.error, undefined);
  const injParty = inj.state.parties.find((p) => p.id === myParty.id)!;
  assert.equal(injParty.realCashJt, 6500);

  const bendumRes = setPartyDppRole(inj.state, 'bendum');
  assert.equal(bendumRes.error, undefined);
  assert.equal(bendumRes.state.career.partyDppRole, 'bendum');

  // Expand DPW 20->100 (4x), DPD 15->75 (4x), DPC 10->55 (3x) -> verified === true
  let st = bendumRes.state;
  for (let i = 0; i < 4; i++) {
    const r = expandPartyStructure(st, 'dpw', 'party');
    assert.equal(r.error, undefined);
    st = r.state;
  }
  for (let i = 0; i < 4; i++) {
    const r = expandPartyStructure(st, 'dpd', 'personal');
    assert.equal(r.error, undefined);
    st = r.state;
  }
  for (let i = 0; i < 3; i++) {
    const r = expandPartyStructure(st, 'dpc', 'personal');
    assert.equal(r.error, undefined);
    st = r.state;
  }
  const verifiedParty = st.parties.find((p) => p.id === myParty.id)!;
  assert.equal(verifiedParty.verified, true);
  assert.equal(verifiedParty.coverage?.dpwPct, 100);
  assert.equal(verifiedParty.coverage?.dpdPct, 75);
  assert.equal(verifiedParty.coverage?.dpcPct, 55);
  assert.match(verifiedParty.status, /Terverifikasi KPU/);

  // Munas election for Ketua Umum from DPP (pusat)
  const dppCandidate: GameState = {
    ...makeAdultBase(35, 1000),
    stats: { ...makeAdultBase(35, 1000).stats, jaringan: 65, popularitas: 55 },
    career: {
      ...makeAdultBase(35, 1000).career,
      partyId: rich.parties[0].id,
      partyRank: 'pusat',
      partyLoyalty: 85,
    },
  };
  const origRandom = Math.random;
  try {
    Math.random = () => 0.01;
    const winRes = runForPartyChairman(dppCandidate);
    assert.equal(winRes.error, undefined);
    assert.equal(winRes.won, true);
    assert.equal(winRes.state.career.partyRank, 'ketum');
  } finally {
    Math.random = origRandom;
  }
});

test('Sosial: demo mahasiswa, kritik pemerintah seimbang, tokoh masyarakat & kompatibilitas save lama', () => {
  const nonStudent = makeAdultBase(22, 100);
  const worker: GameState = {
    ...nonStudent,
    education: { ...nonStudent.education, currentLevel: 'selesai' },
  };
  assert.equal(isPlayerStudent(worker), false);
  const blockedDemo = performPublicAction(worker, 'demo_mahasiswa');
  assert.ok(blockedDemo.error, 'Demo mahasiswa harus dikunci jika bukan mahasiswa');

  const student: GameState = {
    ...worker,
    education: { ...worker.education, currentLevel: 'Universitas' },
    career: { ...worker.career, partyId: worker.parties[0].id, partyRank: 'kader', partyLoyalty: 60 },
  };
  assert.equal(isPlayerStudent(student), true);

  const origRandom = Math.random;
  try {
    Math.random = () => 0.05; // triggers memanas
    const demoRes = performPublicAction(student, 'demo_mahasiswa');
    assert.equal(demoRes.error, undefined);
    assert.equal(demoRes.outcome, 'memanas');
    assert.ok(demoRes.state.stats.kesehatan < student.stats.kesehatan);
    assert.ok(demoRes.state.hoaxPressure > student.hoaxPressure);
    assert.ok((demoRes.state.worldMeta?.social?.publicActions?.civicReputation ?? 0) > 0);

    const critRes = performPublicAction(demoRes.state, 'kritik_medsos');
    assert.equal(critRes.error, undefined);
    assert.equal(critRes.outcome, 'memanas');
    assert.ok(critRes.state.career.partyLoyalty < demoRes.state.career.partyLoyalty, 'Kritik memanas saat berpartai menurunkan loyalitas');
  } finally {
    Math.random = origRandom;
  }

  // Recruit & interact with community contact
  const rec = recruitCommunityContact(student, 'jurnalis');
  assert.equal(rec.error, undefined);
  const contacts = rec.state.worldMeta?.social?.communityContacts ?? [];
  assert.equal(contacts.length, 1);
  assert.equal(contacts[0].role, 'jurnalis');

  const collab = interactCommunityContact(rec.state, contacts[0].id, 'kolaborasi');
  assert.equal(collab.error, undefined);
  const dupInt = interactCommunityContact(collab.state, contacts[0].id, 'diskusi');
  assert.ok(dupInt.error, 'Interaksi 1x/tahun per tokoh');

  // Legacy save compatibility (facilities preserved, new fields defaulted)
  const legacySocial = ensureSocialMeta({
    ...nonStudent,
    worldMeta: {
      ...nonStudent.worldMeta!,
      social: {
        ...ensureSocialMeta(nonStudent),
        facilities: [
          {
            id: 'fac_old',
            blueprintId: 'perpustakaan',
            category: 'gedung',
            name: 'Perpustakaan Lama',
            level: 1,
            builtYear: 2040,
            annualMaintenance: 5,
          },
        ],
        publicActions: undefined,
        communityContacts: undefined,
      },
    },
  });
  assert.equal(legacySocial.facilities.length, 1);
  assert.equal(legacySocial.publicActions?.civicReputation, 0);
  assert.deepEqual(legacySocial.communityContacts, []);
});

