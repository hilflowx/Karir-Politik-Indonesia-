import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  Crown,
  FileText,
  GitMerge,
  Globe2,
  History,
  Landmark,
  Layers,
  LogOut,
  MapPin,
  RefreshCw,
  Scale,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  CABINET_RESHUFFLE_TIMELINE,
  CABINET_SIZE_PRESETS,
  CabinetGroup,
  CabinetMember,
  MINISTRY_MERGE_RECOMMENDATIONS,
  PARTY_LEADERS_MAP,
} from '../../data/indonesiaArchive';
import { getPartyColor } from '../../data/indonesiaLife';
import {
  buildCabinetSlots,
  enactPresidentialPolicy,
  ensurePresidencyMeta,
  evaluateCabinetFormation,
  getActiveCabinetRoster,
  getCabinetCandidatePool,
  getCabinetStructureSummary,
  getCurrentDynamicPresident,
  getDefaultMergedSectors,
  getFigureDisplayAge,
  getRecommendedCabinetAssignments,
  performPlayerCabinetReshuffle,
  PLAYER_PRESIDENT_POLICIES,
  PlayerMinisterOverlay,
  savePlayerCabinetFormation,
} from '../../lib/presidencyEngine';
import {
  formatNameWithDegree,
  getPoliticalOfficeResignInfo,
  resignFromPoliticalOffice,
} from '../../lib/gameEngine';
import { CabinetPresetId, GameState, Gender } from '../../types/game';
import { PixelAvatarSprite } from '../PixelStage';
import { ConfirmDialog } from '../ConfirmDialog';
import { UnderlineSubTabBar } from '../SubMenuBar';
import { pickCharacterAvatarConfig } from '../../data/avatarPresets';

interface PalaceCabinetTabProps {
  game: GameState;
  onUpdate?: (next: GameState, toast?: string) => void;
  onSound?: (kind: 'click' | 'good' | 'warn' | 'coin' | 'gavel' | 'fanfare' | 'ott' | 'levelup') => void;
}

const FEMALE_NAME_HINTS = [
  'megawati',
  'larasati',
  'nadia',
  'rina',
  'ratna',
  'dewi',
  'kartika',
  'siti',
  'clarissa',
  'amalia',
  'citra',
  'salsabila',
  'andi tenri',
  'putri',
  'wati',
  'lestari',
];

function inferFigureGender(name: string): Gender {
  const lower = name.toLowerCase();
  return FEMALE_NAME_HINTS.some((hint) => lower.includes(hint)) ? 'female' : 'male';
}

const GROUP_META: Record<
  CabinetGroup,
  {
    title: string;
    subtitle: string;
    badgeClass: string;
    iconWrapClass: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  menko: {
    title: 'Kementerian Koordinator',
    subtitle: 'Menyelaraskan program strategis lintas kementerian',
    badgeClass: 'bg-[#FFF0CC] text-[#7A4B08] dark:bg-[#463616] dark:text-[#FFD878]',
    iconWrapClass: 'bg-[#FFF0CC] text-[#8C5A0B] border-[#C99B3B]/45 dark:bg-[#463616] dark:text-[#FFD878] dark:border-[#C99B3B]/40',
    icon: Crown,
  },
  strategis: {
    title: 'Kementerian Strategis & Politik',
    subtitle: 'Pemerintahan umum, keamanan, diplomasi, agama, dan hukum',
    badgeClass: 'bg-[#E3ECFA] text-[#1E457A] dark:bg-[#1E2E48] dark:text-[#98C2FF]',
    iconWrapClass: 'bg-[#E3ECFA] text-[#1E457A] border-[#4A89B8]/35 dark:bg-[#1E2E48] dark:text-[#98C2FF] dark:border-[#5E93D6]/35',
    icon: Shield,
  },
  ekonomi_sosial: {
    title: 'Kementerian Ekonomi, Infrastruktur & SDM',
    subtitle: 'Pembangunan fisik, keuangan, pendidikan, kesehatan, dan kesejahteraan',
    badgeClass: 'bg-[#E2F3E4] text-[#225C2A] dark:bg-[#1D3522] dark:text-[#8BE696]',
    iconWrapClass: 'bg-[#E2F3E4] text-[#225C2A] border-[#4B9A52]/35 dark:bg-[#1D3522] dark:text-[#8BE696] dark:border-[#5AB567]/35',
    icon: TrendingUp,
  },
  lembaga: {
    title: 'Lembaga Setingkat Menteri',
    subtitle: 'Koordinasi kepresidenan, perencanaan nasional, dan penegakan hukum',
    badgeClass: 'bg-[#F3E6FA] text-[#5B2A73] dark:bg-[#311F3D] dark:text-[#D5A6EE]',
    iconWrapClass: 'bg-[#F3E6FA] text-[#5B2A73] border-[#8D5AB0]/35 dark:bg-[#311F3D] dark:text-[#D5A6EE] dark:border-[#A470C9]/35',
    icon: Scale,
  },
};

function getMinisterRoleIcon(
  memberId: string,
  group: CabinetGroup,
): React.ComponentType<{ className?: string }> {
  const map: Record<string, React.ComponentType<{ className?: string }>> = {
    menko_polkam: ShieldCheck,
    menko_ekon: TrendingUp,
    menko_pmk: Users,
    menko_infra: Landmark,
    mensesneg: FileText,
    mendagri: MapPin,
    menlu: Globe2,
    menhan: Shield,
    menag: BookOpen,
    menkumham: Scale,
    ksp: Crown,
    bappenas: Layers,
    jaksa_agung: Scale,
    kapolri: ShieldCheck,
  };
  return map[memberId] ?? (group === 'ekonomi_sosial' ? Briefcase : GROUP_META[group].icon);
}

const GROUP_ORDER: CabinetGroup[] = ['menko', 'strategis', 'ekonomi_sosial', 'lembaga'];

