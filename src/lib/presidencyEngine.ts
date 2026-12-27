import {
  CABINET_SIZE_PRESETS,
  CabinetGroup,
  CabinetMember,
  DEFAULT_INDONESIA_CABINET_NAME,
  FUTURE_CADRE_POOL,
  INDONESIA_PRESIDENTS,
  KABINET_MERAH_PUTIH,
  MINISTRY_MERGE_RECOMMENDATIONS,
  PRESIDENTIAL_CONTENDER_POOL,
} from '../data/indonesiaArchive';
import {
  CabinetPresetId,
  DynamicPresidentRecord,
  GameState,
  Gender,
  PoliticianLifeState,
  PresidencyMeta,
} from '../types/game';

function pickOne<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export interface CabinetSlotDef {
  id: string;
  role: string;
  group: CabinetGroup;
  mergedFrom?: string;
}

export interface CabinetCandidate {
  id: string;
  name: string;
  gender: Gender;
  partyId: string;
  partyLabel: string;
  role: string;
  specialty?: CabinetGroup;
  isTechnocrat: boolean;
  birthYear: number;
}

export interface CabinetEvaluation {
  totalSeats: number;
  menkoCount: number;
  ministryCount: number;
  agencyCount: number;
  mergedSectorCount: number;
  savedSeats: number;
  technocratPct: number;
  partiesRepresented: number;
  efficiencyScore: number;
  budgetLevel: 'Hemat' | 'Seimbang' | 'Tinggi';
  duplicateNames: string[];
}

export function getDefaultMergedSectors(preset: CabinetPresetId): Record<string, boolean> {
  const result: Record<string, boolean> = {};
  for (const rec of MINISTRY_MERGE_RECOMMENDATIONS) {
    result[rec.id] = rec.defaultMerged[preset];
  }
  return result;
}

export function buildCabinetSlots(
  preset: CabinetPresetId = 'ramping',
  mergedOverrides?: Record<string, boolean>,
): CabinetSlotDef[] {
  const presetInfo = CABINET_SIZE_PRESETS.find((p) => p.id === preset) ?? CABINET_SIZE_PRESETS[0];
  const mergedMap = {
    ...getDefaultMergedSectors(preset),
    ...(mergedOverrides ?? {}),
  };

  const slots: CabinetSlotDef[] = [
    // Core 4 Kemenko
    { id: 'menko_polkam', role: 'Menko Politik & Keamanan', group: 'menko' },
    { id: 'menko_ekon', role: 'Menko Perekonomian', group: 'menko' },
    { id: 'menko_pmk', role: 'Menko Pembangunan Manusia & Kebudayaan', group: 'menko' },
    { id: 'menko_infra', role: 'Menko Infrastruktur & Pangan', group: 'menko' },
  ];

  if (presetInfo.includeExtraMenko) {
    slots.push(
      { id: 'menko_hukum', role: 'Menko Hukum, HAM & Imigrasi', group: 'menko' },
      { id: 'menko_pangan', role: 'Menko Pangan & Ketahanan Energi', group: 'menko' },
      { id: 'menko_pm', role: 'Menko Pemberdayaan Masyarakat', group: 'menko' },
    );
  }

  // Strategic core ministries
  slots.push(
    { id: 'mensesneg', role: 'Menteri Sekretaris Negara', group: 'strategis' },
    { id: 'mendagri', role: 'Menteri Dalam Negeri', group: 'strategis' },
    { id: 'menlu', role: 'Menteri Luar Negeri', group: 'strategis' },
    { id: 'menhan', role: 'Menteri Pertahanan', group: 'strategis' },
    { id: 'menag', role: 'Menteri Agama', group: 'strategis' },
  );

  // Mergeable strategic sector (kumham)
  const kumham = MINISTRY_MERGE_RECOMMENDATIONS.find((m) => m.id === 'kumham')!;
  if (mergedMap.kumham) {
    slots.push({ ...kumham.mergedSlot });
  } else {
    slots.push(...kumham.splitSlots);
  }

  // Core economy, social & infrastructure ministries
  slots.push(
    { id: 'menkeu', role: 'Menteri Keuangan', group: 'ekonomi_sosial' },
    { id: 'menperin', role: 'Menteri Perindustrian', group: 'ekonomi_sosial' },
    { id: 'mendag', role: 'Menteri Perdagangan', group: 'ekonomi_sosial' },
    { id: 'menesdm', role: 'Menteri ESDM & Transisi Energi', group: 'ekonomi_sosial' },
    { id: 'mentan', role: 'Menteri Pertanian & Pangan', group: 'ekonomi_sosial' },
    { id: 'menhub', role: 'Menteri Perhubungan', group: 'ekonomi_sosial' },
    { id: 'menkomdigi', role: 'Menteri Komunikasi & Digital', group: 'ekonomi_sosial' },
    { id: 'menkes', role: 'Menteri Kesehatan', group: 'ekonomi_sosial' },
    { id: 'mensos', role: 'Menteri Sosial', group: 'ekonomi_sosial' },
    { id: 'menaker', role: 'Menteri Ketenagakerjaan', group: 'ekonomi_sosial' },
  );

  // Remaining mergeable sectors
  for (const rec of MINISTRY_MERGE_RECOMMENDATIONS) {
    if (rec.id === 'kumham') continue;
    if (mergedMap[rec.id]) {
      slots.push({ ...rec.mergedSlot });
    } else {
      slots.push(...rec.splitSlots);
    }
  }

  // Strategic agencies at ministerial level
  slots.push(
    { id: 'ksp', role: 'Kepala Staf Kepresidenan (KSP)', group: 'lembaga' },
    { id: 'bappenas', role: 'Menteri PPN / Kepala Bappenas', group: 'lembaga' },
    { id: 'jaksa_agung', role: 'Jaksa Agung RI', group: 'lembaga' },
    { id: 'kapolri', role: 'Kepala Kepolisian RI (Kapolri)', group: 'lembaga' },
  );

  return slots;
}

