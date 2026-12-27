import {
  ANIMAL_SHELTER_EXPAND_COST,
  ANIMAL_SHELTER_OPEN_COST,
  COMMUNITY_CONTACT_ROLES,
  FACILITY_BLUEPRINTS,
  FOSTER_ALUMNI_CAREERS,
  FOSTER_DREAMS,
  FOSTER_FIRST_NAMES_FEMALE,
  FOSTER_FIRST_NAMES_MALE,
  FOSTER_LEVEL_ANNUAL_COST,
  FOSTER_MAJORS,
  FOUNDATION_FOCUSES,
  FOUNDATION_MIN_CAPITAL,
  FOUNDATION_ROLES,
  ORPHANAGE_EXPAND_COST,
  ORPHANAGE_OPEN_COST,
  PILGRIMAGE_PACKAGES,
  PUBLIC_ACTION_DEFS,
  PUBLIC_ACTION_QUOTA_PER_YEAR,
  RELIGIONS,
  SPIRITUAL_ANNUAL_ACTIONS,
} from '../data/social';
import { PROVINCES } from '../data/provinces';
import {
  CommunityContact,
  CommunityContactRole,
  FacilityBlueprintId,
  FosterChild,
  FosterLevel,
  FoundationFocus,
  FoundationRoleId,
  GameState,
  Gender,
  PublicActionHistoryEntry,
  PublicActionsState,
  ReligionId,
  SocialFacility,
  SocialMeta,
  Stats,
} from '../types/game';
import { createInitialChildhood } from '../data/childhood';
import { generateRandomOfficialName, stripAcademicTitle } from '../data/catalog';

export function normalizeFoundationSourceKey(sourceKey: string): string {
  if (!sourceKey || sourceKey.startsWith('pro:')) return sourceKey;
  const colonIdx = sourceKey.indexOf(':');
  if (colonIdx === -1) return stripAcademicTitle(sourceKey).toLowerCase();
  const rel = sourceKey.slice(0, colonIdx).trim().toLowerCase();
  const rawName = sourceKey.slice(colonIdx + 1).trim();
  return `${rel}:${stripAcademicTitle(rawName).toLowerCase()}`;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function applyStats(stats: Stats, delta: Partial<Stats>): Stats {
  return {
    kesehatan: clamp(stats.kesehatan + (delta.kesehatan ?? 0), 0, 100),
    kecerdasan: clamp(stats.kecerdasan + (delta.kecerdasan ?? 0), 0, 100),
    karisma: clamp(stats.karisma + (delta.karisma ?? 0), 0, 100),
    integritas: clamp(stats.integritas + (delta.integritas ?? 0), 0, 100),
    popularitas: clamp(stats.popularitas + (delta.popularitas ?? 0), 0, 100),
    jaringan: clamp(stats.jaringan + (delta.jaringan ?? 0), 0, 100),
  };
}

export function createDefaultSocialMeta(): SocialMeta {
  return {
    foundation: {
      established: false,
      name: '',
      focus: 'terpadu',
      foundedYear: 0,
      endowment: 0,
      transparency: 70,
      totalDonated: 0,
      members: {},
    },
    orphanage: {
      opened: false,
      name: '',
      capacity: 6,
      children: [],
      alumni: [],
    },
    animalShelter: {
      opened: false,
      name: '',
      capacity: 15,
      animals: 0,
      health: 78,
      cleanliness: 76,
      totalRescued: 0,
      totalAdopted: 0,
    },
    facilities: [],
    spiritual: {
      religion: 'islam',
      hajiCompleted: false,
      hajiCount: 0,
      umrahCount: 0,
      pilgrimageCount: 0,
      hajiQueue: null,
      history: [],
      charityDoneYears: [],
    },
    publicActions: {
      year: 0,
      used: 0,
      actionIds: [],
      civicReputation: 0,
      history: [],
    },
    communityContacts: [],
  };
}

export function ensureSocialMeta(state: GameState): SocialMeta {
  const existing = state.worldMeta?.social;
  if (!existing) return createDefaultSocialMeta();
  const def = createDefaultSocialMeta();
  return {
    foundation: { ...def.foundation, ...existing.foundation, members: existing.foundation?.members ?? {} },
    orphanage: {
      ...def.orphanage,
      ...existing.orphanage,
      children: existing.orphanage?.children ?? [],
      alumni: existing.orphanage?.alumni ?? [],
    },
    animalShelter: { ...def.animalShelter, ...existing.animalShelter },
    facilities: existing.facilities ?? [],
    spiritual: {
      ...def.spiritual,
      ...existing.spiritual,
      history: existing.spiritual?.history ?? [],
      charityDoneYears: existing.spiritual?.charityDoneYears ?? [],
    },
    publicActions: {
      year: existing.publicActions?.year ?? 0,
      used: existing.publicActions?.used ?? 0,
      actionIds: existing.publicActions?.actionIds ?? [],
      civicReputation: existing.publicActions?.civicReputation ?? 0,
      history: existing.publicActions?.history ?? [],
    },
    communityContacts: existing.communityContacts ?? [],
  };
}

function withSocial(state: GameState, social: SocialMeta): GameState {
  return {
    ...state,
    worldMeta: {
      ...(state.worldMeta ?? {
        childhood: createInitialChildhood(),
        rivals: [],
        regionalSupport: {},
        miniGames: {
          debateWins: 0,
          blitzBestScore: 0,
          debateDoneElectionId: null,
          blitzDoneElectionId: null,
        },
      }),
      social,
    },
  };
}

export function getFosterLevelByAge(age: number, track: 'smk' | 'kuliah'): FosterLevel {
  if (age <= 5) return 'PAUD';
  if (age <= 11) return 'SD';
  if (age <= 14) return 'SMP';
  if (age <= 17) return 'SMA/SMK';
  if (track === 'smk') return 'Lulus';
  if (age <= 21) return 'Kuliah';
  return 'Lulus';
}

export function getEligibleFoundationCandidates(
  state: GameState,
): Array<{ sourceKey: string; name: string; relationLabel: string; isFamily: boolean }> {
  const candidates: Array<{ sourceKey: string; name: string; relationLabel: string; isFamily: boolean }> = [];
  for (const m of state.family.parentsAndSiblings) {
    if (m.alive && m.age >= 18) {
      candidates.push({
        sourceKey: `${m.relation}:${m.name}`,
        name: m.name,
        relationLabel: `${m.relation} (${m.age} thn)`,
        isFamily: true,
      });
    }
  }
  if (state.family.spouse) {
    candidates.push({
      sourceKey: `Pasangan:${state.family.spouse.name}`,
      name: state.family.spouse.name,
      relationLabel: `Pasangan (${state.family.spouse.age} thn)`,
      isFamily: true,
    });
  }
  for (const c of state.family.children) {
    if (c.age >= 18) {
      candidates.push({
        sourceKey: `Anak:${c.name}`,
        name: c.name,
        relationLabel: `Anak (${c.age} thn)`,
        isFamily: true,
      });
    }
  }
  candidates.push(
    { sourceKey: 'pro:tokoh_pendidik', name: 'Drs. Budi Santoso', relationLabel: 'Profesional Pendidikan', isFamily: false },
    { sourceKey: 'pro:akuntan_sosial', name: 'Rina Kusuma, S.E., Ak.', relationLabel: 'Akuntan Publik / Sosial', isFamily: false },
    { sourceKey: 'pro:relawan_senior', name: 'H. Ahmad Fauzi', relationLabel: 'Tokoh Masyarakat Senior', isFamily: false },
    { sourceKey: 'pro:auditor_indep', name: 'Maya Lestari, S.H., M.H.', relationLabel: 'Auditor Independen', isFamily: false },
  );
  return candidates;
}

// ==========================================
// 1. Yayasan (UU Yayasan: Pembina / Pengurus / Pengawas)
// ==========================================

export function foundFoundation(
  state: GameState,
  name: string,
  focus: FoundationFocus,
  initialEndowment: number,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (social.foundation.established) {
    return { state, error: 'Yayasan sudah berdiri.' };
  }
  const cleanName = name.trim() || `Yayasan Peduli ${state.dynastyName}`;
  const endowment = Math.max(FOUNDATION_MIN_CAPITAL, Math.round(initialEndowment));
  if (state.cash < endowment) {
    return { state, error: `Kas belum cukup (minimal Rp ${endowment} jt untuk modal awal yayasan).` };
  }
  const focusOpt = FOUNDATION_FOCUSES.find((f) => f.id === focus) ?? FOUNDATION_FOCUSES[4];
  const nextSocial: SocialMeta = {
    ...social,
    foundation: {
      established: true,
      name: cleanName,
      focus,
      foundedYear: state.year,
      endowment,
      transparency: 75,
      totalDonated: endowment,
      members: {},
      lastReport: `Resmi didirikan tahun ${state.year} dengan dana abadi Rp ${endowment} jt.`,
    },
  };
  const summary = `${cleanName} resmi berdiri (Fokus: ${focusOpt.label}, Dana Abadi Rp ${endowment} jt).`;
  const nextState: GameState = {
    ...withSocial(state, nextSocial),
    cash: state.cash - endowment,
    stats: applyStats(state.stats, {
      integritas: focusOpt.integrityBonus,
      jaringan: 2,
      popularitas: 2,
    }),
    publicApproval: clamp(state.publicApproval + focusOpt.approvalBonus, 0, 100),
    family: {
      ...state.family,
      legacyPoints: state.family.legacyPoints + 5,
    },
    log: [
      ...state.log,
      { year: state.year, age: state.age, text: summary, type: 'milestone' },
    ],
  };
  return { state: nextState, summary };
}

export function assignFoundationMember(
  state: GameState,
  roleId: FoundationRoleId,
  candidateSourceKey: string,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.foundation.established) {
    return { state, error: 'Dirikan yayasan terlebih dahulu.' };
  }
  const roleDef = FOUNDATION_ROLES.find((r) => r.id === roleId);
  if (!roleDef) return { state, error: 'Jabatan yayasan tidak valid.' };
  const candidate = getEligibleFoundationCandidates(state).find((c) => c.sourceKey === candidateSourceKey);
  if (!candidate) return { state, error: 'Kandidat pengurus tidak ditemukan.' };

  // UU Yayasan rule: no double-hatting across different organs (Pembina != Pengurus != Pengawas)
  const candNorm = normalizeFoundationSourceKey(candidate.sourceKey);
  for (const [existingRoleId, member] of Object.entries(social.foundation.members)) {
    if (!member || existingRoleId === roleId) continue;
    if (normalizeFoundationSourceKey(member.sourceKey) === candNorm) {
      const existingDef = FOUNDATION_ROLES.find((r) => r.id === existingRoleId);
      if (existingDef && existingDef.organ !== roleDef.organ) {
        return {
          state,
          error: `Menurut UU Yayasan, ${candidate.name} sudah di ${existingDef.organLabel} dan tidak boleh merangkap di ${roleDef.organLabel}.`,
        };
      }
      return {
        state,
        error: `${candidate.name} sudah memegang posisi ${existingDef?.title ?? existingRoleId}.`,
      };
    }
  }

  const nextMembers = {
    ...social.foundation.members,
    [roleId]: {
      roleId,
      name: candidate.name,
      sourceKey: candidate.sourceKey,
      isFamily: candidate.isFamily,
      relationLabel: candidate.relationLabel,
    },
  };
  const nextSocial: SocialMeta = {
    ...social,
    foundation: {
      ...social.foundation,
      members: nextMembers,
      transparency: clamp(social.foundation.transparency + (candidate.isFamily ? 1 : 4), 0, 100),
    },
  };
  const summary = `${candidate.name} resmi ditunjuk sebagai ${roleDef.title} (${roleDef.organLabel}).`;
  return {
    state: {
      ...withSocial(state, nextSocial),
      stats: applyStats(state.stats, {
        integritas: candidate.isFamily ? 1 : 2,
        jaringan: 1,
      }),
      family: {
        ...state.family,
        familyPressure: candidate.isFamily
          ? clamp(state.family.familyPressure - 3, 0, 100)
          : state.family.familyPressure,
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'good' },
      ],
    },
    summary,
  };
}

