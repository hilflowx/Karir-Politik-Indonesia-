import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  GraduationCap,
  Heart,
  HeartHandshake,
  History,
  Landmark,
  Lock,
  Megaphone,
  PawPrint,
  Pencil,
  Plus,
  ShieldCheck,
  Shuffle,
  Sparkles,
  Swords,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  ANIMAL_SHELTER_EXPAND_COST,
  ANIMAL_SHELTER_OPEN_COST,
  COMMUNITY_CONTACT_ROLES,
  FOSTER_MAJORS,
  FOUNDATION_DONATE_PRESETS,
  FOUNDATION_FOCUSES,
  FOUNDATION_INITIAL_CAPITAL_PRESETS,
  FOUNDATION_MIN_CAPITAL,
  FOUNDATION_ROLES,
  ORPHANAGE_EXPAND_COST,
  ORPHANAGE_OPEN_COST,
  pickRandomName,
  PILGRIMAGE_PACKAGES,
  PUBLIC_ACTION_DEFS,
  PUBLIC_ACTION_QUOTA_PER_YEAR,
  PublicActionCategory,
  PublicActionDef,
  RANDOM_FOUNDATION_NAMES,
  RANDOM_ORPHANAGE_NAMES,
  RANDOM_SHELTER_NAMES,
  RELIGIONS,
  SPIRITUAL_ANNUAL_ACTIONS,
} from '../../data/social';
import {
  CommunityContactRole,
  FosterChild,
  FoundationFocus,
  FoundationRoleId,
  GameState,
} from '../../types/game';
import {
  assignFoundationMember,
  auditFoundation,
  careAnimalShelter,
  convertReligionBySpouse,
  departHajiFromQueue,
  donateToFoundationEndowment,
  ensureSocialMeta,
  enrollFosterChild,
  expandAnimalShelter,
  expandOrphanage,
  foundFoundation,
  getEligibleFoundationCandidates,
  getPublicActionIdsUsedThisYear,
  getPublicActionsUsedThisYear,
  getReligionLabel,
  getSpouseReligion,
  hostAdoptionDay,
  interactCommunityContact,
  isPlayerStudent,
  normalizeFoundationSourceKey,
  openAnimalShelter,
  openOrphanage,
  performAnnualSpiritualCharity,
  performPilgrimage,
  performPublicAction,
  recruitCommunityContact,
  registerHajiQueue,
  removeFoundationMember,
  renameAnimalShelter,
  renameFoundation,
  renameOrphanage,
  rescueAnimals,
  setFosterMajor,
  sponsorFosterChild,
  visitOrphanage,
} from '../../lib/socialEngine';
import { interactWithFriend } from '../../lib/gameEngine';
import { formatRp } from '../../lib/format';
import { DockSheet } from '../DockSheet';
import { AnimatedNumber } from '../AnimatedNumber';
import { PrimaryTabBar, UnderlineSubTabBar } from '../SubMenuBar';
import { PixelIconBox } from '../PixelItemIcon';
import { RivalsSection } from '../RivalsSection';
import { StatBar } from '../SealEmblem';
import {
  PublicActionDeltaItem,
  PublicActionOutcome,
  PublicActionSceneModal,
} from '../PublicActionSceneModal';
import type { SoundKind } from '../../lib/sound';

type SocialSubTab = 'aksi' | 'jejaring' | 'filantropi' | 'ibadah';
type ActionTab = PublicActionCategory | 'riwayat';
type NetworkFilter = 'rival' | 'teman' | 'tokoh';
type PhilanthropySubTab = 'yayasan' | 'panti' | 'hewan';
type SpiritualFilter = 'amal' | 'ziarah' | 'riwayat';

interface SocialTabProps {
  game: GameState;
  onUpdate: (next: GameState, toast?: string) => void;
  onSound?: (kind: SoundKind) => void;
}

interface NamePickerRowProps {
  label?: string;
  value: string;
  onShuffle: () => void;
  onSave: (nextName: string) => void;
}

function NamePickerRow({ label, value, onShuffle, onSave }: NamePickerRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  const commit = () => {
    const clean = draft.trim();
    if (clean.length >= 3) onSave(clean);
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="space-y-1.5">
        {label && <div className="text-[11px] font-bold text-[#5A4331] dark:text-[#D2C7E2]">{label}</div>}
        <div className="flex items-center gap-1.5">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') setEditing(false);
            }}
            autoFocus
            placeholder="Masukkan nama..."
            className="flex-1 min-w-0 rounded-xl border-2 border-[#B83224] bg-[#FFFDF7] dark:bg-[#1E1929] px-3 py-2 text-xs sm:text-sm font-bold min-h-[40px] focus:outline-none"
          />
          <button
            type="button"
            onClick={commit}
            aria-label="Simpan nama"
            className="px-btn px-btn-gold px-3 py-2 min-h-[40px] inline-flex items-center gap-1 text-xs font-bold cursor-pointer shrink-0"
          >
            <Check className="w-3.5 h-3.5" />
            <span>Simpan</span>
          </button>
          <button
            type="button"
            onClick={() => setEditing(false)}
            aria-label="Batal ubah nama"
            className="px-btn p-2 bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[40px] min-w-[40px] inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {label && <div className="text-[11px] font-bold text-[#5A4331] dark:text-[#D2C7E2]">{label}</div>}
      <div className="flex items-center gap-1.5 rounded-xl border border-[#3E2C1E]/22 dark:border-white/15 bg-[#EFE2C5]/55 dark:bg-[#2B2536] px-3 py-2 min-h-[42px]">
        <span className="flex-1 min-w-0 text-xs sm:text-sm font-extrabold truncate text-[#1C130C] dark:text-white">
          {value}
        </span>
        <button
          type="button"
          onClick={() => {
            setDraft(value);
            onShuffle();
          }}
          title="Acak nama lain"
          aria-label="Acak nama lain"
          className="px-btn px-2.5 py-1.5 bg-[#FFFDF7] dark:bg-[#1E1929] text-[11px] font-bold inline-flex items-center gap-1 min-h-[32px] cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Shuffle className="w-3.5 h-3.5 text-[#9E6B15] dark:text-[#FFD06B]" />
          <span>Acak</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setDraft(value);
            setEditing(true);
          }}
          title="Edit nama"
          aria-label="Edit nama"
          className="px-btn px-2.5 py-1.5 bg-[#FFFDF7] dark:bg-[#1E1929] text-[11px] font-bold inline-flex items-center gap-1 min-h-[32px] cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Pencil className="w-3.5 h-3.5 text-[#B83224] dark:text-[#FF9E92]" />
          <span>Edit</span>
        </button>
      </div>
    </div>
  );
}

interface InlineRenameButtonProps {
  currentName: string;
  onSave: (nextName: string) => void;
  label?: string;
}

function InlineRenameButton({ currentName, onSave, label = 'Edit Nama' }: InlineRenameButtonProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(currentName);

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => {
          setDraft(currentName);
          setOpen(true);
        }}
        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B83224] dark:text-[#FFD06B] hover:underline cursor-pointer whitespace-nowrap shrink-0"
      >
        <Pencil className="w-3 h-3" />
        <span>{label}</span>
      </button>
    );
  }

  const commit = () => {
    const clean = draft.trim();
    if (clean.length >= 3) onSave(clean);
    setOpen(false);
  };

  return (
    <div className="flex items-center gap-1.5 w-full sm:w-auto mt-1.5">
      <input
        type="text"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') setOpen(false);
        }}
        autoFocus
        className="flex-1 min-w-[140px] rounded-lg border-2 border-[#B83224] bg-[#FFFDF7] dark:bg-[#1E1929] px-2.5 py-1.5 text-xs font-bold min-h-[34px] focus:outline-none"
      />
      <button
        type="button"
        onClick={commit}
        className="px-btn px-btn-gold px-2.5 py-1 text-[11px] font-bold min-h-[34px] cursor-pointer whitespace-nowrap"
      >
        Simpan
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Batal edit"
        className="px-btn p-1.5 bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[34px] min-w-[34px] inline-flex items-center justify-center cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

function computePublicActionDeltas(before: GameState, after: GameState): PublicActionDeltaItem[] {
  const items: PublicActionDeltaItem[] = [];
  const push = (label: string, delta: number, invert = false) => {
    if (!delta) return;
    const positive = invert ? delta < 0 : delta > 0;
    items.push({
      label,
      text: delta > 0 ? `+${delta}` : `${delta}`,
      positive,
    });
  };

  const beforeRep = ensureSocialMeta(before).publicActions?.civicReputation ?? 0;
  const afterRep = ensureSocialMeta(after).publicActions?.civicReputation ?? 0;
  push('Pengaruh Sipil', afterRep - beforeRep);
  push('Popularitas', after.stats.popularitas - before.stats.popularitas);
  push('Jaringan', after.stats.jaringan - before.stats.jaringan);
  push('Integritas', after.stats.integritas - before.stats.integritas);
  push('Karisma', after.stats.karisma - before.stats.karisma);
  push('Kecerdasan', after.stats.kecerdasan - before.stats.kecerdasan);
  push('Kesehatan', after.stats.kesehatan - before.stats.kesehatan);
  push('Kepuasan Publik', after.publicApproval - before.publicApproval);
  push('Loyalitas Partai', after.career.partyLoyalty - before.career.partyLoyalty);
  push('Tekanan Hoaks', after.hoaxPressure - before.hoaxPressure, true);
  push(
    'Sorotan Publik',
    (after.worldMeta?.dynastyScrutiny ?? 0) - (before.worldMeta?.dynastyScrutiny ?? 0),
    true,
  );

  const cashDelta = after.cash - before.cash;
  if (cashDelta !== 0) {
    items.push({
      label: 'Kas',
      text: cashDelta > 0 ? `+${formatRp(cashDelta)}` : `-${formatRp(Math.abs(cashDelta))}`,
      positive: cashDelta > 0,
    });
  }

  return items;
}