export function getCabinetStructureSummary(
  preset: CabinetPresetId = 'ramping',
  mergedOverrides?: Record<string, boolean>,
): {
  totalSeats: number;
  menkoCount: number;
  ministryCount: number;
  agencyCount: number;
  mergedSectorCount: number;
  savedSeats: number;
  budgetLevel: 'Hemat' | 'Seimbang' | 'Tinggi';
} {
  const mergedMap = {
    ...getDefaultMergedSectors(preset),
    ...(mergedOverrides ?? {}),
  };
  const slots = buildCabinetSlots(preset, mergedMap);
  const menkoCount = slots.filter((s) => s.group === 'menko').length;
  const agencyCount = slots.filter((s) => s.group === 'lembaga').length;
  const ministryCount = slots.length - menkoCount - agencyCount;
  let mergedSectorCount = 0;
  let savedSeats = 0;
  for (const rec of MINISTRY_MERGE_RECOMMENDATIONS) {
    if (mergedMap[rec.id]) {
      mergedSectorCount += 1;
      savedSeats += rec.savedSeats;
    }
  }
  const budgetLevel: 'Hemat' | 'Seimbang' | 'Tinggi' =
    slots.length <= 31 ? 'Hemat' : slots.length <= 37 ? 'Seimbang' : 'Tinggi';
  return {
    totalSeats: slots.length,
    menkoCount,
    ministryCount,
    agencyCount,
    mergedSectorCount,
    savedSeats,
    budgetLevel,
  };
}

export function getCabinetCandidatePool(
  presMeta: PresidencyMeta,
  parties: GameState['parties'],
  excludeNames: string[] = [],
): CabinetCandidate[] {
  const partyLabel = (id: string) =>
    parties.find((p) => p.id === id)?.shortName || (id === 'independen' ? 'Teknokrat / Independen' : id.toUpperCase());

  const excludeSet = new Set(excludeNames.map((n) => n.trim().toLowerCase()));
  const seen = new Set<string>();
  const candidates: CabinetCandidate[] = [];

  // Prefer active politicians in meta
  for (const pol of presMeta.politicians) {
    if (pol.status !== 'aktif') continue;
    const key = pol.name.toLowerCase();
    if (excludeSet.has(key) || seen.has(key)) continue;
    const tpl = PRESIDENTIAL_CONTENDER_POOL.find((t) => t.name === pol.name);
    seen.add(key);
    candidates.push({
      id: pol.id,
      name: pol.name,
      gender: tpl?.gender ?? 'male',
      partyId: pol.partyId,
      partyLabel: tpl?.isTechnocrat && pol.partyId === 'independen' ? 'Teknokrat' : partyLabel(pol.partyId),
      role: pol.role,
      specialty: tpl?.specialty,
      isTechnocrat: Boolean(tpl?.isTechnocrat || pol.partyId === 'independen'),
      birthYear: pol.birthYear,
    });
  }

  // Ensure full realistic candidate pool is always available for choosing ministers
  for (const tpl of PRESIDENTIAL_CONTENDER_POOL) {
    const key = tpl.name.toLowerCase();
    if (excludeSet.has(key) || seen.has(key)) continue;
    seen.add(key);
    candidates.push({
      id: tpl.id,
      name: tpl.name,
      gender: tpl.gender,
      partyId: tpl.partyId,
      partyLabel: tpl.isTechnocrat && tpl.partyId === 'independen' ? 'Teknokrat' : partyLabel(tpl.partyId),
      role: tpl.role,
      specialty: tpl.specialty,
      isTechnocrat: Boolean(tpl.isTechnocrat || tpl.partyId === 'independen'),
      birthYear: tpl.birthYear,
    });
  }

  // Add future generation cadres so big cabinets always have enough unique people
  for (let i = 0; i < FUTURE_CADRE_POOL.length; i += 1) {
    const cadre = FUTURE_CADRE_POOL[i];
    const key = cadre.name.toLowerCase();
    if (excludeSet.has(key) || seen.has(key)) continue;
    seen.add(key);
    candidates.push({
      id: `cadre_${i}`,
      name: cadre.name,
      gender: cadre.gender,
      partyId: cadre.partyId,
      partyLabel: cadre.isTechnocrat && cadre.partyId === 'independen' ? 'Teknokrat' : partyLabel(cadre.partyId),
      role: cadre.role,
      isTechnocrat: Boolean(cadre.isTechnocrat || cadre.partyId === 'independen'),
      birthYear: [1994, 1991, 1983, 1978, 1970, 1965, 1988, 1975][i % 8],
    });
  }

  return candidates;
}

export function getRecommendedCabinetAssignments(
  slots: CabinetSlotDef[],
  candidates: CabinetCandidate[],
): Record<string, string> {
  const defaultBySlotId = new Map<string, string>();
  for (const m of KABINET_MERAH_PUTIH) {
    defaultBySlotId.set(m.id, m.name);
  }
  const candByName = new Map(candidates.map((c) => [c.name, c]));
  const used = new Set<string>();
  const assigned: Record<string, string> = {};

  // First pass: match curated best-fit realistic ministers
  for (const slot of slots) {
    const preferred = defaultBySlotId.get(slot.id);
    if (preferred && candByName.has(preferred) && !used.has(preferred)) {
      assigned[slot.id] = preferred;
      used.add(preferred);
    }
  }

  // Second pass: fill remaining split/extra slots with matching specialty without duplicates
  for (const slot of slots) {
    if (assigned[slot.id]) continue;
    const matchSpecialty = candidates.find(
      (c) => !used.has(c.name) && (c.specialty === slot.group || (slot.group === 'lembaga' && c.isTechnocrat)),
    );
    const fallback = matchSpecialty ?? candidates.find((c) => !used.has(c.name)) ?? candidates[0];
    if (fallback) {
      assigned[slot.id] = fallback.name;
      used.add(fallback.name);
    }
  }

  return assigned;
}

export function evaluateCabinetFormation(
  preset: CabinetPresetId,
  mergedOverrides: Record<string, boolean> | undefined,
  members: CabinetMember[],
): CabinetEvaluation {
  const summary = getCabinetStructureSummary(preset, mergedOverrides);
  const techCount = members.filter((m) => m.isTechnocrat).length;
  const technocratPct = members.length > 0 ? Math.round((techCount / members.length) * 100) : 0;

  const partySet = new Set<string>();
  const nameCounts = new Map<string, number>();
  for (const m of members) {
    if (m.partyId && m.partyId !== 'independen') {
      partySet.add(m.partyId);
    }
    nameCounts.set(m.name, (nameCounts.get(m.name) ?? 0) + 1);
  }

  const duplicateNames = [...nameCounts.entries()]
    .filter(([, count]) => count > 1)
    .map(([name]) => name);

  // Higher efficiency when lean/merged + good technocrat share - duplicates
  const baseEff = 62 + summary.savedSeats * 3 + Math.round(technocratPct * 0.25) - duplicateNames.length * 6;
  const efficiencyScore = Math.max(30, Math.min(98, baseEff));

  return {
    totalSeats: summary.totalSeats,
    menkoCount: summary.menkoCount,
    ministryCount: summary.ministryCount,
    agencyCount: summary.agencyCount,
    mergedSectorCount: summary.mergedSectorCount,
    savedSeats: summary.savedSeats,
    technocratPct,
    partiesRepresented: partySet.size,
    efficiencyScore,
    budgetLevel: summary.budgetLevel,
    duplicateNames,
  };
}