export function removeFoundationMember(
  state: GameState,
  roleId: FoundationRoleId,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  const existing = social.foundation.members[roleId];
  if (!existing) return { state, error: 'Posisi tersebut masih kosong.' };
  const nextMembers = { ...social.foundation.members };
  delete nextMembers[roleId];
  const summary = `${existing.name} dibebastugaskan dari jabatan pengurus yayasan.`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        foundation: { ...social.foundation, members: nextMembers },
      }),
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'info' },
      ],
    },
    summary,
  };
}

export function donateToFoundationEndowment(
  state: GameState,
  amount: number,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.foundation.established) return { state, error: 'Dirikan yayasan terlebih dahulu.' };
  const cleanAmount = Math.round(amount);
  if (cleanAmount <= 0) return { state, error: 'Nominal setoran harus lebih dari Rp 0.' };
  if (state.cash < cleanAmount) return { state, error: `Kas belum cukup (butuh Rp ${cleanAmount} jt).` };

  const approvalBonus = Math.min(4, Math.max(1, Math.floor(cleanAmount / 50)));
  const integrityBonus = Math.min(3, Math.max(1, Math.floor(cleanAmount / 60)));
  const nextSocial: SocialMeta = {
    ...social,
    foundation: {
      ...social.foundation,
      endowment: social.foundation.endowment + cleanAmount,
      totalDonated: social.foundation.totalDonated + cleanAmount,
    },
  };
  const summary = `Setoran dana abadi Rp ${cleanAmount} jt ke ${social.foundation.name} (Integritas +${integrityBonus}, Kepuasan +${approvalBonus}%).`;
  return {
    state: {
      ...withSocial(state, nextSocial),
      cash: state.cash - cleanAmount,
      stats: applyStats(state.stats, { integritas: integrityBonus, popularitas: 1 }),
      publicApproval: clamp(state.publicApproval + approvalBonus, 0, 100),
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'good' },
      ],
    },
    summary,
  };
}

export function auditFoundation(
  state: GameState,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.foundation.established) return { state, error: 'Dirikan yayasan terlebih dahulu.' };
  if (social.foundation.lastAuditYear === state.year) {
    return { state, error: 'Audit independen sudah dilakukan tahun ini.' };
  }
  const auditCost = 15;
  if (state.cash < auditCost) return { state, error: `Kas belum cukup (biaya audit Rp ${auditCost} jt).` };
  const nextTransparency = clamp(social.foundation.transparency + 14, 0, 100);
  const meta = state.worldMeta;
  const nextScrutiny = clamp((meta?.dynastyScrutiny ?? 0) - 8, 0, 100);
  const nextSocial: SocialMeta = {
    ...social,
    foundation: {
      ...social.foundation,
      transparency: nextTransparency,
      lastAuditYear: state.year,
      lastReport: `Audit ${state.year}: Wajar Tanpa Pengecualian (Transparansi ${nextTransparency}/100).`,
    },
  };
  const summary = `Audit independen selesai! Transparansi ${nextTransparency}/100, risiko OTT -2, sorotan dinasti -8.`;
  return {
    state: {
      ...withSocial(state, nextSocial),
      cash: state.cash - auditCost,
      ottRisk: clamp(state.ottRisk - 2, 0, 100),
      stats: applyStats(state.stats, { integritas: 2 }),
      publicApproval: clamp(state.publicApproval + 2, 0, 100),
      worldMeta: {
        ...withSocial(state, nextSocial).worldMeta!,
        dynastyScrutiny: nextScrutiny,
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'good' },
      ],
    },
    summary,
  };
}

// ==========================================
// 2. Panti Asuhan & Anak Asuh
// ==========================================

export function openOrphanage(
  state: GameState,
  name?: string,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (social.orphanage.opened) return { state, error: 'Panti asuhan sudah dibuka.' };
  if (state.cash < ORPHANAGE_OPEN_COST) {
    return { state, error: `Kas belum cukup (butuh Rp ${ORPHANAGE_OPEN_COST} jt).` };
  }
  const cleanName = name?.trim() || `Panti Asuhan Kasih ${state.dynastyName}`;
  const nextSocial: SocialMeta = {
    ...social,
    orphanage: { ...social.orphanage, opened: true, name: cleanName, capacity: 6 },
  };
  const summary = `${cleanName} resmi dibuka (kapasitas awal 6 anak asuh).`;
  return {
    state: {
      ...withSocial(state, nextSocial),
      cash: state.cash - ORPHANAGE_OPEN_COST,
      stats: applyStats(state.stats, { integritas: 3, popularitas: 2, karisma: 1 }),
      publicApproval: clamp(state.publicApproval + 3, 0, 100),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'milestone' }],
    },
    summary,
  };
}

export function expandOrphanage(
  state: GameState,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.orphanage.opened) return { state, error: 'Buka panti asuhan terlebih dahulu.' };
  if (state.cash < ORPHANAGE_EXPAND_COST) {
    return { state, error: `Kas belum cukup (butuh Rp ${ORPHANAGE_EXPAND_COST} jt).` };
  }
  const nextCap = social.orphanage.capacity + 4;
  const summary = `Kapasitas ${social.orphanage.name} diperluas menjadi ${nextCap} anak asuh.`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        orphanage: { ...social.orphanage, capacity: nextCap },
      }),
      cash: state.cash - ORPHANAGE_EXPAND_COST,
      publicApproval: clamp(state.publicApproval + 1, 0, 100),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

