import {
  BILATERAL_ACTIONS,
  BILATERAL_COUNTRIES,
  CommissionDef,
  DPD_RI_COMMITTEES,
  DPR_RI_COMMISSIONS,
  DPRD_KAB_COMMISSIONS,
  DPRD_PROV_COMMISSIONS,
  INTERNATIONAL_SUMMITS,
  LEGISLATIVE_ACTIONS,
  ROLE_PROGRAMS,
  RoleGovernanceKey,
} from '../data/governance';
import { POLITICAL_LADDER } from '../data/catalog';
import { getFigureDisplayAge } from './presidencyEngine';
import {
  getTierConfig,
  MAX_TIER_PROGRAMS_PER_YEAR,
  TierProgramDef,
  TRUST_DEFAULT,
  TRUST_SANCTION_THRESHOLD,
} from '../data/politicalTiers';
import {
  buildMinisterPrograms,
  detectYearlyPriorityNeed,
  DPD_RI_PROGRAMS,
  EXTRA_TIER_PROGRAMS,
  inferProgramMeta,
  selectYearlyPrograms,
  WALIKOTA_PROGRAMS,
} from '../data/officePrograms';
import { getYearlyPoliticalDocs } from '../data/politicalDocuments';
import { getOfficeProtocolOption } from '../data/officeProtocols';
import { getDeputyPreferredSpecialties, getOfficeTeamSlots, StaffSpecialty } from '../data/officeTeamSlots';
import { isPromiseMetricMet } from './progressionEngine';
import {
  AppointedDeputy,
  BudgetAllocation,
  CampaignPromise,
  GameEvent,
  GameState,
  Gender,
  GovernanceMeta,
  OfficeProtocolTier,
} from '../types/game';

const clamp100 = (n: number) => Math.max(0, Math.min(100, n));

export const MAX_PROGRAMS_PER_YEAR = MAX_TIER_PROGRAMS_PER_YEAR;
export const MAX_COMMISSION_ACTIONS_PER_YEAR = 2;
export const MAX_DIPLOMACY_ACTIONS_PER_YEAR = 3;
export const MAX_CITIZEN_ACTIONS_PER_YEAR = 3;

export function getDefaultBilateralRelations(): Record<string, number> {
  const map: Record<string, number> = {};
  for (const c of BILATERAL_COUNTRIES) {
    map[c.id] = c.baseRelation;
  }
  return map;
}

export function ensureGovernanceMeta(state: GameState): GovernanceMeta {
  const raw = state.worldMeta?.governance;
  return {
    legislatureChamber: raw?.legislatureChamber ?? 'dpr_ri',
    selectedCommissionId: raw?.selectedCommissionId,
    completedPrograms: raw?.completedPrograms ?? [],
    diplomacyRelations: {
      ...getDefaultBilateralRelations(),
      ...(raw?.diplomacyRelations ?? {}),
    },
    attendedSummits: raw?.attendedSummits ?? [],
    programActionsUsed: raw?.programActionsYear === state.year ? (raw.programActionsUsed ?? 0) : 0,
    programActionsYear: state.year,
    commissionActionsUsed: raw?.commissionActionsYear === state.year ? (raw.commissionActionsUsed ?? 0) : 0,
    commissionActionsYear: state.year,
    diplomacyActionsUsed: raw?.diplomacyActionsYear === state.year ? (raw.diplomacyActionsUsed ?? 0) : 0,
    diplomacyActionsYear: state.year,
    citizenActionsUsed: raw?.citizenActionsYear === state.year ? (raw.citizenActionsUsed ?? 0) : 0,
    citizenActionsYear: state.year,
    deputy: raw?.deputy ?? null,
    trust: typeof raw?.trust === 'number' && !Number.isNaN(raw.trust) ? clamp100(Math.round(raw.trust)) : TRUST_DEFAULT,
    promotionDelayYears: typeof raw?.promotionDelayYears === 'number' ? Math.max(0, raw.promotionDelayYears) : 0,
    lastSanctionMessage: raw?.lastSanctionMessage ?? null,
    lastSanctionYear: raw?.lastSanctionYear,
    docChecksYear: state.year,
    resolvedDocIds: raw?.docChecksYear === state.year ? (raw.resolvedDocIds ?? []) : [],
    officeProtocol: raw?.officeProtocol ?? 'biasa',
    staffTeam: raw?.staffTeam ?? {},
  };
}

export function getPlayerRoleGovernanceKey(state: GameState): RoleGovernanceKey | null {
  const lvl = state.career.politicalLevel;
  if (lvl >= 9) return 'presiden';
  if (lvl === 8) return 'menteri';
  if (lvl === 7) {
    const chamber = state.worldMeta?.governance?.legislatureChamber ?? 'dpr_ri';
    return chamber === 'dpd_ri' ? 'dpd_ri' : 'dpr_ri';
  }
  if (lvl === 6) return 'gubernur';
  if (lvl === 5) return 'dprd_prov';
  if (lvl === 4) {
    return state.regencyName.trim().toLowerCase().startsWith('kota') ? 'walikota' : 'bupati';
  }
  if (lvl === 3) return 'dprd_kab';
  return null;
}

export function getCommissionsForRole(roleKey: RoleGovernanceKey): CommissionDef[] {
  switch (roleKey) {
    case 'dpr_ri':
      return DPR_RI_COMMISSIONS;
    case 'dpd_ri':
      return DPD_RI_COMMITTEES;
    case 'dprd_prov':
      return DPRD_PROV_COMMISSIONS;
    case 'dprd_kab':
      return DPRD_KAB_COMMISSIONS;
    default:
      return [];
  }
}

export function getActiveCommission(state: GameState, roleKey: RoleGovernanceKey): CommissionDef | null {
  const list = getCommissionsForRole(roleKey);
  if (list.length === 0) return null;
  const gov = ensureGovernanceMeta(state);
  return list.find((c) => c.id === gov.selectedCommissionId) ?? list[0];
}

export function getRelationLabel(score: number): { label: string; colorClass: string } {
  if (score >= 85) {
    return { label: 'Mitra Strategis', colorClass: 'text-[#225C2A] dark:text-[#7CE085]' };
  }
  if (score >= 70) {
    return { label: 'Bersahabat', colorClass: 'text-[#2F7536] dark:text-[#98E6A0]' };
  }
  if (score >= 50) {
    return { label: 'Netral', colorClass: 'text-[#8F5F0D] dark:text-[#FFD06B]' };
  }
  return { label: 'Renggang', colorClass: 'text-[#B83224] dark:text-[#FF9E8E]' };
}

function patchGovernance(state: GameState, nextGov: GovernanceMeta): GameState {
  return {
    ...state,
    worldMeta: {
      ...state.worldMeta!,
      governance: nextGov,
    },
  };
}

export function setLegislatureChamber(state: GameState, chamber: 'dpr_ri' | 'dpd_ri'): GameState {
  const gov = ensureGovernanceMeta(state);
  const firstId = chamber === 'dpd_ri' ? DPD_RI_COMMITTEES[0].id : DPR_RI_COMMISSIONS[0].id;
  return patchGovernance(state, {
    ...gov,
    legislatureChamber: chamber,
    selectedCommissionId: firstId,
  });
}

export function selectCommission(state: GameState, commissionId: string): GameState {
  const gov = ensureGovernanceMeta(state);
  return patchGovernance(state, {
    ...gov,
    selectedCommissionId: commissionId,
  });
}

export function executeGovProgram(
  state: GameState,
  programId: string,
): { state: GameState; error?: string; summary?: string } {
  const roleKey = getPlayerRoleGovernanceKey(state);
  if (
    !roleKey ||
    (roleKey !== 'bupati' &&
      roleKey !== 'walikota' &&
      roleKey !== 'gubernur' &&
      roleKey !== 'menteri' &&
      roleKey !== 'presiden')
  ) {
    return { state, error: 'Program pembangunan dan bansos hanya tersedia untuk pejabat eksekutif.' };
  }

  const gov = ensureGovernanceMeta(state);
  const used = gov.programActionsUsed ?? 0;
  if (used >= MAX_PROGRAMS_PER_YEAR) {
    return {
      state,
      error: `Kuota ${MAX_PROGRAMS_PER_YEAR} program tahun ${state.year} sudah digunakan. Lanjut +1 THN untuk program baru.`,
    };
  }

  const list = ROLE_PROGRAMS[roleKey];
  const item = list.find((p) => p.id === programId);
  if (!item) return { state, error: 'Program tidak ditemukan.' };

  const alreadyThisYear = (gov.completedPrograms ?? []).some(
    (c) => c.year === state.year && c.id === programId,
  );
  if (alreadyThisYear) {
    return { state, error: 'Program ini sudah dijalankan tahun ini. Pilih program lain.' };
  }

  const summary = `Melaksanakan: ${item.title}. (${item.effectHint})`;
  const nextGov: GovernanceMeta = {
    ...gov,
    programActionsUsed: used + 1,
    programActionsYear: state.year,
    completedPrograms: [
      { year: state.year, id: item.id, title: item.title, roleKey },
      ...(gov.completedPrograms ?? []),
    ].slice(0, 30),
  };

  return {
    summary,
    state: {
      ...patchGovernance(state, nextGov),
      publicApproval: clamp100(state.publicApproval + item.approvalDelta),
      modalEkonomi: clamp100(state.modalEkonomi + item.ecoDelta),
      ottRisk: clamp100(state.ottRisk + item.ottRiskDelta),
      stats: {
        ...state.stats,
        popularitas: clamp100(state.stats.popularitas + item.popularitasDelta),
        integritas: clamp100(state.stats.integritas + item.integritasDelta),
        jaringan: clamp100(state.stats.jaringan + item.jaringanDelta),
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'milestone' },
      ],
    },
  };
}