export function createInitialPresidency(): PresidencyMeta {
  const birthByName: Record<string, number> = {
    'Ir. Soekarno': 1901,
    'Soeharto': 1921,
    'B.J. Habibie': 1936,
    'Abdurrahman Wahid (Gus Dur)': 1940,
    'Megawati Soekarnoputri': 1947,
    'Susilo Bambang Yudhoyono (SBY)': 1949,
    'Joko Widodo (Jokowi)': 1961,
    'Hendra Wirawan': 1966,
  };

  const history: DynamicPresidentRecord[] = INDONESIA_PRESIDENTS.map((p) => {
    const parts = p.term.split('–');
    const termStart = Number(parts[0]) || 2024;
    const termEnd = p.current ? 2029 : Number(parts[1]) || termStart + 5;
    return {
      order: p.order,
      name: p.name,
      vicePresident: p.vicePresident,
      partyId: p.current ? 'gerindra' : 'nasional',
      birthYear: birthByName[p.name] ?? 1965,
      termStart,
      termEnd,
      era: p.era,
      note: p.note,
      status: p.current ? 'aktif' : 'selesai',
    };
  });

  const politicians: PoliticianLifeState[] = PRESIDENTIAL_CONTENDER_POOL.map((t) => ({
    id: t.id,
    name: t.name,
    partyId: t.partyId,
    birthYear: t.birthYear,
    role: t.role,
    status: 'aktif',
    termsServed: t.initialTerms ?? 0,
  }));

  return {
    currentOrder: 8,
    currentTermStart: 2024,
    currentTermEnd: 2029,
    history,
    politicians,
    cabinetName: DEFAULT_INDONESIA_CABINET_NAME,
    cabinetPreset: 'ramping',
    mergedSectors: getDefaultMergedSectors('ramping'),
  };
}

const LEGACY_POL_IDS = new Set([
  'pol_prabowo',
  'pol_gibran',
  'pol_anies',
  'pol_ahy',
  'pol_bahlil',
  'pol_puan',
  'pol_ganjar',
  'pol_cakimin',
  'pol_erick',
  'pol_airlangga',
  'pol_sandiaga',
  'pol_dedi',
  'pol_rk',
  'pol_khofifah',
  'pol_pramono',
  'pol_kaesang',
]);

export function ensurePresidencyMeta(state: GameState): PresidencyMeta {
  const existing = state.worldMeta?.presidency;
  if (!existing) return createInitialPresidency();

  const hasLegacyPoliticians = existing.politicians.some((p) => LEGACY_POL_IDS.has(p.id));
  const hasLegacyPres8 = existing.history.some(
    (h) => h.order === 8 && !h.isPlayer && h.name === 'Prabowo Subianto',
  );
  if (!hasLegacyPoliticians && !hasLegacyPres8) {
    return existing;
  }

  const fresh = createInitialPresidency();
  const migratedHistory = existing.history.map((h) => {
    if (h.order === 8 && !h.isPlayer && h.name === 'Prabowo Subianto') {
      return fresh.history[7];
    }
    return h;
  });

  return {
    ...existing,
    history: migratedHistory,
    politicians: hasLegacyPoliticians ? fresh.politicians : existing.politicians,
    cabinetName: existing.cabinetName || fresh.cabinetName,
    cabinetPreset: existing.cabinetPreset || fresh.cabinetPreset,
    mergedSectors: existing.mergedSectors || fresh.mergedSectors,
  };
}

export function getCurrentDynamicPresident(meta: PresidencyMeta): DynamicPresidentRecord {
  return (
    meta.history.find((h) => h.order === meta.currentOrder) ??
    meta.history[meta.history.length - 1]
  );
}

const MIXED_NPC_BASE_AGES = [30, 34, 37, 42, 47, 52, 57, 62, 68] as const;
const HONORIFIC_PREFIXES = new Set([
  'dr', 'dr.', 'drs', 'drs.', 'dra', 'dra.', 'ir', 'ir.', 'prof', 'prof.',
  'h', 'h.', 'hj', 'hj.', 'kh', 'k.h.', 'kol', 'kol.', 'irjen', 'irjen.',
  'brigjen', 'brigjen.', 'mayjen', 'mayjen.', 'jend', 'jend.', '(purn)', 'purn.',
]);

function hashNpcSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function primaryNameToken(raw: string): string {
  const tokens = raw.toLowerCase().trim().split(/\s+/).filter(Boolean);
  for (const t of tokens) {
    if (!HONORIFIC_PREFIXES.has(t)) return t;
  }
  return tokens[0] ?? '';
}

/**
 * Deterministic mixed starting age (young/mature/senior) that ages naturally every year.
 */
export function getMixedNpcAge(seed: string, currentYear: number, minAge = 26, maxAge = 86): number {
  const baseAge = MIXED_NPC_BASE_AGES[hashNpcSeed(seed.toLowerCase().trim()) % MIXED_NPC_BASE_AGES.length];
  return Math.max(minAge, Math.min(maxAge, baseAge + Math.max(0, currentYear - 2026)));
}

/**
 * Resolves an NPC politician, minister, party leader, or rival age across young/mature/senior/elder
 * tiers while stripping honorific prefixes and preserving endedYear caps on existing saves.
 */
export function getFigureDisplayAge(
  name: string,
  currentYear: number,
  politicians?: PoliticianLifeState[],
  minAge = 26,
  maxAge = 88,
): number {
  const cleanName = name.toLowerCase().trim();
  const token = primaryNameToken(name);
  const matchedLive =
    politicians?.find((pol) => pol.name.toLowerCase().trim() === cleanName) ??
    (token ? politicians?.find((pol) => primaryNameToken(pol.name) === token) : undefined);
  const matchedPool =
    PRESIDENTIAL_CONTENDER_POOL.find(
      (tpl) =>
        (matchedLive && tpl.id === matchedLive.id) ||
        tpl.name.toLowerCase().trim() === cleanName,
    ) ??
    (token
      ? PRESIDENTIAL_CONTENDER_POOL.find((tpl) => primaryNameToken(tpl.name) === token)
      : undefined);

  if (matchedPool) {
    const endYr = matchedLive?.endedYear ?? currentYear;
    return Math.max(minAge, Math.min(maxAge, endYr - matchedPool.birthYear));
  }
  if (matchedLive) {
    const endYr = matchedLive.endedYear ?? currentYear;
    return Math.max(minAge, Math.min(maxAge, endYr - matchedLive.birthYear));
  }
  return getMixedNpcAge(name, currentYear, minAge, maxAge);
}