export function enrollFosterChild(
  state: GameState,
  track: 'smk' | 'kuliah' = 'kuliah',
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.orphanage.opened) return { state, error: 'Buka panti asuhan terlebih dahulu.' };
  if (social.orphanage.children.length >= social.orphanage.capacity) {
    return { state, error: 'Kapasitas panti penuh. Perluas asrama terlebih dahulu.' };
  }
  const gender: Gender = Math.random() < 0.5 ? 'male' : 'female';
  const first = pick(gender === 'male' ? FOSTER_FIRST_NAMES_MALE : FOSTER_FIRST_NAMES_FEMALE);
  const age = randInt(5, 13);
  const level = getFosterLevelByAge(age, track);
  const child: FosterChild = {
    id: `foster_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    name: first,
    gender,
    age,
    level,
    grade: randInt(64, 82),
    spirit: randInt(66, 86),
    dreamJob: pick(FOSTER_DREAMS),
    majorChoice: pick(FOSTER_MAJORS),
    annualCost: FOSTER_LEVEL_ANNUAL_COST[level],
    enteredYear: state.year,
    track,
  };
  const nextSocial: SocialMeta = {
    ...social,
    orphanage: {
      ...social.orphanage,
      children: [...social.orphanage.children, child],
    },
  };
  const summary = `${child.name} (${child.age} thn · ${child.level}) bergabung dan dibiayai pendidikannya hingga lulus.`;
  return {
    state: {
      ...withSocial(state, nextSocial),
      stats: applyStats(state.stats, { integritas: 1, karisma: 1 }),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

export function sponsorFosterChild(
  state: GameState,
  childId: string,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  const child = social.orphanage.children.find((c) => c.id === childId);
  if (!child) return { state, error: 'Data anak asuh tidak ditemukan.' };
  if (child.sponsoredExtraYear === state.year) {
    return { state, error: `${child.name} sudah mendapat beasiswa tambahan tahun ini.` };
  }
  const extraCost = 8;
  if (state.cash < extraCost) return { state, error: `Kas belum cukup (butuh Rp ${extraCost} jt).` };
  const nextChildren = social.orphanage.children.map((c) =>
    c.id === childId
      ? {
          ...c,
          grade: clamp(c.grade + 9, 40, 100),
          spirit: clamp(c.spirit + 10, 40, 100),
          sponsoredExtraYear: state.year,
        }
      : c,
  );
  const summary = `Beasiswa tambahan Rp ${extraCost} jt diberikan untuk ${child.name} (Nilai +9, Semangat +10).`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        orphanage: { ...social.orphanage, children: nextChildren },
      }),
      cash: state.cash - extraCost,
      stats: applyStats(state.stats, { integritas: 1 }),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

export function setFosterMajor(
  state: GameState,
  childId: string,
  major: string,
  track: 'smk' | 'kuliah',
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  const child = social.orphanage.children.find((c) => c.id === childId);
  if (!child) return { state, error: 'Data anak asuh tidak ditemukan.' };
  const nextChildren = social.orphanage.children.map((c) =>
    c.id === childId ? { ...c, majorChoice: major, track } : c,
  );
  const summary = `Jalur pendidikan ${child.name} diatur ke ${track === 'kuliah' ? 'Kuliah S1' : 'Lulusan SMK Siap Kerja'} (${major}).`;
  return {
    state: withSocial(state, {
      ...social,
      orphanage: { ...social.orphanage, children: nextChildren },
    }),
    summary,
  };
}

export function visitOrphanage(
  state: GameState,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.orphanage.opened) return { state, error: 'Buka panti asuhan terlebih dahulu.' };
  if (social.orphanage.lastVisitYear === state.year) {
    return { state, error: 'Anda sudah berkunjung ke panti asuhan tahun ini.' };
  }
  const nextChildren = social.orphanage.children.map((c) => ({
    ...c,
    spirit: clamp(c.spirit + 8, 40, 100),
    visitedYear: state.year,
  }));
  const summary = `Kunjungan hangat ke ${social.orphanage.name}: semangat anak asuh +8, integritas +1, kepuasan +1%.`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        orphanage: { ...social.orphanage, children: nextChildren, lastVisitYear: state.year },
      }),
      stats: applyStats(state.stats, { integritas: 1, karisma: 1, kesehatan: 1 }),
      publicApproval: clamp(state.publicApproval + 1, 0, 100),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

// ==========================================
// 3. Penampungan Hewan
// ==========================================

export function openAnimalShelter(
  state: GameState,
  name?: string,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (social.animalShelter.opened) return { state, error: 'Penampungan hewan sudah dibuka.' };
  if (state.cash < ANIMAL_SHELTER_OPEN_COST) {
    return { state, error: `Kas belum cukup (butuh Rp ${ANIMAL_SHELTER_OPEN_COST} jt).` };
  }
  const cleanName = name?.trim() || `Rumah Satwa ${state.dynastyName}`;
  const nextSocial: SocialMeta = {
    ...social,
    animalShelter: {
      ...social.animalShelter,
      opened: true,
      name: cleanName,
      animals: 4,
      totalRescued: 4,
    },
  };
  const summary = `${cleanName} resmi dibuka dengan 4 hewan diselamatkan.`;
  return {
    state: {
      ...withSocial(state, nextSocial),
      cash: state.cash - ANIMAL_SHELTER_OPEN_COST,
      stats: applyStats(state.stats, { integritas: 2, popularitas: 2, karisma: 1 }),
      publicApproval: clamp(state.publicApproval + 2, 0, 100),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'milestone' }],
    },
    summary,
  };
}

export function expandAnimalShelter(state: GameState): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.animalShelter.opened) return { state, error: 'Buka penampungan hewan terlebih dahulu.' };
  if (state.cash < ANIMAL_SHELTER_EXPAND_COST) {
    return { state, error: `Kas belum cukup (butuh Rp ${ANIMAL_SHELTER_EXPAND_COST} jt).` };
  }
  const nextCap = social.animalShelter.capacity + 12;
  const summary = `Kapasitas ${social.animalShelter.name} diperluas menjadi ${nextCap} hewan.`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        animalShelter: { ...social.animalShelter, capacity: nextCap },
      }),
      cash: state.cash - ANIMAL_SHELTER_EXPAND_COST,
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

export function rescueAnimals(state: GameState): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.animalShelter.opened) return { state, error: 'Buka penampungan hewan terlebih dahulu.' };
  const room = social.animalShelter.capacity - social.animalShelter.animals;
  if (room <= 0) return { state, error: 'Kandang penuh. Adopsikan atau perluas penampungan.' };
  const rescueCount = Math.min(room, randInt(2, 4));
  const cost = rescueCount * 2;
  if (state.cash < cost) return { state, error: `Kas belum cukup (butuh Rp ${cost} jt untuk evakuasi & perawatan awal).` };
  const summary = `Berhasil menyelamatkan ${rescueCount} hewan terlantar (biaya Rp ${cost} jt).`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        animalShelter: {
          ...social.animalShelter,
          animals: social.animalShelter.animals + rescueCount,
          totalRescued: social.animalShelter.totalRescued + rescueCount,
          cleanliness: clamp(social.animalShelter.cleanliness - 6, 30, 100),
        },
      }),
      cash: state.cash - cost,
      stats: applyStats(state.stats, { integritas: 1, popularitas: 1 }),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

export function careAnimalShelter(state: GameState): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.animalShelter.opened) return { state, error: 'Buka penampungan hewan terlebih dahulu.' };
  if (social.animalShelter.lastVetYear === state.year) {
    return { state, error: 'Vaksinasi dan sterilisasi massal sudah dilakukan tahun ini.' };
  }
  const cost = Math.max(6, Math.round(social.animalShelter.animals * 1.2));
  if (state.cash < cost) return { state, error: `Kas belum cukup (butuh Rp ${cost} jt).` };
  const summary = `Vaksinasi, sterilisasi & sanitasi selesai (Kesehatan & Kebersihan naik tajam).`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        animalShelter: {
          ...social.animalShelter,
          health: clamp(social.animalShelter.health + 18, 0, 100),
          cleanliness: clamp(social.animalShelter.cleanliness + 20, 0, 100),
          lastVetYear: state.year,
        },
      }),
      cash: state.cash - cost,
      stats: applyStats(state.stats, { kesehatan: 1, integritas: 1 }),
      publicApproval: clamp(state.publicApproval + 1, 0, 100),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

export function hostAdoptionDay(state: GameState): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.animalShelter.opened) return { state, error: 'Buka penampungan hewan terlebih dahulu.' };
  if (social.animalShelter.animals <= 0) return { state, error: 'Belum ada hewan yang siap diadopsi.' };
  if (social.animalShelter.lastAdoptionYear === state.year) {
    return { state, error: 'Hari adopsi sudah digelar tahun ini.' };
  }
  const adopted = Math.min(social.animalShelter.animals, randInt(1, 4));
  const summary = `Hari adopsi sukses: ${adopted} hewan mendapat rumah baru yang penyayang!`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        animalShelter: {
          ...social.animalShelter,
          animals: social.animalShelter.animals - adopted,
          totalAdopted: social.animalShelter.totalAdopted + adopted,
          lastAdoptionYear: state.year,
        },
      }),
      stats: applyStats(state.stats, { popularitas: 2, karisma: 1 }),
      publicApproval: clamp(state.publicApproval + 2, 0, 100),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

// ==========================================
// 4. Pembangunan Gedung, Taman & Tempat Ibadah
// ==========================================

export function buildSocialFacility(
  state: GameState,
  blueprintId: FacilityBlueprintId,
  customName?: string,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  const bp = FACILITY_BLUEPRINTS.find((b) => b.id === blueprintId);
  if (!bp) return { state, error: 'Cetak biru fasilitas tidak ditemukan.' };
  if (social.facilities.some((f) => f.blueprintId === bp.id)) {
    return { state, error: `${bp.name} sudah pernah dibangun (maksimal 1 unit per jenis bangunan).` };
  }
  if (state.cash < bp.buildCost) {
    return { state, error: `Kas belum cukup (butuh Rp ${bp.buildCost} jt).` };
  }
  const title = customName?.trim() || bp.defaultTitle.replace('{dynasty}', state.dynastyName);
  const fac: SocialFacility = {
    id: `fac_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    blueprintId: bp.id,
    category: bp.category,
    name: title,
    level: 1,
    builtYear: state.year,
    annualMaintenance: bp.baseMaintenance,
  };
  const homeKey = String(state.provinceId);
  const curReg = state.worldMeta?.regionalSupport?.[homeKey] ?? 18;
  const nextSocial: SocialMeta = {
    ...social,
    facilities: [...social.facilities, fac],
  };
  const summary = `${title} (${bp.name}) selesai dibangun! Kepuasan +${bp.approvalGain}%, Integritas +${bp.integrityGain}.`;
  return {
    state: {
      ...withSocial(state, nextSocial),
      cash: state.cash - bp.buildCost,
      stats: applyStats(state.stats, {
        integritas: bp.integrityGain,
        jaringan: bp.networkGain,
        popularitas: Math.max(1, Math.round(bp.approvalGain / 2)),
        kesehatan: bp.healthGain ?? 0,
      }),
      publicApproval: clamp(state.publicApproval + bp.approvalGain, 0, 100),
      family: {
        ...state.family,
        legacyPoints: state.family.legacyPoints + 4,
      },
      worldMeta: {
        ...withSocial(state, nextSocial).worldMeta!,
        regionalSupport: {
          ...(state.worldMeta?.regionalSupport ?? {}),
          [homeKey]: clamp(curReg + bp.regionalSupportGain, 0, 100),
        },
      },
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'milestone' }],
    },
    summary,
  };
}