export function getEffectiveProgramsForRole(state: GameState): {
  title: string;
  roleLabel: string;
  budgetNote: string;
  focusLabel: string;
  priorityIds: string[];
  programs: TierProgramDef[];
} {
  const lvl = Math.max(1, Math.min(9, state.career.politicalLevel));
  const roleKey = getPlayerRoleGovernanceKey(state);
  const cfg = getTierConfig(lvl);

  let title = cfg.programTitle;
  let roleLabel = cfg.shortTitle;
  let budgetNote = cfg.budgetTitle;
  let basePrograms: TierProgramDef[] = cfg.programs;

  if (lvl === 4 && roleKey === 'walikota') {
    title = 'Program Pembangunan Kota';
    roleLabel = 'Wali Kota';
    budgetNote = 'APBD Kota';
    basePrograms = WALIKOTA_PROGRAMS;
  } else if (lvl === 7 && roleKey === 'dpd_ri') {
    title = 'Program Senator DPD RI';
    roleLabel = 'DPD RI';
    budgetNote = 'Komite I–IV DPD';
    basePrograms = DPD_RI_PROGRAMS;
  } else if (lvl === 8) {
    const minTitle = state.career.ministerialTitle?.trim() || 'Menteri Kabinet';
    title = minTitle;
    roleLabel = 'Menteri';
    budgetNote = 'DIPA Kemen.';
    basePrograms = buildMinisterPrograms(minTitle);
  } else if (lvl === 4) {
    roleLabel = 'Bupati';
    budgetNote = 'APBD Kab.';
  } else if (lvl === 6) {
    budgetNote = 'APBD Prov.';
  } else if (lvl === 9) {
    budgetNote = 'APBN / PSN';
  }

  const extras = EXTRA_TIER_PROGRAMS[lvl] ?? [];
  const existingIds = new Set(basePrograms.map((p) => p.id));
  const mergedPool = [
    ...basePrograms,
    ...extras.filter((p) => !existingIds.has(p.id)),
  ].map((p) => {
    const meta = inferProgramMeta(p, lvl, roleKey);
    return {
      ...p,
      budgetTag: meta.budgetTag,
      promiseCategory: meta.promiseCategory,
    };
  });

  const need = detectYearlyPriorityNeed({
    year: state.year,
    ottRisk: state.ottRisk,
    publicApproval: state.publicApproval,
    modalEkonomi: state.modalEkonomi,
    integritas: state.stats.integritas,
    budget: state.budget,
  });

  const picked = selectYearlyPrograms(mergedPool, state.year, need, 4);
  return {
    title,
    roleLabel,
    budgetNote,
    focusLabel: need.label,
    priorityIds: picked.priorityIds,
    programs: picked.programs,
  };
}

export function evaluatePoliticalDoc(
  state: GameState,
  docId: string,
  decision: 'approve' | 'reject',
  flaggedFieldIds: string[],
): {
  state: GameState;
  error?: string;
  outcome?: 'ok' | 'warn' | 'bad';
  summary?: string;
  detail?: string;
} {
  if (state.career.politicalLevel < 1) {
    return { state, error: 'Cek dokumen hanya tersedia saat aktif di karier politik.' };
  }
  const gov = ensureGovernanceMeta(state);
  const resolved = gov.resolvedDocIds ?? [];
  if (resolved.includes(docId)) {
    return { state, error: 'Dokumen ini sudah diputuskan tahun ini.' };
  }
  const docs = getYearlyPoliticalDocs(state);
  const doc = docs.find((d) => d.id === docId);
  if (!doc) {
    return { state, error: 'Dokumen tidak ditemukan untuk periode ini.' };
  }

  const flawField = doc.fields.find((f) => f.isFlaw);
  const flaggedExact = Boolean(flawField && flaggedFieldIds.includes(flawField.id));
  const curTrust = typeof gov.trust === 'number' ? gov.trust : TRUST_DEFAULT;

  let trustDelta = 0;
  let approvalDelta = 0;
  let integrityDelta = 0;
  let networkDelta = 0;
  let ottDelta = 0;
  let outcome: 'ok' | 'warn' | 'bad' = 'ok';
  let summary = '';
  let detail = '';

  if (doc.isValid && decision === 'approve') {
    trustDelta = 5;
    approvalDelta = 3;
    integrityDelta = 2;
    ottDelta = -1;
    outcome = 'ok';
    summary = `Disetujui tepat: ${doc.docCode} sah dan bersih.`;
    detail = `${doc.cleanVerdict} (Kepercayaan +5 · Publik +3 · Integritas +2)`;
  } else if (!doc.isValid && decision === 'reject') {
    trustDelta = flaggedExact ? 8 : 6;
    integrityDelta = flaggedExact ? 5 : 3;
    approvalDelta = 2;
    ottDelta = flaggedExact ? -4 : -2;
    outcome = 'ok';
    summary = flaggedExact
      ? `Audit jeli! Celah pada ${doc.docCode} berhasil dicegah.`
      : `Ditolak tepat: ${doc.docCode} mengandung masalah.`;
    detail = `${doc.flawVerdict} (Kepercayaan +${trustDelta} · Integritas +${integrityDelta} · OTT ${ottDelta})`;
  } else if (!doc.isValid && decision === 'approve') {
    trustDelta = -6;
    integrityDelta = -4;
    approvalDelta = -3;
    ottDelta = 5;
    outcome = 'bad';
    summary = `Lengah! ${doc.docCode} bermasalah terlanjur ditandatangani.`;
    detail = `${doc.flawVerdict} (Kepercayaan -6 · Integritas -4 · OTT +5)`;
  } else {
    trustDelta = -3;
    approvalDelta = -3;
    networkDelta = -1;
    outcome = 'warn';
    summary = `Terlalu ketat: ${doc.docCode} sebenarnya sah.`;
    detail = `${doc.cleanVerdict} (Kepercayaan -3 · Publik -3 · Jaringan -1)`;
  }

  const nextGov: GovernanceMeta = {
    ...gov,
    trust: clamp100(curTrust + trustDelta),
    docChecksYear: state.year,
    resolvedDocIds: [...resolved, docId],
  };

  return {
    outcome,
    summary,
    detail,
    state: {
      ...patchGovernance(state, nextGov),
      publicApproval: clamp100(state.publicApproval + approvalDelta),
      ottRisk: clamp100(state.ottRisk + ottDelta),
      stats: {
        ...state.stats,
        integritas: clamp100(state.stats.integritas + integrityDelta),
        jaringan: clamp100(state.stats.jaringan + networkDelta),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: `${summary} ${detail}`,
          type: outcome === 'ok' ? 'good' : outcome === 'bad' ? 'bad' : 'warn',
        },
      ],
    },
  };
}

export function setOfficeProtocol(
  state: GameState,
  tier: OfficeProtocolTier,
): { state: GameState; error?: string; summary?: string } {
  const lvl = state.career.politicalLevel;
  if (lvl < 1) {
    return { state, error: 'Pilihan fasilitas & protokol tersedia saat menjabat.' };
  }
  const gov = ensureGovernanceMeta(state);
  if ((gov.officeProtocol ?? 'biasa') === tier) {
    return { state };
  }
  const opt = getOfficeProtocolOption(lvl, tier);
  const summary = `Fasilitas jabatan diubah ke ${opt.label}: ${opt.house}, ${opt.vehicle}, ${opt.shortEscort}.`;
  return {
    summary,
    state: {
      ...patchGovernance(state, { ...gov, officeProtocol: tier }),
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'info' },
      ],
    },
  };
}

export function applyAnnualOfficeProtocolEffect(state: GameState): GameState {
  const lvl = state.career.politicalLevel;
  if (lvl < 1) return state;
  const gov = ensureGovernanceMeta(state);
  const opt = getOfficeProtocolOption(lvl, gov.officeProtocol ?? 'biasa');
  const curStress = typeof state.career.workStress === 'number' ? state.career.workStress : 35;

  return {
    ...state,
    publicApproval: clamp100(state.publicApproval + opt.annualApproval),
    ottRisk: clamp100(state.ottRisk + opt.annualOtt),
    stats: {
      ...state.stats,
      integritas: clamp100(state.stats.integritas + opt.annualIntegrity),
      jaringan: clamp100(state.stats.jaringan + opt.annualNetwork),
      karisma: clamp100(state.stats.karisma + opt.annualCharisma),
    },
    career: {
      ...state.career,
      workStress: clamp100(curStress + opt.annualStress),
    },
  };
}

export function isFamilyDeputySource(src: AppointedDeputy['source']): boolean {
  return src === 'anak' || src === 'pasangan' || src === 'saudara' || src === 'orang_tua';
}

export function getAssignedCandidateIds(
  state: GameState,
  exclude?: { type: 'deputy' } | { type: 'staff'; slotId: string },
): Set<string> {
  const used = new Set<string>();
  const gov = ensureGovernanceMeta(state);
  if (gov.deputy?.id && exclude?.type !== 'deputy') {
    used.add(gov.deputy.id);
  }
  const slots = getOfficeTeamSlots(
    state.career.politicalLevel,
    state.regencyName,
    state.career.ministerialTitle,
  );
  const staffMap = gov.staffTeam ?? {};
  for (const slot of slots) {
    if (exclude?.type === 'staff' && exclude.slotId === slot.id) continue;
    const holder = staffMap[slot.id];
    if (holder?.id) used.add(holder.id);
  }
  return used;
}

export interface DynastySummary {
  count: number;
  matchedCount: number;
  members: { id: string; name: string; title: string; relationLabel: string; isMatched: boolean }[];
  level: 'aman' | 'ringan' | 'disorot' | 'rawan';
  label: string;
  annualOttRisk: number;
  annualTrustBonus: number;
  investigationChance: number;
  hint: string;
}