/**
 * Immediately crown the player as the new active President after winning Pilpres.
 */
export function crownPlayerPresident(
  prev: PresidencyMeta,
  year: number,
  playerAge: number,
  playerName: string,
  vpName: string | null,
  playerPartyId: string | null,
): PresidencyMeta {
  const history = prev.history.map((h) => ({ ...h }));
  const current = history.find((h) => h.order === prev.currentOrder);
  const termStart = year;
  const termEnd = year + 5;

  if (current && current.status === 'aktif' && current.isPlayer && current.name === playerName) {
    current.termEnd = termEnd;
    if (vpName) current.vicePresident = vpName;
    current.era = `Kabinet Pemerintahan ${playerName} (${current.termStart}–${termEnd})`;
    current.note = `Terpilih kembali pada Pilpres ${year} untuk periode kedua (${termStart}–${termEnd}).`;
    return {
      ...prev,
      currentTermEnd: termEnd,
      history,
    };
  }

  if (current && current.status === 'aktif') {
    current.status = 'selesai';
    current.termEnd = year;
  }

  const nextOrder = prev.currentOrder + 1;
  history.push({
    order: nextOrder,
    name: playerName,
    vicePresident: vpName || 'Wakil Presiden Pilihan Pemain',
    partyId: playerPartyId ?? 'independen',
    birthYear: year - playerAge,
    termStart,
    termEnd,
    era: `Kabinet Pemerintahan ${playerName} (${termStart}–${termEnd})`,
    note: `Terpilih melalui Pilpres ${year} sebagai Presiden ke-${nextOrder} RI.`,
    status: 'aktif',
    isPlayer: true,
  });

  return {
    ...prev,
    currentOrder: nextOrder,
    currentTermStart: termStart,
    currentTermEnd: termEnd,
    history,
    customCabinet: {},
    cabinetName: `Kabinet Pemerintahan ${playerName}`,
    cabinetPreset: prev.cabinetPreset ?? 'ramping',
    mergedSectors: prev.mergedSectors ?? getDefaultMergedSectors('ramping'),
    cabinetConfirmedYear: undefined,
  };
}

export function isArchivalPresidentEight(currentPres: DynamicPresidentRecord): boolean {
  return currentPres.order === 8 && currentPres.termStart === 2024 && !currentPres.isPlayer;
}

export interface PlayerMinisterOverlay {
  name: string;
  gender: Gender;
  ministerialTitle: string;
  partyId?: string;
  partyOrBg: string;
  isTechnocrat?: boolean;
}

function resolvePlayerMinisterGroup(title: string): CabinetGroup {
  const t = title.toLowerCase();
  if (t.includes('menko') || t.includes('koordinator')) return 'menko';
  if (
    t.includes('dalam negeri') ||
    t.includes('luar negeri') ||
    t.includes('pertahanan') ||
    t.includes('hukum') ||
    t.includes('agama') ||
    t.includes('sekretaris negara') ||
    t.includes('panrb')
  ) {
    return 'strategis';
  }
  if (
    t.includes('jaksa agung') ||
    t.includes('bin') ||
    t.includes('kapolri') ||
    t.includes('lembaga') ||
    t.includes('duta besar') ||
    t.includes('staf ahli') ||
    t.includes('bappenas')
  ) {
    return 'lembaga';
  }
  return 'ekonomi_sosial';
}

function matchPlayerCabinetSlotIndex(title: string, members: CabinetMember[]): number {
  const t = title.toLowerCase();
  const pickFirstExisting = (ids: string[]) =>
    members.findIndex((m) => ids.includes(m.id));

  const rules: Array<[string[], string[]]> = [
    [['kepala bin', 'menko polkam', 'politik & keamanan'], ['menko_polkam']],
    [['menko hukum', 'menko kumham'], ['menko_hukum', 'menkumham', 'menkum']],
    [['menko ekonomi', 'perekonomian', 'menteri bumn'], ['menko_ekon']],
    [['menko pangan'], ['menko_pangan', 'menko_infra']],
    [['menteri koordinator'], ['menko_polkam', 'menko_ekon']],
    [['jaksa agung'], ['jaksa_agung']],
    [['keuangan'], ['menkeu', 'bappenas']],
    [['dalam negeri', 'mendagri'], ['mendagri']],
    [['luar negeri', 'menlu'], ['menlu']],
    [['pertahanan', 'menhan'], ['menhan']],
    [['sekretaris negara', 'mensesneg'], ['mensesneg']],
    [['menteri hukum', 'kumham'], ['menkum', 'menkumham']],
    [['kesehatan', 'menkes'], ['menkes']],
    [['pendidikan', 'dikdasmen', 'dikbud'], ['kemendikbudristek', 'mendikdasmen']],
    [['esdm', 'energi'], ['menesdm']],
    [['komunikasi', 'digital', 'komdigi'], ['menkomdigi']],
    [['pekerjaan umum', 'pupr', 'infrastruktur'], ['kemen_pu', 'kemen_pupr', 'menko_infra']],
    [['perindustrian'], ['menperin']],
    [['pertanian', 'pangan'], ['mentan']],
    [['pariwisata', 'parekraf'], ['menpar', 'menparekraf']],
    [['perdagangan'], ['mendag']],
    [['perhubungan'], ['menhub']],
    [['sosial'], ['mensos']],
    [['ketenagakerjaan'], ['menaker']],
    [['agama'], ['menag']],
    [['bappenas'], ['bappenas']],
    [['kapolri'], ['kapolri']],
  ];

  for (const [keywords, candidateIds] of rules) {
    if (keywords.some((kw) => t.includes(kw))) {
      const idx = pickFirstExisting(candidateIds);
      if (idx >= 0) return idx;
    }
  }
  return -1;
}