export function upgradeSocialFacility(
  state: GameState,
  facilityId: string,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  const fac = social.facilities.find((f) => f.id === facilityId);
  if (!fac) return { state, error: 'Fasilitas tidak ditemukan.' };
  if (fac.level >= 3) return { state, error: 'Fasilitas sudah berada di tingkat tertinggi (Level 3).' };
  const bp = FACILITY_BLUEPRINTS.find((b) => b.id === fac.blueprintId);
  if (!bp) return { state, error: 'Cetak biru fasilitas tidak ditemukan.' };
  const upCost = bp.upgradeCosts[fac.level - 1];
  if (state.cash < upCost) return { state, error: `Kas belum cukup (butuh Rp ${upCost} jt).` };
  const nextLvl = (fac.level + 1) as 2 | 3;
  const nextFacilities = social.facilities.map((f) =>
    f.id === facilityId
      ? { ...f, level: nextLvl, annualMaintenance: Math.round(bp.baseMaintenance * (nextLvl === 2 ? 1.5 : 2.1)) }
      : f,
  );
  const summary = `${fac.name} ditingkatkan ke Level ${nextLvl}!`;
  return {
    state: {
      ...withSocial(state, { ...social, facilities: nextFacilities }),
      cash: state.cash - upCost,
      stats: applyStats(state.stats, {
        integritas: Math.max(1, Math.round(bp.integrityGain / 2)),
        popularitas: 2,
      }),
      publicApproval: clamp(state.publicApproval + 2, 0, 100),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

// ==========================================
// 5. Ibadah, Zakat/Amal, Haji, Umrah & Lintas Agama
// ==========================================

export function inferReligionForRegion(provinceId?: number, seed?: string): ReligionId {
  let h = 2166136261;
  const s = `${provinceId ?? 0}:${seed ?? ''}`;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const r = (Math.abs(h >>> 0) % 100) / 100;

  if (provinceId === 17) return r < 0.8 ? 'hindu' : r < 0.9 ? 'islam' : 'kristen';
  if (provinceId === 19) return r < 0.55 ? 'katolik' : r < 0.88 ? 'kristen' : 'islam';
  if (provinceId && provinceId >= 33 && provinceId <= 38) {
    return r < 0.62 ? 'kristen' : r < 0.85 ? 'katolik' : 'islam';
  }
  if (provinceId === 25) return r < 0.62 ? 'kristen' : r < 0.82 ? 'katolik' : 'islam';
  if (provinceId === 31) return r < 0.45 ? 'kristen' : r < 0.85 ? 'islam' : 'katolik';
  if (provinceId === 2) return r < 0.58 ? 'islam' : r < 0.9 ? 'kristen' : 'katolik';
  if (provinceId === 1) return r < 0.95 ? 'islam' : 'buddha';
  if (provinceId === 20) return r < 0.58 ? 'islam' : r < 0.78 ? 'katolik' : r < 0.92 ? 'kristen' : 'buddha';
  if (provinceId === 12 || provinceId === 10 || provinceId === 5) {
    return r < 0.76 ? 'islam' : r < 0.86 ? 'kristen' : r < 0.93 ? 'katolik' : r < 0.98 ? 'buddha' : 'konghucu';
  }
  return r < 0.82 ? 'islam' : r < 0.9 ? 'kristen' : r < 0.95 ? 'katolik' : r < 0.98 ? 'hindu' : 'buddha';
}

export function getReligionLabel(id?: ReligionId): string {
  return RELIGIONS.find((r) => r.id === id)?.label ?? 'Islam';
}

export function getSpouseReligion(state: GameState): ReligionId {
  const spouse = state.family.spouse;
  if (!spouse) return ensureSocialMeta(state).spiritual.religion;
  if (spouse.religion) return spouse.religion;
  const prov = PROVINCES.find((p) => p.name === spouse.provinceName);
  return inferReligionForRegion(prov?.id ?? state.provinceId, spouse.id || spouse.name);
}

export function convertReligionBySpouse(
  state: GameState,
): { state: GameState; error?: string; summary?: string } {
  const spouse = state.family.spouse;
  if (!spouse) {
    return { state, error: 'Perubahan agama hanya dapat dilakukan dalam kondisi khusus, seperti mengikuti agama pasangan setelah menikah.' };
  }
  const social = ensureSocialMeta(state);
  const targetReligion = getSpouseReligion(state);
  if (targetReligion === social.spiritual.religion) {
    return { state, error: 'Agama Anda sudah sama dengan agama pasangan.' };
  }
  const targetLabel = getReligionLabel(targetReligion);
  const summary = `Keyakinan berubah menjadi ${targetLabel} mengikuti agama pasangan (${spouse.name}).`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        spiritual: {
          ...social.spiritual,
          religion: targetReligion,
          hajiQueue: targetReligion === 'islam' ? social.spiritual.hajiQueue : null,
          religionChangedReason: `Mengikuti agama pasangan (${spouse.name})`,
          religionChangedYear: state.year,
        },
      }),
      family: {
        ...state.family,
        spouse: {
          ...spouse,
          closeness: clamp(spouse.closeness + 4, 0, 100),
        },
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'good' },
      ],
    },
    summary,
  };
}

export function setPlayerReligion(
  state: GameState,
  religion: ReligionId,
): GameState {
  const social = ensureSocialMeta(state);
  return withSocial(state, {
    ...social,
    spiritual: { ...social.spiritual, religion },
  });
}

