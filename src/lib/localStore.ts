import {
  CareerHistoryRecord,
  GameState,
  LeaderboardRow,
  SaveExportPayload,
  SaveSlotMeta,
  UserProfile,
} from '../types/game';
import { clamp, getDayKey, getWeekKey, sanitizeId } from './format';
import { fromAvatarLayers, toAvatarLayers } from '../data/avatar';
import { getPresetById, inferPresetFromLegacy } from '../data/avatarPresets';
import { computeNetWorthBreakdown } from './scoreCalc';

export const LS_SAVE_KEY = 'kpi_active_game_v1'; // Legacy key (kept for backward compatibility)
export const LS_AUTOSAVE_KEY = 'kpi_autosave_v2';
export const LS_HISTORY_KEY = 'kpi_history_v1';
export const LS_PROFILE_KEY = 'kpi_profile_v1';
export const LS_LEADERBOARD_KEY = 'kpi_leaderboard_v1';
export const LS_CLAIMED_SCORES_KEY = 'kpi_claimed_scores_v1';
export const SAVE_SCHEMA_VERSION = 2;

export function getManualSlotKey(slot: 1 | 2 | 3): string {
  return `kpi_manual_slot_${slot}_v2`;
}

export function getManualSlotMetaKey(slot: 1 | 2 | 3): string {
  return `kpi_manual_slot_meta_${slot}_v2`;
}

export function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocalJson<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Single net worth calculation including cash, properties (70%), businesses,
 * investments (saham, emas, reksadana, kripto), minus remaining debts.
 */
export function calcNetWorthFromState(state: GameState): number {
  return computeNetWorthBreakdown(state).netWorth;
}