function applyPlayerMinisterOverlay(
  members: CabinetMember[],
  player: PlayerMinisterOverlay | undefined,
  currentPres: DynamicPresidentRecord,
): CabinetMember[] {
  if (!player || currentPres.isPlayer) return members;
  const list = members.map((m) => ({ ...m }));
  const matchedIdx = matchPlayerCabinetSlotIndex(player.ministerialTitle, list);

  if (matchedIdx >= 0) {
    const slot = list[matchedIdx];
    list[matchedIdx] = {
      ...slot,
      role: player.ministerialTitle,
      name: player.name,
      gender: player.gender,
      partyOrBg: player.partyOrBg,
      partyId: player.partyId,
      isTechnocrat: player.isTechnocrat,
      isPlayer: true,
      note: `Posisi Anda di kabinet Presiden ${currentPres.name}`,
    };
    return list;
  }

  return [
    {
      id: 'player_minister',
      role: player.ministerialTitle,
      name: player.name,
      gender: player.gender,
      group: resolvePlayerMinisterGroup(player.ministerialTitle),
      partyOrBg: player.partyOrBg,
      partyId: player.partyId,
      isTechnocrat: player.isTechnocrat,
      isPlayer: true,
      note: `Posisi Anda di kabinet Presiden ${currentPres.name}`,
    },
    ...list,
  ];
}

/**
 * Returns the active cabinet roster matching the current President and chosen structure.
 */
export function getActiveCabinetRoster(
  presMeta: PresidencyMeta,
  currentPres: DynamicPresidentRecord,
  parties: GameState['parties'],
  previewConfig?: {
    preset?: CabinetPresetId;
    mergedSectors?: Record<string, boolean>;
    customCabinet?: Record<string, string>;
    cabinetName?: string;
  },
  playerMinister?: PlayerMinisterOverlay,
): {
  cabinetName: string;
  isArchival: boolean;
  preset: CabinetPresetId;
  mergedSectors: Record<string, boolean>;
  members: CabinetMember[];
} {
  const preset: CabinetPresetId = previewConfig?.preset ?? presMeta.cabinetPreset ?? 'ramping';
  const mergedSectors: Record<string, boolean> = {
    ...getDefaultMergedSectors(preset),
    ...(previewConfig?.mergedSectors ?? presMeta.mergedSectors ?? {}),
  };

  if (isArchivalPresidentEight(currentPres) && !previewConfig) {
    return {
      cabinetName: DEFAULT_INDONESIA_CABINET_NAME,
      isArchival: true,
      preset: 'ramping',
      mergedSectors: getDefaultMergedSectors('ramping'),
      members: applyPlayerMinisterOverlay(KABINET_MERAH_PUTIH, playerMinister, currentPres),
    };
  }

  const vpFirst = currentPres.vicePresident.split('·')[0].trim();
  const candidates = getCabinetCandidatePool(presMeta, parties, [currentPres.name, vpFirst]);
  const candByName = new Map(candidates.map((c) => [c.name, c]));
  const slots = buildCabinetSlots(preset, mergedSectors);
  const autoAssigned = getRecommendedCabinetAssignments(slots, candidates);
  const customMap = previewConfig?.customCabinet ?? presMeta.customCabinet ?? {};

  const members: CabinetMember[] = slots.map((slot) => {
    const chosenName = customMap[slot.id] ?? autoAssigned[slot.id] ?? candidates[0]?.name ?? 'Pejabat Ditunjuk';
    const info = candByName.get(chosenName);
    const isCustom = Boolean(customMap[slot.id]);
    return {
      id: slot.id,
      role: slot.role,
      name: chosenName,
      gender: info?.gender ?? 'male',
      group: slot.group,
      partyOrBg: info ? info.partyLabel : 'Profesional',
      partyId: info?.partyId,
      isTechnocrat: info?.isTechnocrat,
      mergedFrom: slot.mergedFrom,
      note: isCustom
        ? currentPres.isPlayer
          ? `Dipilih Presiden ${currentPres.name}`
          : `Diangkat ${currentPres.termStart}`
        : `Formasi periode ${currentPres.termStart}–${currentPres.termEnd}`,
    };
  });

  const displayCabinetName =
    previewConfig?.cabinetName?.trim() ||
    presMeta.cabinetName?.trim() ||
    (currentPres.isPlayer
      ? `Kabinet Pemerintahan ${currentPres.name}`
      : DEFAULT_INDONESIA_CABINET_NAME);

  return {
    cabinetName: displayCabinetName,
    isArchival: isArchivalPresidentEight(currentPres),
    preset,
    mergedSectors,
    members: applyPlayerMinisterOverlay(members, playerMinister, currentPres),
  };
}

export interface PresidentPolicyBill {
  id: string;
  title: string;
  summary: string;
  effectHint: string;
  approvalDelta: number;
  ecoDelta: number;
  integritasDelta: number;
  jaringanDelta: number;
  ottRiskDelta: number;
  popularitasDelta: number;
}

export const PLAYER_PRESIDENT_POLICIES: PresidentPolicyBill[] = [
  {
    id: 'pangan_umkm',
    title: 'Paket Pangan & Kredit UMKM',
    summary: 'Perluas subsidi pangan pokok dan bunga ringan bagi pelaku usaha kecil & warung.',
    effectHint: 'Kepuasan +5 · Modal Ekon. +3 · Populer +3',
    approvalDelta: 5,
    ecoDelta: 3,
    integritasDelta: 0,
    jaringanDelta: 1,
    ottRiskDelta: 0,
    popularitasDelta: 3,
  },
  {
    id: 'reformasi_hukum',
    title: 'Perpres Transparansi & Anti-Korupsi',
    summary: 'Wajibkan keterbukaan e-katalog proyek dan audit digital lintas kementerian.',
    effectHint: 'Integritas +5 · Risiko OTT -6 · Kepuasan +3',
    approvalDelta: 3,
    ecoDelta: 1,
    integritasDelta: 5,
    jaringanDelta: -1,
    ottRiskDelta: -6,
    popularitasDelta: 2,
  },
  {
    id: 'infrastruktur_daerah',
    title: 'Akselerasi Jalan & Pelabuhan Daerah',
    summary: 'Percepat konektivitas luar Jawa untuk memangkas biaya logistik nasional.',
    effectHint: 'Modal Ekon. +4 · Jaringan +3 · Kepuasan +2',
    approvalDelta: 2,
    ecoDelta: 4,
    integritasDelta: 0,
    jaringanDelta: 3,
    ottRiskDelta: 1,
    popularitasDelta: 2,
  },
  {
    id: 'beasiswa_riset',
    title: 'Beasiswa Nasional & Dana Riset',
    summary: 'Tambahkan kuota beasiswa S1–S3 dan insentif inovasi kampus serta startup.',
    effectHint: 'Kepuasan +4 · Populer +2 · Integritas +2',
    approvalDelta: 4,
    ecoDelta: 2,
    integritasDelta: 2,
    jaringanDelta: 1,
    ottRiskDelta: -1,
    popularitasDelta: 2,
  },
];