export function performAnnualSpiritualCharity(
  state: GameState,
  actionId: string,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  const act = SPIRITUAL_ANNUAL_ACTIONS.find((a) => a.id === actionId);
  if (!act) return { state, error: 'Aktivitas ibadah tidak ditemukan.' };
  const doneKey = `${state.year}:${act.id}`;
  if (social.spiritual.charityDoneYears.includes(doneKey)) {
    return { state, error: `"${act.title}" sudah dilaksanakan tahun ini.` };
  }
  if (state.cash < act.cost) return { state, error: `Kas belum cukup (butuh Rp ${act.cost} jt).` };
  const summary = `${act.title} terlaksana (Integritas +${act.integrityGain}, Kepuasan +${act.approvalGain}%, Stres -${act.stressRelief}).`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        spiritual: {
          ...social.spiritual,
          charityDoneYears: [...social.spiritual.charityDoneYears, doneKey],
        },
      }),
      cash: state.cash - act.cost,
      stats: applyStats(state.stats, {
        integritas: act.integrityGain,
        kesehatan: act.healthGain,
      }),
      publicApproval: clamp(state.publicApproval + act.approvalGain, 0, 100),
      career: {
        ...state.career,
        workStress: clamp((state.career.workStress ?? 0) - act.stressRelief, 0, 100),
      },
      family: {
        ...state.family,
        familyPressure: clamp(state.family.familyPressure - 4, 0, 100),
      },
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
    summary,
  };
}

export function registerHajiQueue(
  state: GameState,
  packageId: 'haji_reguler' | 'haji_khusus',
  withCompanion = false,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (social.spiritual.hajiQueue) {
    return { state, error: 'Anda sudah memiliki nomor porsi Haji aktif dalam antrean.' };
  }
  const pkg = PILGRIMAGE_PACKAGES.find((p) => p.id === packageId);
  if (!pkg || !pkg.waitYears) return { state, error: 'Paket Haji tidak valid.' };
  if (state.age < pkg.minAge) return { state, error: `Usia minimal pendaftaran adalah ${pkg.minAge} tahun.` };
  const deposit = pkg.cost + (withCompanion ? pkg.companionCost : 0);
  if (state.cash < deposit) return { state, error: `Kas belum cukup (setoran awal Rp ${deposit} jt).` };

  const waitYears = randInt(pkg.waitYears[0], pkg.waitYears[1]);
  const balanceDue = (pkg.balanceDue ?? 0) * (withCompanion ? 2 : 1);
  const portion = `${randInt(1100, 3900)}${randInt(100000, 999999)}`;
  const summary = `Porsi ${pkg.title} terdaftar (#${portion}${withCompanion ? ' · bersama pendamping' : ''}). Estimasi berangkat ±${waitYears} tahun.`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        spiritual: {
          ...social.spiritual,
          hajiQueue: {
            type: packageId === 'haji_reguler' ? 'reguler' : 'khusus',
            portionNumber: portion,
            registeredYear: state.year,
            yearsRemaining: waitYears,
            depositPaid: deposit,
            balanceDue,
            withCompanion,
          },
        },
      }),
      cash: state.cash - deposit,
      stats: applyStats(state.stats, { integritas: 2 }),
      career: {
        ...state.career,
        workStress: clamp((state.career.workStress ?? 0) - 6, 0, 100),
      },
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'milestone' }],
    },
    summary,
  };
}

export function departHajiFromQueue(
  state: GameState,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  const q = social.spiritual.hajiQueue;
  if (!q) return { state, error: 'Tidak ada porsi Haji yang aktif.' };
  if (q.yearsRemaining > 0) {
    return { state, error: `Belum tiba jadwal keberangkatan (sisa ${q.yearsRemaining} thn lagi).` };
  }
  if (state.cash < q.balanceDue) {
    return { state, error: `Kas belum cukup untuk pelunasan Bipih (Rp ${q.balanceDue} jt).` };
  }
  const title = q.type === 'reguler' ? 'Haji Reguler' : 'Haji Khusus / Plus';
  const rec = {
    id: `pilg_${Date.now()}`,
    packageId: q.type === 'reguler' ? 'haji_reguler' : 'haji_khusus',
    title,
    year: state.year,
    age: state.age,
    companionNote: q.withCompanion ? 'Bersama keluarga' : 'Berangkat mandiri',
    cost: q.depositPaid + q.balanceDue,
  };
  const summary = `Alhamdulillah, Anda menunaikan ibadah ${title}${q.withCompanion ? ' bersama keluarga' : ''}! Integritas +6, Kepuasan +5%, Stres -28.`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        spiritual: {
          ...social.spiritual,
          hajiCompleted: true,
          hajiCount: social.spiritual.hajiCount + 1,
          hajiQueue: null,
          lastPilgrimageYear: state.year,
          history: [rec, ...social.spiritual.history],
        },
      }),
      cash: state.cash - q.balanceDue,
      stats: applyStats(state.stats, { integritas: 6, karisma: 3, kesehatan: 3 }),
      publicApproval: clamp(state.publicApproval + 5, 0, 100),
      career: { ...state.career, workStress: clamp((state.career.workStress ?? 0) - 28, 0, 100) },
      family: {
        ...state.family,
        familyPressure: clamp(state.family.familyPressure - 16, 0, 100),
        legacyPoints: state.family.legacyPoints + 5,
      },
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'milestone' }],
    },
    summary,
  };
}

