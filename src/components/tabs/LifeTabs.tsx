import { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Gift,
  GraduationCap,
  Heart,
  HeartHandshake,
  HeartPulse,
  Home,
  Landmark,
  Lock,
  Megaphone,
  MessageCircle,
  Scale,
  School,
  Smile,
  Sparkles,
  Stethoscope,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  CAMPUS_ORGS,
  COMING_OF_AGE_FAMILY_ACTIONS,
  FAMILY_BACKGROUNDS,
  FAMILY_PRESSURE_LABELS,
  FICTIONAL_FIRST_NAMES_FEMALE,
  FICTIONAL_FIRST_NAMES_MALE,
  MAJOR_CATEGORIES,
  MAJOR_DEGREES,
  MAJORS,
  resolveFamilyMemberProfile,
  SCHOOL_OPTIONS,
} from '../../data/catalog';
import { RELIGIONS } from '../../data/social';
import {
  ACHIEVEMENTS_CATALOG,
  approachPartnerCandidate,
  askFamilyAdvice,
  breakupDating,
  CHILD_SCHOOL_TIERS,
  computeFamilyOfficeChance,
  computeInheritancePreview,
  dateOrGift,
  deferUniversity,
  divorceSpouse,
  enrollNextDegree,
  ensureWorldMeta,
  FAMILY_OFFICE_ACTION_OPTIONS,
  FAMILY_OFFICE_OPTIONS,
  formatNameWithDegree,
  generatePartnerCandidates,
  getActiveFamilyOffices,
  getChildAnnualCost,
  getDegreeDisplay,
  getDynastyScrutinyLevel,
  getEffectiveFamilyBusiness,
  getFamilyInteractionUsedKeys,
  getFamilyOfficeActionUsedKeys,
  getFamilyOfficeAttemptedKeys,
  getFamilyPoliticalSynergy,
  getHomeActivitiesForState,
  getParentHomeQuota,
  getParentTuitionSupport,
  getTotalChildrenAnnualCost,
  getWealthSummary,
  inheritFamilyBusiness,
  isLivingAtParentsHome,
  joinCampusOrg,
  performFamilyResponsibilityAction,
  ParentHomeActivityDef,
  performFamilyOfficeAction,
  performParentHomeActivity,
  proposeAndMarry,
  reconcileFamilyOpposition,
  reopenUniversityEnrollment,
  requestFamilyCampaignHelp,
  resignFamilyOffice,
  selectMajor,
  selectSchool,
  setChildSchoolTrack,
  spendFamilyTime,
  supportFamilyForOffice,
  tryHaveChild,
} from '../../lib/gameEngine';
import { formatRp } from '../../lib/format';
import {
  AvatarConfig,
  ChildSchoolTrack,
  FamilyMember,
  GameState,
  Gender,
  Language,
  PartnerCandidate,
  SchoolLevel,
  Stats,
} from '../../types/game';
import { StatBar } from '../SealEmblem';
import { PixelAvatarSprite } from '../PixelStage';
import { PixelIconBox, WealthStatIcon } from '../PixelItemIcon';
import { SchoolPickerModal } from '../SchoolPickerModal';
import { DockSheet } from '../DockSheet';
import { UnderlineSubTabBar } from '../SubMenuBar';
import { normalizeAvatarSeed, pickCharacterAvatarConfig } from '../../data/avatarPresets';

interface TabProps {
  game: GameState;
  language: Language;
  onUpdate: (next: GameState, toast?: string) => void;
  onAdvanceYear: () => void;
  onGoToEvents: () => void;
}