export function getDynastySummary(state: GameState): DynastySummary {
  const lvl = state.career.politicalLevel;
  const gov = ensureGovernanceMeta(state);
  const candidates = getDeputyCandidates(state);
  const byId = new Map(candidates.map((c) => [c.id, c]));
  const members: DynastySummary['members'] = [];

  if (gov.deputy && isFamilyDeputySource(gov.deputy.source)) {
    const cand = byId.get(gov.deputy.id);
    const isMatched = cand
      ? evaluateCandidateFit(cand, getDeputyPreferredSpecialties(lvl)).tone === 'best'
      : false;
    members.push({
      id: gov.deputy.id,
      name: gov.deputy.name,
      title: gov.deputy.title,
      relationLabel: gov.deputy.relationLabel,
      isMatched,
    });
  }

  const slots = getOfficeTeamSlots(lvl, state.regencyName, state.career.ministerialTitle);
  const staffMap = gov.staffTeam ?? {};
  for (const slot of slots) {
    const holder = staffMap[slot.id];
    if (!holder || !isFamilyDeputySource(holder.source)) continue;
    const cand = byId.get(holder.id);
    const isMatched = cand
      ? evaluateCandidateFit(cand, slot.preferredSpecialties).tone === 'best'
      : false;
    members.push({
      id: holder.id,
      name: holder.name,
      title: slot.title,
      relationLabel: holder.relationLabel,
      isMatched,
    });
  }

  const count = members.length;
  const matchedCount = members.filter((m) => m.isMatched).length;

  if (count === 0) {
    return {
      count: 0,
      matchedCount: 0,
      members,
      level: 'aman',
      label: 'Aman',
      annualOttRisk: 0,
      annualTrustBonus: 0,
      investigationChance: 0,
      hint: 'Tidak ada kerabat di kursi jabatan.',
    };
  }

  const level: DynastySummary['level'] =
    count === 1 ? 'ringan' : count === 2 ? 'disorot' : 'rawan';
  const label =
    count === 1 ? 'Sorotan Ringan' : count === 2 ? 'Isu Dinasti' : 'Rawan Diselidiki';
  const annualOttRisk =
    count === 1
      ? matchedCount === 1
        ? 1
        : 2
      : count === 2
        ? Math.max(2, 5 - matchedCount)
        : Math.max(4, count * 2 + 2 - matchedCount);
  const annualTrustBonus = Math.min(3, matchedCount);
  const investigationChance =
    count === 1
      ? matchedCount === 1
        ? 0.04
        : 0.09
      : count === 2
        ? matchedCount === 2
          ? 0.12
          : 0.22
        : Math.min(0.45, 0.24 + (count - 2) * 0.08 - matchedCount * 0.03);
  const hint =
    matchedCount > 0
      ? `Plus: loyal & kompeten (Trust +${annualTrustBonus}/thn) · Minus: sorotan dinasti (OTT +${annualOttRisk}/thn)`
      : `Plus: loyalitas tinggi · Minus: isu nepotisme & rawan audit (OTT +${annualOttRisk}/thn)`;

  return {
    count,
    matchedCount,
    members,
    level,
    label,
    annualOttRisk,
    annualTrustBonus,
    investigationChance,
    hint,
  };
}

export function applyAnnualDynastyEffect(
  state: GameState,
  nextYear: number,
  nextAge: number,
): GameState {
  if (state.career.politicalLevel < 1) return state;
  const d = getDynastySummary(state);
  if (d.count === 0) return state;
  const gov = ensureGovernanceMeta(state);
  const curTrust = typeof gov.trust === 'number' ? gov.trust : TRUST_DEFAULT;
  const nextLog =
    d.count >= 2
      ? [
          ...state.log,
          {
            year: nextYear,
            age: nextAge,
            text: `Sorotan dinasti (${d.count} kerabat menjabat): ${d.hint}.`,
            type: 'warn' as const,
          },
        ].slice(-100)
      : state.log;
  return {
    ...patchGovernance(state, {
      ...gov,
      trust: clamp100(curTrust + d.annualTrustBonus),
    }),
    ottRisk: clamp100(state.ottRisk + d.annualOttRisk),
    log: nextLog,
  };
}

export function buildDynastyInvestigationEvent(
  state: GameState,
  nextYear: number,
  nextAge: number,
): GameEvent | null {
  const d = getDynastySummary(state);
  if (d.count === 0) return null;
  const names = d.members
    .slice(0, 3)
    .map((m) => `${m.name} (${m.title})`)
    .join(', ');
  const more = d.count > 3 ? ` dan ${d.count - 3} kerabat lainnya` : '';
  const qualifiedBoost = d.matchedCount > 0 ? 2 : 0;

  return {
    id: `dynasty_probe_${nextYear}_${Math.floor(Math.random() * 10000)}`,
    year: nextYear,
    age: nextAge,
    category: 'crisis',
    title: d.count >= 2 ? 'Penyelidikan Dugaan Politik Dinasti' : 'Sorotan Media & Pengawas Internal',
    description: `Media dan lembaga pengawas menyoroti penunjukan ${names}${more} di lingkup jabatan Anda. ${
      d.matchedCount > 0
        ? 'Sebagian dinilai kompeten sesuai bidangnya, namun potensi konflik kepentingan tetap diperiksa.'
        : 'Publik mempertanyakan kesesuaian kompetensi dan mendesak transparansi.'
    }`,
    choices: [
      {
        id: 'audit_dinasti',
        label: 'Buka Audit & Bukti Kinerja',
        summary: 'Membuka rekam jejak, target kerja, dan laporan keuangan tim secara transparan.',
        effectHint: `Integritas +${3 + qualifiedBoost} · Kepercayaan +${2 + qualifiedBoost} · OTT -6`,
        statDelta: { integritas: 3 + qualifiedBoost, jaringan: -2 },
        trustDelta: 2 + qualifiedBoost,
        approvalDelta: 1 + qualifiedBoost,
        ottRiskDelta: -6,
      },
      {
        id: 'bela_dinasti',
        label: 'Pasang Badan di Media',
        summary: 'Menegaskan bahwa penunjukan adalah hak prerogatif demi soliditas tim.',
        effectHint: 'Jaringan +3 · Populer +2 · Publik -4 · OTT +4',
        statDelta: { jaringan: 3, popularitas: 2, integritas: -2 },
        trustDelta: 1,
        approvalDelta: -4,
        ottRiskDelta: 4,
      },
      {
        id: 'klarifikasi_pengawas',
        label: 'Gelar Klarifikasi Independen',
        summary: 'Menyewa auditor independen untuk menilai kelayakan dan mencegah konflik kepentingan.',
        effectHint: 'Kas -15 jt · OTT -10 · Integritas +3 · Publik +2',
        cashDelta: -15,
        statDelta: { integritas: 3 },
        trustDelta: 1,
        approvalDelta: 2,
        ottRiskDelta: -10,
      },
    ],
  };
}

export function appointTeamMember(
  state: GameState,
  slotId: string,
  candidateId: string,
): { state: GameState; error?: string; summary?: string } {
  const lvl = state.career.politicalLevel;
  if (lvl < 1) {
    return { state, error: 'Penunjukan tim hanya terbuka saat aktif menjabat.' };
  }
  const slots = getOfficeTeamSlots(lvl, state.regencyName, state.career.ministerialTitle);
  const slot = slots.find((s) => s.id === slotId);
  if (!slot) {
    return { state, error: 'Posisi tim tidak ditemukan untuk jabatan ini.' };
  }
  const cand = getDeputyCandidates(state).find((c) => c.id === candidateId);
  if (!cand) {
    return { state, error: 'Kandidat tidak ditemukan.' };
  }

  const gov = ensureGovernanceMeta(state);
  const alreadyUsed = getAssignedCandidateIds(state, { type: 'staff', slotId });
  if (alreadyUsed.has(cand.id)) {
    return { state, error: `${cand.name} sudah menjabat posisi lain di tim Anda.` };
  }

  const currentTeam: Record<string, AppointedDeputy> = { ...(gov.staffTeam ?? {}) };
  const prev = currentTeam[slotId];
  const entry: AppointedDeputy = {
    id: cand.id,
    name: cand.name,
    source: cand.source,
    title: slot.title,
    relationLabel: cand.relationLabel,
    appointedYear: state.year,
    gender: cand.gender,
    age: cand.age,
  };
  currentTeam[slotId] = entry;

  const isFamily = isFamilyDeputySource(cand.source);
  const fit = evaluateCandidateFit(cand, slot.preferredSpecialties);
  const familyQualified = isFamily && fit.tone === 'best';
  const fitBonus = fit.rank === 0 ? 1 : 0;

  let trustDelta = (cand.source === 'kader' ? 3 : 2) + fitBonus;
  let netDelta = cand.source === 'rival' ? 3 : 1;
  let integritasDelta = (cand.source === 'kader' ? 2 : 0) + (fit.rank === 0 ? 1 : 0);
  let ottDelta = cand.source === 'kader' ? -1 : 0;
  let approvalDelta = 1;

  if (familyQualified) {
    // Cocok secara bidang: tetap boleh & berkinerja baik, tapi tetap ada sedikit sorotan dinasti
    trustDelta = 2;
    netDelta = 3;
    integritasDelta = 0;
    ottDelta = 2;
    approvalDelta = 0;
  } else if (isFamily) {
    trustDelta = 1;
    netDelta = 3;
    integritasDelta = -1;
    ottDelta = 4;
    approvalDelta = -1;
  }

  const curTrust = typeof gov.trust === 'number' ? gov.trust : TRUST_DEFAULT;
  const tagNote = familyQualified
    ? ' (Cocok · sorotan dinasti ringan)'
    : isFamily
      ? ' (Keluarga · rawan isu dinasti)'
      : fit.rank === 0
        ? ' (Sangat cocok)'
        : '';
  const summary = `${cand.name} ditunjuk sebagai ${slot.title}${tagNote}${prev ? ` · menggantikan ${prev.name}` : ''}.`;

  return {
    summary,
    state: {
      ...patchGovernance(state, {
        ...gov,
        trust: clamp100(curTrust + trustDelta),
        staffTeam: currentTeam,
      }),
      publicApproval: clamp100(state.publicApproval + approvalDelta),
      ottRisk: clamp100(state.ottRisk + ottDelta),
      stats: {
        ...state.stats,
        jaringan: clamp100(state.stats.jaringan + netDelta),
        integritas: clamp100(state.stats.integritas + integritasDelta),
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: isFamily && !familyQualified ? 'warn' : 'good' },
      ],
    },
  };
}

export function dismissTeamMember(
  state: GameState,
  slotId: string,
): { state: GameState; summary?: string } {
  const gov = ensureGovernanceMeta(state);
  const currentTeam: Record<string, AppointedDeputy> = { ...(gov.staffTeam ?? {}) };
  const removed = currentTeam[slotId];
  if (!removed) return { state };
  delete currentTeam[slotId];
  const summary = `${removed.name} diberhentikan dari posisi ${removed.title}.`;
  return {
    summary,
    state: {
      ...patchGovernance(state, { ...gov, staffTeam: currentTeam }),
      log: [...state.log, { year: state.year, age: state.age, text: summary, type: 'info' }],
    },
  };
}