export function performPilgrimage(
  state: GameState,
  packageId: string,
  withCompanion = false,
): { state: GameState; error?: string; summary?: string } {
  const pkg = PILGRIMAGE_PACKAGES.find((p) => p.id === packageId);
  if (!pkg) return { state, error: 'Paket perjalanan spiritual tidak ditemukan.' };
  if (pkg.kind === 'haji_reguler' || pkg.kind === 'haji_khusus') {
    return registerHajiQueue(state, pkg.kind, withCompanion);
  }
  const social = ensureSocialMeta(state);
  if (state.age < pkg.minAge) return { state, error: `Usia minimal perjalanan ini adalah ${pkg.minAge} tahun.` };
  if (social.spiritual.lastPilgrimageYear === state.year) {
    return { state, error: 'Anda sudah melaksanakan perjalanan spiritual besar tahun ini.' };
  }
  const totalCost = pkg.cost + (withCompanion ? pkg.companionCost : 0);
  if (state.cash < totalCost) return { state, error: `Kas belum cukup (butuh Rp ${totalCost} jt).` };

  const rec = {
    id: `pilg_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    packageId: pkg.id,
    title: pkg.title,
    year: state.year,
    age: state.age,
    companionNote: withCompanion ? 'Bersama orang tua / pasangan' : 'Mandiri',
    cost: totalCost,
  };
  const summary = `${pkg.title}${withCompanion ? ' bersama keluarga' : ''} selesai dijalankan (Integritas +${pkg.integrityGain}, Stres -${pkg.stressRelief}).`;
  return {
    state: {
      ...withSocial(state, {
        ...social,
        spiritual: {
          ...social.spiritual,
          hajiCompleted: social.spiritual.hajiCompleted || pkg.kind === 'haji_furoda',
          hajiCount: social.spiritual.hajiCount + (pkg.kind === 'haji_furoda' ? 1 : 0),
          umrahCount: social.spiritual.umrahCount + (pkg.kind === 'umrah' ? 1 : 0),
          pilgrimageCount: social.spiritual.pilgrimageCount + (pkg.kind === 'ziarah' ? 1 : 0),
          lastPilgrimageYear: state.year,
          history: [rec, ...social.spiritual.history],
        },
      }),
      cash: state.cash - totalCost,
      stats: applyStats(state.stats, {
        integritas: pkg.integrityGain,
        karisma: pkg.charismaGain,
        kesehatan: pkg.healthGain,
      }),
      publicApproval: clamp(state.publicApproval + pkg.approvalGain, 0, 100),
      career: { ...state.career, workStress: clamp((state.career.workStress ?? 0) - pkg.stressRelief, 0, 100) },
      family: {
        ...state.family,
        familyPressure: clamp(state.family.familyPressure - pkg.pressureRelief, 0, 100),
        legacyPoints: state.family.legacyPoints + (pkg.kind === 'haji_furoda' ? 5 : 2),
      },
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'milestone' }],
    },
    summary,
  };
}

// ==========================================
// Annual Social Tick (called inside advanceOneYear)
// ==========================================

export function tickSocialYear(
  state: GameState,
  nextYear: number,
  nextAge: number,
): GameState {
  const existing = state.worldMeta?.social;
  if (!existing) return state;

  const social = ensureSocialMeta(state);
  const logs: Array<{ year: number; age: number; text: string; type: 'info' | 'good' | 'warn' | 'milestone' }> = [];
  let cash = state.cash;
  let stats = state.stats;
  let publicApproval = state.publicApproval;
  let legacyPoints = state.family.legacyPoints;

  // 1. Foundation endowment yield, caretaker efficiency & external donor support
  let foundation = { ...social.foundation };
  if (foundation.established) {
    // Preserve alive family members even if their academic title or age updated; only drop deceased/former spouse
    const aliveFamilyMap = new Map<string, { sourceKey: string; name: string; relationLabel: string }>();
    for (const fm of state.family.parentsAndSiblings) {
      if (!fm.alive) continue;
      const sk = `${fm.relation}:${fm.name}`;
      aliveFamilyMap.set(normalizeFoundationSourceKey(sk), {
        sourceKey: sk,
        name: fm.name,
        relationLabel: `${fm.relation} (${fm.age} thn)`,
      });
    }
    if (state.family.spouse) {
      const sk = `Pasangan:${state.family.spouse.name}`;
      aliveFamilyMap.set(normalizeFoundationSourceKey(sk), {
        sourceKey: sk,
        name: state.family.spouse.name,
        relationLabel: `Pasangan (${state.family.spouse.age} thn)`,
      });
    }
    for (const c of state.family.children) {
      const sk = `Anak:${c.name}`;
      aliveFamilyMap.set(normalizeFoundationSourceKey(sk), {
        sourceKey: sk,
        name: c.name,
        relationLabel: `Anak (${c.age} thn)`,
      });
    }
    const cleanedMembers: typeof foundation.members = {};
    for (const [k, m] of Object.entries(foundation.members)) {
      if (!m) continue;
      if (!m.isFamily || m.sourceKey.startsWith('pro:')) {
        cleanedMembers[k as FoundationRoleId] = m;
        continue;
      }
      const matched = aliveFamilyMap.get(normalizeFoundationSourceKey(m.sourceKey));
      if (matched) {
        cleanedMembers[k as FoundationRoleId] = {
          ...m,
          name: matched.name,
          sourceKey: matched.sourceKey,
          relationLabel: matched.relationLabel,
        };
      } else {
        const roleDef = FOUNDATION_ROLES.find((r) => r.id === k);
        logs.push({
          year: nextYear,
          age: nextAge,
          text: `${m.name} tidak lagi menjabat sebagai ${roleDef?.title ?? k} di ${foundation.name} (sudah tidak aktif/tiada dalam keluarga).`,
          type: 'info',
        });
      }
    }
    foundation.members = cleanedMembers;

    const assignedCount = Object.keys(cleanedMembers).length;
    const yieldRate = 0.06 + (assignedCount >= 3 ? 0.02 : 0);
    const yieldIncome = Math.round(foundation.endowment * yieldRate);
    const externalDonors =
      foundation.transparency >= 75 ? Math.round(5 + foundation.endowment * 0.03) : 0;
    foundation.endowment += yieldIncome + externalDonors;
    if (foundation.lastAuditYear !== state.year) {
      foundation.transparency = clamp(foundation.transparency - 4, 30, 100);
    }
    if (yieldIncome + externalDonors > 0) {
      foundation.lastReport = `Tahun ${nextYear}: Hasil kelola +Rp ${yieldIncome} jt, donasi luar +Rp ${externalDonors} jt (Transparansi ${foundation.transparency}/100).`;
    }
  }

  // 2. Orphanage: age foster children, pay tuition from foundation first then cash, graduate alumni
  const orphanage = {
    ...social.orphanage,
    children: [...social.orphanage.children],
    alumni: [...social.orphanage.alumni],
  };
  if (orphanage.opened && orphanage.children.length > 0) {
    const remaining: FosterChild[] = [];
    let totalTuition = 0;
    for (const child of orphanage.children) {
      const newAge = child.age + 1;
      const newLevel = getFosterLevelByAge(newAge, child.track);
      const gradeDrift = randInt(-2, 4) + (child.spirit >= 78 ? 2 : 0);
      const nextGrade = clamp(child.grade + gradeDrift, 45, 100);
      const nextSpirit = clamp(child.spirit - 2, 45, 100);
      if (newLevel === 'Lulus') {
        const major = child.majorChoice ?? FOSTER_MAJORS[0];
        const careerPool = FOSTER_ALUMNI_CAREERS[major] ?? ['Karyawan Swasta'];
        const careerTitle = pick(careerPool);
        const finalEdu = child.track === 'kuliah' ? `S1 ${major}` : `SMK ${major}`;
        orphanage.alumni.unshift({
          id: `alum_${child.id}`,
          name: child.name,
          gender: child.gender,
          graduatedYear: nextYear,
          finalEducation: finalEdu,
          careerTitle,
          impactNote: `Lulus dengan nilai ${nextGrade} & kini berkarya sebagai ${careerTitle}.`,
        });
        stats = applyStats(stats, { integritas: 1, jaringan: 1, popularitas: 1 });
        publicApproval = clamp(publicApproval + 1, 0, 100);
        legacyPoints += 3;
        logs.push({
          year: nextYear,
          age: nextAge,
          text: `Kabar baik Panti Asuhan: ${child.name} lulus (${finalEdu}) dan menjadi ${careerTitle}!`,
          type: 'milestone',
        });
      } else {
        const annualCost = FOSTER_LEVEL_ANNUAL_COST[newLevel];
        totalTuition += annualCost;
        remaining.push({
          ...child,
          age: newAge,
          level: newLevel,
          grade: nextGrade,
          spirit: nextSpirit,
          annualCost,
        });
      }
    }
    orphanage.children = remaining;
    if (totalTuition > 0) {
      const paidByFoundation = foundation.established
        ? Math.min(foundation.endowment, totalTuition)
        : 0;
      foundation.endowment -= paidByFoundation;
      const remainder = totalTuition - paidByFoundation;
      if (remainder > 0) cash -= remainder;
    }
  }

  // 3. Animal Shelter annual upkeep & drift
  const shelter = { ...social.animalShelter };
  if (shelter.opened && shelter.animals > 0) {
    const upkeep = Math.max(4, Math.round(shelter.animals * 0.9));
    const paidByFoundation = foundation.established ? Math.min(foundation.endowment, upkeep) : 0;
    foundation.endowment -= paidByFoundation;
    cash -= upkeep - paidByFoundation;
    shelter.health = clamp(shelter.health - 5, 30, 100);
    shelter.cleanliness = clamp(shelter.cleanliness - 6, 30, 100);
  }

  // 4. Built facilities annual maintenance & subtle civic trust
  if (social.facilities.length > 0) {
    const totalMaint = social.facilities.reduce((s, f) => s + f.annualMaintenance, 0);
    const paidByFoundation = foundation.established ? Math.min(foundation.endowment, totalMaint) : 0;
    foundation.endowment -= paidByFoundation;
    cash -= totalMaint - paidByFoundation;
    if (social.facilities.length >= 2) {
      publicApproval = clamp(publicApproval + 1, 0, 100);
    }
  }

  // 5. Haji Queue countdown
  const spiritual = { ...social.spiritual };
  if (spiritual.hajiQueue && spiritual.hajiQueue.yearsRemaining > 0) {
    const nextYears = Math.max(0, spiritual.hajiQueue.yearsRemaining - 1);
    spiritual.hajiQueue = { ...spiritual.hajiQueue, yearsRemaining: nextYears };
    if (nextYears === 0) {
      logs.push({
        year: nextYear,
        age: nextAge,
        text: `Panggilan Haji tiba! Porsi #${spiritual.hajiQueue.portionNumber} siap berangkat (pelunasan Rp ${spiritual.hajiQueue.balanceDue} jt di tab Sosial & Amal → Ibadah).`,
        type: 'milestone',
      });
    }
  }

  const nextSocial: SocialMeta = {
    ...social,
    foundation,
    orphanage,
    animalShelter: shelter,
    spiritual,
  };

  return {
    ...withSocial(state, nextSocial),
    cash,
    stats,
    publicApproval,
    family: {
      ...state.family,
      legacyPoints,
    },
    log: [...state.log, ...logs],
  };
}

// ==========================================
// 6. Rename Helpers (Foundation, Orphanage, Shelter, Facilities)
// ==========================================

export function renameFoundation(
  state: GameState,
  newName: string,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.foundation.established) {
    return { state, error: 'Yayasan belum didirikan.' };
  }
  const clean = newName.trim();
  if (clean.length < 3) {
    return { state, error: 'Nama yayasan minimal 3 karakter.' };
  }
  const summary = `Nama yayasan diubah menjadi "${clean}".`;
  return {
    state: withSocial(state, {
      ...social,
      foundation: { ...social.foundation, name: clean },
    }),
    summary,
  };
}

export function renameOrphanage(
  state: GameState,
  newName: string,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.orphanage.opened) {
    return { state, error: 'Panti asuhan belum dibuka.' };
  }
  const clean = newName.trim();
  if (clean.length < 3) {
    return { state, error: 'Nama panti asuhan minimal 3 karakter.' };
  }
  const summary = `Nama panti asuhan diubah menjadi "${clean}".`;
  return {
    state: withSocial(state, {
      ...social,
      orphanage: { ...social.orphanage, name: clean },
    }),
    summary,
  };
}