function normalizeLoadedGame(loaded: GameState): GameState {
  const normalized: GameState = {
    ...loaded,
    log: Array.isArray(loaded.log) ? loaded.log.slice(-1000) : [],
    actionRecords: Array.isArray(loaded.actionRecords) ? loaded.actionRecords.slice(-5000) : [],
    properties: Array.isArray(loaded.properties) ? loaded.properties : [],
    debts: Array.isArray(loaded.debts) ? loaded.debts : [],
    businesses: Array.isArray(loaded.businesses) ? loaded.businesses : [],
    investments: Array.isArray(loaded.investments) ? loaded.investments : [],
    parties: Array.isArray(loaded.parties) ? loaded.parties : [],
    delayedEffects: Array.isArray(loaded.delayedEffects) ? loaded.delayedEffects : [],
    activeElection: loaded.activeElection ?? null,
    pendingEvent: loaded.pendingEvent ?? null,
  };
  const existingPreset = getPresetById(normalized.avatar?.presetId);
  if (!existingPreset || (existingPreset.gender !== 'any' && existingPreset.gender !== normalized.gender)) {
    const layers = toAvatarLayers(normalized.avatar, normalized.gender);
    const inferred = inferPresetFromLegacy(
      normalized.gender,
      layers.rambut,
      layers.baju,
      layers.warnaBaju,
      layers.aksesori,
    );
    normalized.avatar = fromAvatarLayers(layers, inferred.id);
  }
  return normalized;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function isValidGameEnvelope(value: unknown): value is GameState {
  if (!isRecord(value)) return false;
  const game = value;
  const statsRecord = isRecord(game.stats) ? game.stats : null;
  const stats = Boolean(statsRecord &&
    ['kesehatan', 'kecerdasan', 'karisma', 'integritas', 'popularitas', 'jaringan'].every((key) =>
      typeof statsRecord[key] === 'number' && Number.isFinite(statsRecord[key])));
  const education = isRecord(game.education) && typeof game.education.currentLevel === 'string' &&
    Array.isArray(game.education.completedLevels);
  const family = isRecord(game.family) && Array.isArray(game.family.children) &&
    Array.isArray(game.family.parentsAndSiblings);
  const arrays = ['properties', 'debts', 'businesses', 'parties', 'delayedEffects', 'log', 'actionRecords']
    .every((key) => Array.isArray(game[key]));
  return typeof game.id === 'string' && game.id.length > 0 &&
    ['active', 'retired', 'deceased', 'imprisoned'].includes(game.status as string) &&
    isRecord(game.career) && Number.isInteger(game.year) && Number.isFinite(game.year) &&
    typeof game.age === 'number' && Number.isInteger(game.age) && game.age >= 0 && game.age <= 130 &&
    stats && education && family && arrays && isRecord(game.budget) &&
    typeof game.cash === 'number' && Number.isFinite(game.cash) &&
    (game.investments === undefined || Array.isArray(game.investments)) &&
    (game.pendingEvent === undefined || game.pendingEvent === null || isRecord(game.pendingEvent)) &&
    (game.activeElection === undefined || game.activeElection === null || isRecord(game.activeElection));
}

function compareSaveProgress(a: GameState, b: GameState): number {
  const yearDiff = a.year - b.year;
  if (yearDiff !== 0) return yearDiff;
  const ageDiff = a.age - b.age;
  if (ageDiff !== 0) return ageDiff;
  const actionDiff = (a.actionRecords?.length ?? 0) - (b.actionRecords?.length ?? 0);
  if (actionDiff !== 0) return actionDiff;
  return (a.log?.length ?? 0) - (b.log?.length ?? 0);
}

export function trimGameHistory(state: GameState): GameState {
  const log = Array.isArray(state.log) ? state.log.slice(-1000) : [];
  const actionRecords = Array.isArray(state.actionRecords) ? state.actionRecords.slice(-5000) : [];
  if (log.length === (state.log?.length ?? 0) && actionRecords.length === (state.actionRecords?.length ?? 0)) {
    return state;
  }
  return { ...state, log, actionRecords };
}

/**
 * Saves exclusively to the autosave slot (never overwrites manual slots 1-3).
 */
export function saveGameToLocal(state: GameState): boolean {
  const bounded = trimGameHistory(state);
  let ok = writeLocalJson(LS_AUTOSAVE_KEY, bounded);
  try {
    // Salinan lama hanya memakan kuota. Dibuang hanya jika autosave masih ada.
    if (localStorage.getItem(LS_AUTOSAVE_KEY) !== null) {
      localStorage.removeItem(LS_SAVE_KEY);
      if (!ok) ok = writeLocalJson(LS_AUTOSAVE_KEY, bounded);
    }
  } catch {
    // penyimpanan diblokir; ok sudah false
  }
  return ok;
}

export function loadGameFromLocal(): GameState | null {
  const autosaveRaw = readLocalJson<GameState | null>(LS_AUTOSAVE_KEY, null);
  const legacyRaw = readLocalJson<GameState | null>(LS_SAVE_KEY, null);
  const autosave = isValidGameEnvelope(autosaveRaw) ? autosaveRaw : null;
  const legacy = isValidGameEnvelope(legacyRaw) ? legacyRaw : null;
  if (!autosave && !legacy) return null;

  // Prefer the save with the most progress; autosave wins ties.
  const selected = autosave && legacy
    ? (compareSaveProgress(legacy, autosave) > 0 ? legacy : autosave)
    : (autosave ?? legacy)!;
  const normalized = normalizeLoadedGame(selected);
  // Reconcile both keys so the next launch cannot select an older copy.
  saveGameToLocal(normalized);
  return normalized;
}

export function deleteLocalSave(): void {
  try {
    localStorage.removeItem(LS_AUTOSAVE_KEY);
    localStorage.removeItem(LS_SAVE_KEY);
  } catch {
    // ignore storage errors
  }
}

function getCareerLabel(state: GameState): string {
  return (
    state.career.ministerialTitle ||
    state.career.politicalTitle ||
    state.career.workTitle ||
    (state.education.currentLevel !== 'selesai' && state.education.currentLevel !== 'prasekolah'
      ? `Pelajar ${state.education.currentLevel}`
      : 'Warga Sipil')
  );
}

export function getManualSlotMeta(slot: 1 | 2 | 3): SaveSlotMeta {
  const meta = readLocalJson<SaveSlotMeta | null>(getManualSlotMetaKey(slot), null);
  if (meta && meta.exists) {
    return { ...meta, slot };
  }
  const rawState = readLocalJson<GameState | null>(getManualSlotKey(slot), null);
  if (isValidGameEnvelope(rawState)) {
    const built: SaveSlotMeta = {
      slot,
      exists: true,
      characterName: `${rawState.firstName} ${rawState.dynastyName}`.trim(),
      dynastyName: rawState.dynastyName,
      year: rawState.year,
      age: rawState.age,
      careerTitle: getCareerLabel(rawState),
      netWorth: calcNetWorthFromState(rawState),
      savedAtMs: Date.now(),
    };
    writeLocalJson(getManualSlotMetaKey(slot), built);
    return built;
  }
  return { slot, exists: false };
}

export function listManualSaveSlots(): SaveSlotMeta[] {
  return ([1, 2, 3] as const).map((slot) => getManualSlotMeta(slot));
}

export function saveGameToManualSlot(slot: 1 | 2 | 3, state: GameState): SaveSlotMeta | null {
  const bounded = trimGameHistory(state);
  const meta: SaveSlotMeta = {
    slot,
    exists: true,
    characterName: `${bounded.firstName} ${bounded.dynastyName}`.trim().slice(0, 80),
    dynastyName: bounded.dynastyName.slice(0, 80),
    year: bounded.year,
    age: bounded.age,
    careerTitle: getCareerLabel(bounded).slice(0, 100),
    netWorth: calcNetWorthFromState(bounded),
    savedAtMs: Date.now(),
  };
  const okData = writeLocalJson(getManualSlotKey(slot), bounded);
  const okMeta = writeLocalJson(getManualSlotMetaKey(slot), meta);
  return okData && okMeta ? meta : null;
}

export function loadGameFromManualSlot(slot: 1 | 2 | 3): GameState | null {
  const loaded = readLocalJson<GameState | null>(getManualSlotKey(slot), null);
  if (!isValidGameEnvelope(loaded)) return null;
  return normalizeLoadedGame(loaded);
}

export function deleteManualSaveSlot(slot: 1 | 2 | 3): void {
  try {
    localStorage.removeItem(getManualSlotKey(slot));
    localStorage.removeItem(getManualSlotMetaKey(slot));
  } catch {
    // ignore storage errors
  }
}

export function exportSavePayload(state: GameState): SaveExportPayload {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    app: 'karier-politik-indonesia',
    exportedAt: new Date().toISOString(),
    gameState: trimGameHistory(state),
  };
}

