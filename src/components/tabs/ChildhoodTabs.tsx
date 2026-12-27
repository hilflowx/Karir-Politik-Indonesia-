import { useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Compass,
  GraduationCap,
  HeartHandshake,
  History,
  Lock,
  PiggyBank,
  Puzzle,
  School,
  Target,
  User,
  Users,
} from 'lucide-react';
import { SCHOOL_OPTIONS } from '../../data/catalog';
import {
  CHILDHOOD_ACTIVITIES,
  DREAM_JOBS,
  getStageForAge,
  STAGE_LABELS,
} from '../../data/childhood';
import {
  ensureWorldMeta,
  interactWithFriend,
  performChildhoodActivity,
  selectSchool,
  setChildDreamJob,
} from '../../lib/gameEngine';
import { ActivityCategory, GameState, SchoolLevel } from '../../types/game';
import { StatBar } from '../SealEmblem';
import { SchoolPickerModal } from '../SchoolPickerModal';
import {
  ACTIVITY_CATEGORY_META,
  ActivityPixelIcon,
  DreamJobIcon,
  PixelIconBox,
} from '../PixelItemIcon';

interface ChildhoodTabProps {
  game: GameState;
  onUpdate: (next: GameState, toast?: string) => void;
  onAdvanceYear: () => void;
  onSound?: (kind: 'click' | 'good' | 'warn' | 'levelup') => void;
}

const BONUS_LABELS: Record<string, string> = {
  kecerdasan: 'Kecerdasan',
  karisma: 'Karisma',
  jaringan: 'Jaringan',
  integritas: 'Integritas',
  kesehatan: 'Kesehatan',
  popularitas: 'Popularitas',
  modalEkonomi: 'Modal Ekonomi',
};

function formatBonusList(bonus: Record<string, number | undefined>): string[] {
  return Object.entries(bonus)
    .filter(([, v]) => typeof v === 'number' && v > 0)
    .map(([k, v]) => `${BONUS_LABELS[k] ?? k} +${v}`);
}

const SCHOOL_ORDER: { level: SchoolLevel; label: string; ageRange: string }[] = [
  { level: 'PAUD', label: 'PAUD / TK', ageRange: '3–5 thn' },
  { level: 'SD', label: 'SD', ageRange: '6–12 thn' },
  { level: 'SMP', label: 'SMP', ageRange: '13–15 thn' },
  { level: 'SMA', label: 'SMA / SMK', ageRange: '16–17 thn' },
  { level: 'Universitas', label: 'Universitas', ageRange: '18+ thn' },
];

type ActSubTab = 'aktivitas' | 'perkembangan' | 'citacita';
type SchoolSubTab = 'akademik' | 'teman' | 'riwayat';
type CategoryFilter = 'semua' | ActivityCategory;