export function renameAnimalShelter(
  state: GameState,
  newName: string,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  if (!social.animalShelter.opened) {
    return { state, error: 'Penampungan hewan belum dibuka.' };
  }
  const clean = newName.trim();
  if (clean.length < 3) {
    return { state, error: 'Nama penampungan hewan minimal 3 karakter.' };
  }
  const summary = `Nama penampungan hewan diubah menjadi "${clean}".`;
  return {
    state: withSocial(state, {
      ...social,
      animalShelter: { ...social.animalShelter, name: clean },
    }),
    summary,
  };
}

export function renameSocialFacility(
  state: GameState,
  facilityId: string,
  newName: string,
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  const target = social.facilities.find((f) => f.id === facilityId);
  if (!target) {
    return { state, error: 'Fasilitas tidak ditemukan.' };
  }
  const clean = newName.trim();
  if (clean.length < 3) {
    return { state, error: 'Nama fasilitas minimal 3 karakter.' };
  }
  const nextFacilities = social.facilities.map((f) =>
    f.id === facilityId ? { ...f, name: clean } : f,
  );
  const summary = `Nama fasilitas diubah menjadi "${clean}".`;
  return {
    state: withSocial(state, {
      ...social,
      facilities: nextFacilities,
    }),
    summary,
  };
}

// ==========================================
// 6. Aksi Publik, Demo Mahasiswa & Kritik Pemerintah
// ==========================================

export function isPlayerStudent(state: GameState): boolean {
  const lvl = state.education.currentLevel;
  return lvl === 'Universitas' || lvl === 'S2' || lvl === 'S3';
}

export function getPublicActionsUsedThisYear(state: GameState): number {
  const pa = ensureSocialMeta(state).publicActions;
  if (!pa || pa.year !== state.year) return 0;
  return pa.used;
}

export function getPublicActionIdsUsedThisYear(state: GameState): string[] {
  const pa = ensureSocialMeta(state).publicActions;
  if (!pa || pa.year !== state.year) return [];
  return pa.actionIds;
}