export function validateAndParseImport(
  rawText: string,
): { ok: true; state: GameState; schemaVersion: number } | { ok: false; error: string } {
  if (!rawText || rawText.trim().length === 0) {
    return { ok: false, error: 'File simpanan kosong.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { ok: false, error: 'File JSON rusak atau format tidak valid.' };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Struktur file simpanan tidak dikenali.' };
  }

  const obj = parsed as Record<string, unknown>;
  let schemaVersion = 1;
  let candidate: Record<string, unknown>;

  if ('schemaVersion' in obj && 'gameState' in obj) {
    if (obj.app !== undefined && obj.app !== 'karier-politik-indonesia') {
      return { ok: false, error: 'File ini bukan simpanan Karier Politik Indonesia.' };
    }
    const ver = Number(obj.schemaVersion);
    if (!Number.isFinite(ver) || ver < 1 || ver > SAVE_SCHEMA_VERSION) {
      return {
        ok: false,
        error: `Versi skema simpanan (${String(obj.schemaVersion)}) tidak kompatibel dengan versi aplikasi (${SAVE_SCHEMA_VERSION}).`,
      };
    }
    schemaVersion = ver;
    if (!obj.gameState || typeof obj.gameState !== 'object' || Array.isArray(obj.gameState)) {
      return { ok: false, error: 'Data permainan di dalam file tidak lengkap.' };
    }
    candidate = obj.gameState as Record<string, unknown>;
  } else {
    // Allow importing legacy v1 raw GameState JSON
    candidate = obj;
  }

  const requiredStrings = ['id', 'firstName', 'dynastyName', 'status'] as const;
  for (const field of requiredStrings) {
    if (typeof candidate[field] !== 'string' || (candidate[field] as string).length === 0) {
      return { ok: false, error: `Data tidak lengkap: kolom "${field}" tidak valid.` };
    }
  }

  if (candidate.gender !== 'male' && candidate.gender !== 'female') {
    return { ok: false, error: 'Jenis kelamin karakter di dalam file tidak valid.' };
  }

  const validStatuses = ['active', 'retired', 'deceased', 'imprisoned'];
  if (!validStatuses.includes(candidate.status as string)) {
    return { ok: false, error: 'Status permainan di dalam file tidak valid.' };
  }

  if (
    typeof candidate.year !== 'number' ||
    !Number.isFinite(candidate.year) ||
    candidate.year < 1945 ||
    candidate.year > 2400
  ) {
    return { ok: false, error: 'Tahun permainan di dalam file tidak valid.' };
  }

  if (
    typeof candidate.age !== 'number' ||
    !Number.isFinite(candidate.age) ||
    candidate.age < 0 ||
    candidate.age > 130
  ) {
    return { ok: false, error: 'Usia karakter di dalam file tidak valid.' };
  }

  if (!isRecord(candidate.stats) || !isRecord(candidate.career) ||
      !isRecord(candidate.education) || !isRecord(candidate.family) || !isRecord(candidate.budget)) {
    return {
      ok: false,
      error: 'Data simpanan tidak lengkap (statistik, karier, pendidikan, atau keluarga hilang).',
    };
  }

  const statKeys = ['kesehatan', 'kecerdasan', 'karisma', 'integritas', 'popularitas', 'jaringan'];
  const candidateStats = candidate.stats;
  if (statKeys.some((key) => typeof candidateStats[key] !== 'number' ||
      !Number.isFinite(candidateStats[key]) || (candidateStats[key] as number) < 0 ||
      (candidateStats[key] as number) > 100)) {
    return { ok: false, error: 'Nilai statistik karakter tidak valid.' };
  }
  if (typeof candidate.career.politicalLevel !== 'number' ||
      !Number.isInteger(candidate.career.politicalLevel) ||
      candidate.career.politicalLevel < 0 || candidate.career.politicalLevel > 9) {
    return { ok: false, error: 'Data tingkat karier politik tidak valid.' };
  }
  if (typeof candidate.education.currentLevel !== 'string' ||
      !Array.isArray(candidate.education.completedLevels) ||
      !Array.isArray(candidate.family.children) ||
      !Array.isArray(candidate.family.parentsAndSiblings)) {
    return { ok: false, error: 'Struktur pendidikan atau keluarga di dalam file tidak valid.' };
  }

  const arrayFields = ['properties', 'debts', 'businesses', 'parties', 'delayedEffects', 'log', 'actionRecords'];
  if (arrayFields.some((field) => !Array.isArray(candidate[field]) ||
      !(candidate[field] as unknown[]).every(isRecord))) {
    return { ok: false, error: 'Daftar aset, riwayat, atau aktivitas di dalam file tidak valid.' };
  }
  if (!(candidate.education.completedLevels as unknown[]).every((level) => typeof level === 'string') ||
      !(candidate.family.children as unknown[]).every((child) =>
        isRecord(child) && typeof child.id === 'string' && typeof child.name === 'string' &&
        typeof child.age === 'number' && isRecord(child.stats)
      ) ||
      !(candidate.family.parentsAndSiblings as unknown[]).every((member) =>
        isRecord(member) && typeof member.name === 'string' && typeof member.age === 'number'
      )) {
    return { ok: false, error: 'Isi daftar pendidikan atau anggota keluarga tidak valid.' };
  }
  if (!(candidate.log as unknown[]).every((entry) =>
        isRecord(entry) && typeof entry.year === 'number' && typeof entry.age === 'number' && typeof entry.text === 'string')) {
    return { ok: false, error: 'Format catatan riwayat permainan tidak valid.' };
  }
  if (!(candidate.actionRecords as unknown[]).every((entry) =>
        isRecord(entry) && typeof entry.year === 'number' && typeof entry.age === 'number' &&
        typeof entry.type === 'string' && typeof entry.officeLevel === 'number')) {
    return { ok: false, error: 'Format catatan aktivitas permainan tidak valid.' };
  }
  if (candidate.investments !== undefined && (!Array.isArray(candidate.investments) ||
      !(candidate.investments as unknown[]).every(isRecord))) {
    return { ok: false, error: 'Daftar investasi di dalam file tidak valid.' };
  }
  if (candidate.market !== undefined && (!isRecord(candidate.market) ||
      typeof candidate.market.year !== 'number' || !isRecord(candidate.market.indices) ||
      !isRecord(candidate.market.history) || !isRecord(candidate.market.lastChanges))) {
    return { ok: false, error: 'Data kondisi pasar investasi di dalam file tidak valid.' };
  }
  if (candidate.pendingEvent !== null && candidate.pendingEvent !== undefined &&
      (!isRecord(candidate.pendingEvent) || !Array.isArray(candidate.pendingEvent.choices) ||
       candidate.pendingEvent.choices.length === 0)) {
    return { ok: false, error: 'Data kejadian aktif di dalam file tidak valid.' };
  }
  if (candidate.activeElection !== null && candidate.activeElection !== undefined &&
      (!isRecord(candidate.activeElection) || typeof candidate.activeElection.year !== 'number' ||
       typeof candidate.activeElection.targetLevel !== 'number')) {
    return { ok: false, error: 'Data pemilu aktif di dalam file tidak valid.' };
  }
  if (typeof candidate.cash !== 'number' || !Number.isFinite(candidate.cash)) {
    return { ok: false, error: 'Saldo kas di dalam file tidak valid.' };
  }

  const normalized = normalizeLoadedGame(candidate as unknown as GameState);
  return { ok: true, state: normalized, schemaVersion };
}