function nudgeBudgetAllocation(
  budget: BudgetAllocation,
  key: keyof BudgetAllocation,
  delta: number,
): BudgetAllocation {
  const next: BudgetAllocation = { ...budget };
  let remaining = delta;
  const others = (Object.keys(next) as (keyof BudgetAllocation)[])
    .filter((k) => k !== key)
    .sort((a, b) => next[b] - next[a]);

  for (const other of others) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, Math.max(0, next[other] - 10));
    if (take > 0) {
      next[other] -= take;
      remaining -= take;
    }
  }
  const added = delta - remaining;
  next[key] = Math.min(50, next[key] + added);
  return next;
}

export function getPromiseActionSpec(p: CampaignPromise): {
  requiredSteps: number;
  executedSteps: number;
  progress: number;
  nextStepLabel: string;
  cost: number;
  budgetTag: string;
  effectHint: string;
} {
  const requiredSteps = p.requiredSteps ?? 2;
  const executedSteps = p.executedSteps ?? (p.status === 'selesai' ? requiredSteps : 0);
  const progress =
    p.status === 'selesai'
      ? 100
      : Math.max(
          0,
          Math.min(99, typeof p.progress === 'number' ? Math.round(p.progress) : Math.round((executedSteps / requiredSteps) * 100)),
        );
  const nextStep = Math.min(requiredSteps, executedSteps + 1);
  const nextStepLabel = nextStep === 1 ? 'Tahap 1: Rencana & Anggaran' : `Tahap ${nextStep}: Realisasi Lapangan`;
  const cost = p.programCost ?? 0;
  const budgetTag = p.budgetTag ?? (p.targetOfficeLevel >= 8 ? 'APBN' : p.targetOfficeLevel >= 5 ? 'APBD Prov.' : 'APBD');

  let effectHint = 'Kepercayaan +6 · Publik +5';
  if (p.category === 'pendidikan') effectHint = 'Kepercayaan +6 · Publik +5 · Cerdas +1';
  else if (p.category === 'kesehatan') effectHint = 'Kepercayaan +6 · Publik +5 · Sehat +1';
  else if (p.category === 'infrastruktur') effectHint = 'Ekonomi +5 · Publik +4 · Kepercayaan +6';
  else if (p.category === 'ekonomi') effectHint = 'Ekonomi +6 · Jaringan +2 · Kepercayaan +6';
  else if (p.category === 'integritas') effectHint = 'Integritas +5 · OTT -5 · Kepercayaan +7';
  else if (p.category === 'kesejahteraan') effectHint = 'Publik +6 · Populer +3 · Kepercayaan +6';

  if (p.metric === 'education_budget' || p.metric === 'health_budget' || p.metric === 'infra_budget' || p.metric === 'bansos_budget') {
    effectHint = `${effectHint} · Porsi +3%`;
  }

  return { requiredSteps, executedSteps, progress, nextStepLabel, cost, budgetTag, effectHint };
}

export function executeTierProgram(
  state: GameState,
  programId: string,
): { state: GameState; error?: string; summary?: string } {
  const lvl = state.career.politicalLevel;
  if (lvl < 1) {
    return { state, error: 'Bergabunglah dengan partai atau menangkan jabatan politik terlebih dahulu.' };
  }
  const effective = getEffectiveProgramsForRole(state);
  const gov = ensureGovernanceMeta(state);
  const used = gov.programActionsUsed ?? 0;
  if (used >= MAX_TIER_PROGRAMS_PER_YEAR) {
    return {
      state,
      error: `Kuota ${MAX_TIER_PROGRAMS_PER_YEAR} program tahun ${state.year} sudah habis. Lanjut +1 THN untuk program baru.`,
    };
  }
  const item = effective.programs.find((p) => p.id === programId);
  if (!item) return { state, error: 'Program tidak ditemukan untuk jabatan ini.' };

  const alreadyThisYear = (gov.completedPrograms ?? []).some(
    (c) => c.year === state.year && c.id === programId,
  );
  if (alreadyThisYear) {
    return { state, error: 'Program ini sudah dijalankan tahun ini. Pilih program lain.' };
  }
  if (item.cost > 0 && state.cash < item.cost) {
    return { state, error: `Kas pribadi tidak cukup (butuh Rp ${item.cost} juta).` };
  }

  // Realistic governance modifiers
  let approvalBonus = 0;
  let trustBonus = 0;
  let ottMod = 0;
  const modNotes: string[] = [];

  if ((item.category === 'pembangunan' || item.category === 'bansos') && lvl >= 3) {
    if (state.stats.integritas >= 72) {
      trustBonus += 2;
      ottMod -= 1;
      modNotes.push('Tata kelola bersih');
    } else if (state.stats.integritas < 48) {
      ottMod += 2;
      modNotes.push('Risiko audit naik');
    }
  }

  if (item.promiseCategory === 'pendidikan' && state.budget.pendidikan >= 22) {
    approvalBonus += 2;
    modNotes.push('Anggaran pendidikan kuat');
  } else if (item.promiseCategory === 'kesehatan' && state.budget.kesehatan >= 20) {
    approvalBonus += 2;
    modNotes.push('Anggaran kesehatan kuat');
  } else if (item.promiseCategory === 'infrastruktur' && state.budget.infrastruktur >= 25) {
    approvalBonus += 2;
    modNotes.push('Anggaran infra. kuat');
  } else if (item.promiseCategory === 'kesejahteraan' && state.budget.bansos >= 18) {
    approvalBonus += 2;
    modNotes.push('Anggaran bansos kuat');
  }

  const nextTrust = clamp100((gov.trust ?? TRUST_DEFAULT) + item.trustDelta + trustBonus);
  const nextApproval = clamp100(state.publicApproval + item.approvalDelta + approvalBonus);
  const nextEco = clamp100(state.modalEkonomi + item.ecoDelta);
  const nextStats = {
    ...state.stats,
    kecerdasan: clamp100(state.stats.kecerdasan + (item.statDelta.kecerdasan ?? 0)),
    kesehatan: clamp100(state.stats.kesehatan + (item.statDelta.kesehatan ?? 0)),
    karisma: clamp100(state.stats.karisma + (item.statDelta.karisma ?? 0)),
    integritas: clamp100(state.stats.integritas + (item.statDelta.integritas ?? 0)),
    popularitas: clamp100(state.stats.popularitas + (item.statDelta.popularitas ?? 0)),
    jaringan: clamp100(state.stats.jaringan + (item.statDelta.jaringan ?? 0)),
  };

  // Auto-advance matching active campaign promises!
  let advancedPromiseTitle: string | null = null;
  let nextPromises: CampaignPromise[] = state.worldMeta?.campaignPromises ?? [];
  if (item.promiseCategory && nextPromises.length > 0) {
    nextPromises = nextPromises.map((p) => {
      if (p.status === 'selesai' || p.status === 'gagal') return p;
      if (p.category !== item.promiseCategory) return p;
      const spec = getPromiseActionSpec(p);
      const nextProgress = Math.min(100, spec.progress + 35);
      const met = isPromiseMetricMet(p, nextEco, nextApproval, state.budget, nextStats.integritas, nextTrust);
      advancedPromiseTitle = p.title;
      if (met || nextProgress >= 100) {
        return { ...p, progress: 100, status: 'selesai' as const, evaluatedYear: state.year };
      }
      return { ...p, progress: nextProgress, status: 'berjalan' as const };
    });
  }

  const nextUsed = used + 1;
  const rem = Math.max(0, MAX_TIER_PROGRAMS_PER_YEAR - nextUsed);
  const extraParts = [
    ...modNotes,
    ...(advancedPromiseTitle ? [`Janji maju: ${advancedPromiseTitle}`] : []),
  ];
  const summary = `${item.title} (${extraParts.length > 0 ? `${extraParts.join(' · ')} · ` : ''}sisa ${rem}/${MAX_TIER_PROGRAMS_PER_YEAR}).`;

  const nextGov: GovernanceMeta = {
    ...gov,
    trust: nextTrust,
    programActionsUsed: nextUsed,
    programActionsYear: state.year,
    completedPrograms: [
      { year: state.year, id: item.id, title: item.title, roleKey: `${effective.roleLabel}` },
      ...(gov.completedPrograms ?? []),
    ].slice(0, 40),
  };

  return {
    summary,
    state: {
      ...state,
      worldMeta: {
        ...state.worldMeta!,
        campaignPromises: nextPromises,
        governance: nextGov,
      },
      cash: state.cash - item.cost,
      publicApproval: nextApproval,
      modalEkonomi: nextEco,
      ottRisk: clamp100(state.ottRisk + item.ottRiskDelta + ottMod),
      stats: nextStats,
      career: {
        ...state.career,
        partyLoyalty: clamp100(state.career.partyLoyalty + (item.loyaltyDelta ?? 0)),
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: `[${effective.roleLabel}] ${summary}`, type: 'milestone' as const },
      ].slice(-100),
    },
  };
}