export function performPublicAction(
  state: GameState,
  actionId: string,
): { state: GameState; error?: string; summary?: string; outcome?: 'damai_viral' | 'berhasil' | 'memanas' } {
  const def = PUBLIC_ACTION_DEFS.find((a) => a.id === actionId);
  if (!def) return { state, error: 'Aksi publik tidak ditemukan.' };
  if (state.age < def.minAge) {
    return { state, error: `Minimal usia ${def.minAge} tahun untuk melakukan "${def.title}".` };
  }
  if (def.studentOnly && !isPlayerStudent(state)) {
    return { state, error: 'Aksi ini khusus mahasiswa aktif (jenjang Universitas / S2 / S3).' };
  }
  const used = getPublicActionsUsedThisYear(state);
  const usedIds = getPublicActionIdsUsedThisYear(state);
  if (used >= PUBLIC_ACTION_QUOTA_PER_YEAR) {
    return { state, error: `Kuota aksi publik tahun ini sudah habis (${used}/${PUBLIC_ACTION_QUOTA_PER_YEAR}).` };
  }
  if (usedIds.includes(actionId)) {
    return { state, error: `"${def.title}" sudah dilakukan tahun ini.` };
  }
  if (def.costJt > 0 && state.cash < def.costJt) {
    return { state, error: `Kas belum cukup (butuh Rp ${def.costJt} jt).` };
  }

  const social = ensureSocialMeta(state);
  const prevPa: PublicActionsState = social.publicActions ?? {
    year: state.year,
    used: 0,
    actionIds: [],
    civicReputation: 0,
    history: [],
  };

  const roll = Math.random();
  let outcome: 'damai_viral' | 'berhasil' | 'memanas' = 'berhasil';
  if (def.intensity === 'tinggi') {
    if (roll < 0.25) outcome = 'memanas';
    else if (roll > 0.72) outcome = 'damai_viral';
  } else if (def.intensity === 'sedang') {
    if (roll < 0.18) outcome = 'memanas';
    else if (roll > 0.68) outcome = 'damai_viral';
  } else {
    if (roll > 0.78) outcome = 'damai_viral';
  }

  const statDelta: Partial<Stats> = {};
  let civicGain = 4;
  let approvalDelta = 0;
  let hoaxDelta = 0;
  let scrutinyDelta = 0;
  let loyaltyDelta = 0;
  let summary = '';

  if (actionId === 'demo_mahasiswa') {
    statDelta.popularitas = outcome === 'damai_viral' ? 7 : 4;
    statDelta.jaringan = outcome === 'damai_viral' ? 5 : 3;
    statDelta.karisma = 2;
    civicGain = outcome === 'damai_viral' ? 9 : 7;
    if (outcome === 'memanas') {
      statDelta.kesehatan = -randInt(2, 5);
      hoaxDelta = randInt(3, 6);
      scrutinyDelta = 4;
      summary = 'Demo mahasiswa memanas dengan aparat! Nama Anda dikenal luas, namun fisik lelah & sorotan media naik.';
    } else if (outcome === 'damai_viral') {
      approvalDelta = 2;
      statDelta.integritas = 2;
      summary = 'Orasi Anda saat demo mahasiswa berlangsung damai dan viral! Pengaruh & dukungan publik melonjak.';
    } else {
      summary = 'Demo mahasiswa berjalan tertib di depan gedung dewan. Suara mahasiswa tersampaikan dengan baik.';
    }
  } else if (actionId === 'kajian_kampus') {
    statDelta.kecerdasan = 2;
    statDelta.karisma = 2;
    statDelta.jaringan = 3;
    civicGain = outcome === 'damai_viral' ? 6 : 4;
    if (outcome === 'damai_viral') {
      statDelta.popularitas = 3;
      summary = 'Kajian kampus Anda dikutip banyak media nasional! Reputasi intelektual meningkat.';
    } else {
      summary = 'Diskusi publik dan kajian kampus sukses memperluas wawasan dan jejaring aktivis.';
    }
  } else if (actionId === 'solidaritas_kampus') {
    statDelta.integritas = 2;
    statDelta.popularitas = 3;
    statDelta.jaringan = 2;
    civicGain = 5;
    approvalDelta = 1;
    summary = 'Aksi solidaritas mahasiswa mendapat sambutan hangat warga sekitar.';
  } else if (actionId === 'kritik_medsos') {
    statDelta.popularitas = outcome === 'damai_viral' ? 6 : 3;
    statDelta.jaringan = 1;
    civicGain = outcome === 'damai_viral' ? 7 : 5;
    if (outcome === 'memanas') {
      hoaxDelta = randInt(3, 6);
      scrutinyDelta = 3;
      summary = 'Utas kritik Anda memicu perang komentar dan serangan buzzer, namun pesan utama tetap ramai dibahas.';
    } else if (outcome === 'damai_viral') {
      approvalDelta = 2;
      statDelta.integritas = 1;
      summary = 'Utas kritik berbasis data Anda viral positif dan mendapat apresiasi luas warganet!';
    } else {
      summary = 'Utas kritik kebijakan di media sosial mengundang diskusi konstruktif publik.';
    }
  } else if (actionId === 'opini_media') {
    statDelta.kecerdasan = 1;
    statDelta.integritas = 2;
    statDelta.popularitas = outcome === 'damai_viral' ? 4 : 3;
    civicGain = 5;
    approvalDelta = outcome === 'damai_viral' ? 2 : 1;
    summary = 'Tulisan opini Anda terbit di halaman nasional dan memperkuat wibawa publik.';
  } else if (actionId === 'audiensi_rdp') {
    statDelta.jaringan = 4;
    statDelta.integritas = 2;
    statDelta.popularitas = 2;
    civicGain = 6;
    if (outcome === 'memanas') {
      hoaxDelta = 3;
      scrutinyDelta = 3;
      summary = 'Perdebatan tajam terjadi di ruang RDP! Kritik Anda disorot tajam sejumlah elit.';
    } else {
      approvalDelta = 1;
      summary = 'Catatan aspirasi warga berhasil masuk risalah resmi dalam audiensi / RDP.';
    }
  } else if (actionId === 'petisi_warga') {
    statDelta.popularitas = 4;
    statDelta.integritas = 2;
    statDelta.jaringan = 2;
    civicGain = 6;
    if (outcome === 'memanas') {
      hoaxDelta = 4;
      scrutinyDelta = 4;
      summary = 'Petisi warga memicu tekanan dari pihak berkepentingan, tetapi dukungan masyarakat tetap mengalir.';
    } else if (outcome === 'damai_viral') {
      approvalDelta = 2;
      summary = 'Petisi warga menembus puluhan ribu tanda tangan dan memaksa evaluasi kebijakan!';
    } else {
      approvalDelta = 1;
      summary = 'Penggalangan petisi warga berjalan lancar dan menarik perhatian media lokal.';
    }
  } else if (actionId === 'aksi_jalanan') {
    statDelta.popularitas = outcome === 'damai_viral' ? 8 : 5;
    statDelta.jaringan = 3;
    statDelta.integritas = 2;
    civicGain = outcome === 'damai_viral' ? 10 : 8;
    if (outcome === 'memanas') {
      statDelta.kesehatan = -randInt(3, 6);
      hoaxDelta = randInt(4, 8);
      scrutinyDelta = 5;
      summary = 'Aksi jalanan memanas! Anda kelelahan dan menghadapi sorotan tajam, tetapi pengaruh sipil meningkat drastis.';
    } else if (outcome === 'damai_viral') {
      approvalDelta = 3;
      summary = 'Aksi sipil damai berhasil menyedot perhatian nasional dan mengangkat kepuasan publik!';
    } else {
      approvalDelta = 1;
      summary = 'Unjuk rasa damai koalisi masyarakat sipil berjalan tertib dan penuh solidaritas.';
    }
  } else if (actionId === 'relawan_bencana') {
    statDelta.integritas = 3;
    statDelta.popularitas = 3;
    statDelta.jaringan = 2;
    civicGain = 5;
    approvalDelta = 2;
    summary = 'Aksi relawan bencana & kerja bakti meringankan beban warga terdampak.';
  }

  // Kritik terbuka pemerintah bila sedang menjadi anggota / pengurus partai
  if (def.category === 'kritik' && state.career.partyId && outcome === 'memanas') {
    loyaltyDelta = -randInt(4, 8);
    summary += ` Elit partai menegur sikap vokal Anda (Loyalitas ${loyaltyDelta}).`;
  } else if (actionId === 'demo_mahasiswa' && state.career.partyId && outcome === 'memanas') {
    loyaltyDelta = -4;
  }

  const nextUsed = used + 1;
  const nextIds = [...usedIds, actionId];
  const entry: PublicActionHistoryEntry = {
    id: `pub_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    actionId,
    title: def.title,
    year: state.year,
    age: state.age,
    outcome,
    summary,
  };

  const nextSocial: SocialMeta = {
    ...social,
    publicActions: {
      year: state.year,
      used: nextUsed,
      actionIds: nextIds,
      civicReputation: clamp(prevPa.civicReputation + civicGain, 0, 100),
      history: [entry, ...prevPa.history].slice(0, 16),
    },
  };

  const nextStateBase = withSocial(state, nextSocial);
  const wm = nextStateBase.worldMeta!;
  const nextState: GameState = {
    ...nextStateBase,
    cash: state.cash - def.costJt,
    stats: applyStats(state.stats, statDelta),
    publicApproval: clamp(state.publicApproval + approvalDelta, 0, 100),
    hoaxPressure: clamp(state.hoaxPressure + hoaxDelta, 0, 100),
    career: loyaltyDelta !== 0
      ? { ...state.career, partyLoyalty: clamp(state.career.partyLoyalty + loyaltyDelta, 0, 100) }
      : state.career,
    worldMeta: {
      ...wm,
      dynastyScrutiny: clamp((wm.dynastyScrutiny ?? 0) + scrutinyDelta, 0, 100),
    },
    log: [
      ...state.log,
      {
        year: state.year,
        age: state.age,
        text: `${def.title}: ${summary}`,
        type: outcome === 'memanas' ? 'warn' : outcome === 'damai_viral' ? 'milestone' : 'good',
      },
    ],
  };

  return { state: nextState, summary, outcome };
}

export function recruitCommunityContact(
  state: GameState,
  role?: CommunityContactRole,
): { state: GameState; error?: string; summary?: string } {
  if (state.age < 17) {
    return { state, error: 'Minimal usia 17 tahun untuk memperluas jaringan tokoh masyarakat.' };
  }
  const social = ensureSocialMeta(state);
  const contacts = social.communityContacts ?? [];
  if (contacts.length >= 8) {
    return { state, error: 'Jaringan tokoh masyarakat sudah penuh (maksimal 8 kontak utama).' };
  }
  const costJt = 10;
  if (state.cash < costJt) {
    return { state, error: `Kas belum cukup (butuh Rp ${costJt} jt untuk jamuan & silaturahmi).` };
  }

  const pickedRoleDef = role
    ? COMMUNITY_CONTACT_ROLES.find((r) => r.id === role) ?? COMMUNITY_CONTACT_ROLES[0]
    : pick(COMMUNITY_CONTACT_ROLES);
  const gender: Gender = Math.random() < 0.5 ? 'male' : 'female';
  const generated = generateRandomOfficialName(gender, {
    formalThreePart: false,
    provinceId: state.provinceId,
  });
  const name = generated.fullName || generated.firstName;
  const orgLabel = pick(pickedRoleDef.orgs);

  const newContact: CommunityContact = {
    id: `cc_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    name,
    gender,
    role: pickedRoleDef.id,
    orgLabel,
    closeness: randInt(40, 58),
    influence: randInt(48, 86),
    note: pickedRoleDef.bonusHint,
  };

  const summary = `Kenalan baru: ${newContact.name} (${pickedRoleDef.label} · ${orgLabel}).`;
  return {
    summary,
    state: {
      ...withSocial(state, {
        ...social,
        communityContacts: [...contacts, newContact],
      }),
      cash: state.cash - costJt,
      stats: applyStats(state.stats, { jaringan: 2, karisma: 1 }),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
  };
}

export function interactCommunityContact(
  state: GameState,
  contactId: string,
  mode: 'diskusi' | 'kolaborasi',
): { state: GameState; error?: string; summary?: string } {
  const social = ensureSocialMeta(state);
  const contacts = social.communityContacts ?? [];
  const target = contacts.find((c) => c.id === contactId);
  if (!target) return { state, error: 'Kontak tokoh masyarakat tidak ditemukan.' };
  if (target.lastInteractedYear === state.year) {
    return { state, error: `Anda sudah berinteraksi dengan ${target.name} tahun ini.` };
  }
  const costJt = mode === 'kolaborasi' ? 15 : 0;
  if (state.cash < costJt) {
    return { state, error: `Kas belum cukup (butuh Rp ${costJt} jt untuk kolaborasi program).` };
  }

  const closeGain = mode === 'kolaborasi' ? 14 : 8;
  const statDelta: Partial<Stats> = {};
  if (target.role === 'jurnalis') {
    statDelta.popularitas = mode === 'kolaborasi' ? 4 : 2;
    statDelta.jaringan = 1;
  } else if (target.role === 'aktivis') {
    statDelta.integritas = mode === 'kolaborasi' ? 3 : 2;
    statDelta.popularitas = mode === 'kolaborasi' ? 2 : 1;
  } else if (target.role === 'tokoh_agama') {
    statDelta.integritas = mode === 'kolaborasi' ? 3 : 2;
    statDelta.karisma = 1;
  } else if (target.role === 'pengusaha') {
    statDelta.jaringan = mode === 'kolaborasi' ? 4 : 2;
  } else {
    statDelta.kecerdasan = mode === 'kolaborasi' ? 3 : 1;
    statDelta.jaringan = 1;
  }

  const nextContacts = contacts.map((c) =>
    c.id === contactId
      ? {
          ...c,
          closeness: clamp(c.closeness + closeGain, 0, 100),
          lastInteractedYear: state.year,
        }
      : c,
  );
  const prevPa = social.publicActions ?? {
    year: state.year,
    used: 0,
    actionIds: [],
    civicReputation: 0,
    history: [],
  };

  const summary =
    mode === 'kolaborasi'
      ? `Kolaborasi bersama ${target.name} (${target.orgLabel}) sukses! Keakraban +${closeGain}.`
      : `Diskusi santai dengan ${target.name} (${target.orgLabel}) mempererat hubungan (+${closeGain}).`;

  return {
    summary,
    state: {
      ...withSocial(state, {
        ...social,
        communityContacts: nextContacts,
        publicActions: {
          ...prevPa,
          civicReputation: clamp(prevPa.civicReputation + (mode === 'kolaborasi' ? 4 : 2), 0, 100),
        },
      }),
      cash: state.cash - costJt,
      stats: applyStats(state.stats, statDelta),
      publicApproval: clamp(state.publicApproval + (mode === 'kolaborasi' ? 2 : 0), 0, 100),
      hoaxPressure:
        target.role === 'jurnalis' && mode === 'kolaborasi'
          ? clamp(state.hoaxPressure - 4, 0, 100)
          : state.hoaxPressure,
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'good' }],
    },
  };
}