export function hasHistoryForGame(records: CareerHistoryRecord[], gameId: string): boolean {
  if (!gameId) return false;
  return records.some((r) => r.gameId === gameId);
}

export function getClaimedScoreIds(): string[] {
  const stored = readLocalJson<unknown>(LS_CLAIMED_SCORES_KEY, []);
  return Array.isArray(stored)
    ? stored.filter((value): value is string => typeof value === 'string').slice(-1000)
    : [];
}

export function markScoreClaimed(claimId: string): boolean {
  if (!claimId) return false;
  const list = getClaimedScoreIds();
  if (list.includes(claimId)) return true;
  const saved = writeLocalJson(LS_CLAIMED_SCORES_KEY, [...list.slice(-999), claimId]);
  return saved && hasClaimedScore(claimId);
}

export function hasClaimedScore(claimId: string): boolean {
  if (!claimId) return false;
  return getClaimedScoreIds().includes(claimId);
}

export function createHistoryRecord(
  state: GameState,
  verifiedScore: number,
  extra?: {
    endingTitle?: string;
    endingSummary?: string;
    achievements?: string[];
  },
): CareerHistoryRecord {
  const party = state.parties.find((p) => p.id === state.career.partyId);
  return {
    id: sanitizeId(`hist_${state.year}_${state.id.slice(-8)}_${Date.now()}`),
    gameId: state.id,
    characterName: `${state.firstName} ${state.dynastyName}`.slice(0, 80),
    dynastyName: state.dynastyName.slice(0, 80),
    provinceName: state.provinceName.slice(0, 80),
    regencyName: state.regencyName.slice(0, 80),
    finalOfficeTitle: (
      state.career.ministerialTitle ||
      state.career.politicalTitle ||
      state.career.workTitle ||
      'Warga Sipil'
    ).slice(0, 100),
    finalOfficeLevel: clamp(Math.round(state.career.politicalLevel), 0, 9),
    endReason: (state.endReason || 'Pensiun dengan hormat').slice(0, 120),
    finalAge: clamp(Math.round(state.age), 0, 130),
    finalYear: clamp(Math.round(state.year), 1945, 2400),
    finalNetWorth: clamp(calcNetWorthFromState(state), -1000000000, 100000000000),
    verifiedScore: clamp(Math.round(verifiedScore), 0, 250000),
    generation: clamp(Math.round(state.generation), 1, 100),
    partyName: (party?.shortName || 'Independen').slice(0, 80),
    electionWins: clamp(Math.round(state.electionWins), 0, 100),
    ottCount: clamp(Math.round(state.ottCount), 0, 50),
    createdAtMs: Date.now(),
    endingTitle: extra?.endingTitle?.slice(0, 80),
    endingSummary: extra?.endingSummary?.slice(0, 280),
    achievements: extra?.achievements?.slice(0, 40),
  };
}