export function ChildhoodActivitiesTab({
  game,
  onUpdate,
  onAdvanceYear,
  onSound,
}: ChildhoodTabProps) {
  const [subTab, setSubTab] = useState<ActSubTab>('aktivitas');
  const [catFilter, setCatFilter] = useState<CategoryFilter>('semua');
  const [floating, setFloating] = useState<{ id: number; text: string } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const meta = ensureWorldMeta(game);
  const ch = meta.childhood;
  const stage = getStageForAge(game.age);
  const stageMeta = STAGE_LABELS[stage];
  const stageActivities = CHILDHOOD_ACTIVITIES.filter((a) => a.stages.includes(stage));

  // Show only categories that actually exist in the current age stage
  const availableCats = (['akademik', 'fisik', 'kreatif', 'sosial'] as ActivityCategory[]).filter(
    (c) => stageActivities.some((a) => a.category === c),
  );
  const effectiveFilter: CategoryFilter =
    catFilter !== 'semua' && !availableCats.includes(catFilter) ? 'semua' : catFilter;

  const filteredActivities =
    effectiveFilter === 'semua'
      ? stageActivities
      : stageActivities.filter((a) => a.category === effectiveFilter);

  const runActivity = (actId: string, label: string) => {
    const res = performChildhoodActivity(game, actId);
    if (res.error) {
      setNotice(res.error);
      onSound?.('warn');
      return;
    }
    setNotice(null);
    setFloating({ id: Date.now(), text: res.hint || '+1!' });
    onUpdate(res.state, `${label}: ${res.hint}`);
    onSound?.('good');
  };

  const quotaPips = Array.from({ length: ch.activitiesQuota }, (_, i) => i < ch.activitiesLeft);

  return (
    <div className="space-y-4">
      {/* Compact Stage & 5-pip Energy Quota Header */}
      <div className="px-card p-4 sm:p-5 relative overflow-hidden">
        {floating && (
          <div
            key={floating.id}
            className="animate-float-up pointer-events-none absolute right-4 top-3 z-20 px-2.5 py-1 bg-[#E5A93B] text-[#1C130C] border-2 border-[#4A3728] font-bold text-xs rounded shadow"
          >
            {floating.text}
          </div>
        )}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-[11px] font-bold uppercase tracking-wide text-[#C43E2F] dark:text-[#F0B94E]">
              Tahap {stageMeta.ageRange} · Usia {game.age} Tahun
            </div>
            <h2 className="text-base sm:text-lg font-extrabold mt-0.5 leading-snug">
              {stageMeta.label}
            </h2>
            <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
              {stageMeta.focus}
            </p>
          </div>

          <div className="px-card-flat px-3.5 py-2.5 flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wide text-[#4A3525] dark:text-[#E3DAF0]">
                Kuota Tahun Ini
              </div>
              <div className="flex items-center gap-1.5 mt-1">
                {quotaPips.map((active, idx) => (
                  <span
                    key={idx}
                    className={`inline-block w-3.5 h-3.5 rounded-sm border-2 border-[#4A3728] dark:border-[#6A5C7E] transition-colors ${
                      active
                        ? 'bg-[#4B9A52] shadow-[1px_1px_0px_#2A5E2E]'
                        : 'bg-[#E5D7BC] dark:bg-[#231D2E] opacity-55'
                    }`}
                  />
                ))}
                <span className="px-num text-sm font-extrabold text-[#2E7D32] dark:text-[#7CD682] ml-1">
                  {ch.activitiesLeft}/{ch.activitiesQuota}
                </span>
              </div>
            </div>
            {ch.activitiesLeft <= 0 && (
              <button
                type="button"
                onClick={onAdvanceYear}
                className="px-btn-gold px-3 py-2 text-xs font-extrabold whitespace-nowrap min-h-[38px]"
              >
                +1 Tahun
              </button>
            )}
          </div>
        </div>

        {notice && (
          <div className="mt-3 px-3 py-2 text-xs font-medium bg-[#FBE5E3] dark:bg-[#3A1E1E] border-2 border-[#C43E2F] text-[#1C130C] dark:text-[#FFFFFF] rounded">
            {notice}
          </div>
        )}
      </div>

      {/* Compact underline sub-navigation */}
      <div className="flex items-center gap-3.5 sm:gap-5 border-b border-[#3E2C1E]/18 dark:border-white/15 px-0.5 sm:px-1 overflow-x-auto no-scrollbar" role="tablist">
        {(
          [
            { id: 'aktivitas', label: 'Aktivitas', icon: Puzzle },
            { id: 'perkembangan', label: 'Perkembangan', icon: Compass },
            { id: 'citacita', label: 'Cita-cita', icon: Target },
          ] as { id: ActSubTab; label: string; icon: typeof Puzzle }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSubTab(tab.id);
                onSound?.('click');
              }}
              className={`py-2 sm:py-2.5 text-xs font-bold inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 border-b-2 -mb-px min-h-[40px] sm:min-h-[42px] transition-colors cursor-pointer ${
                active
                  ? 'border-[#B83224] text-[#B83224] dark:border-[#FFD06B] dark:text-[#FFD06B]'
                  : 'border-transparent text-[#5A4231] dark:text-[#CFC3E0] hover:text-[#1C130C] dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: AKTIVITAS */}
      {subTab === 'aktivitas' && (
        <div className="px-card p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <Puzzle className="w-4 h-4 text-[#C98A1C]" />
              Pilih Aktivitas ({stageActivities.length})
            </h3>
            <span className="text-xs font-medium text-[#4A3525] dark:text-[#E3DAF0]">
              {ch.activitiesLeft > 0
                ? `Tersisa ${ch.activitiesLeft} kali tahun ini`
                : 'Kuota habis — lanjut tahun depan'}
            </span>
          </div>

          {/* Category Filter Chips */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCatFilter('semua');
                onSound?.('click');
              }}
              className={`px-3 py-1.5 rounded border-2 text-xs font-bold transition-colors ${
                effectiveFilter === 'semua'
                  ? 'bg-[#4A3728] text-white border-[#4A3728] dark:bg-[#F0B94E] dark:text-[#1C130C] dark:border-[#F0B94E]'
                  : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#4A3728]/40 dark:border-[#6A5C7E] text-[#1C130C] dark:text-[#FFFFFF]'
              }`}
            >
              Semua ({stageActivities.length})
            </button>
            {availableCats.map((cat) => {
              const metaCat = ACTIVITY_CATEGORY_META[cat];
              const count = stageActivities.filter((a) => a.category === cat).length;
              const active = effectiveFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCatFilter(cat);
                    onSound?.('click');
                  }}
                  className={`px-3 py-1.5 rounded border-2 text-xs font-bold transition-colors ${
                    active
                      ? `${metaCat.chipCls} ring-2 ring-[#4A3728]/30 dark:ring-white/30`
                      : 'bg-[#FFFBF0] dark:bg-[#2B2536] border-[#4A3728]/40 dark:border-[#6A5C7E] text-[#1C130C] dark:text-[#FFFFFF]'
                  }`}
                >
                  {metaCat.label} ({count})
                </button>
              );
            })}
          </div>

          {/* Icon-badged Activity Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredActivities.map((act) => {
              const catMeta = ACTIVITY_CATEGORY_META[act.category];
              const timesDone = ch.actionsTakenThisYear.filter((x) => x === act.id).length;
              const boostChips = act.hint.split('·').map((s) => s.trim()).filter(Boolean);

              return (
                <button
                  key={act.id}
                  type="button"
                  disabled={ch.activitiesLeft <= 0}
                  onClick={() => runActivity(act.id, act.label)}
                  className="px-btn p-3.5 text-left bg-[#FFFBF0] dark:bg-[#2B2536] hover:bg-[#EFE2C5] dark:hover:bg-[#362E44] flex items-start gap-3 min-h-[44px] disabled:opacity-60"
                >
                  <ActivityPixelIcon activityId={act.id} category={act.category} size={44} />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm font-extrabold leading-snug">{act.label}</div>
                      {timesDone > 0 && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#DCF2DC] dark:bg-[#1E3524] text-[#225C29] dark:text-[#8BE092] border border-[#4B9A52] text-[10px] font-extrabold shrink-0 px-num">
                          <Check className="w-3 h-3" />×{timesDone}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded border text-[10px] font-bold ${catMeta.chipCls}`}
                      >
                        {catMeta.label}
                      </span>
                    </div>
                    <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-relaxed">
                      {act.description}
                    </p>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {boostChips.map((chip) => (
                        <span
                          key={chip}
                          className="px-2 py-0.5 rounded bg-[#E6F4E8] dark:bg-[#1E3524] border border-[#4B9A52]/60 text-[10px] font-bold text-[#1E5623] dark:text-[#8BE092] px-num"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: PERKEMBANGAN */}
      {subTab === 'perkembangan' && (
        <div className="space-y-4">
          <div className="px-card p-4 sm:p-5 space-y-3.5">
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <Compass className="w-4 h-4 text-[#2E5A88]" />
              Tumbuh Kembang Anak & Remaja
            </h3>
            <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0]">
              Semua kemampuan tumbuh dari aktivitas yang Anda pilih setiap tahun dan terbawa sebagai bekal saat usia 18 tahun.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <StatBar label="Kreativitas" value={ch.devStats.kreativitas} tone="bronze" />
              <StatBar label="Kepemimpinan" value={ch.devStats.kepemimpinan} tone="crimson" />
              <StatBar label="Disiplin" value={ch.devStats.disiplin} tone="forest" />
              <StatBar label="Kepercayaan Diri" value={ch.devStats.kepercayaanDiri} tone="bronze" />
              <StatBar label="Pengetahuan" value={ch.devStats.pengetahuan} tone="slate" />
              <StatBar label="Sosial" value={ch.devStats.sosial} tone="forest" />
            </div>
          </div>

          <div className="px-card p-4 sm:p-5 space-y-2.5">
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <Target className="w-4 h-4 text-[#C98A1C]" />
              Prestasi & Catatan Masa Muda ({ch.achievements.length})
            </h3>
            {ch.achievements.length === 0 ? (
              <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0]">
                Belum ada prestasi tercatat. Coba ikuti lomba, ekskul, atau organisasi sekolah.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {ch.achievements.map((a) => (
                  <span
                    key={a}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold bg-[#FBE7B5] text-[#4A2F00] border-2 border-[#C98A1C] rounded"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {a}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: CITA-CITA & CELENGAN */}
      {subTab === 'citacita' && (
        <div className="space-y-4">
          <div className="px-card p-4 sm:p-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <PixelIconBox bg="#FBE7B5" size={44}>
                <PiggyBank className="w-5 h-5 text-[#9E6B15]" />
              </PixelIconBox>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#4A3525] dark:text-[#E3DAF0]">
                  Celengan Uang Saku
                </div>
                <div className="text-lg font-extrabold text-[#2E7D32] dark:text-[#7CD682] px-num">
                  Rp {ch.allowance} rb
                </div>
              </div>
            </div>
            <div className="text-right min-w-0">
              <div className="text-[11px] font-semibold text-[#4A3525] dark:text-[#E3DAF0]">
                Cita-cita Aktif
              </div>
              <div className="text-xs sm:text-sm font-extrabold truncate max-w-[160px]">
                {ch.dreamJob}
              </div>
            </div>
          </div>

          <div className="px-card p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-extrabold flex items-center gap-2">
              <Target className="w-4 h-4 text-[#C98A1C]" />
              Impian Masa Depan
            </h3>
            {game.age < 10 ? (
              <div className="px-card-flat p-4 text-xs text-[#4A3525] dark:text-[#E3DAF0] leading-relaxed">
                Pemilihan cita-cita dan uang saku mingguan mulai terbuka pada usia{' '}
                <strong>10 tahun</strong> (Menjelang Remaja). Fokus dulu bermain dan belajar sesuai usia Anda!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {DREAM_JOBS.map((job) => {
                  const active = ch.dreamJob === job;
                  return (
                    <button
                      key={job}
                      type="button"
                      onClick={() => {
                        onUpdate(setChildDreamJob(game, job), `Cita-cita ditetapkan: ${job}`);
                        onSound?.('click');
                      }}
                      className={`px-btn p-3 text-left flex items-center gap-3 min-h-[52px] ${
                        active
                          ? 'bg-[#FBE7B5] dark:bg-[#4A3B1B] border-[#C43E2F]'
                          : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                      }`}
                    >
                      <DreamJobIcon job={job} size={36} />
                      <span className="flex-1 text-xs sm:text-sm font-bold leading-snug">
                        {job}
                      </span>
                      {active && (
                        <CheckCircle2 className="w-4 h-4 text-[#C43E2F] dark:text-[#F0B94E] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function ChildhoodSchoolFriendsTab({
  game,
  onUpdate,
  onSound,
}: Omit<ChildhoodTabProps, 'onAdvanceYear'>) {
  const [subTab, setSubTab] = useState<SchoolSubTab>('akademik');
  const [notice, setNotice] = useState<string | null>(null);
  const [showSchoolModal, setShowSchoolModal] = useState(false);
  const [modalErr, setModalErr] = useState<string | null>(null);
  const meta = ensureWorldMeta(game);
  const ch = meta.childhood;
  const currentLevel = game.education.currentLevel;
  const lockedSchools = game.education.lockedSchools ?? {};
  const lockedForCurrent =
    currentLevel !== 'prasekolah' && currentLevel !== 'selesai'
      ? SCHOOL_OPTIONS.find((s) => s.id === lockedSchools[currentLevel])
      : undefined;
  const schoolOpts = SCHOOL_OPTIONS.filter((s) => s.level === currentLevel);

  const timeline: { label: string; age: string; done: boolean; active: boolean }[] = [
    { label: 'Rumah', age: '0–2', done: game.age > 2, active: game.age <= 2 },
    { label: 'PAUD/TK', age: '3–5', done: game.age > 5, active: game.age >= 3 && game.age <= 5 },
    { label: 'SD', age: '6–12', done: game.age > 12, active: game.age >= 6 && game.age <= 12 },
    { label: 'SMP', age: '13–15', done: game.age > 15, active: game.age >= 13 && game.age <= 15 },
    { label: 'SMA/SMK', age: '16–17', done: game.age > 17, active: game.age >= 16 && game.age <= 17 },
    { label: 'Kuliah', age: '18+', done: game.education.graduatedUniversity, active: game.age >= 18 },
  ];

  return (
    <div className="space-y-4">
      {notice && (
        <div className="px-3 py-2 text-xs font-medium bg-[#EFE2C5] dark:bg-[#362E44] border-2 border-[#4A3728] dark:border-[#6A5C7E] rounded">
          {notice}
        </div>
      )}

      {/* Compact underline sub-navigation */}
      <div className="flex items-center gap-3.5 sm:gap-5 border-b border-[#3E2C1E]/18 dark:border-white/15 px-0.5 sm:px-1 overflow-x-auto no-scrollbar" role="tablist">
        {(
          [
            { id: 'akademik', label: 'Akademik', icon: GraduationCap },
            { id: 'teman', label: `Teman (${ch.friends.length})`, icon: Users },
            { id: 'riwayat', label: 'Riwayat', icon: History },
          ] as { id: SchoolSubTab; label: string; icon: typeof GraduationCap }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setSubTab(tab.id);
                onSound?.('click');
              }}
              className={`py-2 sm:py-2.5 text-xs font-bold inline-flex items-center gap-1 sm:gap-1.5 whitespace-nowrap shrink-0 border-b-2 -mb-px min-h-[40px] sm:min-h-[42px] transition-colors cursor-pointer ${
                active
                  ? 'border-[#B83224] text-[#B83224] dark:border-[#FFD06B] dark:text-[#FFD06B]'
                  : 'border-transparent text-[#5A4231] dark:text-[#CFC3E0] hover:text-[#1C130C] dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUB-TAB 1: AKADEMIK & PILIH/KUNCI SEKOLAH */}
      {subTab === 'akademik' && (
        <div className="space-y-4">
          {/* Timeline & KPIs */}
          <div className="px-card p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#C43E2F]" />
                Perjalanan Sekolah
              </h3>
              <span className="text-xs font-bold text-[#4A3525] dark:text-[#E3DAF0]">
                {game.education.highestDegree}
              </span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {timeline.map((step) => (
                <div
                  key={step.label}
                  className={`px-2 py-2 border-2 text-center rounded ${
                    step.active
                      ? 'bg-[#C43E2F] text-white border-[#4A3728]'
                      : step.done
                        ? 'bg-[#DCF2DC] dark:bg-[#1E3524] border-[#4B9A52] text-[#1C130C] dark:text-[#FFFFFF]'
                        : 'bg-[#EFE2C5] dark:bg-[#362E44] border-[#4A3728]/40 text-[#4A3525] dark:text-[#E3DAF0]'
                  }`}
                >
                  <div className="text-xs font-extrabold">{step.label}</div>
                  <div className="text-[10px] font-semibold opacity-90 px-num">{step.age} thn</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
              <div className="px-card-flat p-2.5">
                <div className="text-[11px] font-semibold text-[#4A3525] dark:text-[#E3DAF0]">
                  Nilai Rapor
                </div>
                <div className="text-lg font-extrabold text-[#2E7D32] dark:text-[#7CD682] px-num">
                  {game.education.grade}
                </div>
              </div>
              <div className="px-card-flat p-2.5">
                <div className="text-[11px] font-semibold text-[#4A3525] dark:text-[#E3DAF0]">
                  Kehadiran
                </div>
                <div className="text-lg font-extrabold px-num">{ch.attendance}%</div>
              </div>
              <div className="px-card-flat p-2.5">
                <div className="text-[11px] font-semibold text-[#4A3525] dark:text-[#E3DAF0]">
                  PR & Tugas
                </div>
                <div className="text-lg font-extrabold px-num">{ch.homeworkScore}</div>
              </div>
              <div className="px-card-flat p-2.5">
                <div className="text-[11px] font-semibold text-[#4A3525] dark:text-[#E3DAF0]">
                  Peran OSIS
                </div>
                <div className="text-xs font-extrabold truncate mt-1.5">{ch.schoolRole}</div>
              </div>
            </div>
          </div>

          {/* Locked school card OR one-time picker */}
          {lockedForCurrent ? (
            <div className="px-card p-4 sm:p-5 border-[#4B9A52] bg-[#E6F4E8]/70 dark:bg-[#1E3524]/60">
              <div className="flex items-start gap-3">
                <PixelIconBox bg="#DCF2DC" size={42}>
                  <Lock className="w-5 h-5 text-[#2E7D32]" />
                </PixelIconBox>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold">
                      {lockedForCurrent.level} · {lockedForCurrent.typeId}
                    </h3>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#4B9A52] text-white text-[10px] font-extrabold">
                      <CheckCircle2 className="w-3 h-3" /> Terkunci
                    </span>
                  </div>
                  <p className="text-xs text-[#225C29] dark:text-[#A9E8AE] mt-1">
                    Anda sudah terdaftar pada sekolah ini untuk jenjang {lockedForCurrent.level}. Dibiayai orang tua.
                  </p>
                  {lockedForCurrent.networkTag && (
                    <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FFF3CF] dark:bg-[#3A2E1B] border border-[#E5A93B]/60 text-[10px] font-extrabold text-[#8F5F0D] dark:text-[#FFD06B]">
                      <Users className="w-3 h-3" /> {lockedForCurrent.networkTag}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {formatBonusList(lockedForCurrent.graduationBonus).map((b) => (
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
                    <PixelIconBox bg="#FFF3CF" size={42}>
                      <School className="w-5 h-5 text-[#B83224]" />
                    </PixelIconBox>
                    <div className="min-w-0">
                      <h3 className="text-sm font-extrabold text-[#B83224] dark:text-[#FFD06B]">
                        Pilih Sekolah {currentLevel === 'PAUD' ? 'PAUD / TK' : currentLevel}
                      </h3>
                      <p className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5 leading-snug">
                        {schoolOpts.length} pilihan tersedia (Negeri, Elit &amp; Internasional). Dibiayai penuh orang tua.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setModalErr(null);
                      setShowSchoolModal(true);
                      onSound?.('click');
                    }}
                    className="px-btn-primary px-4 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap min-h-[44px] cursor-pointer shrink-0"
                  >
                    Buka Pilihan Sekolah →
                  </button>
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
                  onConfirm={(schoolId) => {
                    const opt = schoolOpts.find((s) => s.id === schoolId);
                    const res = selectSchool(game, schoolId);
                    if (res.error) {
                      setModalErr(res.error);
                      onSound?.('warn');
                    } else {
                      setModalErr(null);
                      setShowSchoolModal(false);
                      setNotice(null);
                      onUpdate(
                        res.state,
                        `Terdaftar di ${opt?.typeId ?? 'sekolah'}${opt?.networkBonusOnEnroll ? ` · Jaringan +${opt.networkBonusOnEnroll}` : ''}!`,
                      );
                      onSound?.('levelup');
                    }
                  }}
                />
              </>
            )
          )}

          {ch.achievements.length > 0 && (
            <div className="px-card p-4 sm:p-5 space-y-2">
              <div className="text-xs font-extrabold flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#C98A1C]" /> Prestasi Tercatat ({ch.achievements.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {ch.achievements.map((a) => (
                  <span
                    key={a}
                    className="px-2.5 py-1 text-xs bg-[#FBE7B5] text-[#4A2F00] border border-[#C98A1C] rounded font-bold"
                  >
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: TEMAN & MENTOR */}
      {subTab === 'teman' && (() => {
        const friendQuota = ch.friendTokensQuota ?? 5;
        const friendsLeft = ch.friendTokensLeft ?? friendQuota;
        return (
          <div className="px-card p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold flex items-center gap-2">
                <Users className="w-4 h-4 text-[#2E7D32]" />
                Teman, Sahabat &amp; Mentor ({ch.friends.length})
              </h3>
              <div className="flex items-center gap-2">
                <div
                  className="flex items-center gap-1"
                  aria-label={`Interaksi tersisa ${friendsLeft} dari ${friendQuota} kali tahun ini`}
                >
                  {Array.from({ length: friendQuota }, (_, idx) => {
                    const active = idx < friendsLeft;
                    return (
                      <span
                        key={idx}
                        className={`w-2.5 h-2.5 rounded-full border transition-colors ${
                          active
                            ? 'bg-[#4B9A52] border-[#225C29] dark:bg-[#7BE082] dark:border-[#2E7D32]'
                            : 'bg-transparent border-[#4A3728]/35 dark:border-white/25'
                        }`}
                      />
                    );
                  })}
                </div>
                <span className="text-xs font-medium text-[#4A3525] dark:text-[#E3DAF0] tabular-nums">
                  {friendsLeft > 0
                    ? `Tersisa ${friendsLeft}/${friendQuota} kali tahun ini`
                    : 'Kuota habis — lanjut tahun depan'}
                </span>
              </div>
            </div>

            {friendsLeft <= 0 && (
              <div className="rounded-lg bg-[#FCE4DF] dark:bg-[#3A2226] border border-[#B83224]/60 px-3 py-2 text-xs font-bold text-[#8F2418] dark:text-[#FF9E8E]">
                Kuota interaksi pertemanan tahun ini sudah habis (0/{friendQuota}). Tekan <strong>+1 THN</strong> untuk lanjut tahun depan.
              </div>
            )}

            <div className="space-y-2.5">
              {ch.friends.map((fr) => (
                <div
                  key={fr.id}
                  className="px-card-flat p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <PixelIconBox
                      bg={fr.role === 'mentor' ? '#DCECF9' : '#DCF2DC'}
                      size={40}
                    >
                      {fr.role === 'mentor' ? (
                        <GraduationCap className="w-5 h-5 text-[#2E5A88]" />
                      ) : (
                        <User className="w-5 h-5 text-[#2E7D32]" />
                      )}
                    </PixelIconBox>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-extrabold truncate">{fr.name}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded border text-[10px] font-bold uppercase ${
                            fr.role === 'mentor'
                              ? 'bg-[#DCECF9] dark:bg-[#1E2B3A] text-[#1E4770] dark:text-[#8EC5F0] border-[#4A89B8] dark:border-[#5D9CD0]'
                              : 'bg-[#DCF2DC] dark:bg-[#1E3325] text-[#225C29] dark:text-[#8BE092] border-[#4B9A52] dark:border-[#5AB062]'
                          }`}
                        >
                          {fr.role}
                        </span>
                      </div>
                      <div className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                        {fr.note}
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex-1 max-w-[160px] h-2 bg-[#E5D7BC] dark:bg-[#1D1924] rounded-full overflow-hidden border border-[#4A3728]/50">
                          <div
                            className="h-full bg-[#4B9A52] transition-all"
                            style={{ width: `${Math.min(100, Math.max(0, fr.closeness))}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-bold px-num">{fr.closeness}/100</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={friendsLeft <= 0}
                    onClick={() => {
                      const res = interactWithFriend(game, fr.id);
                      if (res.error) {
                        setNotice(res.error);
                        onSound?.('warn');
                      } else {
                        const rem = Math.max(0, friendsLeft - 1);
                        onUpdate(res.state, `Akrab dengan ${fr.name}! (Sisa ${rem}/${friendQuota} kali)`);
                        onSound?.('good');
                      }
                    }}
                    className="px-btn px-3.5 py-2 text-xs font-bold bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center justify-center gap-1.5 whitespace-nowrap min-h-[40px] cursor-pointer disabled:opacity-50"
                  >
                    <HeartHandshake className="w-4 h-4 text-[#2E7D32]" />
                    {friendsLeft <= 0
                      ? 'Kuota Habis'
                      : fr.role === 'mentor'
                        ? 'Belajar Bareng'
                        : 'Ajak Main'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* SUB-TAB 3: RIWAYAT SEKOLAH */}
      {subTab === 'riwayat' && (
        <div className="px-card p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-extrabold flex items-center gap-2">
            <History className="w-4 h-4 text-[#2E5A88]" />
            Riwayat Sekolah Terpilih
          </h3>
          <div className="space-y-2.5">
            {SCHOOL_ORDER.map((item) => {
              const isCompleted = game.education.completedLevels.includes(item.level);
              const isCurrent = currentLevel === item.level;
              const lockedId = lockedSchools[item.level];
              const lockedOpt = lockedId
                ? SCHOOL_OPTIONS.find((s) => s.id === lockedId)
                : undefined;

              return (
                <div
                  key={item.level}
                  className={`px-card-flat p-3.5 flex items-center gap-3 ${
                    isCurrent ? 'border-[#C43E2F] bg-[#FFF3CF]/60 dark:bg-[#3A2E1B]' : ''
                  }`}
                >
                  <PixelIconBox
                    bg={isCompleted ? '#DCF2DC' : isCurrent ? '#FBE7B5' : '#EFE2C5'}
                    size={38}
                  >
                    {lockedOpt ? (
                      <Lock className="w-4 h-4 text-[#2E7D32]" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 text-[#2E7D32]" />
                    ) : (
                      <School className="w-4 h-4 text-[#705845]" />
                    )}
                  </PixelIconBox>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold">{item.label}</span>
                      <span className="text-[11px] font-semibold text-[#4A3525] dark:text-[#E3DAF0] px-num">
                        {item.ageRange}
                      </span>
                    </div>
                    <div className="text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5">
                      {lockedOpt
                        ? `${lockedOpt.level} ${lockedOpt.typeId} (Terkunci)`
                        : isCompleted
                          ? 'Lulus / selesai'
                          : isCurrent
                            ? 'Belum memilih sekolah'
                            : 'Belum dimulai'}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${
                      isCompleted
                        ? 'bg-[#4B9A52] text-white'
                        : isCurrent
                          ? 'bg-[#C43E2F] text-white'
                          : 'bg-[#E5D7BC] dark:bg-[#362E44] text-[#4A3525] dark:text-[#E3DAF0]'
                    }`}
                  >
                    {isCompleted ? 'Lulus' : isCurrent ? 'Aktif' : 'Nanti'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