export function executeCampaignPromiseProgram(
  state: GameState,
  promiseId: string,
): { state: GameState; error?: string; summary?: string; completed?: boolean } {
  const lvl = state.career.politicalLevel;
  if (lvl < 3) {
    return { state, error: 'Program janji kampanye baru bisa dijalankan setelah resmi menjabat.' };
  }
  const gov = ensureGovernanceMeta(state);
  const used = gov.programActionsUsed ?? 0;
  if (used >= MAX_TIER_PROGRAMS_PER_YEAR) {
    return {
      state,
      error: `Kuota ${MAX_TIER_PROGRAMS_PER_YEAR} program tahun ${state.year} sudah habis. Lanjut +1 thn dulu.`,
    };
  }

  const list = state.worldMeta?.campaignPromises ?? [];
  const target = list.find((p) => p.id === promiseId);
  if (!target) return { state, error: 'Janji kampanye tidak ditemukan.' };
  if (target.status === 'selesai') return { state, error: 'Janji ini sudah tuntas dijalankan.' };
  if (target.status === 'gagal') return { state, error: 'Masa tenggat janji ini sudah berakhir.' };
  if (target.lastExecutedYear === state.year) {
    return { state, error: 'Tahap program janji ini sudah dijalankan tahun ini. Lanjutkan tahun depan.' };
  }

  const spec = getPromiseActionSpec(target);
  if (spec.cost > 0 && state.cash < spec.cost) {
    return { state, error: `Kas pribadi tidak cukup (butuh Rp ${spec.cost} juta).` };
  }

  let nextBudget = state.budget;
  if (target.metric === 'education_budget' && nextBudget.pendidikan < target.targetValue) {
    nextBudget = nudgeBudgetAllocation(nextBudget, 'pendidikan', 3);
  } else if (target.metric === 'health_budget' && nextBudget.kesehatan < target.targetValue) {
    nextBudget = nudgeBudgetAllocation(nextBudget, 'kesehatan', 3);
  } else if (target.metric === 'infra_budget' && nextBudget.infrastruktur < target.targetValue) {
    nextBudget = nudgeBudgetAllocation(nextBudget, 'infrastruktur', 3);
  } else if (target.metric === 'bansos_budget' && nextBudget.bansos < target.targetValue) {
    nextBudget = nudgeBudgetAllocation(nextBudget, 'bansos', 3);
  }

  let trustDelta = 6;
  let approvalDelta = 5;
  let ecoDelta = 1;
  let ottDelta = 0;
  let popDelta = 2;
  let intDelta = 1;
  let jarDelta = 1;
  let kecDelta = 0;
  let kesDelta = 0;

  if (target.category === 'pendidikan') {
    kecDelta = 1;
    approvalDelta = 5;
  } else if (target.category === 'kesehatan') {
    kesDelta = 1;
    approvalDelta = 5;
  } else if (target.category === 'infrastruktur') {
    ecoDelta = 5;
    approvalDelta = 4;
    jarDelta = 2;
    ottDelta = state.stats.integritas < 50 ? 2 : 0;
  } else if (target.category === 'ekonomi') {
    ecoDelta = 6;
    jarDelta = 2;
  } else if (target.category === 'integritas') {
    trustDelta = 7;
    intDelta = 5;
    ottDelta = -5;
  } else if (target.category === 'kesejahteraan') {
    approvalDelta = 6;
    popDelta = 3;
  }

  const nextSteps = spec.executedSteps + 1;
  const rawProgress = Math.min(100, Math.max(spec.progress + 50, Math.round((nextSteps / spec.requiredSteps) * 100)));

  let nextTrust = clamp100((gov.trust ?? TRUST_DEFAULT) + trustDelta);
  let nextApproval = clamp100(state.publicApproval + approvalDelta);
  const nextEco = clamp100(state.modalEkonomi + ecoDelta);
  let nextStats = {
    ...state.stats,
    kecerdasan: clamp100(state.stats.kecerdasan + kecDelta),
    kesehatan: clamp100(state.stats.kesehatan + kesDelta),
    integritas: clamp100(state.stats.integritas + intDelta),
    popularitas: clamp100(state.stats.popularitas + popDelta),
    jaringan: clamp100(state.stats.jaringan + jarDelta),
  };

  const metricMet = isPromiseMetricMet(target, nextEco, nextApproval, nextBudget, nextStats.integritas, nextTrust);
  const isCompleted = nextSteps >= spec.requiredSteps || metricMet;

  if (isCompleted) {
    nextTrust = clamp100(nextTrust + 5);
    nextApproval = clamp100(nextApproval + 4);
    nextStats = {
      ...nextStats,
      popularitas: clamp100(nextStats.popularitas + 3),
      integritas: clamp100(nextStats.integritas + 2),
    };
  }

  const nextPromises: CampaignPromise[] = list.map((p) =>
    p.id === promiseId
      ? {
          ...p,
          executedSteps: nextSteps,
          requiredSteps: spec.requiredSteps,
          progress: isCompleted ? 100 : rawProgress,
          lastExecutedYear: state.year,
          status: isCompleted ? ('selesai' as const) : ('berjalan' as const),
          evaluatedYear: isCompleted ? state.year : p.evaluatedYear,
        }
      : p,
  );

  const nextUsed = used + 1;
  const summary = isCompleted
    ? `Janji tuntas: ${target.title}! (Bonus Kepercayaan +5 · Publik +4 · Populer +3)`
    : `${target.title} dijalankan (${nextSteps}/${spec.requiredSteps} · ${rawProgress}%).`;

  const nextGov: GovernanceMeta = {
    ...gov,
    trust: nextTrust,
    programActionsUsed: nextUsed,
    programActionsYear: state.year,
    completedPrograms: [
      { year: state.year, id: `promise_${target.id}_${nextSteps}`, title: `Janji: ${target.title}`, roleKey: 'Janji Kampanye' },
      ...(gov.completedPrograms ?? []),
    ].slice(0, 40),
  };

  return {
    summary,
    completed: isCompleted,
    state: {
      ...state,
      cash: state.cash - spec.cost,
      budget: nextBudget,
      publicApproval: nextApproval,
      modalEkonomi: nextEco,
      ottRisk: clamp100(state.ottRisk + ottDelta),
      stats: nextStats,
      worldMeta: {
        ...state.worldMeta!,
        campaignPromises: nextPromises,
        governance: nextGov,
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'milestone' as const },
      ].slice(-100),
    },
  };
}

export function clearSanctionBanner(state: GameState): GameState {
  const gov = ensureGovernanceMeta(state);
  return patchGovernance(state, { ...gov, lastSanctionMessage: null });
}

export function applyAnnualTrustAndSanction(
  state: GameState,
  nextYear: number,
  nextAge: number,
): GameState {
  const lvl = state.career.politicalLevel;
  if (lvl < 1) return state;

  const cfg = getTierConfig(lvl);
  const raw = state.worldMeta?.governance;
  const currentTrust =
    typeof raw?.trust === 'number' && !Number.isNaN(raw.trust)
      ? clamp100(Math.round(raw.trust))
      : TRUST_DEFAULT;
  const prevDelay = typeof raw?.promotionDelayYears === 'number' ? Math.max(0, raw.promotionDelayYears) : 0;
  const decrementedDelay = Math.max(0, prevDelay - 1);

  // Use previous year's usage before annual reset (programActionsUsed was tracked for state.year)
  const usedLastYear = raw?.programActionsUsed ?? 0;

  let drift = 0;
  if (state.publicApproval < 40) drift -= 5;
  else if (state.publicApproval < 55) drift -= 2;
  else if (state.publicApproval >= 70) drift += 2;
  if (state.ottRisk > 55) drift -= 5;
  else if (state.ottRisk > 40) drift -= 2;
  if (usedLastYear === 0) drift -= 4;

  let nextTrust = clamp100(currentTrust + drift);
  let nextCareer = { ...state.career };
  let nextGov: GovernanceMeta = {
    ...(raw ?? {}),
    trust: nextTrust,
    promotionDelayYears: decrementedDelay,
  };
  let nextLogs = state.log;

  if (nextTrust < TRUST_SANCTION_THRESHOLD) {
    if (cfg.sanctionType === 'delay_promotion') {
      nextGov = {
        ...nextGov,
        promotionDelayYears: 1,
        trust: 40, // beri kesempatan memperbaiki diri tahun berikutnya
        lastSanctionMessage: `${cfg.evaluator}: ${cfg.sanctionSummary}`,
        lastSanctionYear: nextYear,
      };
      nextLogs = [
        ...nextLogs,
        {
          year: nextYear,
          age: nextAge,
          text: `SANKSI [${cfg.title}] — ${cfg.sanctionSummary}`,
          type: 'bad' as const,
        },
      ];
    } else {
      const targetLevel =
        cfg.sanctionType === 'demote_kader'
          ? 1
          : cfg.sanctionType === 'impeach'
            ? 1
            : state.career.partyId
              ? cfg.demoteToLevel
              : 1;
      const ladder = POLITICAL_LADDER[targetLevel] ?? POLITICAL_LADDER[1];
      const nextPartyRank = targetLevel <= 1 ? 'kader' : state.career.partyRank;

      nextCareer = {
        ...nextCareer,
        politicalLevel: targetLevel,
        politicalTitle: ladder.titleId,
        politicalSalary: ladder.salary,
        ministerialTitle: null,
        recommendedForOfficeLevel: null,
        partyRank: nextPartyRank,
      };
      nextGov = {
        ...nextGov,
        trust: TRUST_DEFAULT, // reset ke 60 pada jabatan baru setelah sanksi
        deputy: null,
        lastSanctionMessage: `${cfg.evaluator} menjatuhkan sanksi (${cfg.sanctionLabel}): ${cfg.sanctionSummary} Karier berlanjut sebagai ${ladder.titleId}.`,
        lastSanctionYear: nextYear,
      };
      nextLogs = [
        ...nextLogs,
        {
          year: nextYear,
          age: nextAge,
          text: `SANKSI [${cfg.title}] oleh ${cfg.evaluator}: ${cfg.sanctionLabel}! Karier tetap berlanjut sebagai ${ladder.titleId}.`,
          type: 'bad' as const,
        },
      ];
    }
  } else if (nextTrust < 40) {
    nextLogs = [
      ...nextLogs,
      {
        year: nextYear,
        age: nextAge,
        text: `Peringatan Kepercayaan (${nextTrust}/100): ${cfg.evaluator} menyoroti kinerjamu. Di bawah 25 akan terkena sanksi: ${cfg.sanctionLabel}.`,
        type: 'warn' as const,
      },
    ];
  }

  return {
    ...state,
    career: nextCareer,
    worldMeta: {
      ...state.worldMeta!,
      governance: nextGov,
    },
    log: nextLogs.slice(-100),
  };
}