export function publishLocalLeaderboardEntry(
  profile: UserProfile,
  state: GameState,
  verifiedScore: number,
): LeaderboardRow {
  const weekKey = getWeekKey();
  const dayKey = getDayKey();
  const charId = sanitizeId(`${state.firstName}_${state.dynastyName}_${state.generation}`);
  const entryId = sanitizeId(`${weekKey}_${charId}`);

  const row: LeaderboardRow = {
    id: entryId,
    ownerId: 'local',
    playerDisplayName: (profile.displayName || state.firstName).slice(0, 60),
    characterName: state.firstName.slice(0, 80),
    dynastyName: state.dynastyName.slice(0, 80),
    officeTitle: (
      state.career.ministerialTitle ||
      state.career.politicalTitle ||
      state.career.workTitle ||
      'Warga Sipil'
    ).slice(0, 100),
    officeLevel: clamp(Math.round(state.career.politicalLevel), 0, 9),
    provinceName: state.provinceName.slice(0, 80),
    verifiedScore: clamp(Math.round(verifiedScore), 0, 250000),
    weekKey,
    dayKey,
    generation: clamp(Math.round(state.generation), 1, 100),
    frameId: sanitizeId(profile.activeFrame).slice(0, 40),
  };

  const existing = readLocalJson<LeaderboardRow[]>(LS_LEADERBOARD_KEY, []);
  const idx = existing.findIndex((r) => r.id === entryId);
  if (idx >= 0) {
    existing[idx] = {
      ...row,
      verifiedScore: Math.max(existing[idx].verifiedScore, row.verifiedScore),
    };
  } else {
    existing.push(row);
  }
  existing.sort((a, b) => b.verifiedScore - a.verifiedScore);
  writeLocalJson(LS_LEADERBOARD_KEY, existing.slice(0, 50));
  return row;
}

export function fetchLocalLeaderboard(mode: 'weekly' | 'daily'): LeaderboardRow[] {
  const keyField = mode === 'weekly' ? 'weekKey' : 'dayKey';
  const keyValue = mode === 'weekly' ? getWeekKey() : getDayKey();
  const rows = readLocalJson<LeaderboardRow[]>(LS_LEADERBOARD_KEY, []);
  return rows
    .filter((r) => r[keyField] === keyValue)
    .sort((a, b) => b.verifiedScore - a.verifiedScore)
    .slice(0, 25);
}