export function CalendarTab({ game, onAdvanceYear, onGoToEvents }: TabProps) {
  const [showAllLogs, setShowAllLogs] = useState(false);
  const nextElectionYear =
    game.year % 5 === 4 ? game.year : game.year + ((4 - (game.year % 5) + 5) % 5);
  const totalLogs = game.log.length;
  const maxShown = showAllLogs ? 200 : 12;
  const recentLog = [...game.log].reverse().slice(0, maxShown);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="px-card p-4">
          <div className="flex items-center gap-2 text-[11px] font-pixel text-[#705845] dark:text-[#B8ACC9] mb-1">
            <Calendar className="w-3.5 h-3.5" /> Tahun Berjalan
          </div>
          <div className="font-pixel text-2xl font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
            {game.year}
          </div>
          <div className="text-xs text-[#705845] dark:text-[#B8ACC9] mt-1">
            Usia {game.age} tahun · Generasi {game.generation}
          </div>
        </div>
        <div className="px-card p-4">
          <div className="font-pixel text-[11px] text-[#705845] dark:text-[#B8ACC9] mb-1">
            Jadwal Pemilu Berikutnya
          </div>
          <div className="font-pixel text-2xl font-bold text-[#C43E2F] dark:text-[#F0B94E]">
            {nextElectionYear}
          </div>
          <div className="text-xs text-[#705845] dark:text-[#B8ACC9] mt-1">
            Siklus Pemilu Serentak (5 tahunan)
          </div>
        </div>
        <div className="px-card p-4 flex flex-col justify-between gap-2">
          <div>
            <div className="font-pixel text-[11px] text-[#705845] dark:text-[#B8ACC9] mb-1">
              Status Kejadian
            </div>
            <div className="font-pixel text-sm font-bold text-[#3B2A1E] dark:text-[#F7F1E3]">
              {game.pendingEvent ? 'Menunggu Keputusan' : 'Siap Melanjutkan'}
            </div>
          </div>
          {game.pendingEvent ? (
            <button
              type="button"
              onClick={onGoToEvents}
              className="px-btn-primary py-2 font-pixel text-[10px] font-bold min-h-[40px]"
            >
              Buka Kejadian Tahun Ini
            </button>
          ) : (
            <button
              type="button"
              onClick={onAdvanceYear}
              className="px-btn-gold py-2 font-pixel text-[10px] font-bold min-h-[40px]"
            >
              Lanjut 1 Tahun
            </button>
          )}
        </div>
      </div>

      <div className={game.delayedEffects.length > 0 ? 'grid grid-cols-1 lg:grid-cols-12 gap-4 items-start' : ''}>
        {/* Delayed policy effects queued */}
        {game.delayedEffects.length > 0 && (
          <div className="lg:col-span-5 px-card p-4 sm:p-5 border-[#E5A93B]">
            <h3 className="font-pixel text-xs sm:text-sm font-bold mb-3">
              Dampak Kebijakan Tertunda
            </h3>
            <div className="divide-y-2 divide-[#EFE2C5] dark:divide-[#362E44] lg:max-h-[420px] lg:overflow-y-auto lg:pr-1">
              {game.delayedEffects.map((d) => (
                <div key={d.id} className="py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <div className="min-w-0">
                    <div className="font-semibold leading-snug">{d.label}</div>
                    <div className="text-[11px] text-[#705845] dark:text-[#B8ACC9] mt-0.5">{d.description}</div>
                  </div>
                  <span className="font-pixel text-[10px] text-[#9E6B15] dark:text-[#F0B94E] whitespace-nowrap px-card-flat px-2 py-1 shrink-0">
                    Thn {d.triggerYear}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Chronological log */}
        <div className={`${game.delayedEffects.length > 0 ? 'lg:col-span-7' : ''} px-card p-4 sm:p-5`}>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="font-pixel text-xs sm:text-sm font-bold">
              Catatan Perjalanan Hidup ({recentLog.length}/{totalLogs})
            </h3>
            {totalLogs > 12 && (
              <button
                type="button"
                onClick={() => setShowAllLogs((v) => !v)}
                className="text-[11px] font-bold underline text-[#B83224] dark:text-[#FFD06B] cursor-pointer"
              >
                {showAllLogs ? 'Ringkas (12)' : `Lihat Lebih Banyak (maks 200)`}
              </button>
            )}
          </div>
          {showAllLogs && totalLogs > 200 && (
            <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9] mb-2">
              Menampilkan 200 catatan terbaru dari total {totalLogs} untuk menjaga kelancaran.
            </div>
          )}
          <div className="divide-y-2 divide-[#EFE2C5] dark:divide-[#362E44] lg:max-h-[420px] lg:overflow-y-auto lg:pr-1">
            {recentLog.map((entry, i) => (
              <div key={`${entry.year}-${i}`} className="py-2.5 flex gap-3 text-xs sm:text-sm">
                <span className="font-pixel text-[10px] text-[#705845] dark:text-[#B8ACC9] w-24 shrink-0 pt-0.5">
                  {entry.year} · {entry.age}th
                </span>
                <span
                  className={`leading-relaxed min-w-0 break-words ${
                    entry.type === 'bad'
                      ? 'text-[#C43E2F] dark:text-[#E05A47] font-medium'
                      : entry.type === 'milestone'
                        ? 'font-semibold text-[#3B2A1E] dark:text-[#F7F1E3]'
                        : entry.type === 'good'
                          ? 'text-[#4B9A52] dark:text-[#5FB867]'
                          : entry.type === 'warn'
                            ? 'text-[#9E6B15] dark:text-[#F0B94E]'
                            : 'text-[#574537] dark:text-[#E2D8C8]'
                  }`}
                >
                  {entry.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProfileTab({ game, frameClassName }: { game: GameState; frameClassName?: string }) {
  const wealth = getWealthSummary(game);
  const party = game.parties.find((p) => p.id === game.career.partyId);
  const bg = FAMILY_BACKGROUNDS[game.family.background];
  const meta = ensureWorldMeta(game);
  const ch = meta.childhood;
  const isMinor = game.age < 18;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-5 items-start">
      <div className="px-card p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-3 border-b-2 border-[#EFE2C5] dark:border-[#362E44] pb-3.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`w-[68px] h-[68px] sm:w-[76px] sm:h-[76px] overflow-hidden flex items-center justify-center shrink-0 bg-gradient-to-b from-[#FFFDF8] to-[#EFE2C5] dark:from-[#2F2840] dark:to-[#1F1A28] ${frameClassName || 'px-card-flat'}`}>
              <PixelAvatarSprite
                variant="bust"
                gender={game.gender}
                age={game.age}
                politicalLevel={game.career.politicalLevel}
                schoolLevel={game.education.currentLevel}
                avatar={game.avatar}
                workPath={game.career.workPath}
                workJobId={game.career.workJobId}
                bureaucracyTrack={game.career.bureaucracyTrack}
                isRetired={game.status === 'retired'}
                seed={`${game.firstName}:${game.dynastyName}`}
                size={72}
                className="w-full h-full"
              />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-pixel text-[#705845] dark:text-[#B8ACC9]">
                <User className="w-3.5 h-3.5" /> PROFIL TOKOH
              </div>
              <h2 className="font-pixel text-base sm:text-lg font-bold mt-0.5 leading-snug break-words">
                {formatNameWithDegree(game.firstName, game.dynastyName, game.education)}
              </h2>
              <p className="text-xs text-[#705845] dark:text-[#B8ACC9] mt-0.5">
                {game.gender === 'male' ? 'Laki-laki' : 'Perempuan'} · {game.age} thn · Gen. {game.generation}
              </p>
            </div>
          </div>
          <span className="font-pixel text-[10px] text-[#C43E2F] dark:text-[#F0B94E] px-card-flat px-2 py-1 shrink-0">
            Lv.{game.career.politicalLevel}/9
          </span>
        </div>

        <dl className="divide-y divide-[#EFE2C5] dark:divide-[#362E44] text-xs sm:text-sm">
          {([
            ['Asal Daerah', `${game.regencyName}, ${game.provinceName}`],
            ['Bahasa Daerah', game.regionalLanguage],
            [
              'Agama / Keyakinan',
              RELIGIONS.find((r) => r.id === (meta.social?.spiritual?.religion ?? 'islam'))?.label ?? 'Islam',
            ],
            ['Latar Keluarga', bg.nameId],
            ['Pendidikan Terakhir', game.education.highestDegree],
            ...(getDegreeDisplay(game.education).full
              ? [['Gelar Akademik', getDegreeDisplay(game.education).full]]
              : []),
            ['Pekerjaan / Birokrasi', game.career.workTitle],
            ['Jabatan Politik', game.career.ministerialTitle || game.career.politicalTitle],
            ['Partai', party ? `${party.name} (${party.shortName})` : 'Non-partisan / Independen'],
            ['Rekor Pemilu', `${game.electionWins} menang · ${game.electionLosses} kalah`],
            ['Kekayaan Bersih', formatRp(wealth.netWorth)],
            ['Modal Ekonomi', `${game.modalEkonomi} poin`],
          ] as [string, string][]).map(([k, v]) => (
            <div key={k} className="py-2 flex justify-between gap-4">
              <dt className="text-[#705845] dark:text-[#B8ACC9]">{k}</dt>
              <dd className="font-semibold text-right">{v}</dd>
            </div>
          ))}
        </dl>

        {(game.career.serviceHistory?.length ?? 0) > 0 && (
          <div className="pt-3 border-t-2 border-[#EFE2C5] dark:border-[#362E44] space-y-2">
            <div className="font-pixel text-[10px] text-[#705845] dark:text-[#B8ACC9]">
              Riwayat Pengabdian & Jabatan ({game.career.serviceHistory!.length})
            </div>
            <div className="space-y-1.5">
              {[...(game.career.serviceHistory ?? [])].reverse().map((entry) => {
                const statusLabel =
                  entry.exitStatus === 'purnawirawan'
                    ? 'Purnawirawan'
                    : entry.exitStatus === 'pensiun'
                      ? 'Pensiun'
                      : entry.exitStatus === 'mutasi'
                        ? 'Mutasi'
                        : entry.exitStatus === 'promosi_kabinet'
                          ? 'Menteri'
                          : entry.exitStatus === 'selesai_jabatan'
                            ? 'Selesai'
                            : 'Mundur';
                return (
                  <div
                    key={entry.id}
                    className="px-bento-tile p-2.5 flex items-start justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-bold leading-snug text-[#1C130C] dark:text-white">
                        {entry.retiredTitle || entry.lastTitle}
                      </div>
                      <div className="text-[11px] text-[#705845] dark:text-[#B8ACC9]">
                        {entry.institution}
                      </div>
                    </div>
                    <div className="text-right shrink-0 px-num">
                      <div className="text-[10px] font-bold text-[#B83224] dark:text-[#FFD06B]">
                        {statusLabel}
                      </div>
                      <div className="text-[10px] text-[#705845] dark:text-[#B8ACC9]">
                        {entry.startYear}–{entry.endYear} · {entry.yearsServed} thn
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="px-card p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between border-b-2 border-[#EFE2C5] dark:border-[#362E44] pb-3">
          <h3 className="font-pixel text-xs sm:text-sm font-bold">
            Statistik Utama & Indikator
          </h3>
          <WealthStatIcon kind="networth" size={28} />
        </div>
        <div className="space-y-3">
          <StatBar label="Kesehatan" value={game.stats.kesehatan} tone="forest" />
          <StatBar label="Kecerdasan" value={game.stats.kecerdasan} tone="slate" />
          <StatBar label="Karisma" value={game.stats.karisma} tone="bronze" />
          <StatBar label="Integritas" value={game.stats.integritas} tone="forest" />
          <StatBar label="Popularitas" value={game.stats.popularitas} tone="crimson" />
          <StatBar label="Jaringan" value={game.stats.jaringan} tone="bronze" />
        </div>
        {!isMinor && (
          <div className="pt-3 border-t-2 border-[#EFE2C5] dark:border-[#362E44] space-y-3">
            <StatBar label="Kepuasan Publik" value={game.publicApproval} tone="forest" />
            <StatBar label="Risiko OTT KPK" value={game.ottRisk} tone="crimson" />
            <StatBar label="Tekanan Hoaks & Isu" value={game.hoaxPressure} tone="bronze" />
          </div>
        )}
        {ch.achievements.length > 0 && (
          <div className="pt-3 border-t-2 border-[#EFE2C5] dark:border-[#362E44] space-y-2">
            <div className="font-pixel text-[10px] text-[#705845] dark:text-[#B8ACC9]">
              Prestasi & Rekam Jejak ({ch.achievements.length})
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ch.achievements.map((a) => (
                <span key={a} className="px-card-flat px-2 py-1 text-[11px] bg-[#FFF3CF] dark:bg-[#3A2E1B] inline-flex items-center gap-1">
                  <Award className="w-3 h-3 text-[#9E6B15] dark:text-[#F0B94E]" />
                  {a}
                </span>
              ))}
            </div>
          </div>
        )}
        {(() => {
          const unlockedIds = new Set(meta.achievementsUnlocked ?? []);
          const unlockedCount = ACHIEVEMENTS_CATALOG.filter((a) => unlockedIds.has(a.id)).length;
          return (
            <div className="pt-3 border-t-2 border-[#EFE2C5] dark:border-[#362E44] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="font-pixel text-[10px] text-[#705845] dark:text-[#B8ACC9]">
                  Pencapaian Hidup ({unlockedCount}/{ACHIEVEMENTS_CATALOG.length})
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-60 overflow-y-auto pr-1">
                {ACHIEVEMENTS_CATALOG.map((ach) => {
                  const done = unlockedIds.has(ach.id);
                  return (
                    <div
                      key={ach.id}
                      className={`px-card-flat p-2 text-[11px] flex items-start gap-2 ${
                        done
                          ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#E5A93B]'
                          : 'opacity-65 bg-[#F7F1E3]/60 dark:bg-[#221D2B]'
                      }`}
                    >
                      <Award className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${done ? 'text-[#9E6B15] dark:text-[#FFD06B]' : 'text-[#8C7B6B]'}`} />
                      <div className="min-w-0">
                        <div className="font-bold leading-snug">{ach.title}</div>
                        <div className="text-[10px] text-[#574537] dark:text-[#D2C7E2] leading-snug">
                          {ach.description}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

const MALE_NAME_SET = new Set(FICTIONAL_FIRST_NAMES_MALE);
const FEMALE_NAME_SET = new Set(FICTIONAL_FIRST_NAMES_FEMALE);

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function getPersonSchoolLevel(age: number): SchoolLevel | 'selesai' | 'prasekolah' {
  if (age <= 2) return 'prasekolah';
  if (age <= 5) return 'PAUD';
  if (age <= 12) return 'SD';
  if (age <= 15) return 'SMP';
  if (age <= 17) return 'SMA';
  return 'selesai';
}

function inferFamilyMemberGender(member: FamilyMember): Gender {
  if (member.relation === 'Ayah') return 'male';
  if (member.relation === 'Ibu') return 'female';
  const trimmed = member.name.trim();
  let bestFemaleLen = -1;
  for (const fn of FEMALE_NAME_SET) {
    if (trimmed === fn || trimmed.startsWith(`${fn} `)) {
      if (fn.length > bestFemaleLen) bestFemaleLen = fn.length;
    }
  }
  let bestMaleLen = -1;
  for (const mn of MALE_NAME_SET) {
    if (trimmed === mn || trimmed.startsWith(`${mn} `)) {
      if (mn.length > bestMaleLen) bestMaleLen = mn.length;
    }
  }
  if (bestFemaleLen > bestMaleLen) return 'female';
  if (bestMaleLen > bestFemaleLen) return 'male';
  return hashSeed(trimmed) % 2 === 0 ? 'male' : 'female';
}

function pickFamilyAvatarConfig(
  seed: string,
  gender: Gender,
  role: 'parent' | 'sibling' | 'partner' | 'child',
  age: number,
): AvatarConfig {
  return pickCharacterAvatarConfig(normalizeAvatarSeed(seed), gender, role, age);
}

export function FamilyTab({ game, onUpdate }: Pick<TabProps, 'game' | 'onUpdate'>) {
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDivorce, setConfirmDivorce] = useState(false);
  const [homeTab, setHomeTab] = useState<'orangtua' | 'sendiri'>(
    game.family.spouse || game.family.dating || game.family.children.length > 0
      ? 'sendiri'
      : 'orangtua',
  );
  useEffect(() => {
    setHomeTab(
      game.family.spouse || game.family.dating || game.family.children.length > 0
        ? 'sendiri'
        : 'orangtua',
    );
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game.id]);
  const [candidates, setCandidates] = useState<PartnerCandidate[]>([]);
  const [selectedSource, setSelectedSource] = useState<PartnerCandidate['source'] | null>(null);
  const [previewChildId, setPreviewChildId] = useState<string | null>(null);
  const [officeTarget, setOfficeTarget] = useState<{
    memberKey: string;
    memberName: string;
    memberAge: number;
    gender: Gender;
    role: 'parent' | 'sibling' | 'spouse' | 'child';
    relationLabel: string;
    memberStats?: Partial<Stats>;
  } | null>(null);
  const [officeNotice, setOfficeNotice] = useState<{ text: string; tone: 'good' | 'warn' } | null>(null);
  const [activeParentAnim, setActiveParentAnim] = useState<{
    id: ParentHomeActivityDef['id'];
    seq: number;
    label: string;
  } | null>(null);
  const parentFloatTimer = useRef<number | null>(null);
  const usedFamilyKeys = getFamilyInteractionUsedKeys(game);
  const activeFamilyOffices = getActiveFamilyOffices(game);
  const activeOfficeEntries = Object.entries(activeFamilyOffices);
  const attemptedOfficeKeys = getFamilyOfficeAttemptedKeys(game);
  const usedOfficeActionKeys = getFamilyOfficeActionUsedKeys(game);
  const familySynergy = getFamilyPoliticalSynergy(game);
  const dynastyScrutiny = getDynastyScrutinyLevel(game);
  const familyOppositionEntries = Object.entries(ensureWorldMeta(game).familyOpposition ?? {});
  const [confirmResignKey, setConfirmResignKey] = useState<string | null>(null);
  const canCampaignHelp = game.career.politicalLevel >= 1 || Boolean(game.activeElection);

  const sources: {
    id: PartnerCandidate['source'];
    label: string;
    req: string;
    bg: string;
    icon: React.ComponentType<{ className?: string }>;
    iconColor: string;
  }[] = [
    { id: 'kampus', label: 'Kampus', req: 'Sedang kuliah (S1/S2/S3)', bg: '#DCECF9', icon: GraduationCap, iconColor: 'text-[#1E4E79]' },
    { id: 'kantor', label: 'Kantor', req: 'Sedang bekerja aktif', bg: '#FDE6B8', icon: Briefcase, iconColor: 'text-[#8C5A0B]' },
    { id: 'organisasi', label: 'Organisasi / Partai', req: 'Aktif BEM, UKM, atau partai', bg: '#FCE4DF', icon: Users, iconColor: 'text-[#9E2B1E]' },
    { id: 'sosial', label: 'Kegiatan Sosial', req: 'Karisma minimal 35', bg: '#DCF2DC', icon: HeartHandshake, iconColor: 'text-[#225C2A]' },
    { id: 'keluarga', label: 'Keluarga Besar', req: 'Jaringan minimal 45', bg: '#EDE4F7', icon: Home, iconColor: 'text-[#5B2A73]' },
  ];

  const handleFind = (src: PartnerCandidate['source']) => {
    const res = generatePartnerCandidates(game, src);
    if (res.error || res.candidates.length === 0) {
      setCandidates([]);
      setSelectedSource(null);
      setNotice(res.error || 'Belum bertemu pasangan yang cocok.');
      return;
    }
    setSelectedSource(src);
    setCandidates(res.candidates);
    setNotice(`Ditemukan ${res.candidates.length} calon kenalan dari jalur ${src}. Pilih yang paling cocok untuk didekati.`);
  };

  const handleApproach = (cand: PartnerCandidate) => {
    const res = approachPartnerCandidate(game, cand);
    onUpdate(res.state, res.accepted ? `Mulai pendekatan dengan ${cand.name}!` : undefined);
    if (!res.accepted) {
      setCandidates((prev) => prev.filter((c) => c.id !== cand.id));
      setNotice(res.error || `${cand.name} menolak ajakan pendekatan.`);
    } else {
      setCandidates([]);
      setSelectedSource(null);
      setNotice(`Pendekatan diterima! Anda kini mengenal lebih dekat ${cand.name} (${cand.roleLabel}).`);
    }
  };

  const hasLivingParent = game.family.parentsAndSiblings.some(
    (m) => m.alive && (m.relation === 'Ayah' || m.relation === 'Ibu'),
  );
  const parentQuota = getParentHomeQuota(game);
  const ownedHouses = game.properties.filter((p) => p.category === 'house');
  const totalChildCost = getTotalChildrenAnnualCost(game);
  const childLimitReachedThisYear = game.family.lastChildYear === game.year;
  const parentSupport = getParentTuitionSupport(game);
  const atParentsHome = isLivingAtParentsHome(game);
  const homeActivities = getHomeActivitiesForState(game);
  const isMinorAtHome =
    atParentsHome && !game.family.dating;
  const activeHomeTab = isMinorAtHome ? 'orangtua' : homeTab;
  const schoolTracks: ChildSchoolTrack[] = ['negeri', 'swasta', 'unggulan', 'internasional'];
  const partnerGender: Gender = game.gender === 'male' ? 'female' : 'male';

  return (
    <div className="space-y-4">
      {notice && (
        <div className="px-card px-4 py-3 text-xs font-bold border-[#E5A93B] bg-[#FFF3CF] dark:bg-[#3A2E1B]">
          {notice}
        </div>
      )}

      {/* Ringkasan Bento Keluarga */}
      {isMinorAtHome ? (
        <div className="grid grid-cols-2 gap-2.5">
          <div className="px-card p-3.5 min-w-0">
            <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Tempat Tinggal</div>
            <div className="text-xs sm:text-sm font-extrabold mt-1 truncate">Rumah Orang Tua</div>
          </div>
          <div className="px-card p-3.5 min-w-0">
            <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Keluarga</div>
            <div className="px-num text-xs sm:text-sm font-extrabold mt-1 truncate">
              {game.family.parentsAndSiblings.filter((m) => m.alive).length} Hidup
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="px-card p-3.5 min-w-0">
            <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Status</div>
            <div className="text-xs sm:text-sm font-extrabold mt-1 truncate">
              {game.family.spouse
                ? 'Menikah'
                : game.family.dating
                  ? 'Pendekatan'
                  : 'Lajang'}
            </div>
          </div>
          <div className="px-card p-3.5 min-w-0">
            <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Rumah Asal</div>
            <div className="px-num text-xs sm:text-sm font-extrabold mt-1 truncate">
              {game.family.parentsAndSiblings.filter((m) => m.alive).length} Hidup
            </div>
          </div>
          <div className="px-card p-3.5 min-w-0">
            <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Anak</div>
            <div className="px-num text-xs sm:text-sm font-extrabold text-[#2F7536] dark:text-[#7CE085] mt-1 truncate">
              {game.family.children.length}/4 Anak
            </div>
          </div>
          <div className="px-card p-3.5 min-w-0">
            <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] truncate">Biaya Anak / Thn</div>
            <div className="px-num text-xs sm:text-sm font-extrabold text-[#B83224] dark:text-[#FF8A7A] mt-1 truncate">
              {formatRp(totalChildCost)}
            </div>
          </div>
        </div>
      )}

      {(activeOfficeEntries.length > 0 || dynastyScrutiny.value > 0 || familyOppositionEntries.length > 0) && (
        <section
          aria-label="Koordinasi Dinasti dan Sorotan Publik"
          className="px-card p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex flex-wrap items-start justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-[#1C130C] dark:text-white leading-tight">
                Koordinasi Dinasti Keluarga
              </h3>
              <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5">
                {activeOfficeEntries.length > 0
                  ? `${activeOfficeEntries.length} kerabat menjabat aktif · Sinergi Kampanye +${familySynergy.campaignBoost}`
                  : 'Belum ada kerabat aktif menjabat publik'}
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[10px] font-bold text-[#5A4331] dark:text-[#D2C7E2]">
                Sorotan Politik Dinasti
              </div>
              <div
                className={`px-num text-xs font-extrabold leading-tight ${
                  dynastyScrutiny.tone === 'critical'
                    ? 'text-[#B83224] dark:text-[#FF8A7A]'
                    : dynastyScrutiny.tone === 'high'
                      ? 'text-[#A05A00] dark:text-[#F0BA52]'
                      : dynastyScrutiny.tone === 'mid'
                        ? 'text-[#6E4506] dark:text-[#E8CC7D]'
                        : 'text-[#2F7536] dark:text-[#7CE085]'
                }`}
              >
                {dynastyScrutiny.value}/100 · {dynastyScrutiny.label}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="h-2 w-full rounded-full bg-[#EFE2C5] dark:bg-[#352C44] overflow-hidden border border-[#3E2C1E]/15 dark:border-white/15">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  dynastyScrutiny.tone === 'critical'
                    ? 'bg-[#B83224]'
                    : dynastyScrutiny.tone === 'high'
                      ? 'bg-[#D97706]'
                      : dynastyScrutiny.tone === 'mid'
                        ? 'bg-[#E5A93B]'
                        : 'bg-[#2F7536] dark:bg-[#5FB867]'
                }`}
                style={{ width: `${dynastyScrutiny.value}%` }}
              />
            </div>
            <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
              {dynastyScrutiny.note}
            </p>
          </div>

          {activeOfficeEntries.length > 0 && (
            <div className="divide-y divide-[#3E2C1E]/12 dark:divide-white/10">
              {activeOfficeEntries.map(([memberKey, office]) => {
                const actionDone = usedOfficeActionKeys.includes(memberKey);
                const confirming = confirmResignKey === memberKey;
                return (
                  <div key={memberKey} className="py-2.5 first:pt-1 last:pb-0 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs sm:text-[13px] font-extrabold text-[#1C130C] dark:text-white truncate">
                          {office.memberName}
                        </div>
                        <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] px-num">
                          {office.officeTitle} · s.d. {office.termEnd} · Kampanye +{office.campaignBoostBonus}
                        </div>
                      </div>
                      {actionDone ? (
                        <span className="text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085] whitespace-nowrap shrink-0">
                          Selesai thn ini
                        </span>
                      ) : (
                        <span className="text-[11px] font-bold text-[#5A4331] dark:text-[#D2C7E2] whitespace-nowrap shrink-0">
                          1 aksi/thn
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {FAMILY_OFFICE_ACTION_OPTIONS.map((act) => (
                        <button
                          key={act.id}
                          type="button"
                          disabled={actionDone || game.cash < act.cost}
                          title={`${act.label}: ${act.effectHint}`}
                          onClick={() => {
                            const res = performFamilyOfficeAction(game, memberKey, act.id);
                            if (res.error) {
                              setNotice(res.error);
                              return;
                            }
                            onUpdate(res.state, res.summary);
                            setNotice(res.summary ?? null);
                          }}
                          className="px-btn px-2 py-2 min-h-[38px] text-[11px] font-bold bg-[#FFFDF7] dark:bg-[#272133] text-[#1C130C] dark:text-white disabled:opacity-45 cursor-pointer whitespace-nowrap truncate"
                        >
                          {act.shortLabel} · Rp {act.cost}jt
                        </button>
                      ))}

                      {confirming ? (
                        <button
                          type="button"
                          onClick={() => {
                            const res = resignFamilyOffice(game, memberKey);
                            setConfirmResignKey(null);
                            if (res.error) {
                              setNotice(res.error);
                              return;
                            }
                            onUpdate(res.state, res.summary);
                            setNotice(res.summary ?? null);
                          }}
                          className="px-btn px-2 py-2 min-h-[38px] text-[11px] font-extrabold bg-[#B83224] text-white cursor-pointer whitespace-nowrap"
                        >
                          Ya, Mundur
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmResignKey(memberKey)}
                          className="px-btn px-2 py-2 min-h-[38px] text-[11px] font-bold bg-[#FCEBE6] dark:bg-[#3A2024] text-[#9E2B1E] dark:text-[#FF9E8E] cursor-pointer whitespace-nowrap"
                        >
                          Minta Mundur
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {familyOppositionEntries.length > 0 && (
            <div className="pt-2.5 border-t border-[#3E2C1E]/12 dark:border-white/10 space-y-2">
              <div className="text-[11px] font-extrabold text-[#B83224] dark:text-[#FF9E8E]">
                Oposisi Internal Keluarga ({familyOppositionEntries.length})
              </div>
              {familyOppositionEntries.map(([memberKey, opp]) => (
                <div
                  key={memberKey}
                  className="flex flex-wrap items-center justify-between gap-2 text-[11px]"
                >
                  <div className="min-w-0 flex-1">
                    <span className="font-bold text-[#1C130C] dark:text-white">
                      {opp.memberName}
                    </span>
                    <span className="text-[#5A4331] dark:text-[#D2C7E2] ml-1.5">
                      sejak {opp.sinceYear} · {opp.reason}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={game.cash < 20}
                    onClick={() => {
                      const res = reconcileFamilyOpposition(game, memberKey);
                      if (res.error) {
                        setNotice(res.error);
                        return;
                      }
                      onUpdate(res.state, res.summary);
                      setNotice(res.summary ?? null);
                    }}
                    className="px-btn px-2.5 py-1.5 min-h-[36px] text-[11px] font-bold bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#6E4506] dark:text-[#FFD06B] disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Mediasi · Rp 20jt
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Submenu tanpa kartu: Rumah Orang Tua vs Rumah Sendiri (selaras tab Partai) */}
      {!isMinorAtHome && (
        <UnderlineSubTabBar
          ariaLabel="Menu Hunian Keluarga"
          activeId={activeHomeTab}
          items={[
            { id: 'orangtua', label: 'Rumah Orang Tua', icon: Users },
            { id: 'sendiri', label: 'Rumah Sendiri', icon: Home },
          ]}
          onSelect={(id) => setHomeTab(id)}
        />
      )}

      {/* =========================================
          TAB 1: RUMAH ORANG TUA
          ========================================= */}
      {activeHomeTab === 'orangtua' && (
        <div className="space-y-4">
          <div className="px-card p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <PixelIconBox bg="#DCECF9" size={34}>
                  <Users className="w-4 h-4 text-[#255D88]" />
                </PixelIconBox>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold leading-tight">Rumah Orang Tua &amp; Saudara</h3>
                  <p className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">
                    Keluarga asal Dinasti {game.dynastyName} · {game.regencyName}.
                  </p>
                </div>
              </div>
              <span className="px-num text-xs font-bold text-[#255D88] dark:text-[#8AC8FA]">
                {game.family.parentsAndSiblings.filter((m) => m.alive).length}/{game.family.parentsAndSiblings.length} Hidup
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {game.family.parentsAndSiblings.map((m) => {
                const memberGender = m.gender ?? inferFamilyMemberGender(m);
                const memberRole = m.relation === 'Saudara' ? 'sibling' : 'parent';
                const memberSeed = normalizeAvatarSeed(m.avatarSeed || `${m.relation}:${m.name}`);
                const memberAvatar = m.avatar ?? pickFamilyAvatarConfig(memberSeed, memberGender, memberRole, m.age);
                const memberKey = `${m.relation}:${m.name}`;
                const adviceUsed = usedFamilyKeys.includes(`advice:${memberKey}`);
                const campaignUsed = usedFamilyKeys.includes(`campaign:${memberKey}`);
                const activeOffice = activeFamilyOffices[memberKey];
                const canEndorse = m.alive && game.age >= 18 && m.age >= 21;
                const memberProfile = resolveFamilyMemberProfile(m, game.family.background);
                return (
                  <div
                    key={m.name}
                    className="px-bento-tile p-3 flex flex-col justify-between gap-2.5 min-w-0"
                  >
                    <div className="flex items-start justify-between gap-2.5 min-w-0">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <div
                          className={`bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-14 h-14 sm:w-16 sm:h-16 overflow-hidden flex items-center justify-center shrink-0 ${
                            m.alive ? '' : 'opacity-50 grayscale'
                          }`}
                        >
                          <PixelAvatarSprite
                            variant="bust"
                            gender={memberGender}
                            age={m.age}
                            schoolLevel={getPersonSchoolLevel(m.age)}
                            avatar={memberAvatar}
                            seed={memberSeed}
                            size={64}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs sm:text-sm font-extrabold break-words leading-tight">
                            {memberProfile.displayName}
                          </div>
                          <div className="text-[11px] font-semibold text-[#6C5440] dark:text-[#CFC3E0]">
                            {m.relation}
                            {m.alive ? ` · ${m.age} thn` : ' · Almarhum'}
                            {` · ${memberProfile.educationLabel}`}
                          </div>
                          {activeOffice && (
                            <div className="text-[11px] font-extrabold text-[#9E6B15] dark:text-[#FFD06B] mt-0.5 leading-snug">
                              Menjabat: {activeOffice.officeTitle} · s.d. {activeOffice.termEnd}
                            </div>
                          )}
                          <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] mt-0.5 leading-snug break-words">
                            {memberProfile.note}
                          </div>
                        </div>
                      </div>
                    </div>
                    {m.alive && game.age >= 12 && (
                      <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[#3E2C1E]/10 dark:border-white/10">
                        <button
                          type="button"
                          disabled={adviceUsed}
                          onClick={() => {
                            const res = askFamilyAdvice(game, memberKey, m.name, memberRole);
                            if (res.error) setNotice(res.error);
                            else {
                              onUpdate(res.state, res.summary);
                              setNotice(res.summary ?? `Nasihat dari ${m.name} diterima.`);
                            }
                          }}
                          className="px-btn flex-1 min-w-[78px] px-2.5 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center justify-center gap-1 min-h-[36px] whitespace-nowrap disabled:opacity-50 cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5 shrink-0 text-[#255D88] dark:text-[#8AC8FA]" />
                          <span>{adviceUsed ? 'Sudah' : 'Nasihat'}</span>
                        </button>
                        {canCampaignHelp && m.age >= 18 && (
                          <button
                            type="button"
                            disabled={campaignUsed}
                            onClick={() => {
                              const res = requestFamilyCampaignHelp(game, memberKey, m.name);
                              if (res.error) setNotice(res.error);
                              else {
                                onUpdate(res.state, res.summary);
                                setNotice(res.summary ?? `${m.name} membantu kampanye.`);
                              }
                            }}
                            className="px-btn flex-1 min-w-[84px] px-2.5 py-1.5 text-[11px] font-bold bg-[#DCF2DC] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#8BE092] inline-flex items-center justify-center gap-1 min-h-[36px] whitespace-nowrap disabled:opacity-50 cursor-pointer"
                          >
                            <Megaphone className="w-3.5 h-3.5 shrink-0" />
                            <span>{campaignUsed ? 'Bantu ✓' : 'Kampanye'}</span>
                          </button>
                        )}
                        {canEndorse && (
                          <button
                            type="button"
                            onClick={() => {
                              setOfficeNotice(null);
                              setOfficeTarget({
                                memberKey,
                                memberName: m.name,
                                memberAge: m.age,
                                gender: memberGender,
                                role: memberRole,
                                relationLabel: m.relation,
                              });
                            }}
                            className="px-btn flex-1 min-w-[104px] px-2.5 py-1.5 text-[11px] font-bold bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#8F5F0D] dark:text-[#FFD06B] inline-flex items-center justify-center gap-1 min-h-[36px] whitespace-nowrap cursor-pointer"
                          >
                            <Landmark className="w-3.5 h-3.5 shrink-0" />
                            <span>{activeOffice ? 'Naik Jabatan' : 'Dukung Jabatan'}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#3E2C1E]/12 dark:border-white/10 space-y-2.5">
              <StatBar
                label={FAMILY_PRESSURE_LABELS[game.family.background] ?? 'Tekanan Keluarga'}
                value={game.family.familyPressure}
                tone="bronze"
              />
              <div className="px-bento-tile p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-extrabold">Dukungan Biaya Kuliah Orang Tua</div>
                  <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                    {parentSupport.description}
                  </div>
                </div>
                <span className="px-num font-extrabold text-[#2F7536] dark:text-[#7CE085] shrink-0">
                  Maks {formatRp(parentSupport.maxAnnualSupport)}/thn
                </span>
              </div>
            </div>
          </div>

          {/* Warisan Usaha Keluarga (Latar Keluarga Pedagang) */}
          {(() => {
            const famBiz = getEffectiveFamilyBusiness(game);
            if (!famBiz) return null;
            const canInherit = game.age >= famBiz.inheritAge && !game.family.inheritedBusinessYear;
            const inheritedChoice = game.family.inheritedBusinessChoice;
            const choiceLabelMap: Record<string, string> = {
              ambil_alih: 'Diambil alih penuh',
              kelola_bersama: 'Dikelola bersama orang tua',
              dividen: `Dividen pasif (±${formatRp(Math.max(12, Math.round(famBiz.annualProfit * 0.45)))}/thn)`,
            };
            return (
              <div className="px-card p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PixelIconBox bg="#FFF3CF" size={34}>
                      <Briefcase className="w-4 h-4 text-[#9E6B15]" />
                    </PixelIconBox>
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-extrabold leading-tight break-words">
                        {famBiz.name}
                      </h3>
                      <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                        Usaha Keluarga · {famBiz.sector}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-extrabold text-[#9E6B15] dark:text-[#FFD06B] shrink-0">
                    {game.family.inheritedBusinessYear
                      ? `Estafet ${game.family.inheritedBusinessYear}`
                      : `Estafet usia ${famBiz.inheritAge} thn`}
                  </span>
                </div>

                <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-relaxed">
                  {famBiz.description}
                </p>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="px-bento-tile p-2">
                    <div className="text-[10px] font-semibold text-[#6C5440] dark:text-[#CFC3E0]">Modal</div>
                    <div className="px-num text-xs font-extrabold">{formatRp(famBiz.capital)}</div>
                  </div>
                  <div className="px-bento-tile p-2">
                    <div className="text-[10px] font-semibold text-[#6C5440] dark:text-[#CFC3E0]">Laba/thn</div>
                    <div className="px-num text-xs font-extrabold text-[#2F7536] dark:text-[#7CE085]">
                      {formatRp(famBiz.annualProfit)}
                    </div>
                  </div>
                  <div className="px-bento-tile p-2">
                    <div className="text-[10px] font-semibold text-[#6C5440] dark:text-[#CFC3E0]">Karyawan</div>
                    <div className="px-num text-xs font-extrabold">{famBiz.employees} org</div>
                  </div>
                </div>

                {game.family.inheritedBusinessYear ? (
                  <div className="rounded-xl border border-[#2F7536]/30 bg-[#DCF2DC]/60 dark:bg-[#1E3524]/70 px-3 py-2 text-xs font-semibold text-[#1E5623] dark:text-[#8BE092]">
                    Status: {choiceLabelMap[inheritedChoice ?? ''] ?? 'Sudah diwariskan'} (sejak {game.family.inheritedBusinessYear}).
                  </div>
                ) : canInherit ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        const res = inheritFamilyBusiness(game, 'ambil_alih');
                        if (res.error) setNotice(res.error);
                        else {
                          onUpdate(res.state, res.summary);
                          setNotice(res.summary ?? 'Usaha keluarga berhasil diambil alih.');
                        }
                      }}
                      className="px-btn px-btn-gold px-3 py-2 text-xs font-bold min-h-[40px] cursor-pointer"
                    >
                      Ambil Alih Penuh
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const res = inheritFamilyBusiness(game, 'kelola_bersama');
                        if (res.error) setNotice(res.error);
                        else {
                          onUpdate(res.state, res.summary);
                          setNotice(res.summary ?? 'Anda kini mengelola usaha bersama orang tua.');
                        }
                      }}
                      className="px-btn px-3 py-2 text-xs font-bold bg-[#DCF2DC] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#8BE092] min-h-[40px] cursor-pointer"
                    >
                      Kelola Bersama
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const res = inheritFamilyBusiness(game, 'dividen');
                        if (res.error) setNotice(res.error);
                        else {
                          onUpdate(res.state, res.summary);
                          setNotice(res.summary ?? 'Anda kini menerima dividen pasif tahunan.');
                        }
                      }}
                      className="px-btn px-3 py-2 text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[40px] cursor-pointer"
                    >
                      Dividen Pasif
                    </button>
                  </div>
                ) : (
                  <div className="text-[11px] font-semibold text-[#6C5440] dark:text-[#CFC3E0]">
                    Pilihan estafet usaha terbuka saat Anda genap berusia {famBiz.inheritAge} tahun ({Math.max(0, famBiz.inheritAge - game.age)} thn lagi).
                  </div>
                )}
              </div>
            );
          })()}

          {/* Tanggung Jawab & Peran Dewasa sesuai Latar Keluarga */}
          {(() => {
            const hasLivingParent = game.family.parentsAndSiblings.some(
              (m) => m.alive && (m.relation === 'Ayah' || m.relation === 'Ibu'),
            );
            const actions = COMING_OF_AGE_FAMILY_ACTIONS.filter(
              (a) => a.backgrounds.includes(game.family.background) && game.age >= a.minAge,
            );
            if (!hasLivingParent || actions.length === 0) return null;
            return (
              <div className="px-card p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
                  <div className="flex items-center gap-2.5">
                    <PixelIconBox bg="#FCE4DF" size={34}>
                      <HeartHandshake className="w-4 h-4 text-[#B83224]" />
                    </PixelIconBox>
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold leading-tight">
                        {game.family.background === 'biasa'
                          ? 'Tanggung Jawab Ekonomi Keluarga'
                          : game.family.background === 'dinasti'
                            ? 'Konsolidasi Keluarga Besar'
                            : 'Bimbingan Karier Keluarga'}
                      </h3>
                      <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                        {game.family.background === 'biasa'
                          ? 'Membantu orang tua & adik meringankan beban hidup tahunan.'
                          : 'Aksi peran dewasa sesuai latar belakang keluarga Anda.'}
                      </p>
                    </div>
                  </div>
                  {game.family.background === 'biasa' && (game.family.familySupportStreak ?? 0) > 0 && (
                    <span className="px-num text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085]">
                      Bakti {game.family.familySupportStreak}×
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {actions.map((act) => {
                    const done = usedFamilyKeys.includes(`resp:${act.id}`);
                    const canAfford = game.cash >= act.cost;
                    return (
                      <div
                        key={act.id}
                        className="px-bento-tile p-3 flex flex-col justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-extrabold leading-snug">{act.title}</span>
                            <span className="px-num text-[11px] font-bold text-[#9E6B15] dark:text-[#FFD06B] shrink-0">
                              {act.cost > 0 ? formatRp(act.cost) : 'Gratis'}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] leading-snug">
                            {act.description}
                          </p>
                          <div className="text-[10px] font-bold text-[#2F7536] dark:text-[#7CE085]">
                            {act.effectHint}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={done || !canAfford}
                          onClick={() => {
                            const res = performFamilyResponsibilityAction(game, act.id);
                            if (res.error) setNotice(res.error);
                            else {
                              onUpdate(res.state, res.summary);
                              setNotice(res.summary ?? `${act.title} selesai.`);
                            }
                          }}
                          className="px-btn w-full px-3 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[36px] disabled:opacity-50 cursor-pointer"
                        >
                          {done ? 'Sudah Dilakukan' : !canAfford ? 'Kas Belum Cukup' : 'Lakukan'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          <div className="px-card p-3.5 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/15 dark:border-white/10">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-extrabold text-[#1C130C] dark:text-white">
                  {atParentsHome ? 'Kegiatan Sehari-hari di Rumah' : 'Kegiatan di Rumah Orang Tua'}
                </h3>
                <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5">
                  {atParentsHome
                    ? `Pilih ${parentQuota.limit} kegiatan gratis bersama keluarga tahun ini.`
                    : `Kuota ${parentQuota.limit} kegiatan per tahun (2 gratis · 3 berbayar).`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <div className="flex items-center gap-1" aria-hidden="true">
                  {Array.from({ length: parentQuota.limit }).map((_, i) => (
                    <span
                      key={i}
                      className={`w-2.5 h-2.5 rounded-[2px] border border-[#3E2C1E]/60 dark:border-[#8B7BA3]/70 ${
                        i < parentQuota.limit - parentQuota.left
                          ? 'bg-[#2F7536] dark:bg-[#7CE085]'
                          : 'bg-[#FFFDF7] dark:bg-[#1E1929]'
                      }`}
                    />
                  ))}
                </div>
                <span className="px-num text-xs font-extrabold text-[#4A3525] dark:text-[#FFD06B] whitespace-nowrap">
                  Sisa {parentQuota.left}/{parentQuota.limit}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {homeActivities.map((act, idx) => {
                const blockedByParent = act.requiresLivingParent && !hasLivingParent;
                const exhausted = parentQuota.left <= 0;
                const disabled = blockedByParent || exhausted;
                const costNow = atParentsHome || game.age < 18 ? 0 : act.costAdult;
                const isAnim = activeParentAnim?.id === act.id;
                const animSeq = isAnim ? activeParentAnim.seq : 0;

                const iconMap: Record<
                  ParentHomeActivityDef['id'],
                  {
                    chipBg: string;
                    iconColor: string;
                    floatBg: string;
                    Icon: React.ComponentType<{ className?: string }>;
                  }
                > = {
                  kunjungi: {
                    chipBg: 'bg-[#DCECF9] dark:bg-[#1D3248]',
                    iconColor: 'text-[#255D88] dark:text-[#8EC5F0]',
                    floatBg: 'bg-[#255D88]',
                    Icon: Home,
                  },
                  doa_makan: {
                    chipBg: 'bg-[#DCF2DC] dark:bg-[#1E3524]',
                    iconColor: 'text-[#2A5E2E] dark:text-[#7CE085]',
                    floatBg: 'bg-[#2F7536]',
                    Icon: Heart,
                  },
                  silaturahmi: {
                    chipBg: 'bg-[#FFF3CF] dark:bg-[#3B2E19]',
                    iconColor: 'text-[#8F5F0D] dark:text-[#FFD06B]',
                    floatBg: 'bg-[#B87A14]',
                    Icon: HeartHandshake,
                  },
                  bingkisan: {
                    chipBg: 'bg-[#FCE4DF] dark:bg-[#3A2226]',
                    iconColor: 'text-[#9E2B1E] dark:text-[#FF9E8E]',
                    floatBg: 'bg-[#B83224]',
                    Icon: Gift,
                  },
                  checkup_ortu: {
                    chipBg: 'bg-[#EDE4F7] dark:bg-[#2F243F]',
                    iconColor: 'text-[#5B3A88] dark:text-[#C7A6F5]',
                    floatBg: 'bg-[#6B46A8]',
                    Icon: Stethoscope,
                  },
                  bantu_rumah: {
                    chipBg: 'bg-[#DCECF9] dark:bg-[#1D3248]',
                    iconColor: 'text-[#255D88] dark:text-[#8EC5F0]',
                    floatBg: 'bg-[#255D88]',
                    Icon: Home,
                  },
                  belajar_ortu: {
                    chipBg: 'bg-[#FFF3CF] dark:bg-[#3B2E19]',
                    iconColor: 'text-[#8F5F0D] dark:text-[#FFD06B]',
                    floatBg: 'bg-[#B87A14]',
                    Icon: BookOpen,
                  },
                  main_keluarga: {
                    chipBg: 'bg-[#FCE4DF] dark:bg-[#3A2226]',
                    iconColor: 'text-[#9E2B1E] dark:text-[#FF9E8E]',
                    floatBg: 'bg-[#B83224]',
                    Icon: Smile,
                  },
                  cerita_ortu: {
                    chipBg: 'bg-[#EDE4F7] dark:bg-[#2F243F]',
                    iconColor: 'text-[#5B3A88] dark:text-[#C7A6F5]',
                    floatBg: 'bg-[#6B46A8]',
                    Icon: Sparkles,
                  },
                };

                const theme = iconMap[act.id];
                const Icon = theme.Icon;
                const spanFull = homeActivities.length % 2 === 1 && idx === homeActivities.length - 1;

                return (
                  <button
                    key={`${act.id}-${animSeq}`}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      const res = performParentHomeActivity(game, act.id);
                      if (res.error) {
                        setNotice(res.error);
                        return;
                      }
                      const seqNow = Date.now();
                      setActiveParentAnim({ id: act.id, seq: seqNow, label: act.floatLabel });
                      if (parentFloatTimer.current) window.clearTimeout(parentFloatTimer.current);
                      parentFloatTimer.current = window.setTimeout(() => {
                        setActiveParentAnim((prev) => (prev?.seq === seqNow ? null : prev));
                      }, 950);
                      const after = getParentHomeQuota(res.state);
                      const paidLabel = costNow === 0 ? 'Gratis' : `Rp ${costNow} jt`;
                      onUpdate(res.state, `${act.title} (${paidLabel}).`);
                      setNotice(
                        `${act.title} berhasil (${paidLabel})! ${act.effectLabel} · Sisa kuota ${after.left}/${after.limit} tahun ini.`,
                      );
                    }}
                    className={`relative overflow-visible px-btn p-3 text-left flex items-start gap-3 min-h-[72px] rounded-xl cursor-pointer transition-all duration-150 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed ${
                      spanFull ? 'sm:col-span-2' : ''
                    } ${isAnim ? 'animate-visit-pop' : ''} bg-[#FFFBF0] dark:bg-[#2B2536] hover:bg-[#F7EED7] dark:hover:bg-[#352C44] text-[#1C130C] dark:text-white`}
                  >
                    {isAnim && activeParentAnim?.label && (
                      <span
                        aria-hidden="true"
                        className={`animate-float-up pointer-events-none absolute -top-3 right-2 z-20 px-2 py-0.5 rounded-full ${theme.floatBg} text-white text-[10px] font-extrabold shadow-md whitespace-nowrap`}
                      >
                        {activeParentAnim.label}
                      </span>
                    )}
                    <div className={`w-9 h-9 rounded-lg border border-[#3E2C1E]/15 dark:border-[#8B7BA3]/35 ${theme.chipBg} flex items-center justify-center shrink-0 mt-0.5`}>
                      <Icon className={`w-4 h-4 ${theme.iconColor}`} />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-xs sm:text-[13px] font-extrabold leading-snug">{act.title}</div>
                        <span
                          className={`px-num text-[11px] font-extrabold whitespace-nowrap shrink-0 ${
                            exhausted
                              ? 'text-[#6C5440] dark:text-[#B8ACC9]'
                              : costNow === 0
                                ? 'text-[#2F7536] dark:text-[#7CE085]'
                                : 'text-[#9E2B1E] dark:text-[#FF9E8E]'
                          }`}
                        >
                          {exhausted ? 'Habis' : costNow === 0 ? 'Gratis' : `Rp ${costNow} jt`}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] leading-snug">
                        {blockedByParent
                          ? 'Orang tua sudah tiada'
                          : exhausted
                            ? `Kuota ${parentQuota.limit}x tahun ini selesai`
                            : act.effectLabel}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =========================================
          TAB 2: RUMAH SENDIRI
          ========================================= */}
      {activeHomeTab === 'sendiri' && (
        <div className="space-y-4">
          {/* Status Hunian Rumah Sendiri */}
          <div className="px-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <PixelIconBox bg={ownedHouses.length > 0 ? '#DCF2DC' : '#FFF0CC'} size={38}>
                <Home className={`w-4 h-4 ${ownedHouses.length > 0 ? 'text-[#2F7536]' : 'text-[#9E6B15]'}`} />
              </PixelIconBox>
              <div className="min-w-0">
                <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">Tempat Tinggal</div>
                <div className="text-sm font-extrabold truncate">
                  {ownedHouses.length > 0
                    ? ownedHouses[ownedHouses.length - 1].name
                    : game.age < 18
                      ? 'Rumah Orang Tua'
                      : 'Kontrak / Belum Punya Rumah'}
                </div>
                <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                  {ownedHouses.length > 0
                    ? `${ownedHouses.length} hunian pribadi.`
                    : game.age < 18
                      ? 'Masih di rumah orang tua.'
                      : 'Beli rumah di menu Harta → Aset.'}
                </div>
              </div>
            </div>
            {ownedHouses.length > 0 && (
              <span className="px-num text-xs font-extrabold text-[#2F7536] dark:text-[#7CE085] shrink-0">
                Nilai {formatRp(Math.round(ownedHouses[ownedHouses.length - 1].purchasePrice * 0.7))}
              </span>
            )}
          </div>

          {/* Pasangan & Pernikahan */}
          <div className="px-card p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
              <div className="flex items-center gap-2.5">
                <PixelIconBox bg="#FCE4DF" size={34}>
                  <Heart className="w-4 h-4 text-[#C43E2F]" />
                </PixelIconBox>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold leading-tight">Pasangan &amp; Cari Jodoh</h3>
                  <p className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">
                    {game.family.spouse
                      ? 'Kelola keharmonisan rumah tangga bersama pasangan.'
                      : game.family.dating
                        ? 'Tingkatkan kedekatan hingga ≥70 untuk melamar.'
                        : game.age < 18
                          ? 'Terbuka otomatis saat berusia 18 tahun.'
                          : 'Pilih lingkungan untuk melihat 3 calon realistis sesuai usia & profilmu.'}
                  </p>
                </div>
              </div>
              {game.family.divorcePenaltyYears > 0 && !game.family.spouse && (
                <span className="text-[11px] font-bold text-[#B83224] dark:text-[#FF8A7A]">
                  Masa pemulihan {game.family.divorcePenaltyYears} thn
                </span>
              )}
            </div>

            {game.family.spouse ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-16 h-16 overflow-hidden flex items-center justify-center shrink-0">
                      <PixelAvatarSprite
                        variant="bust"
                        gender={partnerGender}
                        age={game.family.spouse.age}
                        schoolLevel={getPersonSchoolLevel(game.family.spouse.age)}
                        avatar={pickFamilyAvatarConfig(game.family.spouse.id || game.family.spouse.name, partnerGender, 'partner', game.family.spouse.age)}
                        seed={normalizeAvatarSeed(game.family.spouse.id || game.family.spouse.name)}
                        size={64}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-base sm:text-lg font-extrabold break-words leading-tight">{game.family.spouse.name}</div>
                      <div className="text-xs sm:text-sm text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                        {game.family.spouse.roleLabel}
                        {game.family.spouse.educationLabel ? ` · ${game.family.spouse.educationLabel}` : ''} ·{' '}
                        {game.family.spouse.age} thn · {game.family.spouse.yearsMarried} thn menikah
                        {game.family.spouse.religion
                          ? ` · ${RELIGIONS.find((r) => r.id === game.family.spouse!.religion)?.label ?? ''}`
                          : ''}
                      </div>
                      {activeFamilyOffices[`spouse:${game.family.spouse.id}`] && (
                        <div className="text-xs font-extrabold text-[#9E6B15] dark:text-[#FFD06B] mt-0.5">
                          Menjabat: {activeFamilyOffices[`spouse:${game.family.spouse.id}`].officeTitle} · s.d.{' '}
                          {activeFamilyOffices[`spouse:${game.family.spouse.id}`].termEnd}
                        </div>
                      )}
                      <div className="text-xs font-bold text-[#2F7536] dark:text-[#7BE082] mt-1">
                        Bonus: {game.family.spouse.bonusStat} +{game.family.spouse.bonusAmount} · Biaya rumah tangga Rp 12 jt/thn
                      </div>
                    </div>
                  </div>
                  <div className="w-full sm:w-52">
                    <StatBar label="Kedekatan (Cerai <20)" value={game.family.spouse.closeness} tone="crimson" />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 pt-3 border-t-2 border-[#EFE2C5] dark:border-[#362E44]">
                  <button
                    type="button"
                    onClick={() => {
                      const res = dateOrGift(game, 'kencan');
                      if (res.error) setNotice(res.error);
                      else {
                        onUpdate(res.state);
                        setNotice('Kencan berhasil mempererat hubungan.');
                      }
                    }}
                    className="px-btn px-3.5 py-2 text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[44px] cursor-pointer"
                  >
                    Kencan (Rp 3 jt)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = dateOrGift(game, 'hadiah');
                      if (res.error) setNotice(res.error);
                      else {
                        onUpdate(res.state);
                        setNotice('Hadiah diberikan kepada pasangan.');
                      }
                    }}
                    className="px-btn-gold px-3.5 py-2 text-xs font-bold min-h-[44px] cursor-pointer"
                  >
                    Beri Hadiah (Rp 12 jt)
                  </button>
                  <button
                    type="button"
                    disabled={childLimitReachedThisYear || game.family.children.length >= 4}
                    onClick={() => {
                      const res = tryHaveChild(game);
                      if (res.error) setNotice(res.error);
                      else {
                        onUpdate(res.state, 'Selamat! Anak baru telah lahir!');
                        setNotice('Selamat! Program anak berhasil dan buah hati telah lahir.');
                      }
                    }}
                    className="px-btn bg-[#2F7536] text-white px-3.5 py-2 text-xs font-bold min-h-[44px] cursor-pointer disabled:opacity-50"
                  >
                    {childLimitReachedThisYear ? 'Sudah 1× Tahun Ini' : 'Program Anak (Rp 5 jt)'}
                  </button>
                  <button
                    type="button"
                    disabled={usedFamilyKeys.includes(`advice:spouse:${game.family.spouse.id}`)}
                    onClick={() => {
                      const res = askFamilyAdvice(
                        game,
                        `spouse:${game.family.spouse!.id}`,
                        game.family.spouse!.name,
                        'spouse',
                      );
                      if (res.error) setNotice(res.error);
                      else {
                        onUpdate(res.state, res.summary);
                        setNotice(res.summary ?? 'Berdiskusi hangat dengan pasangan.');
                      }
                    }}
                    className="px-btn px-3.5 py-2 text-xs font-bold bg-[#DCECF9] dark:bg-[#1E2E3F] text-[#1E457A] dark:text-[#8EC5F0] inline-flex items-center justify-center gap-1.5 min-h-[44px] disabled:opacity-50 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      {usedFamilyKeys.includes(`advice:spouse:${game.family.spouse.id}`)
                        ? 'Nasihat ✓'
                        : 'Minta Nasihat'}
                    </span>
                  </button>
                  {canCampaignHelp && (
                    <button
                      type="button"
                      disabled={usedFamilyKeys.includes(`campaign:spouse:${game.family.spouse.id}`)}
                      onClick={() => {
                        const res = requestFamilyCampaignHelp(
                          game,
                          `spouse:${game.family.spouse!.id}`,
                          game.family.spouse!.name,
                        );
                        if (res.error) setNotice(res.error);
                        else {
                          onUpdate(res.state, res.summary);
                          setNotice(res.summary ?? 'Pasangan turun membantu kampanye!');
                        }
                      }}
                      className="px-btn px-3.5 py-2 text-xs font-bold bg-[#DCF2DC] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#8BE092] inline-flex items-center justify-center gap-1.5 min-h-[44px] disabled:opacity-50 cursor-pointer"
                    >
                      <Megaphone className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {usedFamilyKeys.includes(`campaign:spouse:${game.family.spouse.id}`)
                          ? 'Kampanye ✓'
                          : 'Bantu Kampanye'}
                      </span>
                    </button>
                  )}
                  {game.age >= 18 && game.family.spouse.age >= 21 && (
                    <button
                      type="button"
                      onClick={() => {
                        setOfficeNotice(null);
                        setOfficeTarget({
                          memberKey: `spouse:${game.family.spouse!.id}`,
                          memberName: game.family.spouse!.name,
                          memberAge: game.family.spouse!.age,
                          gender: partnerGender,
                          role: 'spouse',
                          relationLabel: 'Pasangan',
                        });
                      }}
                      className="px-btn px-3.5 py-2 text-xs font-bold bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#8F5F0D] dark:text-[#FFD06B] inline-flex items-center justify-center gap-1.5 min-h-[44px] whitespace-nowrap cursor-pointer"
                    >
                      <Landmark className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {activeFamilyOffices[`spouse:${game.family.spouse.id}`]
                          ? 'Naik Jabatan'
                          : 'Dukung Jabatan'}
                      </span>
                    </button>
                  )}
                  {!confirmDivorce ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDivorce(true)}
                      className="px-btn px-3.5 py-2 text-xs font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] min-h-[44px] cursor-pointer"
                    >
                      Ajukan Cerai
                    </button>
                  ) : (
                    <div className="col-span-2 flex items-center gap-2 bg-[#FCE4DF] dark:bg-[#3A2226] border-2 border-[#B83224] rounded px-3 py-1.5">
                      <span className="text-xs font-bold text-[#8F2418] dark:text-[#FFD06B]">
                        Yakin cerai?
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const res = divorceSpouse(game);
                          setConfirmDivorce(false);
                          if (res.error) setNotice(res.error);
                          else {
                            onUpdate(res.state, 'Resmi bercerai.');
                            setNotice('Anda resmi bercerai. Anda bisa mencari pasangan baru nanti.');
                          }
                        }}
                        className="px-btn-primary px-3 py-1 text-xs font-bold cursor-pointer min-h-[36px]"
                      >
                        Ya, Cerai
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDivorce(false)}
                        className="px-btn px-3 py-1 text-xs font-bold bg-[#FFFDF7] dark:bg-[#2B2536] cursor-pointer min-h-[36px]"
                      >
                        Batal
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : game.family.dating ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-14 h-14 sm:w-16 sm:h-16 overflow-hidden flex items-center justify-center shrink-0">
                      <PixelAvatarSprite
                        variant="bust"
                        gender={partnerGender}
                        age={game.family.dating.age}
                        schoolLevel={getPersonSchoolLevel(game.family.dating.age)}
                        avatar={pickFamilyAvatarConfig(game.family.dating.id || game.family.dating.name, partnerGender, 'partner', game.family.dating.age)}
                        seed={normalizeAvatarSeed(game.family.dating.id || game.family.dating.name)}
                        size={64}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-base sm:text-lg font-extrabold break-words leading-tight">{game.family.dating.name}</div>
                      <div className="text-xs sm:text-sm text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                        {game.family.dating.roleLabel}
                        {game.family.dating.educationLabel ? ` · ${game.family.dating.educationLabel}` : ''} ·{' '}
                        {game.family.dating.age} thn · {game.family.dating.provinceName}
                        {game.family.dating.religion
                          ? ` · ${RELIGIONS.find((r) => r.id === game.family.dating!.religion)?.label ?? ''}`
                          : ''}
                      </div>
                      <div className="text-xs font-bold text-[#9E6B15] dark:text-[#F0B94E] mt-1">
                        Kecocokan {game.family.dating.compatibility ?? 60}% · Bonus: {game.family.dating.bonusStat} +{game.family.dating.bonusAmount}
                      </div>
                    </div>
                  </div>
                  <div className="w-full sm:w-52">
                    <StatBar label="Kedekatan (Lamar ≥70)" value={game.family.dating.closeness} tone="bronze" />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2 pt-3 border-t-2 border-[#EFE2C5] dark:border-[#362E44]">
                  <button
                    type="button"
                    onClick={() => {
                      const res = dateOrGift(game, 'kencan');
                      if (res.error) setNotice(res.error);
                      else onUpdate(res.state, 'Kencan berjalan hangat.');
                    }}
                    className="px-btn px-3.5 py-2 text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[44px] cursor-pointer"
                  >
                    Kencan (3jt)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = dateOrGift(game, 'hadiah');
                      if (res.error) setNotice(res.error);
                      else onUpdate(res.state, 'Hadiah menaikkan kedekatan lebih cepat.');
                    }}
                    className="px-btn-gold px-3.5 py-2 text-xs font-bold min-h-[44px] cursor-pointer"
                  >
                    Hadiah (12jt)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = proposeAndMarry(game, 'sederhana');
                      if (res.error) setNotice(res.error);
                      else {
                        const msg = 'Selamat menempuh hidup baru (Pernikahan Sederhana)!';
                        onUpdate(res.state, msg);
                        setNotice(msg);
                      }
                    }}
                    className="px-btn px-3.5 py-2 text-xs font-bold bg-[#DCF2DC] dark:bg-[#1E3325] min-h-[44px] cursor-pointer"
                  >
                    Nikah Sederhana (20jt)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = proposeAndMarry(game, 'besar');
                      if (res.error) setNotice(res.error);
                      else {
                        const msg = 'Pernikahan besar sukses! Popularitas +8.';
                        onUpdate(res.state, msg);
                        setNotice(msg);
                      }
                    }}
                    className="px-btn-primary px-3.5 py-2 text-xs font-bold min-h-[44px] cursor-pointer"
                  >
                    Nikah Besar (200jt)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = breakupDating(game);
                      if (res.error) setNotice(res.error);
                      else {
                        onUpdate(res.state, 'Pendekatan diakhiri.');
                        setNotice('Anda kini lajang dan dapat mencari pasangan lain.');
                      }
                    }}
                    className="col-span-2 sm:col-auto px-btn px-3.5 py-2 text-xs font-bold bg-[#FCE4DF] dark:bg-[#3A2226] text-[#9E2B1E] dark:text-[#FF8A7A] min-h-[44px] cursor-pointer"
                  >
                    Akhiri PDKT
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {sources.map((s) => {
                    const Icon = s.icon;
                    const active = selectedSource === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => handleFind(s.id)}
                        disabled={game.age < 18}
                        className={`px-bento-tile p-3 text-left flex items-center gap-3 min-h-[68px] transition-all cursor-pointer disabled:opacity-55 ${
                          active ? 'border-[#B83224] dark:border-[#FFD06B] bg-[#FFF8E3] dark:bg-[#2F281F]' : 'hover:border-[#C43E2F]/60'
                        }`}
                      >
                        <div
                          className="w-10 h-10 rounded-xl border border-[#3E2C1E]/25 flex items-center justify-center shrink-0"
                          style={{ backgroundColor: s.bg }}
                        >
                          <Icon className={`w-4 h-4 ${s.iconColor}`} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-extrabold leading-tight truncate">{s.label}</div>
                          <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5 leading-snug">
                            {s.req}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {candidates.length > 0 && (
                  <div className="space-y-2.5 pt-2 border-t border-[#3E2C1E]/12 dark:border-white/10">
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-xs font-extrabold">Pilih Calon untuk Didekati</div>
                      <button
                        type="button"
                        onClick={() => selectedSource && handleFind(selectedSource)}
                        className="text-[11px] font-bold text-[#255D88] dark:text-[#8AC8FA] cursor-pointer"
                      >
                        Cari Ulang
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                      {candidates.map((cand) => {
                        const compat = cand.compatibility ?? 55;
                        const compatCls =
                          compat >= 70
                            ? 'text-[#2F7536] dark:text-[#7CE085]'
                            : compat >= 50
                              ? 'text-[#9E6B15] dark:text-[#FFD06B]'
                              : 'text-[#B83224] dark:text-[#FF8A7A]';
                        return (
                          <div key={cand.id} className="px-bento-tile p-3 flex flex-col justify-between gap-2.5">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-14 h-14 overflow-hidden flex items-center justify-center shrink-0">
                                <PixelAvatarSprite
                                  variant="bust"
                                  gender={partnerGender}
                                  age={cand.age}
                                  schoolLevel={getPersonSchoolLevel(cand.age)}
                                  avatar={pickFamilyAvatarConfig(cand.id || cand.name, partnerGender, 'partner', cand.age)}
                                  seed={normalizeAvatarSeed(cand.id || cand.name)}
                                  size={56}
                                  className="w-full h-full"
                                />
                              </div>
                              <div className="space-y-1 min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                  <div className="text-xs sm:text-sm font-extrabold leading-tight break-words">{cand.name}</div>
                                  <span className={`px-num text-[11px] font-extrabold shrink-0 ${compatCls}`}>
                                    {compat}%
                                  </span>
                                </div>
                                <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">
                                  {cand.roleLabel} · {cand.age} thn
                                </div>
                                <div className="text-[11px] text-[#6C5440] dark:text-[#CFC3E0]">
                                  {cand.educationLabel ?? 'Umum'} · {cand.provinceName}
                                  {cand.religion
                                    ? ` · ${RELIGIONS.find((r) => r.id === cand.religion)?.label ?? ''}`
                                    : ''}
                                </div>
                                <div className="text-[10.5px] font-bold text-[#255D88] dark:text-[#8AC8FA]">
                                  Bonus: {cand.bonusStat} +{cand.bonusAmount}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleApproach(cand)}
                              className="px-btn-primary w-full py-2 text-xs font-bold min-h-[40px] cursor-pointer"
                            >
                              Dekati
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Anak, Sekolah Anak & Biaya Anak */}
          <div className="px-card p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#3E2C1E]/12 dark:border-white/10">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold flex items-center gap-2">
                  <School className="w-4 h-4 text-[#2F7536] dark:text-[#7BE082]" />
                  <span>Anak &amp; Pendidikan ({game.family.children.length}/4)</span>
                </h3>
                <p className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                  Maksimal 1 kelahiran per tahun · Total biaya anak:{' '}
                  <strong className="px-num text-[#B83224] dark:text-[#FF8A7A]">{formatRp(totalChildCost)}/thn</strong>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {game.family.children.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const res = spendFamilyTime(game, 'anak');
                      if (res.error) setNotice(res.error);
                      else {
                        onUpdate(res.state, 'Menemani anak belajar & bermain.');
                        setNotice('Anak makin cerdas & percaya diri! (Cerdas +3, Karisma +2)');
                      }
                    }}
                    className="px-btn px-3 py-2 text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] min-h-[40px] cursor-pointer"
                  >
                    Dampingi Anak (3jt)
                  </button>
                )}
                {game.family.spouse && game.family.children.length < 4 && (
                  <button
                    type="button"
                    disabled={childLimitReachedThisYear}
                    onClick={() => {
                      const res = tryHaveChild(game);
                      if (res.error) setNotice(res.error);
                      else {
                        onUpdate(res.state, 'Selamat! Buah hati telah lahir!');
                        setNotice('Program anak berhasil! Buah hati bergabung dalam keluarga.');
                      }
                    }}
                    className="px-btn-primary px-3 py-2 text-xs font-bold min-h-[40px] cursor-pointer disabled:opacity-50"
                  >
                    {childLimitReachedThisYear ? 'Batas 1×/thn' : '+ Program Anak'}
                  </button>
                )}
              </div>
            </div>

            {game.family.children.length === 0 ? (
              <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-relaxed">
                Belum ada anak. Setelah menikah dengan kedekatan ≥55, tekan <strong>Program Anak</strong> (maksimal 1 kali per tahun) untuk menyambut penerus Dinasti {game.dynastyName}.
              </p>
            ) : (
              <div className="space-y-3">
                {game.family.children.map((c) => {
                  const activeTrack = c.schoolTrack ?? 'negeri';
                  const annualCost = getChildAnnualCost(c);
                  return (
                    <div key={c.id} className="px-bento-tile p-3.5 space-y-2.5">
                      <div className="flex flex-wrap justify-between items-start gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          <div className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-14 h-14 overflow-hidden flex items-center justify-center shrink-0">
                            <PixelAvatarSprite
                              variant="bust"
                              gender={c.gender}
                              age={c.age}
                              schoolLevel={getPersonSchoolLevel(c.age)}
                              avatar={c.avatar ?? pickFamilyAvatarConfig(c.avatarSeed || c.id || c.name, c.gender, 'child', c.age)}
                              seed={normalizeAvatarSeed(c.avatarSeed || c.id || c.name)}
                              size={56}
                              className="w-full h-full"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-extrabold text-sm break-words leading-tight">{c.name}</div>
                            <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">
                              {c.age} thn · {c.schoolStatus}
                            </div>
                            {activeFamilyOffices[`child:${c.id}`] && (
                              <div className="text-[11px] font-extrabold text-[#9E6B15] dark:text-[#FFD06B] mt-0.5">
                                Menjabat: {activeFamilyOffices[`child:${c.id}`].officeTitle} · s.d.{' '}
                                {activeFamilyOffices[`child:${c.id}`].termEnd}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="px-num text-xs font-extrabold text-[#B83224] dark:text-[#FF8A7A] shrink-0">
                          {annualCost > 0 ? `${formatRp(annualCost)}/thn` : 'Mandiri (Rp 0)'}
                        </div>
                      </div>
                      <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0]">{c.notableEvent}</p>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="px-num text-[11px] font-bold text-[#9E6B15] dark:text-[#F0B94E]">
                          Cerdas {c.stats.kecerdasan} · Karisma {c.stats.karisma} · Jaringan {c.stats.jaringan} · Integritas {c.stats.integritas}
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          {canCampaignHelp && c.age >= 18 && (
                            <button
                              type="button"
                              disabled={usedFamilyKeys.includes(`campaign:child:${c.id}`)}
                              onClick={() => {
                                const res = requestFamilyCampaignHelp(game, `child:${c.id}`, c.name);
                                if (res.error) setNotice(res.error);
                                else {
                                  onUpdate(res.state, res.summary);
                                  setNotice(res.summary ?? `${c.name} membantu kampanye!`);
                                }
                              }}
                              className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#DCF2DC] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#8BE092] inline-flex items-center gap-1 min-h-[36px] whitespace-nowrap disabled:opacity-50 cursor-pointer"
                            >
                              <Megaphone className="w-3.5 h-3.5 shrink-0" />
                              <span>{usedFamilyKeys.includes(`campaign:child:${c.id}`) ? 'Bantu ✓' : 'Kampanye'}</span>
                            </button>
                          )}
                          {game.age >= 18 && c.age >= 21 && (
                            <button
                              type="button"
                              onClick={() => {
                                setOfficeNotice(null);
                                setOfficeTarget({
                                  memberKey: `child:${c.id}`,
                                  memberName: c.name,
                                  memberAge: c.age,
                                  gender: c.gender,
                                  role: 'child',
                                  relationLabel: 'Anak',
                                  memberStats: c.stats,
                                });
                              }}
                              className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#FFF3CF] dark:bg-[#3A2E1B] text-[#8F5F0D] dark:text-[#FFD06B] inline-flex items-center gap-1 min-h-[36px] whitespace-nowrap cursor-pointer"
                            >
                              <Landmark className="w-3.5 h-3.5 shrink-0" />
                              <span>{activeFamilyOffices[`child:${c.id}`] ? 'Naik Jabatan' : 'Dukung Jabatan'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setPreviewChildId(c.id)}
                            className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] text-[#1C130C] dark:text-white inline-flex items-center gap-1 min-h-[36px] whitespace-nowrap cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 shrink-0 text-[#9E6B15] dark:text-[#FFD06B]" />
                            <span>Pratinjau Penerus</span>
                          </button>
                        </div>
                      </div>
                      {c.age < 22 && (
                        <div className="pt-2 border-t border-[#3E2C1E]/10 dark:border-white/10 space-y-1.5">
                          <div className="text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0]">
                            Arah Sekolah Anak {c.age < 3 ? '(biaya aktif mulai usia 3 thn)' : ''}
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                            {schoolTracks.map((tk) => {
                              const tier = CHILD_SCHOOL_TIERS[tk];
                              const estCost = getChildAnnualCost({ ...c, schoolTrack: tk });
                              const selected = activeTrack === tk;
                              return (
                                <button
                                  key={tk}
                                  type="button"
                                  onClick={() => {
                                    const res = setChildSchoolTrack(game, c.id, tk);
                                    if (res.error) setNotice(res.error);
                                    else {
                                      onUpdate(res.state);
                                      setNotice(`Sekolah ${c.name} diarahkan ke ${tier.label}.`);
                                    }
                                  }}
                                  className={`px-btn px-2 py-2 text-left text-[11px] min-h-[44px] cursor-pointer ${
                                    selected
                                      ? 'bg-[#2F7536] text-white'
                                      : 'bg-[#FFFDF7] dark:bg-[#272133] text-[#1C130C] dark:text-white'
                                  }`}
                                >
                                  <div className="font-extrabold truncate">{tier.shortLabel}</div>
                                  <div className={`px-num text-[10px] ${selected ? 'text-white/90' : 'text-[#6C5440] dark:text-[#CFC3E0]'}`}>
                                    {c.age < 3 ? 'Rencana' : `${formatRp(estCost)}/thn`}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {(() => {
        const heir = game.family.children.find((c) => c.id === previewChildId);
        if (!heir) return null;
        const inh = computeInheritancePreview(game, 70);
        const heirSeed = normalizeAvatarSeed(heir.avatarSeed || heir.id || heir.name);
        const heirAvatar = heir.avatar ?? pickFamilyAvatarConfig(heirSeed, heir.gender, 'child', heir.age);
        const readyLabel =
          heir.age >= 22
            ? 'Siap Penuh'
            : heir.age >= 18
              ? 'Siap (Dewasa Muda)'
              : 'Masih Masa Pertumbuhan';
        return (
          <DockSheet
            open={Boolean(heir)}
            onClose={() => setPreviewChildId(null)}
            ariaLabel={`Pratinjau penerus ${heir.name}`}
          >
            <div className="px-4 py-2.5 bg-[#F7EED7] dark:bg-[#1E1929] border-b border-[#3E2C1E]/15 dark:border-white/10 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#FFF3CF] dark:bg-[#3A2E1B] flex items-center justify-center shrink-0">
                  <Award className="w-4 h-4 text-[#9E6B15] dark:text-[#FFD06B]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <h3 className="text-sm font-extrabold truncate text-[#1C130C] dark:text-white">
                      Pratinjau Penerus
                    </h3>
                    <span className="px-1.5 py-0.5 rounded text-[10.5px] font-bold bg-[#DCF2DC] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#8BE092] shrink-0">
                      {readyLabel}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] truncate">
                    {heir.name} · Mulai usia {heir.age} thn · Generasi {game.generation + 1}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewChildId(null)}
                aria-label="Tutup pratinjau penerus"
                className="p-1.5 rounded-lg hover:bg-[#EFE2C5] dark:hover:bg-[#352C44] text-[#4A3525] dark:text-[#E3DAF0] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-[#3E2C1E]/15 dark:border-white/12 bg-[#F7F1E3] dark:bg-[#1E1927] p-3">
                <div className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-16 h-16 overflow-hidden flex items-center justify-center shrink-0">
                  <PixelAvatarSprite
                    variant="bust"
                    gender={heir.gender}
                    age={heir.age}
                    schoolLevel={getPersonSchoolLevel(heir.age)}
                    avatar={heirAvatar}
                    seed={heirSeed}
                    size={64}
                    className="w-full h-full"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-sm font-extrabold text-[#1C130C] dark:text-white truncate">
                    {heir.name}
                  </div>
                  <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                    {heir.schoolStatus} · Jalur: {CHILD_SCHOOL_TIERS[heir.schoolTrack ?? 'negeri'].label}
                  </div>
                  <div className="text-[11px] font-bold text-[#9E6B15] dark:text-[#FFD06B]">
                    Estimasi Poin Dinasti: +{inh.legacyPoints} poin
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <StatBar label="Kecerdasan" value={heir.stats.kecerdasan} tone="slate" />
                <StatBar label="Karisma" value={heir.stats.karisma} tone="bronze" />
                <StatBar label="Jaringan" value={heir.stats.jaringan} tone="bronze" />
                <StatBar label="Integritas" value={heir.stats.integritas} tone="forest" />
              </div>

              <div className="rounded-xl border border-[#3E2C1E]/15 dark:border-white/12 bg-[#FFF8E6] dark:bg-[#2B2318] p-3 space-y-1.5 text-xs">
                <div className="font-extrabold text-[#8F5F0D] dark:text-[#FFD06B]">
                  Warisan Dinasti Jika Pensiun Sekarang
                </div>
                <div className="px-num text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">
                  Kas likuid (70%): <strong className="text-[#2F7536] dark:text-[#7CE085]">{formatRp(inh.inheritedCash)}</strong>
                  {inh.propertiesCount > 0 ? ` · ${inh.propertiesCount} properti (${formatRp(inh.propertiesValue)})` : ''}
                  {inh.businessesCount > 0 ? ` · ${inh.businessesCount} usaha (${formatRp(inh.businessesValue)})` : ''}
                </div>
                {inh.hasFamilyBusiness && inh.familyBusinessName && (
                  <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">
                    Usaha keluarga ikut terbawa: <strong>{inh.familyBusinessName}</strong>
                  </div>
                )}
                <div className="px-num text-[11px] text-[#4A3525] dark:text-[#E3DAF0]">
                  Bonus awal: <strong>Cerdas +{inh.bonusInt}</strong> · <strong>Jaringan +{inh.bonusNet}</strong> · <strong>Pop +{inh.bonusPop}</strong>
                  {inh.nextBackground === 'dinasti' ? ' · Latar: Dinasti Politik' : ''}
                </div>
                <div className="text-[10.5px] text-[#705845] dark:text-[#B8ACC9]">
                  Catatan terkini: {heir.notableEvent}
                </div>
              </div>
            </div>
          </DockSheet>
        );
      })()}

      {officeTarget && (() => {
        const currentOffice = activeFamilyOffices[officeTarget.memberKey];
        const currentRank = currentOffice
          ? (FAMILY_OFFICE_OPTIONS.find((o) => o.id === currentOffice.officeId)?.rank ?? 0)
          : 0;
        const alreadyTried = attemptedOfficeKeys.includes(officeTarget.memberKey);
        return (
          <DockSheet
            open={Boolean(officeTarget)}
            onClose={() => setOfficeTarget(null)}
            ariaLabel={`Dukung pencalonan ${officeTarget.memberName}`}
          >
            <div className="px-4 py-3 bg-[#F7EED7] dark:bg-[#1E1929] border-b border-[#3E2C1E]/15 dark:border-white/10 flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#FFF3CF] dark:bg-[#3A2E1B] border border-[#3E2C1E]/20 dark:border-[#8B7BA3]/40 flex items-center justify-center shrink-0">
                  <Landmark className="w-4 h-4 text-[#9E6B15] dark:text-[#FFD06B]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-extrabold truncate text-[#1C130C] dark:text-white">
                    Dukung Jabatan Politik
                  </h3>
                  <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] truncate">
                    {officeTarget.memberName} · {officeTarget.relationLabel} · {officeTarget.memberAge} thn
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOfficeTarget(null)}
                aria-label="Tutup dukungan jabatan"
                className="p-2 rounded-lg hover:bg-[#EFE2C5] dark:hover:bg-[#352C44] text-[#4A3525] dark:text-[#E3DAF0] shrink-0 cursor-pointer min-w-[40px] min-h-[40px] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-[#F7F1E3] dark:bg-[#1E1927] border border-[#3E2C1E]/15 dark:border-white/10">
                <div className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-14 h-14 overflow-hidden flex items-center justify-center shrink-0">
                  <PixelAvatarSprite
                    variant="bust"
                    gender={officeTarget.gender}
                    age={officeTarget.memberAge}
                    schoolLevel={getPersonSchoolLevel(officeTarget.memberAge)}
                    avatar={pickFamilyAvatarConfig(
                      normalizeAvatarSeed(officeTarget.memberKey),
                      officeTarget.gender,
                      officeTarget.role === 'spouse' ? 'partner' : officeTarget.role,
                      officeTarget.memberAge,
                    )}
                    seed={normalizeAvatarSeed(officeTarget.memberKey)}
                    size={56}
                    className="w-full h-full"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5 text-xs">
                  <div className="font-extrabold text-[#1C130C] dark:text-white truncate">
                    {officeTarget.memberName}
                  </div>
                  <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                    {currentOffice
                      ? `Sedang menjabat ${currentOffice.officeTitle} s.d. ${currentOffice.termEnd}`
                      : 'Belum memegang jabatan publik aktif'}
                  </div>
                  <div className="px-num text-[11px] font-bold text-[#2F7536] dark:text-[#7CE085]">
                    Kas Anda: {formatRp(game.cash)}
                    {alreadyTried ? ' · Sudah didukung tahun ini' : ''}
                  </div>
                </div>
              </div>

              {officeNotice && (
                <div
                  className={`rounded-xl px-3 py-2.5 text-xs font-bold border ${
                    officeNotice.tone === 'good'
                      ? 'bg-[#DCF2DC] dark:bg-[#1E3524] border-[#4B9A52] text-[#1E5623] dark:text-[#8BE092]'
                      : 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224] text-[#8F2418] dark:text-[#FF9E8E]'
                  }`}
                >
                  {officeNotice.text}
                </div>
              )}

              <div className="space-y-2">
                {FAMILY_OFFICE_OPTIONS.map((opt) => {
                  const chance = computeFamilyOfficeChance(
                    game,
                    officeTarget.memberAge,
                    officeTarget.role,
                    opt.id,
                    officeTarget.memberStats,
                  );
                  const underage = officeTarget.memberAge < opt.minAge;
                  const lowerOrSame = currentRank >= opt.rank;
                  const cantAfford = game.cash < opt.cost;
                  const disabled = alreadyTried || underage || lowerOrSame || cantAfford;
                  const barTone =
                    chance >= 60
                      ? 'bg-[#2F7536] dark:bg-[#7CE085]'
                      : chance >= 38
                        ? 'bg-[#D99B26] dark:bg-[#FFD06B]'
                        : 'bg-[#B83224] dark:bg-[#FF8A7A]';

                  return (
                    <div
                      key={opt.id}
                      className="rounded-xl border border-[#3E2C1E]/20 dark:border-[#8B7BA3]/35 bg-[#FFFBF0] dark:bg-[#2B2536] p-3 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <div className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white leading-tight">
                            {opt.title}
                          </div>
                          <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] mt-0.5">
                            {opt.tier} · Masa jabatan {opt.termYears} thn · Minimal {opt.minAge} thn
                          </div>
                          <div className="text-[11px] text-[#6C5440] dark:text-[#CFC3E0] mt-1 leading-snug">
                            {opt.description}
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => {
                            const res = supportFamilyForOffice(game, {
                              memberKey: officeTarget.memberKey,
                              memberName: officeTarget.memberName,
                              memberAge: officeTarget.memberAge,
                              role: officeTarget.role,
                              officeId: opt.id,
                              memberStats: officeTarget.memberStats,
                            });
                            if (res.error) {
                              setOfficeNotice({ text: res.error, tone: 'warn' });
                            } else {
                              onUpdate(res.state, res.won ? `${officeTarget.memberName} terpilih ${opt.shortTitle}!` : undefined);
                              setNotice(res.summary ?? null);
                              setOfficeNotice({
                                text: res.summary ?? 'Proses pencalonan selesai.',
                                tone: res.won ? 'good' : 'warn',
                              });
                            }
                          }}
                          className="px-btn-primary px-3.5 py-2 text-xs font-bold min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45"
                        >
                          {lowerOrSame
                            ? 'Aktif'
                            : underage
                              ? `Usia ≥${opt.minAge}`
                              : alreadyTried
                                ? 'Sudah'
                                : `Dukung (${formatRp(opt.cost)})`}
                        </button>
                      </div>

                      <div className="flex items-center gap-2.5 pt-1">
                        <div className="flex-1 h-2 rounded-full bg-[#EFE2C5] dark:bg-[#1E1929] overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-transform duration-300 origin-left ${barTone}`}
                            style={{ width: `${chance}%` }}
                          />
                        </div>
                        <span className="px-num text-[11px] font-extrabold text-[#1C130C] dark:text-white shrink-0">
                          Peluang {chance}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </DockSheet>
        );
      })()}
    </div>
  );
}

const EDU_BONUS_LABELS: Record<string, string> = {
  kecerdasan: 'Kecerdasan',
  karisma: 'Karisma',
  jaringan: 'Jaringan',
  integritas: 'Integritas',
  kesehatan: 'Kesehatan',
  popularitas: 'Popularitas',
  modalEkonomi: 'Modal Ekonomi',
};

function fmtBonus(obj: Record<string, number | undefined>): string[] {
  return Object.entries(obj)
    .filter(([, v]) => typeof v === 'number' && v > 0)
    .map(([k, v]) => `${EDU_BONUS_LABELS[k] ?? k} +${v}`);
}

export function EducationTab({ game, onUpdate }: TabProps) {
  const [notice, setNotice] = useState<string | null>(null);
  const [majorCatFilter, setMajorCatFilter] = useState<string>('semua');
  const [openMajorCats, setOpenMajorCats] = useState<Record<string, boolean>>({});
  const [eduSubTab, setEduSubTab] = useState<'kampus' | 'organisasi'>('kampus');
  const [showSchoolModal, setShowSchoolModal] = useState(false);
  const [modalErr, setModalErr] = useState<string | null>(null);

  const currentLevel = game.education.currentLevel;
  const lockedSchools = game.education.lockedSchools ?? {};
  const schoolOpts = SCHOOL_OPTIONS.filter((s) => s.level === currentLevel);
  const parentSupport = getParentTuitionSupport(game);
  const lockedCurrentSchool =
    currentLevel !== 'prasekolah' && currentLevel !== 'selesai'
      ? SCHOOL_OPTIONS.find((s) => s.id === lockedSchools[currentLevel])
      : undefined;
  const lockedMajor = game.education.majorLocked
    ? MAJORS.find((m) => m.id === game.education.majorId)
    : undefined;
  const activeOrgsCount =
    (game.education.primaryOrgId ? 1 : 0) + (game.education.secondaryOrgId ? 1 : 0);
  const maxEduYears =
    currentLevel === 'Universitas' ? 4 : currentLevel === 'S2' ? 2 : currentLevel === 'S3' ? 3 : null;
  const isHigherEdu = maxEduYears !== null;
  const isEnrolledCurrent = Boolean(lockedCurrentSchool || game.education.currentSchoolId);
  const displayEduYear =
    maxEduYears !== null
      ? Math.min(game.education.yearsInLevel + 1, maxEduYears)
      : game.education.yearsInLevel + 1;
  const isFinalEduYear = Boolean(
    isHigherEdu && isEnrolledCurrent && maxEduYears !== null && game.education.yearsInLevel + 1 >= maxEduYears,
  );

  return (
    <div className="space-y-4">
      {notice && (
        <div className="px-card px-4 py-3 text-xs font-medium border-[#E5A93B] bg-[#FFF3CF]/60 dark:bg-[#3A2E1B]">
          {notice}
        </div>
      )}

      {game.education.tuitionUnpaid && isHigherEdu && isEnrolledCurrent && (
        <div className="px-card px-3.5 py-2.5 text-xs border-[#C43E2F]/70 bg-[#FCE4DF] dark:bg-[#3A2226] text-[#8E2418] dark:text-[#FFACA0] space-y-0.5">
          <div className="font-extrabold">Cuti Akademik (UKT Belum Terbayar)</div>
          <p className="leading-snug">
            Tahun studi tertahan karena kas belum cukup membayar UKT tahun lalu
            {game.education.tuitionOwed ? ` (tunggakan tercatat ${formatRp(game.education.tuitionOwed)})` : ''}.
            Biaya kuliah tidak dipotong selama cuti — tingkatkan kas atau penghasilan lalu lanjut +1 THN.
          </p>
        </div>
      )}

      {/* Hero Education Card */}
      <div className="px-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <PixelIconBox bg="#DCECF9" size={44}>
              <GraduationCap className="w-5 h-5 text-[#2E5A88]" />
            </PixelIconBox>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h3 className="text-sm sm:text-base font-extrabold leading-snug">
                  {game.education.highestDegree}
                </h3>
                {isFinalEduYear && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#4B9A52] text-white text-[10px] font-extrabold">
                    <CheckCircle2 className="w-3 h-3" /> Lulus Thn Depan
                  </span>
                )}
              </div>
              <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5 px-num">
                Jenjang:{' '}
                {currentLevel === 'selesai'
                  ? 'Selesai / Alumni'
                  : currentLevel === 'prasekolah'
                    ? 'Prasekolah'
                    : currentLevel}
                {currentLevel !== 'prasekolah' && currentLevel !== 'selesai'
                  ? isHigherEdu && !isEnrolledCurrent
                    ? ' · Belum Terdaftar'
                    : `${game.education.enrolledYear ? ` · Masuk ${game.education.enrolledYear}` : ''} · Tahun ke-${displayEduYear}${maxEduYears ? ` / ${maxEduYears}` : ''}`
                  : ''}
              </p>
            </div>
          </div>
          <div className="px-card-flat px-3.5 py-2 text-right">
            <div className="text-[10px] font-bold uppercase text-[#4A3525] dark:text-[#E3DAF0]">
              Nilai Akademik
            </div>
            <div className="text-lg font-extrabold text-[#2E7D32] dark:text-[#7CD682] px-num">
              {game.education.grade}
            </div>
          </div>
        </div>
      </div>

      {/* Compact underline sub-tab switch (avoids double button stack) */}
      <div className="flex items-center gap-3.5 sm:gap-5 border-b border-[#3E2C1E]/18 dark:border-white/15 px-0.5 sm:px-1 overflow-x-auto no-scrollbar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={eduSubTab === 'kampus'}
          onClick={() => setEduSubTab('kampus')}
          className={`py-2 sm:py-2.5 text-xs font-bold inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 border-b-2 -mb-px min-h-[40px] sm:min-h-[42px] transition-colors cursor-pointer ${
            eduSubTab === 'kampus'
              ? 'border-[#B83224] text-[#B83224] dark:border-[#FFD06B] dark:text-[#FFD06B]'
              : 'border-transparent text-[#5A4231] dark:text-[#CFC3E0] hover:text-[#1C130C] dark:hover:text-white'
          }`}
        >
          <School className="w-3.5 h-3.5 shrink-0" />
          <span>Kampus</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={eduSubTab === 'organisasi'}
          onClick={() => setEduSubTab('organisasi')}
          className={`py-2 sm:py-2.5 text-xs font-bold inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 border-b-2 -mb-px min-h-[40px] sm:min-h-[42px] transition-colors cursor-pointer ${
            eduSubTab === 'organisasi'
              ? 'border-[#B83224] text-[#B83224] dark:border-[#FFD06B] dark:text-[#FFD06B]'
              : 'border-transparent text-[#5A4231] dark:text-[#CFC3E0] hover:text-[#1C130C] dark:hover:text-white'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 shrink-0" />
          <span>Organisasi ({activeOrgsCount}/2)</span>
        </button>
      </div>

      {eduSubTab === 'kampus' && (
        <div className="space-y-4">
          {/* School / University Locked Card or One-Time Picker */}
          {lockedCurrentSchool ? (
            <div className="px-card p-4 sm:p-5 border-[#4B9A52] bg-[#E6F4E8]/70 dark:bg-[#1E3524]/60">
              <div className="flex items-start gap-3">
                <PixelIconBox bg="#DCF2DC" size={42}>
                  <Lock className="w-5 h-5 text-[#2E7D32]" />
                </PixelIconBox>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold">
                      {lockedCurrentSchool.level} · {lockedCurrentSchool.typeId}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#4B9A52] text-white text-[10px] font-extrabold">
                      <CheckCircle2 className="w-3 h-3" /> Terkunci
                    </span>
                  </div>
                  <p className="text-xs text-[#225C29] dark:text-[#A9E8AE] mt-1 px-num">
                    Biaya:{' '}
                    {game.education.scholarshipApplied
                      ? 'Gratis (Beasiswa)'
                      : lockedCurrentSchool.annualCost === 0
                        ? 'Gratis'
                        : game.education.tuitionFundedByParents
                          ? (game.education.parentTuitionContribution ?? 0) >= lockedCurrentSchool.annualCost
                            ? 'Dibiayai orang tua penuh'
                            : `Dibantu ortu ${formatRp(game.education.parentTuitionContribution ?? 0)}/thn · sisa ${formatRp(Math.max(0, lockedCurrentSchool.annualCost - (game.education.parentTuitionContribution ?? 0)))}/thn`
                          : `${formatRp(lockedCurrentSchool.annualCost)}/thn (mandiri)`}{' '}
                    · Pilihan jenjang ini sudah dikunci permanen.
                  </p>
                  {lockedCurrentSchool.networkTag && (
                    <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FFF3CF] dark:bg-[#3A2E1B] border border-[#E5A93B]/60 text-[10px] font-extrabold text-[#8F5F0D] dark:text-[#FFD06B]">
                      <Users className="w-3 h-3" /> {lockedCurrentSchool.networkTag}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {fmtBonus(lockedCurrentSchool.graduationBonus).map((b) => (
                      <span
                        key={b}
                        className="px-2 py-0.5 rounded bg-white/80 dark:bg-[#2B2536] border border-[#4B9A52]/60 text-[10px] font-bold"
                      >
                        Lulus: {b}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            schoolOpts.length > 0 && currentLevel !== 'prasekolah' && currentLevel !== 'selesai' && (
              <>
                <div className="px-card p-4 sm:p-5 border-[#B83224]/60 bg-[#FFF8E3]/80 dark:bg-[#2A2319] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <PixelIconBox bg="#DCECF9" size={42}>
                      <GraduationCap className="w-5 h-5 text-[#2E5A88]" />
                    </PixelIconBox>
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-sm font-extrabold text-[#B83224] dark:text-[#FFD06B]">
                        Pilih {currentLevel === 'PAUD' ? 'PAUD / TK' : currentLevel}
                      </h3>
                      <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-snug">
                        {currentLevel === 'Universitas'
                          ? `${schoolOpts.length} pilihan kampus tersedia. Kamu juga bisa menunda kuliah tahun ini untuk langsung daftar Hankam (TNI/Polri) atau kerja.`
                          : `${schoolOpts.length} pilihan sekolah tersedia dengan jaringan pejabat, pengusaha & diplomat.`}
                      </p>
                      {currentLevel === 'Universitas' && (
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2 py-0.5 rounded bg-white/80 dark:bg-[#2B2536] border border-[#D8C7A2] dark:border-[#4A3F5D] text-[#3E2C1E] dark:text-[#FFD06B]">
                          <HeartHandshake className="w-3.5 h-3.5 shrink-0" />
                          <span>
                            Orang tua: {parentSupport.tierLabel}
                            {parentSupport.maxAnnualSupport > 0 ? ` (s/d ${formatRp(parentSupport.maxAnnualSupport)}/thn)` : ''}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setModalErr(null);
                        setShowSchoolModal(true);
                      }}
                      className="px-btn-primary px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap min-h-[38px] cursor-pointer shrink-0"
                    >
                      {currentLevel === 'Universitas' ? 'Pilih Kampus →' : 'Pilih Sekolah →'}
                    </button>
                    {currentLevel === 'Universitas' && (
                      <button
                        type="button"
                        onClick={() => {
                          const res = deferUniversity(game);
                          if (res.error) {
                            setNotice(res.error);
                          } else {
                            onUpdate(
                              res.state,
                              'Kuliah S1 ditunda — fokus kerja atau daftar Hankam (TNI/Polri)!',
                            );
                            setNotice(
                              'Kamu memilih tidak kuliah S1 tahun ini. Silakan daftar Hankam (TNI/Polri) atau bekerja di tab Karier, dan pendaftaran S1 tetap bisa dibuka kembali kapan saja.',
                            );
                          }
                        }}
                        className="px-btn px-3 py-2 rounded-xl text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] text-[#4A3525] dark:text-[#E3DAF0] whitespace-nowrap min-h-[38px] cursor-pointer shrink-0"
                      >
                        Tidak Kuliah Dulu
                      </button>
                    )}
                  </div>
                </div>

                <SchoolPickerModal
                  open={showSchoolModal}
                  game={game}
                  level={currentLevel}
                  options={schoolOpts}
                  errorMsg={modalErr}
                  onClose={() => {
                    setShowSchoolModal(false);
                    setModalErr(null);
                  }}
                  onDeferUniversity={
                    currentLevel === 'Universitas'
                      ? () => {
                          const res = deferUniversity(game);
                          setShowSchoolModal(false);
                          setModalErr(null);
                          if (res.error) {
                            setNotice(res.error);
                          } else {
                            onUpdate(
                              res.state,
                              'Kuliah S1 ditunda — fokus kerja atau daftar Hankam (TNI/Polri)!',
                            );
                            setNotice(
                              'Kamu memilih tidak kuliah S1 tahun ini. Silakan daftar Hankam (TNI/Polri) atau bekerja di tab Karier, dan pendaftaran S1 tetap bisa dibuka kembali kapan saja.',
                            );
                          }
                        }
                      : undefined
                  }
                  onConfirm={(schoolId, useParentFunding) => {
                    const opt = schoolOpts.find((s) => s.id === schoolId);
                    const res = selectSchool(game, schoolId, useParentFunding);
                    if (res.error) {
                      setModalErr(res.error);
                    } else {
                      setModalErr(null);
                      setShowSchoolModal(false);
                      onUpdate(
                        res.state,
                        `Terdaftar di ${opt?.typeId ?? currentLevel}${opt?.networkBonusOnEnroll ? ` · Jaringan +${opt.networkBonusOnEnroll}` : ''}!`,
                      );
                      setNotice(
                        `Berhasil mendaftar di ${opt?.level ?? currentLevel} ${opt?.typeId ?? ''}${
                          res.state.education.scholarshipApplied
                            ? ' (Beasiswa penuh)'
                            : res.state.education.tuitionFundedByParents
                              ? ' (Didukung orang tua)'
                              : ''
                        }.`,
                      );
                    }
                  }}
                />
              </>
            )
          )}

          {/* Reopen S1 Enrollment if deferred at 18 */}
          {currentLevel === 'selesai' &&
            game.age >= 18 &&
            !game.education.graduatedUniversity &&
            !lockedSchools.Universitas && (
              <div className="px-card p-3.5 sm:p-4 border-[#2E5A88]/60 bg-[#DCECF9]/55 dark:bg-[#1E2B3A] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <PixelIconBox bg="#DCECF9" size={38}>
                    <GraduationCap className="w-5 h-5 text-[#2E5A88]" />
                  </PixelIconBox>
                  <div className="min-w-0 space-y-0.5">
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#1C130C] dark:text-white">
                      Kuliah S1 Ditunda · Fokus Kerja / Hankam
                    </h3>
                    <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-snug">
                      Kamu dapat langsung mendaftar Hankam (TNI/Polri) atau bekerja di tab Karier, atau membuka pendaftaran S1 kembali kapan saja.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const res = reopenUniversityEnrollment(game);
                    if (res.error) {
                      setNotice(res.error);
                    } else {
                      onUpdate(res.state, 'Pendaftaran kuliah S1 dibuka kembali.');
                      setNotice('Silakan pilih kampus S1 Anda.');
                    }
                  }}
                  className="px-btn-primary px-3.5 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap min-h-[38px] cursor-pointer shrink-0"
                >
                  Daftar Kuliah S1 →
                </button>
              </div>
            )}

          {/* Major Locked Card or One-Time Picker */}
          {currentLevel === 'Universitas' &&
            (lockedMajor ? (
              <div className="px-card p-4 sm:p-5 border-[#4B9A52] bg-[#EDE4F7]/70 dark:bg-[#2A2038]">
                <div className="flex items-start gap-3">
                  <PixelIconBox bg="#EDE4F7" size={42}>
                    <Lock className="w-5 h-5 text-[#5B3E8C]" />
                  </PixelIconBox>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-extrabold">Jurusan · {lockedMajor.nameId}</h3>
                      {MAJOR_DEGREES[lockedMajor.id] && (
                        <span className="px-2 py-0.5 rounded bg-white/85 dark:bg-[#2B2536] border border-[#5B3E8C]/35 text-[10px] font-extrabold text-[#4A2E75] dark:text-[#D5BDF5]">
                          {MAJOR_DEGREES[lockedMajor.id].s1Suffix}
                        </span>
                      )}
                      {lockedMajor.category && (
                        <span className="px-2 py-0.5 rounded bg-white/80 dark:bg-[#2B2536] border border-[#5B3E8C]/35 text-[10px] font-bold text-[#4A2E75] dark:text-[#D5BDF5]">
                          {MAJOR_CATEGORIES.find((c) => c.id === lockedMajor.category)?.shortLabel}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#5B3E8C] text-white text-[10px] font-extrabold">
                        <CheckCircle2 className="w-3 h-3" /> Terkunci
                      </span>
                    </div>
                    <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-1">
                      Jurusan kuliah sudah ditetapkan dan terkunci hingga lulus S1.
                    </p>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {fmtBonus(lockedMajor.bonus).map((b) => (
                        <span
                          key={b}
                          className="px-2 py-0.5 rounded bg-white/80 dark:bg-[#2B2536] border border-[#5B3E8C]/50 text-[10px] font-bold"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (() => {
              const majorCatIcon = (id: string) => {
                if (id === 'komputer_teknik') return Cpu;
                if (id === 'hukum_politik') return Scale;
                if (id === 'kesehatan_sains') return HeartPulse;
                if (id === 'ekonomi_sosial') return Briefcase;
                return GraduationCap;
              };
              const visibleCats = MAJOR_CATEGORIES.filter(
                (cat) => majorCatFilter === 'semua' || cat.id === majorCatFilter,
              );
              const isFilteringOne = majorCatFilter !== 'semua';
              return (
                <div className="px-card p-3.5 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold">Pilih Jurusan Kuliah</h3>
                      <p className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] mt-0.5 leading-snug">
                        Pilih kategori fakultas lalu tentukan 1 jurusan (terkunci hingga lulus S1).
                      </p>
                    </div>
                    <span className="px-num text-[11px] font-bold text-[#6C5440] dark:text-[#CFC3E0] bg-[#EFE2C5]/75 dark:bg-[#362E44] px-2 py-1 rounded-lg shrink-0 whitespace-nowrap">
                      Nilai {Math.round(game.education.grade)}
                    </span>
                  </div>

                  {/* Grid kategori rapi untuk mobile vertikal */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5">
                    <button
                      type="button"
                      onClick={() => setMajorCatFilter('semua')}
                      className={`px-2.5 py-2 rounded-xl border text-left flex items-center justify-between gap-1.5 min-h-[42px] cursor-pointer transition-colors ${
                        majorCatFilter === 'semua'
                          ? 'bg-[#B83224] border-[#8E2318] text-white shadow-sm'
                          : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#3E2C1E]/20 dark:border-[#6A5C7E]/50 text-[#3E2C1E] dark:text-[#E8DCF8] hover:border-[#B83224]/45'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span className="text-[11px] font-extrabold truncate">Semua</span>
                      </span>
                      <span
                        className={`px-num text-[10px] font-bold shrink-0 ${
                          majorCatFilter === 'semua' ? 'text-white/90' : 'text-[#6C5440] dark:text-[#CFC3E0]'
                        }`}
                      >
                        {MAJORS.length}
                      </span>
                    </button>
                    {MAJOR_CATEGORIES.map((cat) => {
                      const count = MAJORS.filter((m) => m.category === cat.id).length;
                      const active = majorCatFilter === cat.id;
                      const CatBtnIcon = majorCatIcon(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setMajorCatFilter(cat.id)}
                          className={`px-2.5 py-2 rounded-xl border text-left flex items-center justify-between gap-1.5 min-h-[42px] cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#B83224] border-[#8E2318] text-white shadow-sm'
                              : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#3E2C1E]/20 dark:border-[#6A5C7E]/50 text-[#3E2C1E] dark:text-[#E8DCF8] hover:border-[#B83224]/45'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5 min-w-0">
                            <CatBtnIcon className="w-3.5 h-3.5 shrink-0" />
                            <span className="text-[11px] font-extrabold truncate">{cat.shortLabel}</span>
                          </span>
                          <span
                            className={`px-num text-[10px] font-bold shrink-0 ${
                              active ? 'text-white/90' : 'text-[#6C5440] dark:text-[#CFC3E0]'
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Daftar fakultas (dapat dilipat saat mode Semua agar mobile ringkas) */}
                  <div className="space-y-2">
                    {visibleCats.map((cat) => {
                      const items = MAJORS.filter((m) => m.category === cat.id);
                      const CatIcon = majorCatIcon(cat.id);
                      const isOpen = isFilteringOne || Boolean(openMajorCats[cat.id]);
                      const toggleOpen = () => {
                        if (isFilteringOne) return;
                        setOpenMajorCats((prev) => ({ ...prev, [cat.id]: !prev[cat.id] }));
                      };
                      return (
                        <section
                          key={cat.id}
                          className="rounded-xl border border-[#3E2C1E]/18 dark:border-white/12 bg-[#FFFBF0]/65 dark:bg-[#241E30]/65 overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={toggleOpen}
                            disabled={isFilteringOne}
                            aria-expanded={isOpen}
                            className={`w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                              isFilteringOne
                                ? 'cursor-default'
                                : 'cursor-pointer hover:bg-[#EFE2C5]/45 dark:hover:bg-[#312840]/60'
                            } ${isOpen ? 'border-b border-[#3E2C1E]/10 dark:border-white/10' : ''}`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <PixelIconBox bg={cat.bg} size={32}>
                                <CatIcon className="w-4 h-4 text-[#3E2C1E]" />
                              </PixelIconBox>
                              <div className="min-w-0">
                                <div className="text-xs sm:text-sm font-extrabold leading-tight truncate">
                                  {cat.label}
                                </div>
                                <div className="text-[10.5px] text-[#5A4331] dark:text-[#D2C7E2] truncate">
                                  {cat.description}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <span className="px-num text-[10.5px] font-bold px-2 py-0.5 rounded-md bg-[#EFE2C5]/80 dark:bg-[#362E44] text-[#4A3525] dark:text-[#DDD2EC]">
                                {items.length} prodi
                              </span>
                              {!isFilteringOne &&
                                (isOpen ? (
                                  <ChevronUp className="w-4 h-4 text-[#5A4331] dark:text-[#CFC3E0]" />
                                ) : (
                                  <ChevronDown className="w-4 h-4 text-[#5A4331] dark:text-[#CFC3E0]" />
                                ))}
                            </div>
                          </button>

                          {isOpen && (
                            <div className="p-2.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                              {items.map((m) => {
                                const deg = MAJOR_DEGREES[m.id];
                                const gradeOk = game.education.grade >= m.minGrade;
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => {
                                      const res = selectMajor(game, m.id);
                                      if (res.error) setNotice(res.error);
                                      else {
                                        onUpdate(res.state);
                                        setNotice(`Jurusan ditetapkan & terkunci: ${m.nameId}.`);
                                      }
                                    }}
                                    className={`px-btn p-2.5 sm:p-3 text-left flex flex-col justify-between gap-1.5 bg-[#FFFBF0] dark:bg-[#2B2536] hover:bg-[#EFE2C5] dark:hover:bg-[#362E44] cursor-pointer ${
                                      gradeOk ? '' : 'opacity-75'
                                    }`}
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="font-extrabold text-xs sm:text-[13px] leading-snug">
                                        {m.nameId}
                                      </div>
                                      {deg && (
                                        <span className="px-1.5 py-0.5 rounded bg-[#EFE2C5]/85 dark:bg-[#3B314C] text-[10.5px] font-extrabold text-[#4A3525] dark:text-[#E8DCF8] shrink-0 whitespace-nowrap">
                                          {deg.s1Suffix}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                                      <div className="flex flex-wrap gap-1">
                                        {fmtBonus(m.bonus).map((b) => (
                                          <span
                                            key={b}
                                            className="px-1.5 py-0.5 rounded bg-[#F5ECD4] dark:bg-[#342B42] text-[10px] font-bold text-[#3E2C1E] dark:text-[#E8DCF8]"
                                          >
                                            {b}
                                          </span>
                                        ))}
                                      </div>
                                      <span
                                        className={`px-num text-[10px] font-bold shrink-0 ${
                                          gradeOk
                                            ? 'text-[#2F7536] dark:text-[#7CE085]'
                                            : 'text-[#B83224] dark:text-[#FF9E92]'
                                        }`}
                                      >
                                        Min. {m.minGrade}
                                      </span>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </section>
                      );
                    })}
                  </div>
                </div>
              );
            })())}

          {/* Lanjut Pendidikan ke S2 (Magister) / S3 (Doktor) */}
          {currentLevel === 'selesai' &&
            game.education.graduatedUniversity &&
            !game.education.graduatedS3 && (() => {
              const nextTarget: 'S2' | 'S3' = game.education.graduatedS2 ? 'S3' : 'S2';
              const nextOpts = SCHOOL_OPTIONS.filter((s) => s.level === nextTarget);
              const yearsDur = nextTarget === 'S2' ? 2 : 3;
              const titleText =
                nextTarget === 'S2'
                  ? 'Lanjut Kuliah S2 (Magister · 2 Tahun)'
                  : 'Lanjut Kuliah S3 (Doktor · 3 Tahun)';
              return (
                <div className="px-card p-4 sm:p-5 space-y-3 border-[#2E5A88] bg-[#DCECF9]/55 dark:bg-[#1E2B3A]">
                  <div>
                    <h3 className="text-sm font-extrabold flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-[#2E5A88] dark:text-[#8EC5F0]" />
                      <span>{titleText}</span>
                    </h3>
                    <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                      Bisa diambil sambil bekerja. Biaya tahunan dipotong otomatis setiap tahun selama {yearsDur} tahun (beasiswa LPDP gratis).
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {nextOpts.map((opt) => {
                      const canGrade = game.education.grade >= opt.minGrade;
                      const canCash = opt.annualCost === 0 || game.cash >= opt.annualCost;
                      const disabled = !canGrade || !canCash;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => {
                            const res = enrollNextDegree(game, nextTarget, opt.id);
                            if (res.error) {
                              setNotice(res.error);
                            } else {
                              onUpdate(res.state, `Terdaftar di ${nextTarget} · ${opt.typeId}!`);
                              setNotice(`Berhasil mendaftar ${nextTarget} — ${opt.typeId} (${yearsDur} tahun).`);
                            }
                          }}
                          className="px-btn p-3.5 text-left flex items-start gap-3 bg-[#FFFBF0] dark:bg-[#2B2536] hover:bg-[#EFE2C5] dark:hover:bg-[#362E44] disabled:opacity-55 cursor-pointer"
                        >
                          <PixelIconBox bg="#DCECF9" size={36}>
                            <GraduationCap className="w-4 h-4 text-[#2E5A88]" />
                          </PixelIconBox>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between gap-2">
                              <span className="font-extrabold text-sm leading-snug">{opt.typeId}</span>
                              <span className="text-[11px] font-bold text-[#9E6B15] dark:text-[#F0B94E] whitespace-nowrap px-num">
                                {opt.annualCost === 0 ? 'Gratis' : `${formatRp(opt.annualCost)}/thn`}
                              </span>
                            </div>
                            <div className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5 px-num">
                              Min. nilai {opt.minGrade} {!canGrade ? '(nilai kurang)' : !canCash ? '(kas kurang)' : ''}
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {fmtBonus(opt.graduationBonus).map((b) => (
                                <span
                                  key={b}
                                  className="px-1.5 py-0.5 rounded bg-[#E6F4E8] dark:bg-[#1E3524] border border-[#4B9A52]/50 text-[10px] font-bold text-[#1E5623] dark:text-[#8BE092]"
                                >
                                  {b}
                                </span>
                              ))}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}

          {game.education.graduatedS3 && (
            <div className="px-card p-4 border-[#4B9A52] bg-[#E6F4E8]/75 dark:bg-[#1E3524]/60 flex items-center gap-3">
              <PixelIconBox bg="#DCF2DC" size={40}>
                <Award className="w-5 h-5 text-[#2E7D32]" />
              </PixelIconBox>
              <div className="min-w-0">
                <div className="text-sm font-extrabold">Jenjang Tertinggi Tercapai · Doktor (S3)</div>
                <div className="text-xs text-[#225C29] dark:text-[#A9E8AE]">
                  {game.education.highestDegree}
                </div>
              </div>
            </div>
          )}

          {/* Riwayat Sekolah Terpilih */}
          <div className="px-card p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-[#2E5A88]" />
              Riwayat Sekolah & Gelar
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(['SD', 'SMP', 'SMA', 'Universitas', 'S2', 'S3'] as const).map((lvl) => {
                const sid = lockedSchools[lvl];
                const sopt = sid ? SCHOOL_OPTIONS.find((s) => s.id === sid) : undefined;
                const done = game.education.completedLevels.includes(lvl);
                const lbl = lvl === 'Universitas' ? 'S1 (Universitas)' : lvl === 'S2' ? 'S2 (Magister)' : lvl === 'S3' ? 'S3 (Doktor)' : lvl;
                return (
                  <div key={lvl} className="px-card-flat p-3 flex items-center gap-2.5">
                    <PixelIconBox bg={done ? '#DCF2DC' : sopt ? '#DCECF9' : '#EFE2C5'} size={34}>
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                      ) : sopt ? (
                        <Lock className="w-4 h-4 text-[#2E5A88]" />
                      ) : (
                        <School className="w-4 h-4 text-[#705845]" />
                      )}
                    </PixelIconBox>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-extrabold">{lbl}</div>
                      <div className="text-xs text-[#4A3525] dark:text-[#E3DAF0] truncate">
                        {sopt ? `${sopt.typeId}${done ? ' · Lulus' : ''}` : done ? 'Lulus' : 'Belum ditempuh'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {eduSubTab === 'organisasi' && (
        <div className="px-card p-4 sm:p-5 space-y-3.5">
          <div>
            <h3 className="text-sm font-extrabold">Organisasi Mahasiswa</h3>
            <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
              Maksimal 1 organisasi utama dan 1 tambahan untuk menambah jaringan & popularitas.
            </p>
          </div>
          {currentLevel !== 'Universitas' ? (
            <div className="px-card-flat p-4 text-xs text-[#4A3525] dark:text-[#E3DAF0]">
              Organisasi mahasiswa hanya tersedia selama berkuliah di Universitas.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {CAMPUS_ORGS.map((org) => {
                const isPrimary = game.education.primaryOrgId === org.id;
                const isSecondary = game.education.secondaryOrgId === org.id;
                const statVal =
                  org.reqStat === 'grade' ? game.education.grade : game.stats[org.reqStat];
                const meets = statVal >= org.reqVal;
                return (
                  <div
                    key={org.id}
                    className={`px-card-flat p-3.5 space-y-2.5 ${
                      isPrimary || isSecondary
                        ? 'bg-[#FFF3CF] dark:bg-[#3A2E1B] border-[#C43E2F]'
                        : ''
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <PixelIconBox bg="#FCE4DF" size={38}>
                        <Building2 className="w-4 h-4 text-[#C43E2F]" />
                      </PixelIconBox>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-extrabold text-sm leading-snug">{org.nameId}</span>
                          {(isPrimary || isSecondary) && (
                            <span className="px-1.5 py-0.5 rounded bg-[#4B9A52] text-white text-[10px] font-extrabold shrink-0">
                              {isPrimary ? 'Utama' : 'Tambahan'}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5 px-num">
                          Syarat {org.reqStat} {org.reqVal} ({meets ? 'memenuhi' : 'belum cukup'}) · Jalur: {org.trackId}
                        </div>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {fmtBonus(org.bonus).map((b) => (
                            <span
                              key={b}
                              className="px-1.5 py-0.5 rounded bg-[#E6F4E8] dark:bg-[#1E3524] text-[10px] font-bold text-[#1E5623] dark:text-[#8BE092]"
                            >
                              {b}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const res = joinCampusOrg(game, org.id, 'primary');
                          if (res.error) setNotice(res.error);
                          else onUpdate(res.state, `Masuk ${org.nameId} (Utama).`);
                        }}
                        className={`px-btn flex-1 px-2.5 py-2 text-xs font-bold min-h-[38px] ${
                          isPrimary
                            ? 'bg-[#4B9A52] text-white'
                            : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                        }`}
                      >
                        {isPrimary ? 'Utama Aktif' : 'Jadi Utama'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const res = joinCampusOrg(game, org.id, 'secondary');
                          if (res.error) setNotice(res.error);
                          else onUpdate(res.state, `Masuk ${org.nameId} (Tambahan).`);
                        }}
                        className={`px-btn flex-1 px-2.5 py-2 text-xs font-bold min-h-[38px] ${
                          isSecondary
                            ? 'bg-[#2E5A88] text-white'
                            : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                        }`}
                      >
                        {isSecondary ? 'Tambahan Aktif' : 'Jadi Tambahan'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