export function executeLegislativeAction(
  state: GameState,
  actionId: string,
): { state: GameState; error?: string; summary?: string } {
  const roleKey = getPlayerRoleGovernanceKey(state);
  if (
    !roleKey ||
    (roleKey !== 'dprd_kab' && roleKey !== 'dprd_prov' && roleKey !== 'dpr_ri' && roleKey !== 'dpd_ri')
  ) {
    return { state, error: 'Aksi komisi hanya tersedia untuk anggota legislatif.' };
  }

  const gov = ensureGovernanceMeta(state);
  const used = gov.commissionActionsUsed ?? 0;
  if (used >= MAX_COMMISSION_ACTIONS_PER_YEAR) {
    return {
      state,
      error: `Kuota ${MAX_COMMISSION_ACTIONS_PER_YEAR} sidang/kegiatan komisi tahun ${state.year} sudah dipakai.`,
    };
  }

  const action = LEGISLATIVE_ACTIONS[roleKey].find((a) => a.id === actionId);
  if (!action) return { state, error: 'Kegiatan komisi tidak ditemukan.' };
  const commission = getActiveCommission(state, roleKey);
  const commLabel = commission ? `${commission.code} (${commission.name})` : 'Komisi';

  const summary = `[${commLabel}] ${action.title}. (${action.effectHint})`;
  const nextGov: GovernanceMeta = {
    ...gov,
    commissionActionsUsed: used + 1,
    commissionActionsYear: state.year,
    completedPrograms: [
      { year: state.year, id: action.id, title: `${commission?.code ?? 'Komisi'}: ${action.title}`, roleKey },
      ...(gov.completedPrograms ?? []),
    ].slice(0, 30),
  };

  return {
    summary,
    state: {
      ...patchGovernance(state, nextGov),
      publicApproval: clamp100(state.publicApproval + action.approvalDelta),
      modalEkonomi: clamp100(state.modalEkonomi + action.ecoDelta),
      stats: {
        ...state.stats,
        popularitas: clamp100(state.stats.popularitas + action.popularitasDelta),
        jaringan: clamp100(state.stats.jaringan + action.jaringanDelta),
        integritas: clamp100(state.stats.integritas + action.integritasDelta),
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'good' },
      ],
    },
  };
}

export function attendInternationalSummit(
  state: GameState,
  summitId: string,
  agendaId?: string,
): { state: GameState; error?: string; summary?: string } {
  if (state.career.politicalLevel < 9) {
    return { state, error: 'Forum KTT internasional hanya bisa dihadiri saat menjabat Presiden RI.' };
  }

  const gov = ensureGovernanceMeta(state);
  const used = gov.diplomacyActionsUsed ?? 0;
  if (used >= MAX_DIPLOMACY_ACTIONS_PER_YEAR) {
    return {
      state,
      error: `Kuota ${MAX_DIPLOMACY_ACTIONS_PER_YEAR} agenda diplomasi tahun ${state.year} sudah terpakai.`,
    };
  }

  const summit = INTERNATIONAL_SUMMITS.find((s) => s.id === summitId);
  if (!summit) return { state, error: 'Forum KTT tidak ditemukan.' };

  const agenda = agendaId ? summit.agendas.find((a) => a.id === agendaId) : undefined;
  const boostedCountries = agenda ? agenda.boostedCountries : summit.boostedCountries;
  const relationBoost = agenda ? agenda.relationBoost : summit.relationBoost;
  const approvalDelta = agenda ? agenda.approvalDelta : summit.approvalDelta;
  const popularitasDelta = agenda ? agenda.popularitasDelta : summit.popularitasDelta;
  const ecoDelta = agenda ? agenda.ecoDelta : summit.ecoDelta;
  const jaringanDelta = agenda ? agenda.jaringanDelta : summit.jaringanDelta;
  const integritasDelta = agenda ? agenda.integritasDelta : 0;

  if (!agenda) {
    const alreadyAttended = (gov.attendedSummits ?? []).some(
      (a) => a.year === state.year && a.summitId === summitId,
    );
    if (alreadyAttended) {
      return { state, error: `Anda sudah menghadiri ${summit.name} pada tahun ${state.year}.` };
    }
  } else {
    const alreadyDiscussed = (gov.attendedSummits ?? []).some(
      (a) => a.year === state.year && a.summitId === summitId && a.topicTitle === agenda.title,
    );
    if (alreadyDiscussed) {
      return { state, error: `Agenda "${agenda.title}" sudah dibahas pada ${summit.name} tahun ${state.year}.` };
    }
  }

  const nextRelations = { ...(gov.diplomacyRelations ?? getDefaultBilateralRelations()) };
  for (const cid of boostedCountries) {
    nextRelations[cid] = clamp100((nextRelations[cid] ?? 70) + relationBoost);
  }

  const outcomeSummary = agenda ? agenda.declarationPoint : summit.summary;
  const summary = agenda
    ? `${summit.shortName} · ${agenda.title}: ${agenda.declarationPoint} (${agenda.effectHint})`
    : `Menghadiri ${summit.name} (${summit.focus}). (${summit.effectHint})`;

  const nextGov: GovernanceMeta = {
    ...gov,
    diplomacyActionsUsed: used + 1,
    diplomacyActionsYear: state.year,
    diplomacyRelations: nextRelations,
    attendedSummits: [
      {
        year: state.year,
        summitId: summit.id,
        title: summit.name,
        track: agenda?.track ?? 'umum',
        topicTitle: agenda?.title ?? summit.focus,
        outcomeSummary,
        partnerCountryIds: boostedCountries,
      },
      ...(gov.attendedSummits ?? []),
    ].slice(0, 30),
  };

  return {
    summary,
    state: {
      ...patchGovernance(state, nextGov),
      publicApproval: clamp100(state.publicApproval + approvalDelta),
      modalEkonomi: clamp100(state.modalEkonomi + ecoDelta),
      stats: {
        ...state.stats,
        popularitas: clamp100(state.stats.popularitas + popularitasDelta),
        jaringan: clamp100(state.stats.jaringan + jaringanDelta),
        integritas: clamp100(state.stats.integritas + integritasDelta),
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'milestone' },
      ],
    },
  };
}

export interface CustomSummitDiscussionResult {
  title: string;
  diplomaticResponse: string;
  declarationPoint: string;
  tone: 'sepakat' | 'hati_hati' | 'tegang';
  partnerIds: string[];
  relationDelta: number;
  approvalDelta: number;
  popularitasDelta: number;
  ecoDelta: number;
  jaringanDelta: number;
  integritasDelta: number;
}

export function applyCustomSummitDiscussion(
  state: GameState,
  summitId: string,
  result: CustomSummitDiscussionResult,
): { state: GameState; error?: string; summary?: string } {
  if (state.career.politicalLevel < 9) {
    return { state, error: 'Forum KTT internasional hanya bisa dihadiri saat menjabat Presiden RI.' };
  }
  const gov = ensureGovernanceMeta(state);
  const used = gov.diplomacyActionsUsed ?? 0;
  if (used >= MAX_DIPLOMACY_ACTIONS_PER_YEAR) {
    return {
      state,
      error: `Kuota ${MAX_DIPLOMACY_ACTIONS_PER_YEAR} agenda diplomasi tahun ${state.year} sudah terpakai.`,
    };
  }
  const summit = INTERNATIONAL_SUMMITS.find((s) => s.id === summitId);
  if (!summit) return { state, error: 'Forum KTT tidak ditemukan.' };

  const relDelta = Math.max(-6, Math.min(12, Math.round(result.relationDelta)));
  const approvalDelta = Math.max(-4, Math.min(7, Math.round(result.approvalDelta)));
  const popDelta = Math.max(-4, Math.min(7, Math.round(result.popularitasDelta)));
  const ecoDelta = Math.max(-4, Math.min(7, Math.round(result.ecoDelta)));
  const jarDelta = Math.max(-4, Math.min(7, Math.round(result.jaringanDelta)));
  const intDelta = Math.max(-4, Math.min(5, Math.round(result.integritasDelta)));

  const nextRelations = { ...(gov.diplomacyRelations ?? getDefaultBilateralRelations()) };
  const affectedIds = result.partnerIds.length > 0 ? result.partnerIds : summit.boostedCountries;
  for (const cid of affectedIds) {
    nextRelations[cid] = clamp100((nextRelations[cid] ?? 70) + relDelta);
  }

  const fmt = (n: number, label: string) => (n === 0 ? null : `${label} ${n > 0 ? '+' : ''}${n}`);
  const hints = [
    fmt(ecoDelta, 'Modal Ekon.'),
    fmt(jarDelta, 'Jaringan'),
    fmt(approvalDelta, 'Kepuasan'),
    fmt(intDelta, 'Integritas'),
    fmt(relDelta, 'Hub. Mitra'),
  ]
    .filter(Boolean)
    .join(' · ');

  const summary = `${summit.shortName} · ${result.title}: ${result.declarationPoint}${hints ? ` (${hints})` : ''}`;
  const nextGov: GovernanceMeta = {
    ...gov,
    diplomacyActionsUsed: used + 1,
    diplomacyActionsYear: state.year,
    diplomacyRelations: nextRelations,
    attendedSummits: [
      {
        year: state.year,
        summitId: summit.id,
        title: summit.name,
        track: 'bebas' as const,
        topicTitle: result.title,
        outcomeSummary: result.declarationPoint,
        partnerCountryIds: affectedIds,
      },
      ...(gov.attendedSummits ?? []),
    ].slice(0, 30),
  };

  return {
    summary,
    state: {
      ...patchGovernance(state, nextGov),
      publicApproval: clamp100(state.publicApproval + approvalDelta),
      modalEkonomi: clamp100(state.modalEkonomi + ecoDelta),
      stats: {
        ...state.stats,
        popularitas: clamp100(state.stats.popularitas + popDelta),
        jaringan: clamp100(state.stats.jaringan + jarDelta),
        integritas: clamp100(state.stats.integritas + intDelta),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: summary,
          type: result.tone === 'tegang' ? 'warn' : 'milestone',
        },
      ],
    },
  };
}