export function enactPresidentialPolicy(
  state: GameState,
  policyId: string,
): { state: GameState; error?: string; summary?: string } {
  const presMeta = ensurePresidencyMeta(state);
  const currentPres = getCurrentDynamicPresident(presMeta);
  if (!currentPres.isPlayer || state.career.politicalLevel < 9) {
    return { state, error: 'Kebijakan Presiden hanya bisa disahkan saat kamu menjabat Presiden RI.' };
  }
  if (presMeta.lastPolicyYear === state.year) {
    return { state, error: 'Kamu sudah mengesahkan kebijakan utama tahun ini. Lanjut +1 THN untuk kebijakan baru.' };
  }
  const bill = PLAYER_PRESIDENT_POLICIES.find((p) => p.id === policyId);
  if (!bill) return { state, error: 'Kebijakan tidak ditemukan.' };

  const clamp100 = (n: number) => Math.max(0, Math.min(100, n));
  const summary = `Mengesahkan ${bill.title}. (${bill.effectHint})`;

  return {
    summary,
    state: {
      ...state,
      publicApproval: clamp100(state.publicApproval + bill.approvalDelta),
      modalEkonomi: clamp100(state.modalEkonomi + bill.ecoDelta),
      ottRisk: clamp100(state.ottRisk + bill.ottRiskDelta),
      stats: {
        ...state.stats,
        integritas: clamp100(state.stats.integritas + bill.integritasDelta),
        jaringan: clamp100(state.stats.jaringan + bill.jaringanDelta),
        popularitas: clamp100(state.stats.popularitas + bill.popularitasDelta),
      },
      worldMeta: {
        ...state.worldMeta!,
        presidency: {
          ...presMeta,
          lastPolicyYear: state.year,
        },
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'milestone' },
      ],
    },
  };
}

/**
 * Lets the player president freely compose, merge/split sectors, name, and inaugurate their own cabinet.
 */
export function savePlayerCabinetFormation(
  state: GameState,
  payload: {
    cabinetName: string;
    preset: CabinetPresetId;
    mergedSectors: Record<string, boolean>;
    customCabinet: Record<string, string>;
  },
): { state: GameState; error?: string; summary?: string } {
  const presMeta = ensurePresidencyMeta(state);
  const currentPres = getCurrentDynamicPresident(presMeta);
  if (!currentPres.isPlayer || state.career.politicalLevel < 9) {
    return { state, error: 'Penyusunan kabinet hanya bisa dilakukan saat kamu menjabat Presiden RI.' };
  }

  const cleanName = payload.cabinetName.trim() || `Kabinet Pemerintahan ${currentPres.name}`;
  const previewRoster = getActiveCabinetRoster(presMeta, currentPres, state.parties, {
    cabinetName: cleanName,
    preset: payload.preset,
    mergedSectors: payload.mergedSectors,
    customCabinet: payload.customCabinet,
  });
  const evalResult = evaluateCabinetFormation(payload.preset, payload.mergedSectors, previewRoster.members);

  const isInitialFormation = !presMeta.cabinetConfirmedYear;
  const history = presMeta.history.map((h) =>
    h.order === presMeta.currentOrder ? { ...h, era: `${cleanName} (${h.termStart}–${h.termEnd})` } : h,
  );

  const clamp100 = (n: number) => Math.max(0, Math.min(100, n));
  const approvalDelta = isInitialFormation
    ? evalResult.efficiencyScore >= 82
      ? 4
      : evalResult.efficiencyScore >= 70
        ? 2
        : 0
    : 1;
  const networkDelta = isInitialFormation ? Math.min(5, Math.max(1, evalResult.partiesRepresented)) : 1;

  const summary = isInitialFormation
    ? `${cleanName} resmi dilantik (${evalResult.totalSeats} kursi · Efisiensi ${evalResult.efficiencyScore}/100).`
    : `Struktur ${cleanName} diperbarui (${evalResult.totalSeats} kursi · ${evalResult.mergedSectorCount} sektor digabung).`;

  return {
    summary,
    state: {
      ...state,
      publicApproval: clamp100(state.publicApproval + approvalDelta),
      stats: {
        ...state.stats,
        jaringan: clamp100(state.stats.jaringan + networkDelta),
      },
      worldMeta: {
        ...state.worldMeta!,
        presidency: {
          ...presMeta,
          history,
          cabinetName: cleanName,
          cabinetPreset: payload.preset,
          mergedSectors: payload.mergedSectors,
          customCabinet: payload.customCabinet,
          cabinetConfirmedYear: state.year,
        },
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'milestone' },
      ],
    },
  };
}

export function performPlayerCabinetReshuffle(
  state: GameState,
  slotId: string,
  newMinisterName: string,
): { state: GameState; error?: string; summary?: string } {
  const presMeta = ensurePresidencyMeta(state);
  const currentPres = getCurrentDynamicPresident(presMeta);
  if (!currentPres.isPlayer || state.career.politicalLevel < 9) {
    return { state, error: 'Reshuffle hanya bisa dilakukan saat kamu menjabat Presiden RI.' };
  }
  const activePreset = presMeta.cabinetPreset ?? 'ramping';
  const activeSlots = buildCabinetSlots(activePreset, presMeta.mergedSectors);
  const slot = activeSlots.find((s) => s.id === slotId);
  if (!slot) return { state, error: 'Posisi menteri tidak ditemukan.' };

  const roster = getActiveCabinetRoster(presMeta, currentPres, state.parties);
  const existing = roster.members.find((m) => m.id === slotId);
  const oldName = existing?.name ?? 'Pejabat Lama';
  if (oldName === newMinisterName) {
    return { state, error: 'Pilih tokoh yang berbeda dari menteri saat ini.' };
  }

  const nextCustom = {
    ...(presMeta.customCabinet ?? {}),
    [slotId]: newMinisterName,
  };
  const nextHistory = [
    { year: state.year, role: slot.role, oldName, newName: newMinisterName },
    ...(presMeta.reshuffleHistory ?? []),
  ].slice(0, 15);

  const clamp100 = (n: number) => Math.max(0, Math.min(100, n));
  const summary = `Reshuffle ${slot.role}: ${oldName} digantikan ${newMinisterName}.`;

  return {
    summary,
    state: {
      ...state,
      publicApproval: clamp100(state.publicApproval + 1),
      stats: {
        ...state.stats,
        jaringan: clamp100(state.stats.jaringan + 1),
      },
      worldMeta: {
        ...state.worldMeta!,
        presidency: {
          ...presMeta,
          customCabinet: nextCustom,
          reshuffleHistory: nextHistory,
          lastReshuffleYear: state.year,
        },
      },
      log: [
        ...state.log,
        { year: state.year, age: state.age, text: summary, type: 'milestone' },
      ],
    },
  };
}