export function PalaceCabinetTab({ game, onUpdate, onSound }: PalaceCabinetTabProps) {
  const presMeta = ensurePresidencyMeta(game);
  const currentPres = getCurrentDynamicPresident(presMeta);
  const yearsLeft = Math.max(0, presMeta.currentTermEnd - game.year);
  const isPlayerPresident = Boolean(currentPres.isPlayer && game.career.politicalLevel >= 9 && onUpdate);

  const [sub, setSub] = useState<'cabinet' | 'structure' | 'reshuffle' | 'coalition'>('cabinet');
  const [groupFilter, setGroupFilter] = useState<'all' | CabinetGroup>('all');
  const [cabinetSearch, setCabinetSearch] = useState('');
  const [notice, setNotice] = useState<{ text: string; tone: 'ok' | 'warn' } | null>(null);
  const [confirmResignOpen, setConfirmResignOpen] = useState(false);

  // Quick inline reshuffle state (Kabinet Aktif tab)
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [pickedCandidate, setPickedCandidate] = useState<string>('');
  const [candidateFilter, setCandidateFilter] = useState<'all' | 'teknokrat' | 'partai'>('all');

  // Cabinet structure & builder draft state
  const [draftName, setDraftName] = useState<string>(
    presMeta.cabinetName || (currentPres.isPlayer ? `Kabinet Pemerintahan ${currentPres.name}` : ''),
  );
  const [draftPreset, setDraftPreset] = useState<CabinetPresetId>(presMeta.cabinetPreset ?? 'ramping');
  const [draftMerged, setDraftMerged] = useState<Record<string, boolean>>(() => ({
    ...getDefaultMergedSectors(presMeta.cabinetPreset ?? 'ramping'),
    ...(presMeta.mergedSectors ?? {}),
  }));
  const [draftAssignments, setDraftAssignments] = useState<Record<string, string>>(
    () => ({ ...(presMeta.customCabinet ?? {}) }),
  );
  const [builderFilter, setBuilderFilter] = useState<'all' | CabinetGroup>('all');

  const playerMinister: PlayerMinisterOverlay | undefined = useMemo(() => {
    if (currentPres.isPlayer) return undefined;
    if (game.career.politicalLevel !== 8 && !game.career.ministerialTitle) return undefined;
    const playerParty = game.parties.find((p) => p.id === game.career.partyId);
    const title = game.career.ministerialTitle?.trim() || game.career.politicalTitle || 'Menteri Kabinet';
    return {
      name: formatNameWithDegree(game.firstName, game.dynastyName, game.education),
      gender: game.gender,
      ministerialTitle: title,
      partyId: playerParty?.id,
      partyOrBg: playerParty ? playerParty.shortName : 'Profesional / Teknokrat',
      isTechnocrat: !playerParty,
    };
  }, [
    currentPres.isPlayer,
    game.career.politicalLevel,
    game.career.ministerialTitle,
    game.career.politicalTitle,
    game.career.partyId,
    game.parties,
    game.firstName,
    game.dynastyName,
    game.education,
    game.gender,
  ]);

  const activeCabinet = getActiveCabinetRoster(
    presMeta,
    currentPres,
    game.parties,
    undefined,
    playerMinister,
  );
  const activeSummary = getCabinetStructureSummary(activeCabinet.preset, activeCabinet.mergedSectors);
  const dynamicTransitions = presMeta.history.filter((h) => h.order > 8).reverse();
  const playerReshuffles = presMeta.reshuffleHistory ?? [];
  const canPolicyThisYear = presMeta.lastPolicyYear !== game.year;
  const needsInitialCabinet = isPlayerPresident && !presMeta.cabinetConfirmedYear;

  const presGender: Gender = currentPres.isPlayer ? game.gender : inferFigureGender(currentPres.name);
  const presSuitColor = getPartyColor(currentPres.partyId);

  const getFigureAge = (name: string): number =>
    getFigureDisplayAge(name, game.year, presMeta.politicians);
  const currentPresAge = currentPres.isPlayer
    ? game.age
    : getFigureAge(currentPres.name);

  // Candidate pool for pickers
  const vpFirst = currentPres.vicePresident.split('·')[0].trim();
  const allCandidates = useMemo(
    () => getCabinetCandidatePool(presMeta, game.parties, [currentPres.name, vpFirst]),
    [presMeta, game.parties, currentPres.name, vpFirst],
  );

  // Filtered roster for Kabinet Aktif view
  const filteredMembers = useMemo(() => {
    const q = cabinetSearch.trim().toLowerCase();
    return activeCabinet.members.filter((m) => {
      if (groupFilter !== 'all' && m.group !== groupFilter) return false;
      if (!q) return true;
      return (
        m.role.toLowerCase().includes(q) ||
        m.name.toLowerCase().includes(q) ||
        m.partyOrBg.toLowerCase().includes(q)
      );
    });
  }, [activeCabinet.members, groupFilter, cabinetSearch]);

  const groupCounts = useMemo(() => {
    const counts: Record<CabinetGroup, number> = {
      menko: 0,
      strategis: 0,
      ekonomi_sosial: 0,
      lembaga: 0,
    };
    for (const m of activeCabinet.members) {
      counts[m.group] += 1;
    }
    return counts;
  }, [activeCabinet.members]);

  // Live draft calculation for Struktur & Susun Kabinet tab
  const draftSlots = useMemo(
    () => buildCabinetSlots(draftPreset, draftMerged),
    [draftPreset, draftMerged],
  );
  const draftRoster = useMemo(
    () =>
      getActiveCabinetRoster(
        presMeta,
        currentPres,
        game.parties,
        {
          cabinetName: draftName || undefined,
          preset: draftPreset,
          mergedSectors: draftMerged,
          customCabinet: draftAssignments,
        },
        playerMinister,
      ),
    [presMeta, currentPres, game.parties, draftName, draftPreset, draftMerged, draftAssignments, playerMinister],
  );
  const draftEval = useMemo(
    () => evaluateCabinetFormation(draftPreset, draftMerged, draftRoster.members),
    [draftPreset, draftMerged, draftRoster.members],
  );
  const activeEval = useMemo(
    () => evaluateCabinetFormation(activeCabinet.preset, activeCabinet.mergedSectors, activeCabinet.members),
    [activeCabinet.preset, activeCabinet.mergedSectors, activeCabinet.members],
  );
  const shownEval = isPlayerPresident ? draftEval : activeEval;

  const visibleDraftMembers = useMemo(
    () => (builderFilter === 'all' ? draftRoster.members : draftRoster.members.filter((m) => m.group === builderFilter)),
    [draftRoster.members, builderFilter],
  );

  // Non-Presidents always view the real active cabinet structure (read-only)
  const effectivePreset: CabinetPresetId = isPlayerPresident ? draftPreset : activeCabinet.preset;
  const effectiveMerged: Record<string, boolean> = isPlayerPresident
    ? draftMerged
    : activeCabinet.mergedSectors;

  const handleSelectPreset = (presetId: CabinetPresetId) => {
    if (!isPlayerPresident) return;
    setDraftPreset(presetId);
    setDraftMerged(getDefaultMergedSectors(presetId));
    onSound?.('click');
  };

  const handleToggleMerge = (sectorId: string) => {
    if (!isPlayerPresident) return;
    setDraftMerged((prev) => ({
      ...prev,
      [sectorId]: !prev[sectorId],
    }));
    onSound?.('click');
  };

  const handleAutoFillRecommended = () => {
    const recommended = getRecommendedCabinetAssignments(draftSlots, allCandidates);
    setDraftAssignments(recommended);
    setNotice({
      text: `Seluruh ${draftSlots.length} kursi kabinet diisi otomatis sesuai rekomendasi keahlian tanpa nama ganda.`,
      tone: 'ok',
    });
    onSound?.('good');
  };

  const handleSaveCabinet = () => {
    if (!onUpdate) return;
    const effectiveAssignments: Record<string, string> = {};
    for (const m of draftRoster.members) {
      effectiveAssignments[m.id] = m.name;
    }
    const res = savePlayerCabinetFormation(game, {
      cabinetName: draftName.trim() || `Kabinet Pemerintahan ${currentPres.name}`,
      preset: draftPreset,
      mergedSectors: draftMerged,
      customCabinet: effectiveAssignments,
    });
    if (res.error) {
      setNotice({ text: res.error, tone: 'warn' });
      onSound?.('warn');
    } else {
      onUpdate(res.state, res.summary);
      setNotice({ text: res.summary ?? 'Kabinet berhasil disahkan.', tone: 'ok' });
      setSub('cabinet');
      onSound?.('fanfare');
    }
  };

  const renderMinisterCard = (m: CabinetMember) => {
    const isEditing = editingSlotId === m.id;
    const isMenko = m.group === 'menko';
    const filteredCands = allCandidates.filter((c) => {
      if (c.name === m.name) return false;
      if (candidateFilter === 'teknokrat') return c.isTechnocrat;
      if (candidateFilter === 'partai') return !c.isTechnocrat;
      return true;
    });

    const grpMeta = GROUP_META[m.group];
    const RoleIcon = getMinisterRoleIcon(m.id, m.group);

    return (
      <div
        key={m.id}
        className={`rounded-xl border transition-colors p-3 flex flex-col justify-between gap-2.5 min-w-0 ${
          m.isPlayer
            ? 'bg-[#FFF5DC] dark:bg-[#3A2B18] border-2 border-[#B83224] dark:border-[#FFD06B]'
            : isMenko
              ? 'bg-[#FFF7E2] dark:bg-[#2F271B] border-[#C99B3B]/55 dark:border-[#B58932]/50'
              : 'bg-[#FFFDF7] dark:bg-[#241E2E] border-[#3E2C1E]/20 dark:border-white/12'
        }`}
      >
        {/* Role header */}
        <div className="space-y-1 min-w-0">
          <div className="flex items-start gap-2">
            <div
              className={`w-7 h-7 rounded-lg border flex items-center justify-center shrink-0 ${grpMeta.iconWrapClass}`}
              aria-hidden="true"
            >
              <RoleIcon className="w-3.5 h-3.5" />
            </div>
            <div className="min-w-0 flex-1 flex items-start justify-between gap-1.5">
              <div className="text-[11px] font-bold text-[#9C2A1E] dark:text-[#FFD06B] leading-snug pt-0.5">
                {m.role}
              </div>
              {m.mergedFrom && (
                <span
                  title={m.mergedFrom}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#E4F0E6] dark:bg-[#1E3325] text-[#225C2A] dark:text-[#8BE696] text-[10px] font-bold shrink-0"
                >
                  <GitMerge className="w-2.5 h-2.5" />
                  <span>Gabung</span>
                </span>
              )}
            </div>
          </div>
          {m.mergedFrom && (
            <div className="text-[10px] text-[#4A6B4F] dark:text-[#98CFA0] leading-tight pl-9">
              {m.mergedFrom}
            </div>
          )}
        </div>

        {/* Minister identity row */}
        <div className="flex items-center gap-2.5 min-w-0 pt-1 border-t border-[#3E2C1E]/10 dark:border-white/10">
          <div className="bg-[#EFE2C5] dark:bg-[#31283F] border border-[#3E2C1E]/30 dark:border-[#7B6B92]/50 rounded-lg w-10 h-10 overflow-hidden flex items-center justify-center shrink-0">
            <PixelAvatarSprite
              variant="bust"
              gender={m.isPlayer ? game.gender : m.gender}
              age={m.isPlayer ? game.age : getFigureAge(m.name)}
              politicalLevel={isMenko ? 8 : 7}
              suitColor={getPartyColor(m.partyId ?? 'independen')}
              avatar={
                m.isPlayer
                  ? game.avatar
                  : pickCharacterAvatarConfig(`min:${m.name}`, m.gender, 'minister', getFigureAge(m.name))
              }
              seed={m.isPlayer ? `${game.firstName}:${game.dynastyName}` : `min:${m.name}`}
              size={40}
              className="w-full h-full"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[13px] font-extrabold text-[#1C130C] dark:text-white leading-tight truncate">
                {m.name}
              </span>
              {m.isPlayer && (
                <span className="px-1.5 py-0.5 rounded bg-[#B83224] dark:bg-[#FFD06B] text-white dark:text-[#1C130C] text-[10px] font-extrabold shrink-0">
                  Anda
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
              <span
                className={`text-[11px] font-semibold truncate ${
                  m.isTechnocrat
                    ? 'text-[#256632] dark:text-[#8BE092]'
                    : 'text-[#5A4231] dark:text-[#DDD2EC]'
                }`}
              >
                {m.partyOrBg} · {m.isPlayer ? game.age : getFigureAge(m.name)} thn
              </span>
            </div>
          </div>
        </div>

        {/* President inline swap control */}
        {isPlayerPresident && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => {
                if (isEditing) {
                  setEditingSlotId(null);
                  setPickedCandidate('');
                } else {
                  setEditingSlotId(m.id);
                  setCandidateFilter('all');
                  const firstAlt = allCandidates.find((c) => c.name !== m.name);
                  setPickedCandidate(firstAlt?.name ?? '');
                }
              }}
              className="px-btn w-full px-2.5 py-1.5 text-[11px] font-bold min-h-[32px] inline-flex items-center justify-center gap-1.5 cursor-pointer bg-[#FFFBF0] dark:bg-[#2F273B] text-[#1C130C] dark:text-[#FFD06B]"
            >
              <RefreshCw className="w-3 h-3" />
              <span>{isEditing ? 'Batal' : 'Ganti Menteri'}</span>
            </button>

            {isEditing && (
              <div className="mt-2 p-2.5 rounded-lg bg-[#F5ECDA] dark:bg-[#1E1927] border border-[#3E2C1E]/20 dark:border-white/10 space-y-2">
                <div className="flex gap-1">
                  {(
                    [
                      ['all', 'Semua'],
                      ['teknokrat', 'Teknokrat'],
                      ['partai', 'Partai'],
                    ] as const
                  ).map(([fk, fl]) => (
                    <button
                      key={fk}
                      type="button"
                      onClick={() => {
                        setCandidateFilter(fk);
                        const nextList = allCandidates.filter((c) => {
                          if (c.name === m.name) return false;
                          if (fk === 'teknokrat') return c.isTechnocrat;
                          if (fk === 'partai') return !c.isTechnocrat;
                          return true;
                        });
                        if (!nextList.some((c) => c.name === pickedCandidate)) {
                          setPickedCandidate(nextList[0]?.name ?? '');
                        }
                      }}
                      className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer flex-1 ${
                        candidateFilter === fk
                          ? 'bg-[#B83224] text-white'
                          : 'bg-[#FFFDF7] dark:bg-[#2B2437] text-[#3B2A1E] dark:text-[#E3DAF0]'
                      }`}
                    >
                      {fl}
                    </button>
                  ))}
                </div>
                <select
                  value={pickedCandidate}
                  onChange={(e) => setPickedCandidate(e.target.value)}
                  className="w-full min-w-0 px-2 py-1.5 text-xs font-semibold rounded border border-[#3E2C1E]/35 dark:border-[#6A5C7E]/60 bg-[#FFFDF7] dark:bg-[#272133] text-[#1C130C] dark:text-white"
                >
                  {filteredCands.map((cand) => (
                    <option key={cand.id} value={cand.name}>
                      {cand.name} ({cand.partyLabel})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!pickedCandidate}
                  onClick={() => {
                    if (!onUpdate || !pickedCandidate) return;
                    const res = performPlayerCabinetReshuffle(game, m.id, pickedCandidate);
                    if (res.error) {
                      setNotice({ text: res.error, tone: 'warn' });
                      onSound?.('warn');
                    } else {
                      onUpdate(res.state, res.summary);
                      setDraftAssignments((prev) => ({ ...prev, [m.id]: pickedCandidate }));
                      setNotice({ text: res.summary ?? 'Menteri berhasil diganti.', tone: 'ok' });
                      setEditingSlotId(null);
                      setPickedCandidate('');
                      onSound?.('gavel');
                    }
                  }}
                  className="px-btn-primary w-full px-3 py-1.5 text-xs font-bold min-h-[34px] cursor-pointer"
                >
                  Lantik Menteri
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Clean Unified Palace Hero + Single Hairline KPI Strip */}
      <div className="px-card p-4 sm:p-5 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="bg-[#EFE2C5] dark:bg-[#352C44] border border-[#3E2C1E]/35 dark:border-[#8B7BA3]/60 rounded-xl w-14 h-14 overflow-hidden flex items-center justify-center shrink-0">
            <PixelAvatarSprite
              variant="bust"
              gender={presGender}
              age={currentPresAge}
              politicalLevel={9}
              suitColor={presSuitColor}
              avatar={
                currentPres.isPlayer
                  ? game.avatar
                  : pickCharacterAvatarConfig(`pres:${currentPres.name}`, presGender, 'president', currentPresAge)
              }
              seed={currentPres.isPlayer ? `${game.firstName}:${game.dynastyName}` : `pres:${currentPres.name}`}
              size={56}
              className="w-full h-full"
            />
          </div>
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="text-[11px] font-bold text-[#B83224] dark:text-[#FFD06B]">
              Istana Negara · Presiden ke-{currentPres.order}
              {currentPres.isPlayer ? ' (Anda)' : ''}
            </div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#1C130C] dark:text-white leading-snug break-words">
              {currentPres.name}
            </h2>
            <div className="text-xs text-[#4A3525] dark:text-[#E3DAF0]">
              Wapres: <strong className="text-[#1C130C] dark:text-white">{currentPres.vicePresident}</strong>
              {' · '}
              <span>{activeCabinet.cabinetName}</span>
            </div>
          </div>
        </div>

        {/* Public Approval Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#4A3525] dark:text-[#E3DAF0]">Kepuasan Publik Nasional</span>
            <span className="px-num font-extrabold text-[#1C130C] dark:text-white">
              {Math.round(game.publicApproval)}% ·{' '}
              {game.publicApproval >= 75
                ? 'Sangat Baik'
                : game.publicApproval >= 55
                  ? 'Baik'
                  : game.publicApproval >= 35
                    ? 'Cukup'
                    : 'Rendah'}
            </span>
          </div>
          <div className="h-2 w-full rounded-full bg-[#EFE2C5] dark:bg-[#352C44] overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                game.publicApproval >= 65
                  ? 'bg-[#2F7536] dark:bg-[#5FB867]'
                  : game.publicApproval >= 40
                    ? 'bg-[#E5A93B]'
                    : 'bg-[#B83224]'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, game.publicApproval))}%` }}
            />
          </div>
        </div>

        {/* Single Hairline-Divided 4-Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[#3E2C1E]/12 dark:border-white/10">
          <div className="min-w-0">
            <div className="text-[11px] text-[#5E4634] dark:text-[#CFC3E0]">Periode Aktif</div>
            <div className="px-num text-sm font-extrabold text-[#1C130C] dark:text-white mt-0.5">
              {presMeta.currentTermStart}–{presMeta.currentTermEnd}
            </div>
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-[#5E4634] dark:text-[#CFC3E0]">Jadwal Pilpres</div>
            <div className="px-num text-sm font-extrabold text-[#B83224] dark:text-[#FFD06B] mt-0.5">
              {yearsLeft > 0 ? `${yearsLeft} thn lagi` : 'Tahun Ini'}
            </div>
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-[#5E4634] dark:text-[#CFC3E0]">Kursi Kabinet</div>
            <div className="px-num text-sm font-extrabold text-[#1C130C] dark:text-white mt-0.5">
              {activeCabinet.members.length} Kursi
            </div>
            <div className="text-[11px] text-[#5E4634] dark:text-[#CFC3E0]">
              {groupCounts.menko} Menko · {groupCounts.strategis + groupCounts.ekonomi_sosial} Kem. · {groupCounts.lembaga} Lemb.
            </div>
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-[#5E4634] dark:text-[#CFC3E0]">Sektor Digabung</div>
            <div className="px-num text-sm font-extrabold text-[#2F7536] dark:text-[#7CE085] mt-0.5">
              {activeSummary.mergedSectorCount}/{MINISTRY_MERGE_RECOMMENDATIONS.length} Sektor
            </div>
            <div className="text-[11px] text-[#5E4634] dark:text-[#CFC3E0]">
              Hemat {activeSummary.savedSeats} kursi
            </div>
          </div>
        </div>
      </div>

      {/* Highlight banner when player serves as a Minister in this cabinet */}
      {playerMinister && (
        <div className="px-card px-4 py-3 bg-[#FFF5DC] dark:bg-[#3A2B18] border-2 border-[#B83224] dark:border-[#FFD06B] flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold text-[#9C2A1E] dark:text-[#FFD06B]">
              Anda Menjabat di Kabinet Ini
            </div>
            <div className="text-[11px] font-bold text-[#3E2C1E] dark:text-[#F5E6C8] truncate">
              {playerMinister.name} · {playerMinister.ministerialTitle}
            </div>
            <div className="text-[10.5px] text-[#5E4634] dark:text-[#E3CFA0] px-num mt-0.5">
              Periode {game.career.termStart ?? game.year}–{game.career.termEnd ?? presMeta.currentTermEnd} · Sisa {Math.max(0, (game.career.termEnd ?? presMeta.currentTermEnd) - game.year)} thn
            </div>
          </div>
          {onUpdate && (
            <button
              type="button"
              onClick={() => setConfirmResignOpen(true)}
              className="px-btn px-3 py-2 text-xs font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] inline-flex items-center gap-1.5 min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Mundur dari Kabinet</span>
            </button>
          )}
        </div>
      )}

      {/* Call-to-action for newly elected Player President */}
      {needsInitialCabinet && sub !== 'structure' && (
        <div className="px-card p-4 bg-[#FFF4D2] dark:bg-[#3A2F18] border-2 border-[#C99B3B] flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0 flex-1">
            <div className="text-sm font-extrabold text-[#5E3A06] dark:text-[#FFE08A] flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Anda Resmi Menjabat Presiden — Saatnya Menyusun Kabinet Sendiri!</span>
            </div>
            <p className="text-xs text-[#6B4A17] dark:text-[#F5DFAA]">
              Tentukan nama kabinet, pilih ukuran (Ramping / Standar / Besar), gabung atau pisah sektor kementerian, lalu tunjuk menteri pilihan Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSub('structure');
              onSound?.('click');
            }}
            className="px-btn-primary px-4 py-2 text-xs font-bold min-h-[40px] whitespace-nowrap cursor-pointer"
          >
            Susun Kabinet Sekarang
          </button>
        </div>
      )}

      {notice && (
        <div
          className={`px-card px-4 py-3 text-xs font-bold flex items-center justify-between gap-2 ${
            notice.tone === 'ok'
              ? 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#2A5E2E] dark:text-[#7CE085]'
              : 'bg-[#FDE4E1] dark:bg-[#3A1E1B] text-[#9E2A22] dark:text-[#FF9E94]'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{notice.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[11px] opacity-75 hover:opacity-100 cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Kebijakan Presiden Panel (Player President Only) */}
      {isPlayerPresident && (
        <div className="px-card p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#3E2C1E]/12 dark:border-white/10">
            <div className="text-sm font-extrabold flex items-center gap-2 text-[#1C130C] dark:text-white">
              <FileText className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B]" />
              <span>Kebijakan Presiden {game.year}</span>
            </div>
            <span
              className={`text-[11px] font-bold ${
                canPolicyThisYear
                  ? 'text-[#2F7536] dark:text-[#7CE085]'
                  : 'text-[#8F5F0D] dark:text-[#FFD06B]'
              }`}
            >
              {canPolicyThisYear ? 'Kuota 1× tersedia' : 'Sudah disahkan tahun ini'}
            </span>
          </div>
          <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/10">
            {PLAYER_PRESIDENT_POLICIES.map((bill) => (
              <div
                key={bill.id}
                className="py-2.5 first:pt-1 last:pb-0.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                    {bill.title}
                  </div>
                  <p className="text-xs text-[#4A3525] dark:text-[#D9CEE8] leading-snug">
                    {bill.summary}
                  </p>
                  <div className="text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085]">
                    {bill.effectHint}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!canPolicyThisYear}
                  onClick={() => {
                    if (!onUpdate) return;
                    const res = enactPresidentialPolicy(game, bill.id);
                    if (res.error) {
                      setNotice({ text: res.error, tone: 'warn' });
                      onSound?.('warn');
                    } else {
                      onUpdate(res.state, res.summary);
                      setNotice({ text: res.summary ?? 'Kebijakan berhasil disahkan.', tone: 'ok' });
                      onSound?.('gavel');
                    }
                  }}
                  className={`px-3.5 py-2 text-xs font-bold min-h-[38px] sm:w-28 shrink-0 cursor-pointer disabled:opacity-50 ${
                    canPolicyThisYear
                      ? 'px-btn-primary'
                      : 'px-btn bg-[#EFE2C5] dark:bg-[#352C44] text-[#5A4331] dark:text-[#CFC3E0] cursor-not-allowed'
                  }`}
                >
                  {canPolicyThisYear ? 'Sahkan' : 'Selesai'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sub-navigation tabs */}
      <UnderlineSubTabBar
        ariaLabel="Menu Kabinet"
        activeId={sub}
        items={(
          isPlayerPresident
            ? ([
                { id: 'cabinet', label: 'Menteri', icon: Building2 },
                { id: 'structure', label: 'Sektor', icon: Layers },
                { id: 'reshuffle', label: 'Reshuffle', icon: RefreshCw },
                { id: 'coalition', label: 'Koalisi', icon: Shield },
              ] as const)
            : ([
                { id: 'cabinet', label: 'Menteri', icon: Building2 },
                { id: 'coalition', label: 'Koalisi', icon: Shield },
                { id: 'structure', label: 'Struktur', icon: Layers },
              ] as const)
        ).map((x) => ({ ...x }))}
        onSelect={(id) => {
          setSub(id);
          onSound?.('click');
        }}
      />

      {/* TAB 1: JAJARAN MENTERI (CLEAN GROUPED LAYOUT) */}
      {sub === 'cabinet' && (
        <div className="px-card p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-3 border-b border-[#3E2C1E]/15 dark:border-white/15">
            <div className="min-w-0">
              <h3 className="text-base font-extrabold text-[#1C130C] dark:text-white">
                {activeCabinet.cabinetName}
              </h3>
              <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                {activeSummary.totalSeats} posisi aktif ({activeSummary.menkoCount} Menko, {activeSummary.ministryCount} Kementerian, {activeSummary.agencyCount} Lembaga)
                {activeSummary.mergedSectorCount > 0 ? ` · ${activeSummary.mergedSectorCount} sektor digabung` : ''}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 sm:flex-none sm:w-56">
                <Search className="w-3.5 h-3.5 text-[#6C5440] dark:text-[#B9ABC9] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={cabinetSearch}
                  onChange={(e) => setCabinetSearch(e.target.value)}
                  placeholder="Cari kementerian / nama..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#3E2C1E]/30 dark:border-[#6A5C7E]/50 bg-[#FFFDF7] dark:bg-[#1F1A28] text-[#1C130C] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#E5A93B]"
                />
              </div>
              {isPlayerPresident && (
                <button
                  type="button"
                  onClick={() => {
                    setSub('structure');
                    onSound?.('click');
                  }}
                  className="px-btn px-3 py-1.5 text-xs font-bold min-h-[34px] inline-flex items-center gap-1.5 bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#5E3A06] dark:text-[#FFD878] whitespace-nowrap cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Atur Struktur</span>
                </button>
              )}
            </div>
          </div>

          {/* Filter strip with crisp category icons & counts */}
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['all', `Semua (${activeCabinet.members.length})`, Building2],
                ['menko', `Menko (${groupCounts.menko})`, Crown],
                ['strategis', `Strategis (${groupCounts.strategis})`, Shield],
                ['ekonomi_sosial', `Ekonomi & SDM (${groupCounts.ekonomi_sosial})`, TrendingUp],
                ['lembaga', `Lembaga (${groupCounts.lembaga})`, Scale],
              ] as const
            ).map(([k, lbl, Icon]) => (
              <button
                key={k}
                type="button"
                onClick={() => setGroupFilter(k)}
                className={`px-btn px-3 py-1.5 text-[11px] font-bold min-h-[34px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                  groupFilter === k
                    ? 'bg-[#E5A93B] text-[#2B1C0E]'
                    : 'bg-[#FFFBF0] dark:bg-[#2B2536] text-[#3B2A1E] dark:text-[#E3DAF0]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{lbl}</span>
              </button>
            ))}
          </div>

          {/* Grouped Roster */}
          {filteredMembers.length === 0 ? (
            <div className="px-bento-tile p-6 text-center text-xs text-[#5A4331] dark:text-[#D2C7E2]">
              Tidak ada posisi menteri yang cocok dengan pencarian &ldquo;{cabinetSearch}&rdquo;.
            </div>
          ) : groupFilter === 'all' && !cabinetSearch.trim() ? (
            <div className="space-y-3 sm:space-y-5">
              {GROUP_ORDER.map((grp) => {
                const items = filteredMembers.filter((m) => m.group === grp);
                if (items.length === 0) return null;
                const meta = GROUP_META[grp];
                const GroupIcon = meta.icon;
                return (
                  <section key={grp} className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#3E2C1E]/12 dark:border-white/10">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${meta.iconWrapClass}`}>
                          <GroupIcon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-sm font-extrabold text-[#1C130C] dark:text-white leading-tight">
                            {meta.title}
                          </h4>
                          <p className="text-[11px] text-[#5E4634] dark:text-[#CFC3E0] leading-snug">
                            {meta.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 ${meta.badgeClass}`}>
                        {items.length} Posisi
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {items.map(renderMinisterCard)}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {filteredMembers.map(renderMinisterCard)}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: REKOMENDASI SEKTOR & SUSUN KABINET SENDIRI */}
      {sub === 'structure' && (
        <div className="space-y-4">
          {/* Preset Selector & Live Seat Counter */}
          <div className="px-card p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-0.5">
                <h3 className="text-base font-extrabold text-[#1C130C] dark:text-white">
                  {isPlayerPresident
                    ? 'Susun Kabinet & Struktur Kementerian Anda'
                    : 'Jumlah Kementerian & Rekomendasi Penggabungan'}
                </h3>
                <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0]">
                  {isPlayerPresident
                    ? 'Pilih ukuran kabinet, gabung atau pisah sektor yang serumpun, lalu tentukan menteri untuk setiap posisi.'
                    : 'Daftar struktur kabinet aktif. Pemilihan ukuran dan penggabungan sektor hanya dapat diubah oleh Presiden RI.'}
                </p>
              </div>
              {isPlayerPresident && (
                <button
                  type="button"
                  onClick={handleSaveCabinet}
                  className="px-btn-primary px-4 py-2 text-xs font-bold min-h-[40px] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>{presMeta.cabinetConfirmedYear ? 'Simpan Perubahan Kabinet' : 'Sahkan & Lantik Kabinet'}</span>
                </button>
              )}
            </div>

            {!isPlayerPresident && (
              <div className="px-bento-tile px-3.5 py-2.5 text-xs text-[#4A3525] dark:text-[#E3DAF0]">
                Mode lihat saja — kewenangan menyusun serta menggabungkan sektor kementerian berada pada <strong>Presiden RI</strong>.
              </div>
            )}

            {/* Cabinet Name Editor (Player President) */}
            {isPlayerPresident && (
              <div className="px-bento-tile p-3.5 flex flex-col sm:flex-row sm:items-center gap-2.5">
                <label className="text-xs font-bold text-[#3B2A1E] dark:text-[#E3DAF0] shrink-0" htmlFor="cabinet-name-input">
                  Nama Kabinet:
                </label>
                <input
                  id="cabinet-name-input"
                  type="text"
                  maxLength={48}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Contoh: Kabinet Nusantara Maju"
                  className="flex-1 min-w-0 px-3 py-2 text-sm font-bold rounded-lg border border-[#3E2C1E]/35 dark:border-[#6A5C7E]/60 bg-[#FFFDF7] dark:bg-[#1F1A28] text-[#1C130C] dark:text-white"
                />
              </div>
            )}

            {/* 3 Cabinet Size Presets (Editable only by President, read-only for others) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {CABINET_SIZE_PRESETS.map((preset) => {
                const stats = getCabinetStructureSummary(preset.id);
                const selected = effectivePreset === preset.id;
                const cardClasses = `text-left rounded-xl border-2 p-3.5 transition-colors flex flex-col justify-between gap-2.5 ${
                  selected
                    ? 'bg-[#FFF3CF] dark:bg-[#3A2F18] border-[#C99B3B]'
                    : 'bg-[#FFFDF7] dark:bg-[#241E2E] border-[#3E2C1E]/18 dark:border-white/12'
                }`;
                const inner = (
                  <>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                          {preset.name}
                        </span>
                        <span
                          className={`text-[11px] font-bold shrink-0 ${
                            selected
                              ? 'text-[#2F7536] dark:text-[#7CE085]'
                              : 'text-[#5A4231] dark:text-[#CFC3E0]'
                          }`}
                        >
                          {selected ? 'Aktif' : preset.badge}
                        </span>
                      </div>
                      <div className="text-[11px] font-bold text-[#9C2A1E] dark:text-[#FFD06B]">
                        {stats.totalSeats} Kursi · {stats.menkoCount} Menko · {stats.ministryCount} Kem. · {stats.agencyCount} Lemb.
                      </div>
                      <p className="text-[11px] text-[#4A3525] dark:text-[#D5C9E6] leading-snug">
                        {preset.summary}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-[11px] font-bold pt-2 border-t border-[#3E2C1E]/12 dark:border-white/10">
                      <span className="text-[#4A3525] dark:text-[#CFC3E0]">Beban: {preset.budgetLevel}</span>
                      <span className="text-[#2F7536] dark:text-[#7CE085]">
                        Hemat {stats.savedSeats} kursi
                      </span>
                    </div>
                  </>
                );
                return isPlayerPresident ? (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset.id)}
                    className={`${cardClasses} hover:border-[#C99B3B]/60 cursor-pointer`}
                  >
                    {inner}
                  </button>
                ) : (
                  <div key={preset.id} className={cardClasses}>
                    {inner}
                  </div>
                );
              })}
            </div>

            {/* Live Cabinet Evaluation Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <div className="px-bento-tile p-2.5 text-center">
                <div className="text-[11px] text-[#5E4634] dark:text-[#CFC3E0]">Total Posisi</div>
                <div className="px-num text-sm font-extrabold mt-0.5">{shownEval.totalSeats} Kursi</div>
              </div>
              <div className="px-bento-tile p-2.5 text-center">
                <div className="text-[11px] text-[#5E4634] dark:text-[#CFC3E0]">Efisiensi</div>
                <div className="px-num text-sm font-extrabold text-[#2F7536] dark:text-[#7CE085] mt-0.5">
                  {shownEval.efficiencyScore}/100
                </div>
              </div>
              <div className="px-bento-tile p-2.5 text-center">
                <div className="text-[11px] text-[#5E4634] dark:text-[#CFC3E0]">Teknokrat</div>
                <div className="px-num text-sm font-extrabold mt-0.5">{shownEval.technocratPct}%</div>
              </div>
              <div className="px-bento-tile p-2.5 text-center">
                <div className="text-[11px] text-[#5E4634] dark:text-[#CFC3E0]">Partai Terwakili</div>
                <div className="px-num text-sm font-extrabold mt-0.5">{shownEval.partiesRepresented} Partai</div>
              </div>
              <div className="px-bento-tile p-2.5 text-center col-span-2 sm:col-span-1">
                <div className="text-[11px] text-[#5E4634] dark:text-[#CFC3E0]">Beban Anggaran</div>
                <div
                  className={`text-sm font-extrabold mt-0.5 ${
                    shownEval.budgetLevel === 'Hemat'
                      ? 'text-[#2F7536] dark:text-[#7CE085]'
                      : shownEval.budgetLevel === 'Seimbang'
                        ? 'text-[#8F5F0D] dark:text-[#FFD06B]'
                        : 'text-[#B83224] dark:text-[#FF9E8E]'
                  }`}
                >
                  {shownEval.budgetLevel}
                </div>
              </div>
            </div>

            {draftEval.duplicateNames.length > 0 && isPlayerPresident && (
              <div className="rounded-lg bg-[#FFF2D6] dark:bg-[#3A2B16] border border-[#C99B3B]/60 px-3 py-2 text-xs text-[#704A09] dark:text-[#FFE099] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Perhatian: Ada tokoh yang memegang lebih dari 1 kursi ({draftEval.duplicateNames.join(', ')}). Disarankan memakai nama berbeda agar efisien.
                </span>
              </div>
            )}
          </div>

          {/* 7 Recommended Mergeable Sectors */}
          <div className="px-card p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white flex items-center gap-2">
                  <GitMerge className="w-4 h-4 text-[#2F7536] dark:text-[#7CE085]" />
                  <span>
                    {isPlayerPresident
                      ? 'Pilih Penggabungan Sektor Kementerian'
                      : 'Status Sektor Kementerian'}
                  </span>
                </h4>
                <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                  {isPlayerPresident
                    ? 'Klik tombol di setiap sektor untuk menggabungkan atau memisahkan kementerian.'
                    : 'Status penggabungan sektor sesuai kebijakan Presiden RI saat ini.'}
                </p>
              </div>
              <span className="text-xs font-bold text-[#2F7536] dark:text-[#7CE085]">
                {(isPlayerPresident ? draftEval.mergedSectorCount : activeSummary.mergedSectorCount)} digabung · Hemat {(isPlayerPresident ? draftEval.savedSeats : activeSummary.savedSeats)} kursi
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {MINISTRY_MERGE_RECOMMENDATIONS.map((rec) => {
                const isMerged = Boolean(effectiveMerged[rec.id]);
                return (
                  <div
                    key={rec.id}
                    className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${
                      isMerged
                        ? 'bg-[#EEF8EF] dark:bg-[#1B2E20] border-[#4A9455]/45'
                        : 'bg-[#FFFDF7] dark:bg-[#241E2E] border-[#3E2C1E]/18 dark:border-white/12'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-extrabold text-[#1C130C] dark:text-white leading-snug">
                            {rec.title}
                          </div>
                          <div className="text-[11px] font-bold text-[#2F7536] dark:text-[#8BE696]">
                            {rec.recommendationLabel} · Hemat {rec.savedSeats} kursi
                          </div>
                        </div>
                        {isPlayerPresident ? (
                          <button
                            type="button"
                            onClick={() => handleToggleMerge(rec.id)}
                            className={`px-btn px-3 py-1.5 text-xs font-bold shrink-0 min-h-[34px] cursor-pointer whitespace-nowrap ${
                              isMerged
                                ? 'bg-[#2F7536] text-white'
                                : 'bg-[#FFF3CF] dark:bg-[#3A2F18] text-[#5E3A06] dark:text-[#FFD878]'
                            }`}
                          >
                            {isMerged ? 'Digabung' : 'Dipisah'}
                          </button>
                        ) : (
                          <span
                            className={`text-xs font-bold shrink-0 whitespace-nowrap ${
                              isMerged
                                ? 'text-[#2F7536] dark:text-[#7CE085]'
                                : 'text-[#5E4634] dark:text-[#CFC3E0]'
                            }`}
                          >
                            {isMerged ? 'Digabung' : 'Terpisah'}
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] leading-snug">
                        {rec.rationale}
                      </p>
                    </div>

                    <div className="text-[11px] pt-2 border-t border-[#3E2C1E]/12 dark:border-white/10 text-[#3B2A1E] dark:text-[#D5C9E6]">
                      {isMerged ? (
                        <span>
                          <strong>1 Pos Gabungan:</strong> {rec.mergedSlot.role}
                        </span>
                      ) : (
                        <span>
                          <strong>{rec.splitSlots.length} Pos Terpisah:</strong>{' '}
                          {rec.splitSlots.map((s) => s.role.replace('Menteri ', '')).join(' · ')}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Per-Seat Minister Picker (Player President Only) */}
          {isPlayerPresident && (
            <div className="px-card p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#3E2C1E]/15 dark:border-white/15">
                <div>
                  <h4 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white">
                    Pilih Menteri untuk Setiap Posisi ({draftSlots.length} Kursi)
                  </h4>
                  <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0]">
                    Bebas tentukan sendiri siapa mengisi tiap kursi, atau gunakan pengisian otomatis rekomendasi.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleAutoFillRecommended}
                    className="px-btn px-3 py-1.5 text-xs font-bold min-h-[36px] inline-flex items-center gap-1.5 bg-[#FFF3CF] dark:bg-[#3A2F18] text-[#5E3A06] dark:text-[#FFD878] cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Isi Rekomendasi</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveCabinet}
                    className="px-btn-primary px-3.5 py-1.5 text-xs font-bold min-h-[36px] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Sahkan & Lantik</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', `Semua (${draftRoster.members.length})`, Building2],
                    ['menko', 'Menko', Crown],
                    ['strategis', 'Strategis', Shield],
                    ['ekonomi_sosial', 'Ekonomi & SDM', TrendingUp],
                    ['lembaga', 'Lembaga', Scale],
                  ] as const
                ).map(([fk, fl, Icon]) => (
                  <button
                    key={fk}
                    type="button"
                    onClick={() => setBuilderFilter(fk)}
                    className={`px-btn px-2.5 py-1 text-[11px] font-bold min-h-[32px] inline-flex items-center gap-1.5 cursor-pointer ${
                      builderFilter === fk
                        ? 'bg-[#E5A93B] text-[#2B1C0E]'
                        : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{fl}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {visibleDraftMembers.map((slot) => {
                  const isDup = draftEval.duplicateNames.includes(slot.name);
                  const slotMeta = GROUP_META[slot.group];
                  const SlotIcon = getMinisterRoleIcon(slot.id, slot.group);
                  return (
                    <div
                      key={slot.id}
                      className={`rounded-xl border p-3 flex flex-col gap-2 min-w-0 ${
                        isDup
                          ? 'bg-[#FFF2D6] dark:bg-[#3A2B16] border-[#C99B3B]'
                          : 'bg-[#FFFDF7] dark:bg-[#241E2E] border-[#3E2C1E]/18 dark:border-white/12'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2 min-w-0">
                          <div className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${slotMeta.iconWrapClass}`}>
                            <SlotIcon className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-[11px] font-bold text-[#9C2A1E] dark:text-[#FFD06B] leading-snug">
                              {slot.role}
                            </div>
                            {slot.mergedFrom && (
                              <div className="text-[10px] font-medium text-[#256632] dark:text-[#8BE696]">
                                {slot.mergedFrom}
                              </div>
                            )}
                          </div>
                        </div>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${slotMeta.badgeClass}`}>
                          {slot.group === 'menko'
                            ? 'Menko'
                            : slot.group === 'strategis'
                              ? 'Strategis'
                              : slot.group === 'lembaga'
                                ? 'Lembaga'
                                : 'Teknis'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 min-w-0">
                        <div className="bg-[#EFE2C5] dark:bg-[#31283F] border border-[#3E2C1E]/25 rounded-md w-8 h-8 overflow-hidden flex items-center justify-center shrink-0">
                          <PixelAvatarSprite
                            variant="bust"
                            gender={slot.gender}
                            age={getFigureAge(slot.name)}
                            politicalLevel={slot.group === 'menko' ? 8 : 7}
                            suitColor={getPartyColor(slot.partyId ?? 'independen')}
                            avatar={pickCharacterAvatarConfig(`min:${slot.name}`, slot.gender, 'minister', getFigureAge(slot.name))}
                            seed={`min:${slot.name}`}
                            size={32}
                            className="w-full h-full"
                          />
                        </div>
                        <select
                          value={slot.name}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDraftAssignments((prev) => ({ ...prev, [slot.id]: val }));
                          }}
                          className="flex-1 min-w-0 px-2.5 py-1.5 text-xs font-bold rounded-lg border border-[#3E2C1E]/30 dark:border-[#6A5C7E]/60 bg-white dark:bg-[#1E1927] text-[#1C130C] dark:text-white"
                        >
                          {allCandidates.map((cand) => (
                            <option key={cand.id} value={cand.name}>
                              {cand.name} — {cand.partyLabel}
                            </option>
                          ))}
                        </select>
                      </div>
                      {isDup && (
                        <div className="text-[10.5px] font-bold text-[#8F5F0D] dark:text-[#FFD878]">
                          Nama ini juga dipilih di posisi lain.
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleSaveCabinet}
                  className="px-btn-primary px-5 py-2.5 text-xs font-bold min-h-[42px] inline-flex items-center gap-2 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>{presMeta.cabinetConfirmedYear ? 'Simpan Susunan Kabinet' : 'Sahkan & Lantik Kabinet Ini'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: RIWAYAT RESHUFFLE */}
      {sub === 'reshuffle' && (
        <div className="space-y-3">
          {(playerReshuffles.length > 0 || dynamicTransitions.length > 0) && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {playerReshuffles.length > 0 && (
                <div className="px-card p-4 space-y-2.5">
                  <div className="text-sm font-extrabold flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B]" />
                    <span>Riwayat Pergantian Menteri Anda</span>
                  </div>
                  <div className="space-y-2">
                    {playerReshuffles.map((r, idx) => (
                      <div key={`pr-${r.year}-${r.role}-${idx}`} className="px-bento-accent p-3 space-y-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-extrabold">{r.role}</span>
                          <span className="px-num text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085]">
                            {r.year}
                          </span>
                        </div>
                        <div className="text-xs text-[#3B2A1E] dark:text-[#F7F1E3]">
                          {r.oldName} → <strong>{r.newName}</strong>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {dynamicTransitions.length > 0 && (
                <div className="px-card p-4 space-y-2.5">
                  <div className="text-sm font-extrabold flex items-center gap-2">
                    <Crown className="w-4 h-4 text-[#E5A93B]" />
                    <span>Pergantian Presiden</span>
                  </div>
                  <div className="space-y-2">
                    {dynamicTransitions.map((p) => (
                      <div key={`trans-${p.order}-${p.termStart}`} className="px-bento-tile p-3 space-y-0.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-extrabold">
                            Presiden ke-{p.order}: {p.name}
                            {p.isPlayer ? ' (Anda)' : ''}
                          </span>
                          <span className="px-num text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085]">
                            {p.termStart}–{p.termEnd}
                          </span>
                        </div>
                        <div className="text-xs text-[#3B2A1E] dark:text-[#F7F1E3]">
                          Wapres: {p.vicePresident}
                        </div>
                        <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">{p.note}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="px-card p-4 sm:p-5 space-y-3">
            <div className="text-sm font-extrabold flex items-center gap-2">
              <History className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B]" />
              <span>Catatan Penataan Kabinet Nusantara Bersatu</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {CABINET_RESHUFFLE_TIMELINE.map((r) => (
                <div key={r.date} className="px-bento-tile p-3.5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-extrabold">{r.title}</span>
                    <span className="px-num text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085]">
                      {r.date}
                    </span>
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-[#4A3525] dark:text-[#E3DAF0]">
                    {r.changes.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: KOALISI & KETUA UMUM PARTAI */}
      {sub === 'coalition' && (
        <div className="px-card p-4 sm:p-5 space-y-3">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold">Peta Koalisi &amp; Ketua Umum Partai</h3>
            <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
              Seluruh pimpinan partai dan posisi politik terhadap pemerintahan aktif.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {game.parties
              .filter((p) => PARTY_LEADERS_MAP[p.id])
              .map((p) => {
                const info = PARTY_LEADERS_MAP[p.id];
                const isOpp = info.alignment.includes('Penyeimbang');
                const isNonPar = info.alignment.includes('Non-Parlemen');
                return (
                  <div key={p.id} className="px-bento-tile p-3.5 flex items-center gap-3 min-w-0">
                    <div className="bg-[#EFE2C5] dark:bg-[#31283F] border border-[#3E2C1E]/25 rounded-lg w-10 h-10 overflow-hidden flex items-center justify-center shrink-0">
                      <PixelAvatarSprite
                        variant="bust"
                        gender={info.gender}
                        age={getFigureAge(info.chairman || p.shortName)}
                        politicalLevel={7}
                        suitColor={getPartyColor(p.id)}
                        avatar={pickCharacterAvatarConfig(
                          `ketum:${info.chairman || p.shortName}`,
                          info.gender,
                          'party_leader',
                          getFigureAge(info.chairman || p.shortName),
                        )}
                        seed={`ketum:${info.chairman || p.shortName}`}
                        size={40}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold truncate">{p.shortName}</span>
                        <span
                          className={`text-[10.5px] font-bold shrink-0 ${
                            isOpp
                              ? 'text-[#B83224] dark:text-[#FF9E8E]'
                              : isNonPar
                                ? 'text-[#8F5F0D] dark:text-[#FFD06B]'
                                : 'text-[#2F7536] dark:text-[#7CE085]'
                          }`}
                        >
                          {isOpp ? 'Penyeimbang' : isNonPar ? 'Dinamis' : 'Koalisi'}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-[#1C130C] dark:text-[#F7F1E3] truncate">
                        Ketum: {info.chairman} · {getFigureAge(info.chairman || p.shortName)} thn
                      </div>
                      <div className="text-[10.5px] text-[#4A3525] dark:text-[#D5C9E6] truncate">
                        {p.name}
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {onUpdate && (() => {
        const resignInfo = getPoliticalOfficeResignInfo(game);
        return (
          <ConfirmDialog
            open={confirmResignOpen && resignInfo.canResign}
            title={resignInfo.dialogTitle}
            description={resignInfo.description}
            consequences={resignInfo.consequences}
            danger={resignInfo.danger}
            confirmLabel="Ya, Mengundurkan Diri"
            onCancel={() => setConfirmResignOpen(false)}
            onConfirm={() => {
              setConfirmResignOpen(false);
              onUpdate(
                resignFromPoliticalOffice(game),
                `Resmi mengundurkan diri dari ${resignInfo.officeLabel}.`,
              );
              setNotice({
                text: `Anda telah mengundurkan diri dari ${resignInfo.officeLabel}.`,
                tone: 'ok',
              });
              onSound?.('gavel');
            }}
          />
        );
      })()}
    </div>
  );
}