export function performBilateralAction(
  state: GameState,
  countryId: string,
  actionId: 'kunjungan' | 'dagang' | 'pendidikan' | 'kemanusiaan',
): { state: GameState; error?: string; summary?: string } {
  if (state.career.politicalLevel < 9) {
    return { state, error: 'Diplomasi bilateral kepala negara hanya tersedia untuk Presiden RI.' };
  }

  const gov = ensureGovernanceMeta(state);
  const used = gov.diplomacyActionsUsed ?? 0;
  if (used >= MAX_DIPLOMACY_ACTIONS_PER_YEAR) {
    return {
      state,
      error: `Kuota ${MAX_DIPLOMACY_ACTIONS_PER_YEAR} agenda diplomasi tahun ${state.year} sudah terpakai.`,
    };
  }

  const country = BILATERAL_COUNTRIES.find((c) => c.id === countryId);
  const action = BILATERAL_ACTIONS.find((a) => a.id === actionId);
  if (!country || !action) return { state, error: 'Negara atau aksi diplomasi tidak ditemukan.' };

  const prevScore = gov.diplomacyRelations?.[country.id] ?? country.baseRelation;
  const nextScore = clamp100(prevScore + action.relationDelta);
  const nextRelations = {
    ...(gov.diplomacyRelations ?? getDefaultBilateralRelations()),
    [country.id]: nextScore,
  };

  const summary = `${action.title} dengan ${country.name} (Hubungan ${prevScore} → ${nextScore}).`;
  const nextGov: GovernanceMeta = {
    ...gov,
    diplomacyActionsUsed: used + 1,
    diplomacyActionsYear: state.year,
    diplomacyRelations: nextRelations,
  };

  return {
    summary,
    state: {
      ...patchGovernance(state, nextGov),
      publicApproval: clamp100(state.publicApproval + action.approvalDelta),
      modalEkonomi: clamp100(state.modalEkonomi + action.ecoDelta),
      stats: {
        ...state.stats,
        popularitas: clamp100(state.stats.popularitas + action.popularitasDelta),
        jaringan: clamp100(state.stats.jaringan + action.jaringanDelta),
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'good' },
      ],
    },
  };
}

// ==========================================
// Citizen Interactions & Deputy Appointment
// ==========================================
export interface CitizenActionDef {
  id: 'blusukan' | 'dialog_warga' | 'bantuan_langsung' | 'serap_keluhan';
  title: string;
  cost: number; // Rp jt
  effectHint: string;
  approvalDelta: number;
  popularitasDelta: number;
  integritasDelta: number;
  jaringanDelta: number;
  karismaDelta: number;
  ottRiskDelta: number;
}

export const CITIZEN_ACTIONS: CitizenActionDef[] = [
  {
    id: 'blusukan',
    title: 'Blusukan Pasar & Kampung',
    cost: 0,
    effectHint: 'Publik +5 · Populer +3 · Integritas +1',
    approvalDelta: 5,
    popularitasDelta: 3,
    integritasDelta: 1,
    jaringanDelta: 0,
    karismaDelta: 0,
    ottRiskDelta: 0,
  },
  {
    id: 'dialog_warga',
    title: 'Dialog Terbuka / Pendopo',
    cost: 5,
    effectHint: 'Publik +7 · Jaringan +2 · Karisma +1',
    approvalDelta: 7,
    popularitasDelta: 2,
    integritasDelta: 0,
    jaringanDelta: 2,
    karismaDelta: 1,
    ottRiskDelta: 0,
  },
  {
    id: 'bantuan_langsung',
    title: 'Santunan & Paket Sembako',
    cost: 15,
    effectHint: 'Publik +10 · Populer +5 · Integritas +1',
    approvalDelta: 10,
    popularitasDelta: 5,
    integritasDelta: 1,
    jaringanDelta: 0,
    karismaDelta: 0,
    ottRiskDelta: 0,
  },
  {
    id: 'serap_keluhan',
    title: 'Tindak Lanjut Laporan Warga',
    cost: 0,
    effectHint: 'Publik +4 · Integritas +3 · OTT -2',
    approvalDelta: 4,
    popularitasDelta: 1,
    integritasDelta: 3,
    jaringanDelta: 0,
    karismaDelta: 0,
    ottRiskDelta: -2,
  },
];

export function executeCitizenAction(
  state: GameState,
  actionId: CitizenActionDef['id'],
): { state: GameState; error?: string; summary?: string } {
  if (state.career.politicalLevel < 1) {
    return { state, error: 'Interaksi dengan warga terbuka mulai jenjang Kader Partai.' };
  }
  const gov = ensureGovernanceMeta(state);
  const used = gov.citizenActionsUsed ?? 0;
  if (used >= MAX_CITIZEN_ACTIONS_PER_YEAR) {
    return {
      state,
      error: `Kuota ${MAX_CITIZEN_ACTIONS_PER_YEAR} interaksi warga tahun ${state.year} sudah habis. Lanjut +1 thn dulu.`,
    };
  }
  const action = CITIZEN_ACTIONS.find((a) => a.id === actionId);
  if (!action) return { state, error: 'Kegiatan warga tidak ditemukan.' };
  if (state.cash < action.cost) {
    return { state, error: `Kas pribadi tidak cukup (butuh Rp ${action.cost} juta).` };
  }

  const nextUsed = used + 1;
  const rem = Math.max(0, MAX_CITIZEN_ACTIONS_PER_YEAR - nextUsed);
  const trustGain = actionId === 'bantuan_langsung' ? 4 : actionId === 'dialog_warga' ? 3 : 2;
  const summary = `${action.title}: ${action.effectHint} · Kepercayaan +${trustGain} (sisa ${rem}/${MAX_CITIZEN_ACTIONS_PER_YEAR} kali tahun ini).`;
  const nextGov: GovernanceMeta = {
    ...gov,
    trust: clamp100((gov.trust ?? TRUST_DEFAULT) + trustGain),
    citizenActionsUsed: nextUsed,
    citizenActionsYear: state.year,
  };

  return {
    summary,
    state: {
      ...patchGovernance(state, nextGov),
      cash: state.cash - action.cost,
      publicApproval: clamp100(state.publicApproval + action.approvalDelta),
      ottRisk: clamp100(state.ottRisk + action.ottRiskDelta),
      stats: {
        ...state.stats,
        popularitas: clamp100(state.stats.popularitas + action.popularitasDelta),
        integritas: clamp100(state.stats.integritas + action.integritasDelta),
        jaringan: clamp100(state.stats.jaringan + action.jaringanDelta),
        karisma: clamp100(state.stats.karisma + action.karismaDelta),
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'good' as const },
      ].slice(-100),
    },
  };
}

export function getDeputyTitleForRole(roleKey: RoleGovernanceKey): string {
  switch (roleKey) {
    case 'presiden':
      return 'Wakil Presiden RI';
    case 'menteri':
      return 'Wakil Menteri';
    case 'gubernur':
      return 'Wakil Gubernur';
    case 'walikota':
      return 'Wakil Wali Kota';
    case 'bupati':
      return 'Wakil Bupati';
    default:
      return 'Staf Ahli / Tenaga Ahli';
  }
}

export function getDeputyTitleForLevel(level: number, regencyName: string): string {
  if (level >= 9) return 'Wakil Presiden RI';
  if (level === 8) return 'Wakil Menteri';
  if (level === 6) return 'Wakil Gubernur';
  if (level === 4) {
    return regencyName.trim().toLowerCase().startsWith('kota') ? 'Wakil Wali Kota' : 'Wakil Bupati';
  }
  if (level === 3 || level === 5 || level === 7) return 'Staf Ahli / Tenaga Ahli';
  if (level === 2) return 'Wakil Ketua DPC';
  return 'Koordinator Relawan';
}

export interface DeputyCandidate {
  id: string;
  name: string;
  source: AppointedDeputy['source'];
  relationLabel: string;
  effectHint: string;
  gender: Gender;
  age: number;
  specialty: StaffSpecialty;
  specialtyLabel: string;
  rivalId?: string;
}

const SPECIALTY_LABEL: Record<StaffSpecialty, string> = {
  administrasi: 'Birokrasi & Admin',
  hukum: 'Hukum & Audit',
  keuangan: 'Keuangan & APBN',
  teknis: 'Teknis & Lapangan',
  keamanan: 'Keamanan & Protokol',
  komunikasi: 'Komunikasi & Media',
  politik: 'Politik & Koalisi',
};

function inferSpecialtyFromText(text: string, fallback: StaffSpecialty): StaffSpecialty {
  const k = text.toLowerCase();
  if (k.includes('hukum') || k.includes('jaksa') || k.includes('advokat') || k.includes('audit') || k.includes('notaris')) return 'hukum';
  if (k.includes('bank') || k.includes('akuntan') || k.includes('ekonom') || k.includes('pajak') || k.includes('dagang') || k.includes('usaha')) return 'keuangan';
  if (k.includes('tni') || k.includes('polri') || k.includes('tentara') || k.includes('polisi') || k.includes('keamanan')) return 'keamanan';
  if (k.includes('insinyur') || k.includes('dokter') || k.includes('teknik') || k.includes('it') || k.includes('guru') || k.includes('dosen')) return 'teknis';
  if (k.includes('wartawan') || k.includes('media') || k.includes('humas') || k.includes('kreator')) return 'komunikasi';
  if (k.includes('pns') || k.includes('asn') || k.includes('sekretaris') || k.includes('admin')) return 'administrasi';
  return fallback;
}

function inferGenderFromFamily(rel: 'Ayah' | 'Ibu' | 'Saudara', name: string): Gender {
  if (rel === 'Ayah') return 'male';
  if (rel === 'Ibu') return 'female';
  const low = name.toLowerCase();
  if (/(putri|sari|wati|dewi|ayu|rani|ratna|nina|intan|lestari|nadia|siti|dina|maya|kartika|rizka|indah|melati)/.test(low)) {
    return 'female';
  }
  return 'male';
}

export function evaluateCandidateFit(
  cand: Pick<DeputyCandidate, 'specialty' | 'source'>,
  preferredSpecialties: StaffSpecialty[],
): { rank: number; label: 'Sangat Cocok' | 'Cocok' | 'Keluarga' | 'Kurang Pas'; tone: 'best' | 'good' | 'family' | 'warn' } {
  const isFamily =
    cand.source === 'anak' ||
    cand.source === 'pasangan' ||
    cand.source === 'saudara' ||
    cand.source === 'orang_tua';
  if (preferredSpecialties.includes(cand.specialty)) {
    return { rank: isFamily ? 1 : 0, label: 'Sangat Cocok', tone: 'best' };
  }
  if (isFamily) {
    return { rank: 2, label: 'Keluarga', tone: 'family' };
  }
  if (cand.source === 'kader' || cand.source === 'rival') {
    return { rank: 2, label: 'Cocok', tone: 'good' };
  }
  return { rank: 3, label: 'Kurang Pas', tone: 'warn' };
}