function ensureFutureCadres(
  politicians: PoliticianLifeState[],
  nextYear: number,
): PoliticianLifeState[] {
  const activeEligible = politicians.filter(
    (p) => p.status === 'aktif' && nextYear - p.birthYear >= 40 && nextYear - p.birthYear <= 74 && p.termsServed < 2,
  );
  if (activeEligible.length >= 4) return politicians;

  const existingNames = new Set(politicians.map((p) => p.name));
  const added: PoliticianLifeState[] = [];
  for (const cand of FUTURE_CADRE_POOL) {
    if (existingNames.has(cand.name)) continue;
    const birthYear = nextYear - (42 + Math.floor(Math.random() * 14));
    added.push({
      id: `fut_${nextYear}_${added.length}`,
      name: cand.name,
      partyId: cand.partyId,
      birthYear,
      role: cand.role,
      status: 'aktif',
      termsServed: 0,
    });
    if (added.length >= 3) break;
  }
  return [...politicians, ...added];
}

export interface PresidencyTickLog {
  year: number;
  age: number;
  text: string;
  type: 'info' | 'good' | 'warn' | 'bad' | 'milestone';
}

export function advancePresidencyYear(
  prev: PresidencyMeta,
  nextYear: number,
  playerAge: number,
  playerIsPresident: boolean,
  _playerName: string,
  _playerPartyId: string | null,
  forceEndPlayerTerm = false,
): { presidency: PresidencyMeta; logs: PresidencyTickLog[]; playerTermEnded: boolean } {
  const logs: PresidencyTickLog[] = [];
  let playerTermEnded = false;
  let politicians = prev.politicians.map((p) => ({ ...p }));
  let history = prev.history.map((h) => ({ ...h }));
  let currentOrder = prev.currentOrder;
  let currentTermStart = prev.currentTermStart;
  let currentTermEnd = prev.currentTermEnd;

  const succeedWithVp = (
    reason: 'wafat' | 'pensiun',
    departingName: string,
  ) => {
    const active = history.find((h) => h.order === currentOrder && h.status === 'aktif');
    if (!active || active.isPlayer) return;
    active.status = reason;
    active.termEnd = nextYear;
    const vpName = active.vicePresident.split('·')[0].trim();
    const vpPol = politicians.find((x) => x.name === vpName && x.status === 'aktif');
    if (vpPol) {
      vpPol.termsServed += 1;
    }
    currentOrder += 1;
    history.push({
      order: currentOrder,
      name: vpName.includes('Lowong') ? 'Tokoh Koalisi Nasional' : vpName,
      vicePresident: 'Lowong (transisi Pasal 8 UUD 1945)',
      partyId: vpPol?.partyId ?? active.partyId,
      birthYear: vpPol?.birthYear ?? nextYear - 52,
      termStart: nextYear,
      termEnd: currentTermEnd,
      era: `Transisi Presiden ke-${currentOrder} (${nextYear}–${currentTermEnd})`,
      note:
        reason === 'wafat'
          ? `Melanjutkan sisa masa jabatan menggantikan ${departingName} yang wafat (Pasal 8 UUD 1945).`
          : `Melanjutkan sisa masa jabatan menggantikan ${departingName} yang berhalangan tetap/mundur (Pasal 8 UUD 1945).`,
      status: 'aktif',
    });
    logs.push({
      year: nextYear,
      age: playerAge,
      text: `Sesuai Pasal 8 UUD 1945, Wapres ${vpName} dilantik sebagai Presiden ke-${currentOrder} RI melanjutkan sisa periode hingga ${currentTermEnd}.`,
      type: 'milestone',
    });
  };

  // 1. Annual lifecycle check: Pensiun & Wafat based on realistic age
  for (const p of politicians) {
    if (p.status !== 'aktif') continue;
    const pAge = nextYear - p.birthYear;
    const sitting = history.find((h) => h.order === currentOrder && h.status === 'aktif');

    const deathChance =
      pAge >= 96
        ? 1
        : pAge >= 88
          ? 0.14
          : pAge >= 82
            ? 0.06
            : pAge >= 76
              ? 0.025
              : 0;

    if (deathChance > 0 && Math.random() < deathChance) {
      p.status = 'wafat';
      p.endedYear = nextYear;
      p.note = `Wafat pada usia ${pAge} tahun (${nextYear})`;
      logs.push({
        year: nextYear,
        age: playerAge,
        text: `Kabar duka nasional: ${p.name} wafat.`,
        type: 'info',
      });

      if (sitting && sitting.name === p.name && !sitting.isPlayer) {
        succeedWithVp('wafat', p.name);
      }
      continue;
    }

    const isSittingNow = sitting?.name === p.name && sitting.status === 'aktif';
    const retireChance =
      pAge >= 85
        ? 0.25
        : pAge >= 79
          ? isSittingNow
            ? 0.04
            : 0.1
          : pAge >= 74 && !isSittingNow
            ? 0.04
            : 0;

    if (retireChance > 0 && Math.random() < retireChance) {
      p.status = 'pensiun';
      p.endedYear = nextYear;
      p.note = `Pensiun dari panggung politik (${nextYear})`;
      logs.push({
        year: nextYear,
        age: playerAge,
        text: `Regenerasi politik: ${p.name} resmi pensiun dari panggung nasional.`,
        type: 'info',
      });

      if (isSittingNow && sitting && !sitting.isPlayer) {
        succeedWithVp('pensiun', p.name);
      }
    }
  }

  // 2. Ensure future younger cadres exist when playing far into the future
  politicians = ensureFutureCadres(politicians, nextYear);

  // 3. 5-Year Presidential Election Transition (NO automatic re-election for players)
  if (nextYear >= currentTermEnd || (playerIsPresident && forceEndPlayerTerm)) {
    const activeRecord = history.find((h) => h.order === currentOrder);
    if (playerIsPresident) {
      playerTermEnded = true;
      logs.push({
        year: nextYear,
        age: playerAge,
        text: `Masa jabatan Presiden Anda (${currentTermStart}–${currentTermEnd}) telah berakhir. Pergantian kepemimpinan berlangsung sesuai mekanisme pemilu.`,
        type: 'milestone',
      });
    }

    if (activeRecord && activeRecord.status === 'aktif') {
      activeRecord.status = 'selesai';
      activeRecord.termEnd = nextYear;
    }

    currentTermStart = nextYear;
    currentTermEnd = nextYear + 5;

    let eligible = politicians.filter(
      (p) =>
        p.status === 'aktif' &&
        nextYear - p.birthYear >= 40 &&
        nextYear - p.birthYear <= 75 &&
        p.termsServed < 2,
    );
    if (eligible.length === 0) {
      eligible = politicians.filter((p) => p.status === 'aktif' && p.termsServed < 2);
    }
    if (eligible.length === 0) {
      const gen: PoliticianLifeState = {
        id: `gen_${nextYear}`,
        name: `Ardian Pratama`,
        partyId: 'nasional',
        birthYear: nextYear - 49,
        role: 'Pemimpin Generasi Baru',
        status: 'aktif',
        termsServed: 0,
      };
      politicians.push(gen);
      eligible = [gen];
    }

    const primeAge = eligible.filter((p) => {
      const a = nextYear - p.birthYear;
      return a >= 40 && a <= 68;
    });
    const winner = pickOne(primeAge.length > 0 ? primeAge : eligible);

    const vpCandidates = politicians.filter(
      (p) => p.status === 'aktif' && p.id !== winner.id && nextYear - p.birthYear >= 38,
    );
    const vp = vpCandidates.length > 0 ? pickOne(vpCandidates) : null;
    const vpName = vp ? vp.name : 'Tokoh Koalisi';

    winner.termsServed += 1;
    currentOrder += 1;
    history.push({
      order: currentOrder,
      name: winner.name,
      vicePresident: vpName,
      partyId: winner.partyId,
      birthYear: winner.birthYear,
      termStart: currentTermStart,
      termEnd: currentTermEnd,
      era: `Periode ${currentTermStart}–${currentTermEnd} (Presiden ke-${currentOrder})`,
      note: `Terpilih pada Pilpres ${nextYear} (periode ke-${winner.termsServed} dari maks. 2).`,
      status: 'aktif',
    });

    logs.push({
      year: nextYear,
      age: playerAge,
      text: `Pemilu Presiden ${nextYear}: ${winner.name} & ${vpName} resmi dilantik sebagai Presiden & Wapres ke-${currentOrder} RI (${currentTermStart}–${currentTermEnd}).`,
      type: 'milestone',
    });
  }

  const stillPlayer = Boolean(history.find((h) => h.order === currentOrder && h.status === 'aktif')?.isPlayer);
  return {
    presidency: {
      currentOrder,
      currentTermStart,
      currentTermEnd,
      history,
      politicians,
      customCabinet: stillPlayer ? prev.customCabinet : {},
      cabinetName: stillPlayer ? prev.cabinetName : undefined,
      cabinetPreset: stillPlayer ? prev.cabinetPreset : 'ramping',
      mergedSectors: stillPlayer ? prev.mergedSectors : getDefaultMergedSectors('ramping'),
      cabinetConfirmedYear: stillPlayer ? prev.cabinetConfirmedYear : undefined,
      reshuffleHistory: prev.reshuffleHistory,
      lastReshuffleYear: prev.lastReshuffleYear,
      lastPolicyYear: prev.lastPolicyYear,
    },
    logs,
    playerTermEnded,
  };
}