export function SocialTab({ game, onUpdate, onSound }: SocialTabProps) {
  const [subTab, setSubTab] = useState<SocialSubTab>('aksi');
  const [notice, setNotice] = useState<string | null>(null);
  const [sceneState, setSceneState] = useState<{
    action: PublicActionDef;
    snapshot: GameState;
    outcome: PublicActionOutcome;
    summary: string;
    deltas: PublicActionDeltaItem[];
  } | null>(null);
  const [noticeTone, setNoticeTone] = useState<'ok' | 'err'>('ok');

  // Public actions & community network state (tanpa tab "Semua")
  const [actionFilter, setActionFilter] = useState<ActionTab>(() =>
    isPlayerStudent(game) ? 'mahasiswa' : 'kritik',
  );
  const [networkFilter, setNetworkFilter] = useState<NetworkFilter>('rival');
  const [contactRole, setContactRole] = useState<CommunityContactRole>('jurnalis');

  // Merged Philanthropy state (Yayasan + Panti Asuhan + Panti Hewan)
  const [philanthropyTab, setPhilanthropyTab] = useState<PhilanthropySubTab>('yayasan');
  const [foundName, setFoundName] = useState(() => pickRandomName(RANDOM_FOUNDATION_NAMES));
  const [foundFocus, setFoundFocus] = useState<FoundationFocus>('terpadu');
  const [foundCapital, setFoundCapital] = useState<number>(FOUNDATION_MIN_CAPITAL);

  // Role assignment DockSheet state
  const [pickingRoleId, setPickingRoleId] = useState<FoundationRoleId | null>(null);

  // Orphanage & Shelter state (random realistic names)
  const [orphanageName, setOrphanageName] = useState(() => pickRandomName(RANDOM_ORPHANAGE_NAMES));
  const [shelterName, setShelterName] = useState(() => pickRandomName(RANDOM_SHELTER_NAMES));
  const [enrollTrack, setEnrollTrack] = useState<'kuliah' | 'smk'>('kuliah');
  const [editingChild, setEditingChild] = useState<FosterChild | null>(null);

  // Spiritual state (tanpa tab "Semua")
  const [spiritualFilter, setSpiritualFilter] = useState<SpiritualFilter>('amal');
  const [withCompanion, setWithCompanion] = useState(false);

  const social = ensureSocialMeta(game);
  const { foundation, orphanage, animalShelter, spiritual } = social;
  const publicActions = social.publicActions ?? {
    year: 0,
    used: 0,
    actionIds: [],
    civicReputation: 0,
    history: [],
  };
  const communityContacts = social.communityContacts ?? [];
  const friends = game.worldMeta?.childhood.friends ?? [];
  const friendTokensQuota = game.worldMeta?.childhood.friendTokensQuota ?? 5;
  const friendTokensLeft = game.worldMeta?.childhood.friendTokensLeft ?? friendTokensQuota;
  const rivalQuota = game.worldMeta?.rivalActionsQuota ?? 3;
  const rivalLeft = game.worldMeta?.rivalActionsLeft ?? rivalQuota;
  const candidates = getEligibleFoundationCandidates(game);
  const familyCandidates = candidates.filter((c) => c.isFamily);
  const proCandidates = candidates.filter((c) => !c.isFamily);
  const hasLivingCompanion =
    Boolean(game.family.spouse) ||
    game.family.parentsAndSiblings.some((m) => m.alive && (m.relation === 'Ayah' || m.relation === 'Ibu'));

  const showResult = (res: { state: GameState; error?: string; summary?: string }, fallback?: string) => {
    if (res.error) {
      setNoticeTone('err');
      setNotice(res.error);
      onSound?.('warn');
    } else {
      setNoticeTone('ok');
      const msg = res.summary ?? fallback ?? 'Tindakan berhasil disimpan.';
      setNotice(msg);
      onUpdate(res.state, msg);
      onSound?.('good');
    }
  };

  const renderCashStatus = (cost: number) => {
    const ok = game.cash >= cost;
    return (
      <span
        className={`px-num text-[11px] font-bold ${
          ok ? 'text-[#2F7536] dark:text-[#7CE085]' : 'text-[#B83224] dark:text-[#FF9E92]'
        }`}
      >
        {ok ? 'Kas cukup' : `Kurang ${formatRp(cost - game.cash)}`}
      </span>
    );
  };

  const pickingRoleDef = pickingRoleId ? FOUNDATION_ROLES.find((r) => r.id === pickingRoleId) ?? null : null;

  return (
    <div className="space-y-4">
      {/* Menu utama Sosial (4 card tab sticky selaras Karier, Kehidupan, Partai) */}
      <PrimaryTabBar
        sticky
        ariaLabel="Menu Sosial"
        activeId={subTab}
        items={[
          { id: 'aksi', label: 'Aksi Publik', icon: Megaphone },
          { id: 'jejaring', label: 'Jejaring', icon: Users },
          { id: 'filantropi', label: 'Filantropi', icon: HeartHandshake },
          { id: 'ibadah', label: 'Ibadah', icon: Sparkles },
        ]}
        onSelect={(id) => {
          setSubTab(id);
          setNotice(null);
          onSound?.('click');
        }}
      />

      {notice && (
        <div
          className={`px-card px-panel-in p-3 flex items-center justify-between gap-2 text-xs font-semibold ${
            noticeTone === 'err'
              ? 'bg-[#FCE4DF] dark:bg-[#3A1F1D] text-[#8E2318] dark:text-[#FF9E92]'
              : 'bg-[#DCF2DC] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#8BE092]'
          }`}
        >
          <span className="leading-snug">{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-[11px] font-extrabold underline shrink-0 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      )}

      <div key={subTab} className="px-panel-in">
      {/* =========================================
          SUB-TAB 1: AKSI PUBLIK (Kartu Statistik ala Panggung + Kategori Fokus)
          ========================================= */}
      {subTab === 'aksi' && (() => {
        const student = isPlayerStudent(game);
        const usedThisYear = getPublicActionsUsedThisYear(game);
        const leftThisYear = Math.max(0, PUBLIC_ACTION_QUOTA_PER_YEAR - usedThisYear);
        const usedIds = getPublicActionIdsUsedThisYear(game);
        const activeActionTab: ActionTab =
          actionFilter === 'riwayat' && publicActions.history.length === 0
            ? student
              ? 'mahasiswa'
              : 'kritik'
            : actionFilter;

        const groupMeta: Record<PublicActionCategory, { title: string; desc: string }> = {
          mahasiswa: {
            title: 'Aksi Mahasiswa',
            desc: student
              ? 'Status mahasiswa aktif — seluruh kegiatan kampus terbuka.'
              : 'Khusus mahasiswa aktif (Universitas / S2 / S3).',
          },
          kritik: {
            title: 'Kritik Pemerintah',
            desc: 'Suarakan evaluasi kebijakan publik melalui media, opini, petisi, atau RDP.',
          },
          aksi_sipil: {
            title: 'Aksi Sipil & Warga',
            desc: 'Gerakan masyarakat sipil, unjuk rasa damai, dan kerja kemanusiaan.',
          },
        };
        const repPct = Math.max(0, Math.min(100, publicActions.civicReputation));

        return (
          <div className="space-y-3">
            {/* Kartu Statistik & Ringkasan ala Panggung */}
            <div className="px-card p-4 space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-[11px] font-semibold text-[#6C5440] dark:text-[#C9BCDD]">
                    {student ? 'Mahasiswa Aktif · Kampus Terbuka' : 'Publik Umum · Non-Mahasiswa'} · {game.year}
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold leading-snug text-[#1C130C] dark:text-white">
                    Aksi Publik &amp; Suara Warga
                  </h3>
                  <div className="text-[11.5px] text-[#5A4331] dark:text-[#D2C7E2]">
                    {student
                      ? 'Demo kampus, kritik kebijakan, dan aksi warga aktif.'
                      : 'Kritik kebijakan & aksi sipil aktif; aksi kampus khusus mahasiswa.'}
                  </div>
                </div>
                <PixelIconBox bg="#FCE4DF" size={40}>
                  <Megaphone className="w-5 h-5 text-[#B83224]" />
                </PixelIconBox>
              </div>

              <div className="grid grid-cols-3 divide-x divide-[#3E2C1E]/12 dark:divide-white/12 pt-3 border-t border-[#3E2C1E]/12 dark:border-white/12">
                <div className="pr-2 sm:pr-3">
                  <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Pengaruh</div>
                  <div className="px-num text-base sm:text-lg font-extrabold text-[#B83224] dark:text-[#FFD06B]">
                    <AnimatedNumber value={publicActions.civicReputation} />
                  </div>
                  <div className="text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD]">Reputasi sipil</div>
                </div>
                <div className="px-2 sm:px-3">
                  <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Kuota</div>
                  <div className="px-num text-base sm:text-lg font-extrabold text-[#1C130C] dark:text-white">
                    <AnimatedNumber value={leftThisYear} />/{PUBLIC_ACTION_QUOTA_PER_YEAR}
                  </div>
                  <div className="text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD]">Sisa thn ini</div>
                </div>
                <div className="pl-2 sm:pl-3">
                  <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Riwayat</div>
                  <div className="px-num text-base sm:text-lg font-extrabold text-[#2F7536] dark:text-[#7CE085]">
                    <AnimatedNumber value={publicActions.history.length} />
                  </div>
                  <div className="text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD]">Aksi tercatat</div>
                </div>
              </div>

              <div className="h-2 w-full rounded-full bg-[#EFE2C5] dark:bg-[#1D1924] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#B83224] dark:bg-[#FFD06B] transition-all duration-200"
                  style={{ width: `${repPct}%` }}
                />
              </div>
            </div>

            {/* Sub-menu kategori tanpa kartu & tanpa "Semua" */}
            <UnderlineSubTabBar
              compact
              ariaLabel="Kategori Aksi Publik"
              activeId={activeActionTab}
              items={[
                {
                  id: 'mahasiswa',
                  label: 'Mahasiswa',
                  icon: GraduationCap,
                  badge: PUBLIC_ACTION_DEFS.filter((a) => a.category === 'mahasiswa').length,
                },
                {
                  id: 'kritik',
                  label: 'Kritik Pemerintah',
                  icon: Megaphone,
                  badge: PUBLIC_ACTION_DEFS.filter((a) => a.category === 'kritik').length,
                },
                {
                  id: 'aksi_sipil',
                  label: 'Aksi Sipil',
                  icon: Users,
                  badge: PUBLIC_ACTION_DEFS.filter((a) => a.category === 'aksi_sipil').length,
                },
                ...(publicActions.history.length > 0
                  ? [{ id: 'riwayat' as const, label: 'Riwayat', icon: History, badge: publicActions.history.length }]
                  : []),
              ]}
              onSelect={(id) => {
                setActionFilter(id);
                onSound?.('click');
              }}
            />

            {/* Konten kategori aktif */}
            {activeActionTab === 'riwayat' ? (
              <div className="px-card p-3.5 sm:p-4 space-y-2">
                <div className="pb-2 border-b border-[#3E2C1E]/12 dark:border-white/10">
                  <h4 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                    Riwayat Aksi Publik
                  </h4>
                  <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                    Jejak unjuk rasa, kritik kebijakan, dan kegiatan sipil karakter Anda.
                  </p>
                </div>
                <div className="divide-y divide-[#3E2C1E]/10 dark:divide-white/10">
                  {publicActions.history.map((h) => (
                    <div key={h.id} className="py-2.5 first:pt-1 last:pb-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#1C130C] dark:text-white truncate">{h.title}</span>
                        <span
                          className={`px-num text-[11px] font-bold shrink-0 ${
                            h.outcome === 'memanas'
                              ? 'text-[#B83224] dark:text-[#FF9E92]'
                              : h.outcome === 'damai_viral'
                                ? 'text-[#2F7536] dark:text-[#7CE085]'
                                : 'text-[#5A4331] dark:text-[#D2C7E2]'
                          }`}
                        >
                          {h.year} · {h.outcome === 'memanas' ? 'Memanas' : h.outcome === 'damai_viral' ? 'Viral Damai' : 'Tertib'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] leading-snug">{h.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="px-card p-3.5 sm:p-4 space-y-2.5">
                <div className="pb-2 border-b border-[#3E2C1E]/12 dark:border-white/10">
                  <h4 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                    {groupMeta[activeActionTab].title}
                  </h4>
                  <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                    {groupMeta[activeActionTab].desc}
                  </p>
                </div>
                <div className="divide-y divide-[#3E2C1E]/10 dark:divide-white/10">
                  {PUBLIC_ACTION_DEFS.filter((a) => a.category === activeActionTab).map((act) => {
                    const done = usedIds.includes(act.id);
                    const lockedStudent = Boolean(act.studentOnly && !student);
                    const lockedAge = game.age < act.minAge;
                    const cantAfford = act.costJt > 0 && game.cash < act.costJt;
                    const disabled = done || lockedStudent || lockedAge || leftThisYear <= 0 || cantAfford;
                    return (
                      <div
                        key={act.id}
                        className="py-3 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                              {act.title}
                            </span>
                            <span className="text-[11px] font-semibold text-[#6C5440] dark:text-[#CFC3E0]">
                              {act.costJt > 0 ? formatRp(act.costJt) : 'Gratis'}
                            </span>
                          </div>
                          <p className="text-xs text-[#4A3525] dark:text-[#D9CEE8] leading-relaxed">
                            {act.description}
                          </p>
                          <div className="text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085] px-num">
                            {act.effectPreview}
                          </div>
                          <div className="text-[11px] text-[#9E4E0A] dark:text-[#FFD06B]">
                            {act.riskNote}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => {
                            const res = performPublicAction(game, act.id);
                            if (res.error) {
                              setNoticeTone('err');
                              setNotice(res.error);
                              onSound?.('warn');
                            } else {
                              const resolvedOutcome: PublicActionOutcome = res.outcome ?? 'berhasil';
                              const resolvedSummary = res.summary ?? `${act.title} selesai.`;
                              const deltas = computePublicActionDeltas(game, res.state);
                              setNoticeTone(resolvedOutcome === 'memanas' ? 'err' : 'ok');
                              setNotice(resolvedSummary);
                              setSceneState({
                                action: act,
                                snapshot: res.state,
                                outcome: resolvedOutcome,
                                summary: resolvedSummary,
                                deltas,
                              });
                              onUpdate(res.state);
                              onSound?.('click');
                            }
                          }}
                          className={`group sm:w-40 px-3 py-2 text-xs font-bold min-h-[40px] cursor-pointer disabled:opacity-55 shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
                            done
                              ? 'px-btn bg-[#EFE2C5] dark:bg-[#352C44] text-[#5A4331] dark:text-[#CFC3E0]'
                              : 'px-btn-primary'
                          }`}
                        >
                          {!disabled && (
                            <Megaphone className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:-rotate-12 group-hover:scale-110" />
                          )}
                          <span>
                            {done
                              ? 'Sudah Dilakukan'
                              : lockedAge
                                ? `Min. ${act.minAge} thn`
                                : lockedStudent
                                  ? 'Khusus Mahasiswa'
                                  : cantAfford
                                    ? 'Kas Kurang'
                                    : leftThisYear <= 0
                                      ? 'Kuota Habis'
                                      : 'Ikuti Aksi'}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* =========================================
          SUB-TAB 2: JEJARING (Kartu Statistik ala Panggung + Rival Langsung Tampil)
          ========================================= */}
      {subTab === 'jejaring' && (
        <div className="space-y-3">
          {/* Kartu Statistik & Ringkasan ala Panggung */}
          <div className="px-card p-4 space-y-3.5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-[11px] font-semibold text-[#6C5440] dark:text-[#C9BCDD]">
                  Jejaring Sosial &amp; Dinamika · {game.year}
                </div>
                <h3 className="text-base sm:text-lg font-extrabold leading-snug text-[#1C130C] dark:text-white">
                  Rival, Teman &amp; Tokoh
                </h3>
                <div className="text-[11.5px] text-[#5A4331] dark:text-[#D2C7E2]">
                  Kelola persaingan, rawat pertemanan, dan perluas kontak strategis.
                </div>
              </div>
              <PixelIconBox bg="#DCECF9" size={40}>
                <Users className="w-5 h-5 text-[#255D88]" />
              </PixelIconBox>
            </div>

            <div className="grid grid-cols-3 divide-x divide-[#3E2C1E]/12 dark:divide-white/12 pt-3 border-t border-[#3E2C1E]/12 dark:border-white/12">
              <div className="pr-2 sm:pr-3">
                <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Rival</div>
                <div className="px-num text-base sm:text-lg font-extrabold text-[#B83224] dark:text-[#FF9E92]">
                  <AnimatedNumber value={rivalLeft} />/{rivalQuota}
                </div>
                <div className="text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD]">Aksi tersisa</div>
              </div>
              <div className="px-2 sm:px-3">
                <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Teman</div>
                <div className="px-num text-base sm:text-lg font-extrabold text-[#2F7536] dark:text-[#7CE085]">
                  <AnimatedNumber value={friends.length} />
                </div>
                <div className="text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD]">
                  Sisa {friendTokensLeft} sapa
                </div>
              </div>
              <div className="pl-2 sm:pl-3">
                <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Tokoh</div>
                <div className="px-num text-base sm:text-lg font-extrabold text-[#1C130C] dark:text-white">
                  <AnimatedNumber value={communityContacts.length} />/8
                </div>
                <div className="text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD]">Kontak strategis</div>
              </div>
            </div>
          </div>

          <UnderlineSubTabBar
            compact
            ariaLabel="Kategori Jejaring"
            activeId={networkFilter}
            items={[
              { id: 'rival', label: 'Rival', icon: Swords },
              { id: 'teman', label: 'Teman', icon: Users, badge: friends.length },
              { id: 'tokoh', label: 'Tokoh', icon: UserPlus, badge: communityContacts.length },
            ]}
            onSelect={(id) => {
              setNetworkFilter(id);
              onSound?.('click');
            }}
          />

          {/* 1. Semua Rival langsung tampil (tanpa modal) */}
          {networkFilter === 'rival' && (
            <div className="px-card p-3.5 sm:p-4">
              <RivalsSection
                inline
                game={game}
                onUpdate={onUpdate}
                onSound={onSound}
                onNotice={(msg) => {
                  setNoticeTone('ok');
                  setNotice(msg);
                }}
              />
            </div>
          )}

          {/* 2. Teman, Sahabat & Mentor */}
          {networkFilter === 'teman' && (
            <section className="px-card p-3.5 sm:p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#3E2C1E]/12 dark:border-white/10">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                    Teman, Sahabat &amp; Mentor ({friends.length})
                  </h3>
                  <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                    Relasi pertemanan lintas masa sekolah hingga karier dewasa.
                  </p>
                </div>
                <span className="px-num text-xs font-bold text-[#B83224] dark:text-[#FFD06B] shrink-0">
                  {friendTokensLeft}/{friendTokensQuota} sapa
                </span>
              </div>

              {friends.length === 0 ? (
                <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2]">
                  Belum ada daftar teman tercatat. Teman baru akan terbentuk seiring perjalanan pendidikan dan aktivitas.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {friends.map((fr) => (
                    <div key={fr.id} className="px-bento-tile p-3 flex flex-col justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white truncate">
                            {fr.name}
                          </span>
                          <span className="text-[10.5px] font-bold text-[#6C5440] dark:text-[#CFC3E0] capitalize shrink-0">
                            {fr.role}
                          </span>
                        </div>
                        <StatBar label="Keakraban" value={fr.closeness} tone="forest" />
                      </div>
                      <button
                        type="button"
                        disabled={friendTokensLeft <= 0}
                        onClick={() => {
                          const res = interactWithFriend(game, fr.id);
                          if (res.error) {
                            setNoticeTone('err');
                            setNotice(res.error);
                            onSound?.('warn');
                          } else {
                            setNoticeTone('ok');
                            const msg = `Berinteraksi dengan ${fr.name} (+10 keakraban).`;
                            setNotice(msg);
                            onUpdate(res.state, msg);
                            onSound?.('good');
                          }
                        }}
                        className="px-btn px-btn-gold w-full px-3 py-1.5 text-xs font-bold min-h-[36px] disabled:opacity-50 cursor-pointer"
                      >
                        Sapa &amp; Diskusi
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* 3. Jaringan Tokoh Masyarakat */}
          {networkFilter === 'tokoh' && (
            <section className="px-card p-3.5 sm:p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-[#3E2C1E]/12 dark:border-white/10">
                <div>
                  <h3 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                    Tokoh Masyarakat ({communityContacts.length}/8)
                  </h3>
                  <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                    Bangun jejaring bersama jurnalis, aktivis, tokoh agama, pengusaha, dan akademisi.
                  </p>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <select
                    aria-label="Pilih profesi tokoh"
                    value={contactRole}
                    onChange={(e) => setContactRole(e.target.value as CommunityContactRole)}
                    className="px-2.5 py-1.5 text-xs rounded-lg border border-[#3E2C1E]/20 dark:border-white/15 bg-[#FFFBF0] dark:bg-[#241E30] text-[#1C130C] dark:text-white min-h-[36px]"
                  >
                    {COMMUNITY_CONTACT_ROLES.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={game.age < 17 || communityContacts.length >= 8 || game.cash < 10}
                    onClick={() => showResult(recruitCommunityContact(game, contactRole))}
                    className="px-btn-primary px-3 py-1.5 text-xs font-bold min-h-[36px] inline-flex items-center gap-1 disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    <UserPlus className="w-3.5 h-3.5 shrink-0" />
                    <span>Kenalan · 10 jt</span>
                  </button>
                </div>
              </div>

              {communityContacts.length === 0 ? (
                <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2]">
                  Belum ada kontak tokoh masyarakat. Klik Kenalan untuk menjalin relasi strategis baru.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {communityContacts.map((c) => {
                    const roleDef = COMMUNITY_CONTACT_ROLES.find((r) => r.id === c.role);
                    const doneYear = c.lastInteractedYear === game.year;
                    return (
                      <div key={c.id} className="px-bento-tile p-3 space-y-2">
                        <div className="space-y-0.5">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                              {c.name}
                            </span>
                            <span className="px-num text-[10.5px] font-bold text-[#6C5440] dark:text-[#CFC3E0] shrink-0">
                              Pengaruh {c.influence}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                            {roleDef?.label ?? c.role} · {c.orgLabel}
                          </div>
                          <div className="text-[10.5px] text-[#2F7536] dark:text-[#7CE085] font-semibold">
                            {c.note}
                          </div>
                        </div>
                        <StatBar label="Keakraban" value={c.closeness} tone="forest" />
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            disabled={doneYear}
                            onClick={() => showResult(interactCommunityContact(game, c.id, 'diskusi'))}
                            className="px-btn px-2 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[34px] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                          >
                            {doneYear ? 'Sudah Bertemu' : 'Diskusi · Gratis'}
                          </button>
                          <button
                            type="button"
                            disabled={doneYear || game.cash < 15}
                            onClick={() => showResult(interactCommunityContact(game, c.id, 'kolaborasi'))}
                            className="px-btn px-btn-gold px-2 py-1.5 text-[11px] font-bold min-h-[34px] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                          >
                            {doneYear ? 'Selesai' : 'Kolaborasi · 15 jt'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* =========================================
          SUB-TAB 3: FILANTROPI (Gabungan Yayasan, Panti Asuhan & Panti Hewan)
          ========================================= */}
      {subTab === 'filantropi' && (() => {
        const activeInstitutions =
          (foundation.established ? 1 : 0) +
          (orphanage.opened ? 1 : 0) +
          (animalShelter.opened ? 1 : 0);
        const progressPct = foundation.established
          ? Math.max(0, Math.min(100, foundation.transparency))
          : Math.round((activeInstitutions / 3) * 100);

        return (
          <div className="space-y-3">
            {/* Kartu Statistik Filantropi ala Panggung */}
            <div className="px-card p-4 space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-[11px] font-semibold text-[#6C5440] dark:text-[#C9BCDD]">
                    Lembaga Sosial &amp; Amal · {activeInstitutions}/3 aktif · Kas{' '}
                    <span className="px-num font-bold text-[#1C130C] dark:text-white">{formatRp(game.cash)}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold leading-snug text-[#1C130C] dark:text-white">
                    Filantropi &amp; Kepedulian
                  </h3>
                  <div className="text-[11.5px] text-[#5A4331] dark:text-[#D2C7E2]">
                    Kelola yayasan keluarga, beasiswa panti asuhan, dan penampungan hewan dalam satu tempat.
                  </div>
                </div>
                <PixelIconBox bg="#FFF3CF" size={40}>
                  <HeartHandshake className="w-5 h-5 text-[#9E6B15]" />
                </PixelIconBox>
              </div>

              <div className="grid grid-cols-3 divide-x divide-[#3E2C1E]/12 dark:divide-white/12 pt-3 border-t border-[#3E2C1E]/12 dark:border-white/12">
                <div className="pr-2 sm:pr-3">
                  <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Yayasan</div>
                  <div className="px-num text-sm sm:text-base font-extrabold text-[#2F7536] dark:text-[#7CE085] truncate">
                    {foundation.established ? (
                      <AnimatedNumber value={foundation.endowment} format={(n) => formatRp(Math.round(n))} />
                    ) : (
                      'Belum Ada'
                    )}
                  </div>
                  <div className="text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD] truncate">
                    {foundation.established
                      ? `Transparansi ${foundation.transparency}/100`
                      : `Min. ${formatRp(FOUNDATION_MIN_CAPITAL)}`}
                  </div>
                </div>
                <div className="px-2 sm:px-3">
                  <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Panti Asuhan</div>
                  <div className="px-num text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white">
                    {orphanage.opened ? `${orphanage.children.length}/${orphanage.capacity}` : 'Belum Buka'}
                  </div>
                  <div className="text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD] truncate">
                    {orphanage.opened
                      ? `Alumni ${orphanage.alumni.length}`
                      : `Biaya ${formatRp(ORPHANAGE_OPEN_COST)}`}
                  </div>
                </div>
                <div className="pl-2 sm:pl-3">
                  <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Panti Hewan</div>
                  <div className="px-num text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white">
                    {animalShelter.opened ? `${animalShelter.animals}/${animalShelter.capacity}` : 'Belum Buka'}
                  </div>
                  <div className="text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD] truncate">
                    {animalShelter.opened
                      ? `Adopsi ${animalShelter.totalAdopted}`
                      : `Biaya ${formatRp(ANIMAL_SHELTER_OPEN_COST)}`}
                  </div>
                </div>
              </div>

              <div className="h-2 w-full rounded-full bg-[#EFE2C5] dark:bg-[#1D1924] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#4B9A52] transition-all duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {/* Sub-menu tanpa kartu & tanpa "Semua" */}
            <UnderlineSubTabBar
              compact
              ariaLabel="Kategori Filantropi"
              activeId={philanthropyTab}
              items={[
                {
                  id: 'yayasan',
                  label: 'Yayasan',
                  icon: Landmark,
                  badge: foundation.established ? `${Object.keys(foundation.members).length}/5` : undefined,
                },
                {
                  id: 'panti',
                  label: 'Panti Asuhan',
                  icon: Users,
                  badge: orphanage.opened ? orphanage.children.length : undefined,
                },
                {
                  id: 'hewan',
                  label: 'Panti Hewan',
                  icon: PawPrint,
                  badge: animalShelter.opened ? animalShelter.animals : undefined,
                },
              ]}
              onSelect={(id) => {
                setPhilanthropyTab(id);
                onSound?.('click');
              }}
            />

            {philanthropyTab === 'yayasan' && (
              <div className="space-y-3">
          {!foundation.established ? (
            <div className="px-card p-3.5 sm:p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-2.5 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
                <div className="flex items-center gap-2.5 min-w-0">
                  <PixelIconBox bg="#FFF3CF" size={38}>
                    <Landmark className="w-4 h-4 text-[#9E6B15]" />
                  </PixelIconBox>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-extrabold leading-tight">
                      Dirikan Yayasan Keluarga
                    </h2>
                    <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 leading-snug">
                      Pembina, Pengurus &amp; Pengawas terpisah sesuai UU Yayasan.
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[10px] font-bold text-[#6C5440] dark:text-[#CFC3E0]">Kas</div>
                  <div className="px-num text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">{formatRp(game.cash)}</div>
                </div>
              </div>

              <NamePickerRow
                label="Nama Yayasan"
                value={foundName}
                onShuffle={() => {
                  setFoundName((cur) => pickRandomName(RANDOM_FOUNDATION_NAMES, cur));
                  onSound?.('click');
                }}
                onSave={(next) => {
                  setFoundName(next);
                  onSound?.('click');
                }}
              />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">Modal Awal</span>
                  {renderCashStatus(foundCapital)}
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                  {FOUNDATION_INITIAL_CAPITAL_PRESETS.map((amt) => {
                    const active = foundCapital === amt;
                    const affordable = game.cash >= amt;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setFoundCapital(amt);
                          onSound?.('click');
                        }}
                        className={`rounded-xl border px-2 py-2 text-center transition-colors min-h-[42px] cursor-pointer ${
                          active
                            ? 'bg-[#B83224] text-white border-[#8E2318] shadow-sm'
                            : affordable
                              ? 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#3E2C1E]/20 dark:border-white/15 hover:border-[#B83224]/50'
                              : 'bg-[#EFE2C5]/45 dark:bg-[#231D2E] border-[#3E2C1E]/12 dark:border-white/10 opacity-60'
                        }`}
                      >
                        <div className="px-num text-[11px] sm:text-xs font-extrabold leading-tight">{formatRp(amt)}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-bold">Fokus Program</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                  {FOUNDATION_FOCUSES.map((f) => {
                    const active = foundFocus === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          setFoundFocus(f.id);
                          onSound?.('click');
                        }}
                        className={`text-left px-3 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#B83224] text-white border-[#8E2318]'
                            : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#3E2C1E]/18 dark:border-white/15 hover:border-[#B83224]/50'
                        }`}
                      >
                        <div className="text-xs font-extrabold leading-tight">{f.label}</div>
                        <div className={`text-[10.5px] mt-0.5 leading-snug line-clamp-2 ${active ? 'text-white/90' : 'text-[#5A4331] dark:text-[#D2C7E2]'}`}>
                          {f.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#3E2C1E]/12 dark:border-white/10">
                <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                  Sisa kas:{' '}
                  <strong className="px-num text-[#1C130C] dark:text-white">
                    {game.cash >= foundCapital ? formatRp(game.cash - foundCapital) : 'Tidak cukup'}
                  </strong>
                </div>
                <button
                  type="button"
                  disabled={game.cash < foundCapital}
                  onClick={() => showResult(foundFoundation(game, foundName, foundFocus, foundCapital))}
                  className="px-btn px-btn-gold px-4 py-2 text-xs font-bold min-h-[40px] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  Dirikan · {formatRp(foundCapital)}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Ringkasan & Dana Yayasan (gaya kartu rapi) */}
              <div className="px-card p-3.5 sm:p-4 space-y-3">
                <div className="flex items-start justify-between gap-2.5 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <PixelIconBox bg="#FFF3CF" size={38}>
                      <Landmark className="w-4 h-4 text-[#9E6B15]" />
                    </PixelIconBox>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h2 className="text-sm sm:text-base font-extrabold leading-tight break-words">
                          {foundation.name}
                        </h2>
                        <InlineRenameButton
                          currentName={foundation.name}
                          onSave={(next) => showResult(renameFoundation(game, next))}
                        />
                      </div>
                      <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 truncate">
                        {FOUNDATION_FOCUSES.find((f) => f.id === foundation.focus)?.label ?? 'Sosial'} · Sejak {foundation.foundedYear} · {Object.keys(foundation.members).length}/5 Terisi
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={foundation.lastAuditYear === game.year || game.cash < 15}
                    onClick={() => showResult(auditFoundation(game))}
                    className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#DCF2DC] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#8BE092] inline-flex items-center gap-1 min-h-[36px] disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>{foundation.lastAuditYear === game.year ? 'Diaudit' : 'Audit · 15jt'}</span>
                  </button>
                </div>

                <div className="grid grid-cols-3 divide-x divide-[#3E2C1E]/12 dark:divide-white/12">
                  <div className="pr-2 sm:pr-3">
                    <div className="text-[10.5px] text-[#6C5440] dark:text-[#CFC3E0]">Dana Abadi</div>
                    <div className="px-num text-sm sm:text-base font-extrabold text-[#2F7536] dark:text-[#7CE085]">
                      {formatRp(foundation.endowment)}
                    </div>
                  </div>
                  <div className="px-2 sm:px-3">
                    <div className="text-[10.5px] text-[#6C5440] dark:text-[#CFC3E0]">Disumbangkan</div>
                    <div className="px-num text-sm sm:text-base font-extrabold">{formatRp(foundation.totalDonated)}</div>
                  </div>
                  <div className="pl-2 sm:pl-3">
                    <div className="text-[10.5px] text-[#6C5440] dark:text-[#CFC3E0]">Transparansi</div>
                    <div className="px-num text-sm sm:text-base font-extrabold">{foundation.transparency}/100</div>
                  </div>
                </div>

                <div className="space-y-1">
                  <StatBar label="Transparansi & Kepercayaan Donatur" value={foundation.transparency} tone="forest" />
                  {foundation.lastReport && (
                    <p className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] leading-snug">{foundation.lastReport}</p>
                  )}
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#3E2C1E]/10 dark:border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold">Tambah Dana Abadi</span>
                    <span className="text-[10.5px] font-semibold text-[#5A4331] dark:text-[#D2C7E2]">
                      Kas: <strong className="px-num text-[#1C130C] dark:text-white">{formatRp(game.cash)}</strong>
                    </span>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                    {FOUNDATION_DONATE_PRESETS.map((amt) => {
                      const canAfford = game.cash >= amt;
                      return (
                        <button
                          key={amt}
                          type="button"
                          disabled={!canAfford}
                          onClick={() => showResult(donateToFoundationEndowment(game, amt))}
                          className="px-btn px-btn-gold px-2 py-1.5 text-[11px] font-bold min-h-[36px] disabled:opacity-45 cursor-pointer px-num whitespace-nowrap"
                        >
                          +{formatRp(amt)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Struktur Organisasi — Dikelompokkan per Organ UU Yayasan */}
              <section className="px-card p-3.5 sm:p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold">Struktur Organisasi</h3>
                    <p className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 leading-snug">
                      Pembina, Pengurus, dan Pengawas wajib terpisah sesuai UU Yayasan.
                    </p>
                  </div>
                  <span className="px-num text-[11px] font-bold text-[#4A3525] dark:text-[#DDD2EC] shrink-0">
                    {Object.keys(foundation.members).length}/5 terisi
                  </span>
                </div>

                <div className="space-y-2.5">
                  {([
                    { organ: 'pembina', label: 'Organ Pembina', note: 'Arah & kewenangan tertinggi', dotBg: '#FFF3CF' },
                    { organ: 'pengurus', label: 'Organ Pengurus', note: 'Operasional harian yayasan', dotBg: '#DCF2DC' },
                    { organ: 'pengawas', label: 'Organ Pengawas', note: 'Pengawasan & audit internal', dotBg: '#DCECF9' },
                  ] as const).map((group) => {
                    const roles = FOUNDATION_ROLES.filter((r) => r.organ === group.organ);
                    return (
                      <div
                        key={group.organ}
                        className="rounded-xl border border-[#3E2C1E]/14 dark:border-white/12 bg-[#FFFBF0]/60 dark:bg-[#241E30]/60 overflow-hidden"
                      >
                        <div className="px-3 py-1.5 bg-[#EFE2C5]/45 dark:bg-[#2F273C]/70 border-b border-[#3E2C1E]/10 dark:border-white/10 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#3E2C1E] dark:text-[#F0E6FC]">
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-[#3E2C1E]/25 inline-block shrink-0"
                              style={{ backgroundColor: group.dotBg }}
                            />
                            {group.label}
                          </span>
                          <span className="text-[10px] font-medium text-[#6C5440] dark:text-[#CFC3E0] truncate">
                            {group.note}
                          </span>
                        </div>
                        <div className="divide-y divide-[#3E2C1E]/10 dark:divide-white/10">
                          {roles.map((role) => {
                            const assigned = foundation.members[role.id];
                            return (
                              <div
                                key={role.id}
                                className="px-3 py-2.5 flex items-center justify-between gap-2.5"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="text-xs font-extrabold leading-tight">{role.title}</div>
                                  <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 truncate">
                                    {assigned ? (
                                      <>
                                        <strong className="text-[#1C130C] dark:text-white">{assigned.name}</strong> · {assigned.relationLabel}
                                      </>
                                    ) : (
                                      <span className="italic opacity-80">Belum ada pejabat</span>
                                    )}
                                  </div>
                                </div>
                                {assigned ? (
                                  <button
                                    type="button"
                                    onClick={() => showResult(removeFoundationMember(game, role.id))}
                                    className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[34px] cursor-pointer shrink-0 whitespace-nowrap"
                                  >
                                    Lepas
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPickingRoleId(role.id);
                                      onSound?.('click');
                                    }}
                                    className="px-btn px-btn-gold px-3 py-1.5 text-[11px] font-bold min-h-[34px] cursor-pointer shrink-0 whitespace-nowrap"
                                  >
                                    Pilih
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}
              </div>
            )}

            {(philanthropyTab === 'panti' || philanthropyTab === 'hewan') && (
              <div className="space-y-3">
          {philanthropyTab === 'panti' ? (
            !orphanage.opened ? (
              <div className="px-card p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
                  <div className="flex items-start gap-3">
                    <PixelIconBox bg="#DCECF9" size={40}>
                      <Users className="w-5 h-5 text-[#255D88]" />
                    </PixelIconBox>
                    <div>
                      <h3 className="text-base font-extrabold">Buka Panti Asuhan &amp; Beasiswa</h3>
                      <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 leading-relaxed">
                        Tampung anak yatim/duafa (kapasitas awal 6 anak) dan biayai sekolah hingga lulus SMK atau S1.
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="px-num text-sm font-extrabold text-[#B83224] dark:text-[#FFD06B]">
                      Butuh {formatRp(ORPHANAGE_OPEN_COST)}
                    </div>
                    {renderCashStatus(ORPHANAGE_OPEN_COST)}
                  </div>
                </div>

                <NamePickerRow
                  label="Nama Panti Asuhan"
                  value={orphanageName}
                  onShuffle={() => {
                    setOrphanageName((cur) => pickRandomName(RANDOM_ORPHANAGE_NAMES, cur));
                    onSound?.('click');
                  }}
                  onSave={(next) => setOrphanageName(next)}
                />

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={game.cash < ORPHANAGE_OPEN_COST}
                    onClick={() => showResult(openOrphanage(game, orphanageName))}
                    className="px-btn px-btn-gold px-4 py-2.5 text-xs font-bold min-h-[42px] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                  >
                    Buka Panti · {formatRp(ORPHANAGE_OPEN_COST)}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="px-card p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <h3 className="text-sm sm:text-base font-extrabold">{orphanage.name}</h3>
                        <InlineRenameButton
                          currentName={orphanage.name}
                          onSave={(next) => showResult(renameOrphanage(game, next))}
                        />
                      </div>
                      <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5">
                        Anak aktif <span className="px-num font-bold">{orphanage.children.length}/{orphanage.capacity}</span> · Alumni lulus <span className="px-num font-bold">{orphanage.alumni.length}</span>
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={orphanage.lastVisitYear === game.year}
                        onClick={() => showResult(visitOrphanage(game))}
                        className="px-btn px-3 py-1.5 text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[38px] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                      >
                        {orphanage.lastVisitYear === game.year ? 'Sudah Berkunjung' : 'Kunjungi'}
                      </button>
                      <button
                        type="button"
                        disabled={game.cash < ORPHANAGE_EXPAND_COST}
                        onClick={() => showResult(expandOrphanage(game))}
                        className="px-btn px-3 py-1.5 text-xs font-bold bg-[#DCECF9] dark:bg-[#1E2E3F] text-[#255D88] dark:text-[#8AC8FA] min-h-[38px] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                      >
                        +4 Slot · {formatRp(ORPHANAGE_EXPAND_COST)}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 rounded-xl bg-[#EFE2C5]/75 dark:bg-[#1E1929] p-1">
                      <button
                        type="button"
                        onClick={() => setEnrollTrack('kuliah')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold min-h-[34px] cursor-pointer transition-colors ${
                          enrollTrack === 'kuliah'
                            ? 'bg-[#B83224] text-white'
                            : 'text-[#4A3525] dark:text-[#D2C7E2]'
                        }`}
                      >
                        Jalur Kuliah S1
                      </button>
                      <button
                        type="button"
                        onClick={() => setEnrollTrack('smk')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold min-h-[34px] cursor-pointer transition-colors ${
                          enrollTrack === 'smk'
                            ? 'bg-[#B83224] text-white'
                            : 'text-[#4A3525] dark:text-[#D2C7E2]'
                        }`}
                      >
                        Jalur SMK
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={orphanage.children.length >= orphanage.capacity}
                      onClick={() => showResult(enrollFosterChild(game, enrollTrack))}
                      className="px-btn px-btn-gold px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5 min-h-[40px] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4 shrink-0" />
                      <span>Terima Anak Asuh</span>
                    </button>
                  </div>

                  {orphanage.children.length === 0 ? (
                    <p className="text-xs text-[#6C5440] dark:text-[#CFC3E0] py-3">
                      Belum ada anak asuh. Tekan &ldquo;Terima Anak Asuh&rdquo; untuk mulai membiayai pendidikan mereka hingga lulus.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {orphanage.children.map((child) => (
                        <div key={child.id} className="px-bento-tile p-3 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-extrabold leading-tight">
                                {child.name}
                              </div>
                              <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                                {child.age} thn · {child.level} · {child.track === 'kuliah' ? 'S1' : 'SMK'} · {child.dreamJob}
                              </div>
                            </div>
                            <span className="px-num text-[11px] font-extrabold text-[#2F7536] dark:text-[#7CE085] shrink-0">
                              {formatRp(child.annualCost)}/thn
                            </span>
                          </div>

                          <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">
                            Jurusan: <strong>{child.majorChoice ?? FOSTER_MAJORS[0]}</strong> · Nilai <strong className="px-num">{child.grade}</strong> · Semangat <strong className="px-num">{child.spirit}</strong>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingChild(child);
                                onSound?.('click');
                              }}
                              className="px-btn flex-1 px-2.5 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[36px] cursor-pointer whitespace-nowrap"
                            >
                              Atur Jurusan
                            </button>
                            <button
                              type="button"
                              disabled={child.sponsoredExtraYear === game.year || game.cash < 8}
                              onClick={() => showResult(sponsorFosterChild(game, child.id))}
                              className="px-btn flex-1 px-2.5 py-1.5 text-[11px] font-bold bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#8F5F0D] dark:text-[#FFD06B] min-h-[36px] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                            >
                              {child.sponsoredExtraYear === game.year ? 'Didukung ✓' : 'Les · Rp 8 jt'}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {orphanage.alumni.length > 0 && (
                  <div className="px-card p-4 sm:p-5 space-y-2.5">
                    <div className="flex items-center gap-2 pb-2 border-b border-[#3E2C1E]/12 dark:border-white/10">
                      <GraduationCap className="w-4 h-4 text-[#2F7536] dark:text-[#7CE085]" />
                      <h4 className="text-sm font-extrabold">Alumni Lulusan ({orphanage.alumni.length})</h4>
                    </div>
                    <div className="divide-y divide-[#3E2C1E]/10 dark:divide-white/10">
                      {orphanage.alumni.map((al) => (
                        <div key={al.id} className="py-2 first:pt-0 last:pb-0 text-xs">
                          <div className="font-extrabold">
                            {al.name}{' '}
                            <span className="font-semibold text-[#5A4331] dark:text-[#D2C7E2]">
                              · Lulus {al.graduatedYear} · {al.finalEducation}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">{al.impactNote}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          ) : !animalShelter.opened ? (
            <div className="px-card p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
                <div className="flex items-start gap-3">
                  <PixelIconBox bg="#DCF2DC" size={40}>
                    <PawPrint className="w-5 h-5 text-[#2F7536]" />
                  </PixelIconBox>
                  <div>
                    <h3 className="text-base font-extrabold">Buka Penampungan Hewan</h3>
                    <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 leading-relaxed">
                      Selamatkan hewan terlantar (kapasitas awal 15 ekor), beri vaksinasi, dan gelar hari adopsi.
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="px-num text-sm font-extrabold text-[#B83224] dark:text-[#FFD06B]">
                    Butuh {formatRp(ANIMAL_SHELTER_OPEN_COST)}
                  </div>
                  {renderCashStatus(ANIMAL_SHELTER_OPEN_COST)}
                </div>
              </div>

              <NamePickerRow
                label="Nama Penampungan Hewan"
                value={shelterName}
                onShuffle={() => {
                  setShelterName((cur) => pickRandomName(RANDOM_SHELTER_NAMES, cur));
                  onSound?.('click');
                }}
                onSave={(next) => setShelterName(next)}
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={game.cash < ANIMAL_SHELTER_OPEN_COST}
                  onClick={() => showResult(openAnimalShelter(game, shelterName))}
                  className="px-btn px-btn-gold px-4 py-2.5 text-xs font-bold min-h-[42px] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  Buka Shelter · {formatRp(ANIMAL_SHELTER_OPEN_COST)}
                </button>
              </div>
            </div>
          ) : (
            <div className="px-card p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <h3 className="text-sm sm:text-base font-extrabold">{animalShelter.name}</h3>
                    <InlineRenameButton
                      currentName={animalShelter.name}
                      onSave={(next) => showResult(renameAnimalShelter(game, next))}
                    />
                  </div>
                  <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5">
                    Hewan <span className="px-num font-bold">{animalShelter.animals}/{animalShelter.capacity}</span> · Diselamatkan <span className="px-num font-bold">{animalShelter.totalRescued}</span> · Teradopsi <span className="px-num font-bold">{animalShelter.totalAdopted}</span>
                  </p>
                </div>
                <button
                  type="button"
                  disabled={game.cash < ANIMAL_SHELTER_EXPAND_COST}
                  onClick={() => showResult(expandAnimalShelter(game))}
                  className="px-btn px-3 py-1.5 text-xs font-bold bg-[#DCECF9] dark:bg-[#1E2E3F] text-[#255D88] dark:text-[#8AC8FA] min-h-[38px] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  +12 Kandang · {formatRp(ANIMAL_SHELTER_EXPAND_COST)}
                </button>
              </div>

              <div className="space-y-2.5">
                <StatBar label="Kesehatan & Vaksinasi Hewan" value={animalShelter.health} tone="forest" />
                <StatBar label="Kebersihan Kandang" value={animalShelter.cleanliness} tone="bronze" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => showResult(rescueAnimals(game))}
                  className="px-btn px-btn-gold px-3 py-2.5 text-xs font-bold min-h-[42px] cursor-pointer"
                >
                  Selamatkan Hewan
                </button>
                <button
                  type="button"
                  disabled={animalShelter.lastVetYear === game.year}
                  onClick={() => showResult(careAnimalShelter(game))}
                  className="px-btn px-3 py-2.5 text-xs font-bold bg-[#DCF2DC] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#8BE092] min-h-[42px] disabled:opacity-50 cursor-pointer"
                >
                  {animalShelter.lastVetYear === game.year ? 'Sudah Divaksin' : 'Vaksin & Sterilisasi'}
                </button>
                <button
                  type="button"
                  disabled={animalShelter.lastAdoptionYear === game.year || animalShelter.animals <= 0}
                  onClick={() => showResult(hostAdoptionDay(game))}
                  className="px-btn px-3 py-2.5 text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[42px] disabled:opacity-50 cursor-pointer"
                >
                  {animalShelter.lastAdoptionYear === game.year ? 'Adopsi Selesai' : 'Gelar Hari Adopsi'}
                </button>
              </div>
            </div>
          )}
              </div>
            )}
          </div>
        );
      })()}

      {/* =========================================
          SUB-TAB 4: IBADAH, HAJI, UMRAH & LINTAS AGAMA (Kartu Statistik ala Panggung)
          ========================================= */}
      {subTab === 'ibadah' && (() => {
        const currentRel = RELIGIONS.find((r) => r.id === spiritual.religion) ?? RELIGIONS[0];
        const spouse = game.family.spouse;
        const spouseRelId = spouse ? getSpouseReligion(game) : null;
        const canFollowSpouse = Boolean(spouse && spouseRelId && spouseRelId !== spiritual.religion);
        const spouseRelLabel = spouseRelId ? getReligionLabel(spouseRelId) : '';
        const annualActions = SPIRITUAL_ANNUAL_ACTIONS.filter((a) => a.religions.includes(spiritual.religion));
        const annualDoneCount = annualActions.filter((a) =>
          spiritual.charityDoneYears.includes(`${game.year}:${a.id}`),
        ).length;
        const activeSpiritualTab: SpiritualFilter =
          spiritualFilter === 'riwayat' && spiritual.history.length === 0 ? 'amal' : spiritualFilter;

        return (
          <div className="space-y-3">
            {/* Kartu Statistik Keyakinan & Spiritual ala Panggung */}
            <div className="px-card p-4 space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-[11px] font-semibold text-[#6C5440] dark:text-[#C9BCDD] flex items-center gap-1.5 flex-wrap">
                    <span>Agama &amp; Keyakinan</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      Terkunci
                    </span>
                    <span>·</span>
                    <span>
                      Kas <strong className="px-num text-[#1C130C] dark:text-white">{formatRp(game.cash)}</strong>
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold leading-snug text-[#1C130C] dark:text-white">
                    {currentRel.label}
                  </h3>
                  <p className="text-[11.5px] text-[#5A4331] dark:text-[#D2C7E2] leading-snug">
                    {currentRel.description}
                  </p>
                  <p className="text-[10.5px] text-[#6C5440] dark:text-[#BEB2D1] leading-snug">
                    {spiritual.religionChangedReason
                      ? `Terakhir berubah${spiritual.religionChangedYear ? ` (${spiritual.religionChangedYear})` : ''}: ${spiritual.religionChangedReason}.`
                      : 'Ditetapkan sejak identitas awal; hanya dapat berubah mengikuti pasangan setelah menikah.'}
                  </p>
                </div>
                <PixelIconBox bg="#FFF3CF" size={40}>
                  <Sparkles className="w-5 h-5 text-[#9E6B15]" />
                </PixelIconBox>
              </div>

              <div className="grid grid-cols-3 divide-x divide-[#3E2C1E]/12 dark:divide-white/12 pt-3 border-t border-[#3E2C1E]/12 dark:border-white/12">
                <div className="pr-2 sm:pr-3">
                  <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Haji</div>
                  <div className="px-num text-base sm:text-lg font-extrabold text-[#1C130C] dark:text-white">
                    {spiritual.hajiCount}×
                  </div>
                  <div className="text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD] truncate">
                    {spiritual.hajiQueue
                      ? `Antre ${spiritual.hajiQueue.yearsRemaining} thn`
                      : 'Belum antre'}
                  </div>
                </div>
                <div className="px-2 sm:px-3">
                  <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Umrah / Ziarah</div>
                  <div className="px-num text-base sm:text-lg font-extrabold text-[#2F7536] dark:text-[#7CE085]">
                    {spiritual.umrahCount + spiritual.pilgrimageCount}×
                  </div>
                  <div className="text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD] truncate">
                    Umrah {spiritual.umrahCount} · Ziarah {spiritual.pilgrimageCount}
                  </div>
                </div>
                <div className="pl-2 sm:pl-3">
                  <div className="text-[11px] text-[#6C5440] dark:text-[#C9BCDD]">Amal Thn Ini</div>
                  <div className="px-num text-base sm:text-lg font-extrabold text-[#9E6B15] dark:text-[#FFD06B]">
                    {annualDoneCount}/{annualActions.length}
                  </div>
                  <div className="text-[10.5px] text-[#6C5440] dark:text-[#C9BCDD]">
                    Riwayat {spiritual.history.length}
                  </div>
                </div>
              </div>

              {canFollowSpouse && spouse && (
                <div className="rounded-xl border border-[#255D88]/30 bg-[#EBF4FC]/85 dark:bg-[#1E2E3F] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-extrabold text-[#1A4266] dark:text-[#9FD0FA]">
                      Opsi Khusus: Ikuti Agama Pasangan
                    </div>
                    <p className="text-[10.5px] text-[#355673] dark:text-[#CFE4F7] mt-0.5 leading-snug">
                      Pasangan Anda ({spouse.name}) menganut <strong>{spouseRelLabel}</strong>. Anda dapat berpindah mengikuti keyakinan pasangan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      showResult(convertReligionBySpouse(game));
                      onSound?.('click');
                    }}
                    className="px-btn px-btn-gold px-3 py-2 text-[11px] font-bold min-h-[38px] cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    Ikuti {spouseRelLabel}
                  </button>
                </div>
              )}

              {spiritual.hajiQueue && (
                <div className="rounded-xl border border-[#9E6B15]/35 bg-[#FFF3CF]/75 dark:bg-[#3A2E1B] px-3 py-2.5 flex items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#6E4506] dark:text-[#FFD06B] truncate">
                      {spiritual.hajiQueue.type === 'reguler' ? 'Haji Reguler' : 'Haji Khusus'} · Porsi #{spiritual.hajiQueue.portionNumber}
                    </div>
                    <div className="text-[10.5px] text-[#5A4331] dark:text-[#E3DAF0]">
                      {spiritual.hajiQueue.yearsRemaining > 0
                        ? `Tunggu ${spiritual.hajiQueue.yearsRemaining} thn · Pelunasan ${formatRp(spiritual.hajiQueue.balanceDue)}`
                        : `Siap berangkat · Pelunasan ${formatRp(spiritual.hajiQueue.balanceDue)}`}
                    </div>
                  </div>
                  {spiritual.hajiQueue.yearsRemaining === 0 && (
                    <button
                      type="button"
                      disabled={game.cash < spiritual.hajiQueue.balanceDue}
                      onClick={() => showResult(departHajiFromQueue(game))}
                      className="px-btn px-btn-gold px-3 py-1.5 text-[11px] font-bold min-h-[36px] disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      Berangkat
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Sub-menu kategori tanpa kartu & tanpa "Semua" */}
            <UnderlineSubTabBar
              compact
              ariaLabel="Kategori Ibadah"
              activeId={activeSpiritualTab}
              items={[
                {
                  id: 'amal',
                  label: 'Amal Tahunan',
                  icon: HeartHandshake,
                  badge: annualActions.length,
                },
                {
                  id: 'ziarah',
                  label: 'Haji & Ziarah',
                  icon: Compass,
                  badge: PILGRIMAGE_PACKAGES.filter((p) => p.religions.includes(spiritual.religion)).length,
                },
                ...(spiritual.history.length > 0
                  ? [{ id: 'riwayat' as const, label: 'Riwayat', icon: History, badge: spiritual.history.length }]
                  : []),
              ]}
              onSelect={(id) => {
                setSpiritualFilter(id);
                onSound?.('click');
              }}
            />

            {/* Amal & Ibadah Tahunan */}
            {activeSpiritualTab === 'amal' && (
              <section className="px-card p-3.5 sm:p-4 space-y-2">
                <h3 className="text-sm font-extrabold pb-2 border-b border-[#3E2C1E]/12 dark:border-white/10">
                  Amal &amp; Ibadah Tahunan
                </h3>
                <div className="divide-y divide-[#3E2C1E]/10 dark:divide-white/10">
                  {annualActions.map((act) => {
                    const done = spiritual.charityDoneYears.includes(`${game.year}:${act.id}`);
                    const canAfford = game.cash >= act.cost;
                    return (
                      <div key={act.id} className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-extrabold">{act.title}</span>
                            <span className="px-num text-[10.5px] font-bold text-[#9E6B15] dark:text-[#FFD06B]">
                              {formatRp(act.cost)}
                            </span>
                          </div>
                          <p className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 leading-snug line-clamp-2">
                            {act.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={done || !canAfford}
                          onClick={() => showResult(performAnnualSpiritualCharity(game, act.id))}
                          className="px-btn px-3 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[34px] disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap"
                        >
                          {done ? 'Selesai' : canAfford ? 'Tunaikan' : 'Kas kurang'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Haji, Umrah & Ziarah */}
            {activeSpiritualTab === 'ziarah' && (
              <section className="px-card p-3.5 sm:p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#3E2C1E]/12 dark:border-white/10">
                  <div className="flex items-center gap-1.5">
                    <Heart className="w-4 h-4 text-[#B83224]" />
                    <h3 className="text-sm font-extrabold">Haji, Umrah &amp; Ziarah</h3>
                  </div>
                  {hasLivingCompanion && (
                    <button
                      type="button"
                      onClick={() => {
                        setWithCompanion((v) => !v);
                        onSound?.('click');
                      }}
                      className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold min-h-[32px] transition-colors cursor-pointer ${
                        withCompanion
                          ? 'bg-[#B83224] text-white border-[#8E2318]'
                          : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#3E2C1E]/20 dark:border-white/15'
                      }`}
                    >
                      {withCompanion ? '✓ Ajak Keluarga' : 'Ajak Keluarga'}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {PILGRIMAGE_PACKAGES.filter((p) => p.religions.includes(spiritual.religion)).map((pkg) => {
                    const isQueue = pkg.kind === 'haji_reguler' || pkg.kind === 'haji_khusus';
                    const totalCost = pkg.cost + (withCompanion && hasLivingCompanion ? pkg.companionCost : 0);
                    const blockedQueue = isQueue && Boolean(spiritual.hajiQueue);
                    const blockedAge = game.age < pkg.minAge;
                    const blockedYear = !isQueue && spiritual.lastPilgrimageYear === game.year;
                    return (
                      <div
                        key={pkg.id}
                        className="px-bento-tile p-3 flex flex-col justify-between gap-2.5"
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="text-xs font-extrabold leading-tight">{pkg.title}</div>
                              <div className="text-[10.5px] text-[#6C5440] dark:text-[#CFC3E0]">{pkg.subtitle}</div>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="px-num text-xs font-extrabold text-[#B83224] dark:text-[#FFD06B]">
                                {formatRp(totalCost)}
                              </div>
                              {renderCashStatus(totalCost)}
                            </div>
                          </div>
                          <p className="text-[10.5px] text-[#4A3525] dark:text-[#E3DAF0] leading-snug line-clamp-2">
                            {pkg.description}
                          </p>
                          <div className="text-[10px] font-bold text-[#2F7536] dark:text-[#7CE085]">
                            Integritas +{pkg.integrityGain} · Kepuasan +{pkg.approvalGain}% · Stres -{pkg.stressRelief}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={blockedQueue || blockedAge || blockedYear || game.cash < totalCost}
                          onClick={() => {
                            const res = isQueue
                              ? registerHajiQueue(game, pkg.kind as 'haji_reguler' | 'haji_khusus', withCompanion && hasLivingCompanion)
                              : performPilgrimage(game, pkg.id, withCompanion && hasLivingCompanion);
                            showResult(res);
                          }}
                          className="px-btn px-btn-gold w-full px-3 py-1.5 text-[11px] font-bold min-h-[36px] disabled:opacity-50 cursor-pointer"
                        >
                          {blockedQueue
                            ? 'Sudah Terdaftar'
                            : blockedYear
                              ? 'Sudah Tahun Ini'
                              : blockedAge
                                ? `Min. ${pkg.minAge} thn`
                                : isQueue
                                  ? `Daftar · ${formatRp(totalCost)}`
                                  : `Berangkat · ${formatRp(totalCost)}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {activeSpiritualTab === 'riwayat' && spiritual.history.length > 0 && (
              <section className="px-card p-3.5 sm:p-4 space-y-2">
                <div className="flex items-center gap-1.5 pb-2 border-b border-[#3E2C1E]/12 dark:border-white/10">
                  <CheckCircle2 className="w-4 h-4 text-[#2F7536] dark:text-[#7CE085]" />
                  <h4 className="text-sm font-extrabold">Riwayat Spiritual</h4>
                </div>
                <div className="divide-y divide-[#3E2C1E]/10 dark:divide-white/10">
                  {spiritual.history.map((h) => (
                    <div key={h.id} className="py-2 first:pt-1 last:pb-1 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-extrabold truncate">{h.title}</div>
                        <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] truncate">
                          {h.year} ({h.age} thn) · {h.companionNote}
                        </div>
                      </div>
                      <span className="px-num text-[11px] font-bold text-[#6C5440] dark:text-[#CFC3E0] shrink-0">
                        {formatRp(h.cost)}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        );
      })()}

      </div>

      {/* DockSheet: Pemilih Pengurus Yayasan (UU Yayasan) */}
      <DockSheet
        open={Boolean(pickingRoleDef)}
        ariaLabel={pickingRoleDef ? `Pilih ${pickingRoleDef.title}` : 'Pilih Pengurus'}
        onClose={() => setPickingRoleId(null)}
        maxWidthClass="sm:max-w-lg"
      >
        {pickingRoleDef && (
          <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto flex-1 min-h-0">
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold">
                  Pilih {pickingRoleDef.title}
                </h3>
                <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5">
                  {pickingRoleDef.organLabel} · Tidak boleh merangkap jabatan lintas organ.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPickingRoleId(null)}
                aria-label="Tutup pemilih pengurus"
                className="px-btn p-1.5 bg-[#FFFBF0] dark:bg-[#2B2536] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {familyCandidates.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-[#6C5440] dark:text-[#CFC3E0]">
                  Keluarga Inti
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {familyCandidates.map((c) => {
                    const candNorm = normalizeFoundationSourceKey(c.sourceKey);
                    const existingEntry = Object.entries(foundation.members).find(
                      ([, m]) => m && normalizeFoundationSourceKey(m.sourceKey) === candNorm,
                    );
                    const existingRole = existingEntry
                      ? FOUNDATION_ROLES.find((r) => r.id === existingEntry[0])
                      : null;
                    const blockedByOrgan = Boolean(existingRole && existingRole.organ !== pickingRoleDef.organ);
                    return (
                      <button
                        key={c.sourceKey}
                        type="button"
                        disabled={Boolean(existingRole)}
                        onClick={() => {
                          showResult(assignFoundationMember(game, pickingRoleDef.id, c.sourceKey));
                          setPickingRoleId(null);
                        }}
                        className="px-bento-tile p-3 text-left flex items-center justify-between gap-2 hover:border-[#B83224]/50 disabled:opacity-50 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold truncate">{c.name}</div>
                          <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">{c.relationLabel}</div>
                        </div>
                        <span className="text-[11px] font-bold text-[#9E6B15] dark:text-[#FFD06B] shrink-0">
                          {blockedByOrgan
                            ? `Di ${existingRole?.organLabel}`
                            : existingRole
                              ? `Sudah ${existingRole.title}`
                              : 'Pilih'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-[#6C5440] dark:text-[#CFC3E0]">
                Profesional &amp; Tokoh Masyarakat
              </div>
              <div className="grid grid-cols-1 gap-1.5">
                {proCandidates.map((c) => {
                  const existingEntry = Object.entries(foundation.members).find(
                    ([, m]) => m?.sourceKey === c.sourceKey,
                  );
                  const existingRole = existingEntry
                    ? FOUNDATION_ROLES.find((r) => r.id === existingEntry[0])
                    : null;
                  const blockedByOrgan = Boolean(existingRole && existingRole.organ !== pickingRoleDef.organ);
                  return (
                    <button
                      key={c.sourceKey}
                      type="button"
                      disabled={Boolean(existingRole)}
                      onClick={() => {
                        showResult(assignFoundationMember(game, pickingRoleDef.id, c.sourceKey));
                        setPickingRoleId(null);
                      }}
                      className="px-bento-tile p-3 text-left flex items-center justify-between gap-2 hover:border-[#B83224]/50 disabled:opacity-50 cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold truncate">{c.name}</div>
                        <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">{c.relationLabel}</div>
                      </div>
                      <span className="text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085] shrink-0">
                        {blockedByOrgan
                          ? `Di ${existingRole?.organLabel}`
                          : existingRole
                            ? `Sudah ${existingRole.title}`
                            : 'Pilih'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </DockSheet>

      {/* DockSheet: Atur Jurusan & Jalur Pendidikan Anak Asuh */}
      <DockSheet
        open={Boolean(editingChild)}
        ariaLabel={editingChild ? `Atur Jurusan ${editingChild.name}` : 'Atur Jurusan'}
        onClose={() => setEditingChild(null)}
        maxWidthClass="sm:max-w-md"
      >
        {editingChild && (
          <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto flex-1 min-h-0">
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold">
                  Pendidikan {editingChild.name}
                </h3>
                <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                  {editingChild.age} thn · {editingChild.level} · Cita-cita: {editingChild.dreamJob}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingChild(null)}
                aria-label="Tutup pemilih jurusan"
                className="px-btn p-1.5 bg-[#FFFBF0] dark:bg-[#2B2536] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(['kuliah', 'smk'] as const).map((tr) => {
                const active = editingChild.track === tr;
                return (
                  <button
                    key={tr}
                    type="button"
                    onClick={() => {
                      const major = editingChild.majorChoice ?? FOSTER_MAJORS[0];
                      const res = setFosterMajor(game, editingChild.id, major, tr);
                      showResult(res);
                      setEditingChild({ ...editingChild, track: tr });
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold min-h-[40px] cursor-pointer ${
                      active
                        ? 'bg-[#B83224] text-white border-[#8E2318]'
                        : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#3E2C1E]/20 dark:border-white/15'
                    }`}
                  >
                    {tr === 'kuliah' ? 'Hingga Kuliah S1' : 'Lulus SMK Siap Kerja'}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {FOSTER_MAJORS.map((m) => {
                const active = (editingChild.majorChoice ?? FOSTER_MAJORS[0]) === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      showResult(setFosterMajor(game, editingChild.id, m, editingChild.track));
                      setEditingChild(null);
                    }}
                    className={`text-left px-3 py-2.5 rounded-xl border text-xs font-bold min-h-[40px] cursor-pointer ${
                      active
                        ? 'bg-[#3E2C1E] text-white border-[#3E2C1E] dark:bg-[#FFD06B] dark:text-[#1C130C]'
                        : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#3E2C1E]/18 dark:border-white/15'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </DockSheet>

      <PublicActionSceneModal
        open={Boolean(sceneState)}
        game={sceneState?.snapshot ?? game}
        action={sceneState?.action ?? null}
        outcome={sceneState?.outcome ?? 'berhasil'}
        summary={sceneState?.summary ?? ''}
        deltas={sceneState?.deltas ?? []}
        onSound={onSound}
        onClose={() => setSceneState(null)}
      />
    </div>
  );
}