const CURATED_CADRE_DEPUTIES: {
  id: string;
  name: string;
  gender: Gender;
  age: number;
  roleLabel: string;
  specialty: StaffSpecialty;
}[] = [
  { id: 'kader_hendra', name: 'Dr. Hendra Wijaya', gender: 'male', age: 59, roleLabel: 'Birokrat Senior / Eks Sekjen', specialty: 'administrasi' },
  { id: 'kader_ratna', name: 'Ir. Ratna Kartika', gender: 'female', age: 36, roleLabel: 'Teknokrat Infrastruktur', specialty: 'teknis' },
  { id: 'kader_dimas', name: 'Dimas Prakoso, S.E., Ak.', gender: 'male', age: 44, roleLabel: 'Auditor & Ekonom Fiskal', specialty: 'keuangan' },
  { id: 'kader_shinta', name: 'Shinta Permata, S.H., M.H.', gender: 'female', age: 48, roleLabel: 'Pakar Hukum & Pengawasan', specialty: 'hukum' },
  { id: 'kader_arif', name: 'Kol. (Purn) Arif Nugroho', gender: 'male', age: 64, roleLabel: 'Purnawirawan & Protokol', specialty: 'keamanan' },
  { id: 'kader_bagus', name: 'Bagus Santoso, M.Si.', gender: 'male', age: 32, roleLabel: 'Strategi & Komunikasi Publik', specialty: 'komunikasi' },
];

export function getDeputyCandidates(state: GameState): DeputyCandidate[] {
  const list: DeputyCandidate[] = [];

  // 1. Anak kandung (usia ≥18)
  for (const child of state.family.children) {
    if (child.age >= 18) {
      const childBg = [child.schoolStatus, child.notableEvent].filter(Boolean).join(' · ');
      const spec = inferSpecialtyFromText(childBg, 'politik');
      list.push({
        id: `anak_${child.id}`,
        name: child.name,
        source: 'anak',
        relationLabel: 'Anak Kandung · Keluarga',
        effectHint: 'Jaringan +5 · Karisma +2 · OTT +6',
        gender: child.gender,
        age: child.age,
        specialty: spec,
        specialtyLabel: child.schoolStatus || SPECIALTY_LABEL[spec],
      });
    }
  }

  // 2. Pasangan hidup
  if (state.family.spouse) {
    const sp = state.family.spouse;
    const spec = inferSpecialtyFromText(sp.roleLabel || '', 'komunikasi');
    list.push({
      id: `pasangan_${sp.id}`,
      name: sp.name,
      source: 'pasangan',
      relationLabel: 'Pasangan · Keluarga',
      effectHint: 'Jaringan +4 · Karisma +2 · OTT +4',
      gender: state.gender === 'male' ? 'female' : 'male',
      age: sp.age,
      specialty: spec,
      specialtyLabel: sp.roleLabel || SPECIALTY_LABEL[spec],
    });
  }

  // 3. Orang tua & Kakak/Adik/Saudara (hidup & dewasa)
  state.family.parentsAndSiblings.forEach((fm, idx) => {
    if (!fm.alive || fm.age < 18) return;
    const isParent = fm.relation === 'Ayah' || fm.relation === 'Ibu';
    const relWord = isParent
      ? fm.relation
      : fm.age > state.age
        ? 'Kakak'
        : fm.age < state.age
          ? 'Adik'
          : 'Saudara';
    const spec = inferSpecialtyFromText(fm.note || '', isParent ? 'administrasi' : 'komunikasi');
    list.push({
      id: `${isParent ? 'ortu' : 'sdr'}_${idx}_${fm.name.replace(/\s+/g, '_').toLowerCase()}`,
      name: fm.name,
      source: isParent ? 'orang_tua' : 'saudara',
      relationLabel: `${relWord} · Keluarga`,
      effectHint: isParent
        ? 'Kepercayaan +2 · Jaringan +3 · OTT +3'
        : 'Jaringan +3 · Loyalitas tinggi · OTT +4',
      gender: inferGenderFromFamily(fm.relation, fm.name),
      age: fm.age,
      specialty: spec,
      specialtyLabel: fm.note || SPECIALTY_LABEL[spec],
    });
  });

  // 4. Tokoh politik / rival
  const rivals = state.worldMeta?.rivals ?? [];
  for (const riv of rivals.slice(0, 4)) {
    list.push({
      id: `rival_${riv.id}`,
      name: riv.name,
      source: 'rival',
      relationLabel: 'Tokoh Politik / Rival',
      effectHint: 'Jaringan +6 · Publik +4 · Hub. rival +20',
      gender: riv.gender,
      age: getFigureDisplayAge(riv.name, state.year, state.worldMeta?.presidency?.politicians),
      specialty: 'politik',
      specialtyLabel: SPECIALTY_LABEL.politik,
      rivalId: riv.id,
    });
  }

  // 5. Kader & Profesional Spesialis (campur muda, matang, tua & ikut menua)
  const yearsPassed = Math.max(0, state.year - 2026);
  for (const c of CURATED_CADRE_DEPUTIES) {
    list.push({
      id: c.id,
      name: c.name,
      source: 'kader',
      relationLabel: c.roleLabel,
      effectHint: 'Integritas +3 · Publik +3 · OTT -2',
      gender: c.gender,
      age: Math.min(82, c.age + yearsPassed),
      specialty: c.specialty,
      specialtyLabel: SPECIALTY_LABEL[c.specialty],
    });
  }

  return list;
}

export function appointDeputy(
  state: GameState,
  candidateId: string,
): { state: GameState; error?: string; summary?: string } {
  if (state.career.politicalLevel < 1) {
    return { state, error: 'Penunjukan wakil atau koordinator tim terbuka mulai jenjang Kader Partai.' };
  }
  const cand = getDeputyCandidates(state).find((c) => c.id === candidateId);
  if (!cand) return { state, error: 'Kandidat wakil tidak ditemukan.' };

  const alreadyUsed = getAssignedCandidateIds(state, { type: 'deputy' });
  if (alreadyUsed.has(cand.id)) {
    return { state, error: `${cand.name} sudah menjabat posisi lain di tim Anda.` };
  }

  const title = getDeputyTitleForLevel(state.career.politicalLevel, state.regencyName);
  const gov = ensureGovernanceMeta(state);
  const nextDeputy: AppointedDeputy = {
    id: cand.id,
    name: cand.name,
    source: cand.source,
    title,
    relationLabel: cand.relationLabel,
    appointedYear: state.year,
    gender: cand.gender,
    age: cand.age,
  };

  const isFamily = isFamilyDeputySource(cand.source);
  const fit = evaluateCandidateFit(cand, getDeputyPreferredSpecialties(state.career.politicalLevel));
  const familyQualified = isFamily && fit.tone === 'best';

  let approvalDelta = 0;
  let ottDelta = 0;
  let netDelta = 0;
  let karismaDelta = 0;
  let integritasDelta = 0;
  let popDelta = 0;

  if (familyQualified) {
    netDelta = 4;
    karismaDelta = 2;
    popDelta = 1;
    approvalDelta = 0;
    integritasDelta = 0;
    ottDelta = 2;
  } else if (cand.source === 'anak') {
    netDelta = 5;
    karismaDelta = 2;
    popDelta = 1;
    approvalDelta = -2;
    integritasDelta = -2;
    ottDelta = 5;
  } else if (isFamily) {
    netDelta = 4;
    karismaDelta = 2;
    approvalDelta = -1;
    integritasDelta = -1;
    ottDelta = cand.source === 'orang_tua' ? 3 : 4;
  } else if (cand.source === 'rival') {
    netDelta = 6;
    approvalDelta = 4;
    popDelta = 2;
  } else {
    integritasDelta = 3;
    approvalDelta = 3;
    netDelta = 3;
    ottDelta = -2;
  }

  const nextRivals = cand.rivalId
    ? (state.worldMeta?.rivals ?? []).map((r) =>
        r.id === cand.rivalId
          ? {
              ...r,
              relation: Math.max(-100, Math.min(100, r.relation + 20)),
              memories: [`Tahun ${state.year}: Diangkat menjadi ${title}.`, ...r.memories].slice(0, 5),
            }
          : r,
      )
    : state.worldMeta?.rivals;

  const fitNote = familyQualified
    ? ' · Cocok (sorotan dinasti ringan)'
    : isFamily
      ? ' · Isu dinasti'
      : '';
  const summary = `Mengangkat ${cand.name} (${cand.relationLabel}) sebagai ${title}${fitNote}.`;
  const nextGov: GovernanceMeta = {
    ...gov,
    deputy: nextDeputy,
  };

  return {
    summary,
    state: {
      ...state,
      worldMeta: {
        ...state.worldMeta!,
        rivals: nextRivals ?? [],
        governance: nextGov,
      },
      publicApproval: clamp100(state.publicApproval + approvalDelta),
      ottRisk: clamp100(state.ottRisk + ottDelta),
      stats: {
        ...state.stats,
        jaringan: clamp100(state.stats.jaringan + netDelta),
        karisma: clamp100(state.stats.karisma + karismaDelta),
        integritas: clamp100(state.stats.integritas + integritasDelta),
        popularitas: clamp100(state.stats.popularitas + popDelta),
      },
      log: [
        ...state.log,
        {
          year: state.year,
          age: state.age,
          text: summary,
          type: (isFamily && !familyQualified ? 'warn' : 'milestone') as 'warn' | 'milestone',
        },
      ].slice(-80),
    },
  };
}

export function dismissDeputy(state: GameState): { state: GameState; error?: string; summary?: string } {
  const gov = ensureGovernanceMeta(state);
  if (!gov.deputy) return { state, error: 'Belum ada wakil yang sedang menjabat.' };
  const old = gov.deputy;
  const summary = `Memberhentikan ${old.name} dari posisi ${old.title}.`;
  return {
    summary,
    state: {
      ...patchGovernance(state, { ...gov, deputy: null }),
      publicApproval: clamp100(state.publicApproval - 2),
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'warn' as const },
      ].slice(-80),
    },
  };
}