/**
 * Voluntarily resign a sitting player President and transfer office to the
 * Vice President for the remainder of the term (Pasal 8 UUD 1945).
 */
export function resignPlayerPresident(
  prev: PresidencyMeta,
  year: number,
  playerAge: number,
  playerName: string,
): { presidency: PresidencyMeta; successorName: string; log: PresidencyTickLog } {
  const politicians = prev.politicians.map((p) => ({ ...p }));
  const history = prev.history.map((h) => ({ ...h }));
  const active = history.find((h) => h.order === prev.currentOrder && h.status === 'aktif');

  const rawVp = active?.vicePresident?.split('·')[0].trim() || '';
  const successorName =
    rawVp && !rawVp.toLowerCase().includes('lowong') && !rawVp.toLowerCase().includes('pilihan pemain')
      ? rawVp
      : (() => {
          const cand = politicians.find((p) => p.status === 'aktif' && p.termsServed < 2);
          return cand ? cand.name : 'Tokoh Koalisi Nasional';
        })();

  if (active) {
    active.status = 'pensiun';
    active.termEnd = year;
    active.note = `Mengundurkan diri secara sukarela dari jabatan Presiden RI pada tahun ${year}.`;
  }

  const vpPol = politicians.find((p) => p.name === successorName && p.status === 'aktif');
  if (vpPol) {
    vpPol.termsServed += 1;
  }

  const nextOrder = prev.currentOrder + 1;
  const endYear = Math.max(year + 1, prev.currentTermEnd);
  history.push({
    order: nextOrder,
    name: successorName,
    vicePresident: 'Lowong (transisi Pasal 8 UUD 1945)',
    partyId: vpPol?.partyId ?? active?.partyId ?? 'independen',
    birthYear: vpPol?.birthYear ?? year - 50,
    termStart: year,
    termEnd: endYear,
    era: `Transisi Presiden ke-${nextOrder} (${year}–${endYear})`,
    note: `Melanjutkan sisa masa jabatan menggantikan ${playerName} yang mengundurkan diri (Pasal 8 UUD 1945).`,
    status: 'aktif',
  });

  return {
    presidency: {
      currentOrder: nextOrder,
      currentTermStart: year,
      currentTermEnd: endYear,
      history,
      politicians,
      customCabinet: {},
      cabinetName: undefined,
      cabinetPreset: 'ramping',
      mergedSectors: getDefaultMergedSectors('ramping'),
      cabinetConfirmedYear: undefined,
      reshuffleHistory: prev.reshuffleHistory,
      lastReshuffleYear: prev.lastReshuffleYear,
      lastPolicyYear: prev.lastPolicyYear,
    },
    successorName,
    log: {
      year,
      age: playerAge,
      text: `${playerName} mengundurkan diri sebagai Presiden RI. Sesuai Pasal 8 UUD 1945, ${successorName} melanjutkan sisa masa jabatan hingga ${endYear}.`,
      type: 'milestone',
    },
  };
}
