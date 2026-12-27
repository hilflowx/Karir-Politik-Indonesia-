import { useState } from 'react';
import {
  BookOpen,
  ChevronRight,
  Handshake,
  RefreshCw,
  ShieldAlert,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { REAL_POLITICAL_RIVALS } from '../data/indonesiaArchive';
import { applyStatDelta, ensureWorldMeta, interactWithRival, upgradeRivalsToReal } from '../lib/gameEngine';
import { ensurePresidencyMeta, getFigureDisplayAge } from '../lib/presidencyEngine';
import { GameState, Gender, SchoolLevel, Stats } from '../types/game';
import { PixelAvatarSprite } from './PixelStage';
import { StatBar } from './SealEmblem';
import { DockSheet } from './DockSheet';
import { pickCharacterAvatarConfig } from '../data/avatarPresets';

interface RivalsSectionProps {
  game: GameState;
  onUpdate: (next: GameState, toast?: string) => void;
  onSound?: (kind: 'click' | 'good' | 'warn') => void;
  onNotice?: (msg: string) => void;
  compact?: boolean;
  inline?: boolean;
}

type SchoolRivalRole = 'rival_belajar' | 'teman_kelas' | 'musuh_tawuran';

interface SchoolActionDef {
  id: string;
  label: string;
  sub: string;
  tone: 'neutral' | 'good' | 'risk';
  relationDelta: number;
  rivalryDelta: number;
  gradeDelta?: number;
  statDelta: Partial<Stats>;
  logText: (name: string) => string;
}

interface SchoolRivalDef {
  id: string;
  name: string;
  gender: Gender;
  role: SchoolRivalRole;
  roleLabel: string;
  schoolTag: string;
  defaultRelation: number;
  defaultRivalry: number;
  actions: SchoolActionDef[];
}

function getSchoolRivalsForStage(
  stage: 'PAUD' | 'SD' | 'SMP' | 'SMA',
): SchoolRivalDef[] {
  if (stage === 'PAUD') {
    return [
      {
        id: 'paud_rafa',
        name: 'Rafa',
        gender: 'male',
        role: 'teman_kelas',
        roleLabel: 'Teman Main',
        schoolTag: 'PAUD',
        defaultRelation: 60,
        defaultRivalry: 15,
        actions: [
          {
            id: 'main',
            label: 'Main',
            sub: 'Ceria',
            tone: 'good',
            relationDelta: 10,
            rivalryDelta: -4,
            statDelta: { karisma: 2, kesehatan: 1, jaringan: 2 },
            logText: (n) => `Bermain balok dan menggambar bersama ${n} di kelas PAUD.`,
          },
          {
            id: 'bagi',
            label: 'Berbagi',
            sub: 'Baik',
            tone: 'good',
            relationDelta: 12,
            rivalryDelta: -8,
            statDelta: { integritas: 3, karisma: 1 },
            logText: (n) => `Berbagi bekal dan mainan dengan ${n}. Guru memujimu!`,
          },
          {
            id: 'rebutan',
            label: 'Rebutan',
            sub: 'Berani',
            tone: 'risk',
            relationDelta: -8,
            rivalryDelta: 12,
            statDelta: { popularitas: 1, integritas: -2 },
            logText: (n) => `Sempat rebutan mainan dengan ${n}, lalu didamaikan guru.`,
          },
        ],
      },
      {
        id: 'paud_citra',
        name: 'Citra',
        gender: 'female',
        role: 'rival_belajar',
        roleLabel: 'Jago Menggambar',
        schoolTag: 'PAUD',
        defaultRelation: 52,
        defaultRivalry: 28,
        actions: [
          {
            id: 'belajar',
            label: 'Mewarnai',
            sub: 'Cerdas',
            tone: 'neutral',
            relationDelta: 6,
            rivalryDelta: 2,
            gradeDelta: 2,
            statDelta: { kecerdasan: 3 },
            logText: (n) => `Lomba mewarnai seru bersama ${n}. Hasil gambarmu dipajang di dinding!`,
          },
          {
            id: 'puji',
            label: 'Puji',
            sub: 'Akrab',
            tone: 'good',
            relationDelta: 12,
            rivalryDelta: -6,
            statDelta: { karisma: 2, jaringan: 1 },
            logText: (n) => `Memuji hasil karya ${n} dan jadi makin akrab di PAUD.`,
          },
          {
            id: 'tanding',
            label: 'Lomba',
            sub: 'Nilai+',
            tone: 'risk',
            relationDelta: -4,
            rivalryDelta: 10,
            gradeDelta: 3,
            statDelta: { kecerdasan: 2, popularitas: 2 },
            logText: (n) => `Berlomba hafalan angka dengan ${n} dan tampil percaya diri.`,
          },
        ],
      },
    ];
  }

  if (stage === 'SD') {
    return [
      {
        id: 'sd_nadia',
        name: 'Nadia Putri',
        gender: 'female',
        role: 'rival_belajar',
        roleLabel: 'Rival Belajar (Juara 1)',
        schoolTag: 'SD',
        defaultRelation: 48,
        defaultRivalry: 56,
        actions: [
          {
            id: 'belajar_bareng',
            label: 'Belajar',
            sub: 'Nilai+',
            tone: 'good',
            relationDelta: 8,
            rivalryDelta: -4,
            gradeDelta: 3,
            statDelta: { kecerdasan: 3, jaringan: 1 },
            logText: (n) => `Belajar bareng mengerjakan PR matematika dengan ${n}.`,
          },
          {
            id: 'adu_nilai',
            label: 'Adu Nilai',
            sub: 'Cerdas+',
            tone: 'neutral',
            relationDelta: -4,
            rivalryDelta: 10,
            gradeDelta: 4,
            statDelta: { kecerdasan: 4, popularitas: 2 },
            logText: (n) => `Bersaing ketat nilai ulangan melawan ${n} di kelas SD!`,
          },
          {
            id: 'bantu_pr',
            label: 'Bantu PR',
            sub: 'Hub+',
            tone: 'good',
            relationDelta: 12,
            rivalryDelta: -10,
            statDelta: { integritas: 2, karisma: 2 },
            logText: (n) => `Saling membantu menyiapkan tugas kelompok bersama ${n}.`,
          },
        ],
      },
      {
        id: 'sd_bima',
        name: 'Bima Saputra',
        gender: 'male',
        role: 'teman_kelas',
        roleLabel: 'Ketua Kelas',
        schoolTag: 'SD',
        defaultRelation: 58,
        defaultRivalry: 24,
        actions: [
          {
            id: 'ngobrol',
            label: 'Ngobrol',
            sub: 'Akrab',
            tone: 'good',
            relationDelta: 10,
            rivalryDelta: -4,
            statDelta: { karisma: 2, jaringan: 2 },
            logText: (n) => `Jajan bareng di kantin dan mengobrol seru dengan ${n}.`,
          },
          {
            id: 'dukung',
            label: 'Dukung',
            sub: 'Pop+',
            tone: 'good',
            relationDelta: 12,
            rivalryDelta: -6,
            statDelta: { popularitas: 3, jaringan: 2 },
            logText: (n) => `Membantu ${n} memimpin upacara dan piket kelas.`,
          },
          {
            id: 'saingi',
            label: 'Saingi',
            sub: 'Lider+',
            tone: 'neutral',
            relationDelta: -6,
            rivalryDelta: 12,
            statDelta: { karisma: 3, popularitas: 2 },
            logText: (n) => `Mencalonkan diri bersaing dengan ${n} jadi ketua kelas!`,
          },
        ],
      },
      {
        id: 'sd_dimas',
        name: 'Dimas "Bento"',
        gender: 'male',
        role: 'musuh_tawuran',
        roleLabel: 'Musuh / Anak Nakal',
        schoolTag: 'SD',
        defaultRelation: 22,
        defaultRivalry: 74,
        actions: [
          {
            id: 'hadapi',
            label: 'Hadapi',
            sub: 'Berantem',
            tone: 'risk',
            relationDelta: -14,
            rivalryDelta: 14,
            statDelta: { kesehatan: -4, popularitas: 4, integritas: -4 },
            logText: (n) => `Berani menghadapi ${n} sepulang sekolah. Reputasimu naik, tapi badan pegal!`,
          },
          {
            id: 'damai',
            label: 'Damai',
            sub: 'Bijak',
            tone: 'good',
            relationDelta: 14,
            rivalryDelta: -16,
            statDelta: { karisma: 3, integritas: 2 },
            logText: (n) => `Mengajak ${n} berdamai di halaman sekolah. Ketegangan mereda.`,
          },
          {
            id: 'lapor',
            label: 'Lapor Guru',
            sub: 'Tertib',
            tone: 'neutral',
            relationDelta: -8,
            rivalryDelta: 4,
            statDelta: { integritas: 4, popularitas: -1 },
            logText: (n) => `Melaporkan kenakalan ${n} kepada wali kelas agar sekolah tetap aman.`,
          },
        ],
      },
    ];
  }

  const labelStage = stage;
  return [
    {
      id: `${stage.toLowerCase()}_intan`,
      name: stage === 'SMP' ? 'Intan Lestari' : 'Alya Maharani',
      gender: 'female',
      role: 'rival_belajar',
      roleLabel: 'Rival Belajar (Bintang Kelas)',
      schoolTag: labelStage,
      defaultRelation: 46,
      defaultRivalry: 66,
      actions: [
        {
          id: 'belajar_bareng',
          label: 'Belajar',
          sub: 'Nilai+',
          tone: 'good',
          relationDelta: 8,
          rivalryDelta: -4,
          gradeDelta: 3,
          statDelta: { kecerdasan: 4, jaringan: 1 },
          logText: (n) => `Diskusi soal ujian & olimpiade bareng ${n} di perpustakaan ${labelStage}.`,
        },
        {
          id: 'adu_nilai',
          label: 'Adu Nilai',
          sub: 'Juara!',
          tone: 'neutral',
          relationDelta: -4,
          rivalryDelta: 12,
          gradeDelta: 5,
          statDelta: { kecerdasan: 5, popularitas: 2 },
          logText: (n) => `Duel skor ujian sengit melawan ${n} untuk posisi juara umum ${labelStage}!`,
        },
        {
          id: 'bantu',
          label: 'Kolaborasi',
          sub: 'Hub+',
          tone: 'good',
          relationDelta: 12,
          rivalryDelta: -8,
          gradeDelta: 2,
          statDelta: { karisma: 2, jaringan: 3 },
          logText: (n) => `Membentuk tim lomba karya ilmiah bareng ${n}.`,
        },
      ],
    },
    {
      id: `${stage.toLowerCase()}_rizky`,
      name: stage === 'SMP' ? 'Rizky Pratama' : 'Farel Nugroho',
      gender: 'male',
      role: 'teman_kelas',
      roleLabel: stage === 'SMP' ? 'Saingan OSIS' : 'Ketua OSIS / Rival Debat',
      schoolTag: labelStage,
      defaultRelation: 52,
      defaultRivalry: 54,
      actions: [
        {
          id: 'ngobrol',
          label: 'Ngobrol',
          sub: 'Jaringan+',
          tone: 'good',
          relationDelta: 10,
          rivalryDelta: -4,
          statDelta: { jaringan: 3, karisma: 2 },
          logText: (n) => `Bahas rencana kegiatan siswa bersama ${n} di kantin ${labelStage}.`,
        },
        {
          id: 'dukung',
          label: 'Dukung',
          sub: 'Pop+',
          tone: 'good',
          relationDelta: 14,
          rivalryDelta: -10,
          statDelta: { popularitas: 3, jaringan: 3 },
          logText: (n) => `Mendukung program OSIS ${n} dan dapat banyak teman baru.`,
        },
        {
          id: 'debat',
          label: 'Debat',
          sub: 'Karisma+',
          tone: 'neutral',
          relationDelta: -6,
          rivalryDelta: 12,
          statDelta: { karisma: 4, popularitas: 3 },
          logText: (n) => `Debat seru dengan ${n} di forum siswa ${labelStage}. Semua tepuk tangan!`,
        },
      ],
    },
    {
      id: `${stage.toLowerCase()}_bagas`,
      name: stage === 'SMP' ? 'Bagas "Kobra"' : 'Rangga "Bajak"',
      gender: 'male',
      role: 'musuh_tawuran',
      roleLabel: stage === 'SMP' ? 'Musuh Sekolah / Jagoan' : 'Musuh Tawuran / Geng',
      schoolTag: labelStage,
      defaultRelation: 18,
      defaultRivalry: 82,
      actions: [
        {
          id: 'tawuran',
          label: stage === 'SMP' ? 'Hadapi' : 'Tawuran',
          sub: 'Risiko!',
          tone: 'risk',
          relationDelta: -16,
          rivalryDelta: 16,
          gradeDelta: -3,
          statDelta: { kesehatan: -6, popularitas: 5, integritas: -6 },
          logText: (n) =>
            stage === 'SMP'
              ? `Bersitegang hebat menghadapi geng ${n} sepulang ${labelStage}. Badan memar!`
              : `Terlibat bentrok tawuran melawan kubu ${n}! Nama makin dikenal, tapi BK mulai mengawasi.`,
        },
        {
          id: 'damai',
          label: 'Ajak Damai',
          sub: 'Karisma+',
          tone: 'good',
          relationDelta: 16,
          rivalryDelta: -18,
          statDelta: { karisma: 4, integritas: 3, popularitas: 2 },
          logText: (n) => `Menengahi konflik dengan ${n} dan menyepakati perdamaian antar-kelas.`,
        },
        {
          id: 'lapor_bk',
          label: 'Lapor BK',
          sub: 'Integritas+',
          tone: 'neutral',
          relationDelta: -10,
          rivalryDelta: 6,
          gradeDelta: 1,
          statDelta: { integritas: 5, kesehatan: 1, popularitas: -2 },
          logText: (n) => `Melaporkan ancaman tawuran dari ${n} ke guru BK untuk menjaga keselamatan sekolah.`,
        },
      ],
    },
  ];
}

function clampStat(v: number): number {
  return Math.max(0, Math.min(100, Math.round(v)));
}

function getCampusRivals(): SchoolRivalDef[] {
  return [
    {
      id: 'campus_dinda',
      name: 'Dinda Kusuma',
      gender: 'female',
      role: 'rival_belajar',
      roleLabel: 'Mahasiswa Berprestasi (Rival IPK)',
      schoolTag: 'Kampus',
      defaultRelation: 50,
      defaultRivalry: 60,
      actions: [
        {
          id: 'diskusi',
          label: 'Diskusi',
          sub: 'Cerdas+',
          tone: 'good',
          relationDelta: 10,
          rivalryDelta: -4,
          gradeDelta: 2,
          statDelta: { kecerdasan: 3, jaringan: 2 },
          logText: (n) => `Berdiskusi materi kuliah dan riset bersama ${n} di perpustakaan.`,
        },
        {
          id: 'adu_ipk',
          label: 'Saingi',
          sub: 'IPK+',
          tone: 'neutral',
          relationDelta: -6,
          rivalryDelta: 12,
          gradeDelta: 3,
          statDelta: { kecerdasan: 4, popularitas: 1 },
          logText: (n) => `Bersaing ketat mengejar nilai tertinggi melawan ${n}.`,
        },
        {
          id: 'kolaborasi',
          label: 'Tim Lomba',
          sub: 'Jaringan+',
          tone: 'good',
          relationDelta: 14,
          rivalryDelta: -10,
          statDelta: { karisma: 2, jaringan: 3 },
          logText: (n) => `Membentuk tim proyek & lomba kampus bersama ${n}.`,
        },
      ],
    },
    {
      id: 'campus_raka',
      name: 'Raka Wijaya',
      gender: 'male',
      role: 'teman_kelas',
      roleLabel: 'Aktivis Kampus / Organisasi',
      schoolTag: 'Kampus',
      defaultRelation: 54,
      defaultRivalry: 48,
      actions: [
        {
          id: 'nongkrong',
          label: 'Ngobrol',
          sub: 'Hub+',
          tone: 'good',
          relationDelta: 12,
          rivalryDelta: -6,
          statDelta: { jaringan: 3, karisma: 2 },
          logText: (n) => `Berbagi ide kegiatan mahasiswa bersama ${n} di kantin kampus.`,
        },
        {
          id: 'forum',
          label: 'Forum',
          sub: 'Karisma+',
          tone: 'neutral',
          relationDelta: -4,
          rivalryDelta: 10,
          statDelta: { karisma: 3, popularitas: 2 },
          logText: (n) => `Beradu argumen konstruktif dengan ${n} dalam diskusi terbuka kampus.`,
        },
        {
          id: 'bakti',
          label: 'Bakti Sosial',
          sub: 'Integritas+',
          tone: 'good',
          relationDelta: 14,
          rivalryDelta: -8,
          statDelta: { integritas: 3, popularitas: 2 },
          logText: (n) => `Menggelar kegiatan bakti sosial bersama ${n}.`,
        },
      ],
    },
  ];
}

function getCareerRivals(inHankam: boolean): SchoolRivalDef[] {
  return [
    {
      id: 'work_hendra',
      name: 'Hendra Gunawan',
      gender: 'male',
      role: 'rival_belajar',
      roleLabel: inHankam ? 'Perwira Rekan / Saingan Pangkat' : 'Rekan Senior / Saingan Promosi',
      schoolTag: inHankam ? 'Hankam' : 'Karier',
      defaultRelation: 48,
      defaultRivalry: 62,
      actions: [
        {
          id: 'sinergi',
          label: 'Kerja Sama',
          sub: 'Jaringan+',
          tone: 'good',
          relationDelta: 10,
          rivalryDelta: -6,
          statDelta: { jaringan: 3, integritas: 1 },
          logText: (n) => `Menyelesaikan tugas berat bersama ${n}.`,
        },
        {
          id: 'unjuk_hasil',
          label: 'Saingi',
          sub: 'Cerdas+',
          tone: 'neutral',
          relationDelta: -6,
          rivalryDelta: 12,
          statDelta: { kecerdasan: 3, popularitas: 2 },
          logText: (n) => `Menunjukkan kinerja lebih unggul dibanding ${n}.`,
        },
        {
          id: 'mentoring',
          label: 'Tukar Ilmu',
          sub: 'Karisma+',
          tone: 'good',
          relationDelta: 12,
          rivalryDelta: -8,
          statDelta: { karisma: 2, kecerdasan: 2 },
          logText: (n) => `Berdiskusi strategi karier dan pengalaman lapangan bersama ${n}.`,
        },
      ],
    },
    {
      id: 'work_sari',
      name: 'Sari Wulandari',
      gender: 'female',
      role: 'teman_kelas',
      roleLabel: 'Profesional / Saingan Proyek',
      schoolTag: 'Karier',
      defaultRelation: 52,
      defaultRivalry: 46,
      actions: [
        {
          id: 'kopi',
          label: 'Silaturahmi',
          sub: 'Hub+',
          tone: 'good',
          relationDelta: 12,
          rivalryDelta: -6,
          statDelta: { jaringan: 3, karisma: 2 },
          logText: (n) => `Mempererat relasi profesional bersama ${n}.`,
        },
        {
          id: 'tender',
          label: 'Adu Proyek',
          sub: 'Pop+',
          tone: 'neutral',
          relationDelta: -4,
          rivalryDelta: 10,
          statDelta: { popularitas: 2, kecerdasan: 2 },
          logText: (n) => `Bersaing mempresentasikan ide proyek melawan ${n}.`,
        },
        {
          id: 'komunitas',
          label: 'Komunitas',
          sub: 'Integritas+',
          tone: 'good',
          relationDelta: 10,
          rivalryDelta: -6,
          statDelta: { integritas: 2, jaringan: 2 },
          logText: (n) => `Terlibat kegiatan komunitas profesi bersama ${n}.`,
        },
      ],
    },
  ];
}

/**
 * Stage-aware Rival & Teman card placed neatly under Statistik Utama:
 * - Age 0–2 (Bayi): Teman sebaya preview
 * - PAUD / SD / SMP / SMA: Teman Kelas, Rival Belajar & Musuh Tawuran
 * - Dewasa belum masuk politik: Rival Kampus atau Rekan/Saingan Karier (tanpa tokoh politik)
 * - Masuk politik (partai / jabatan politik / menteri): Rival & Pimpinan Politik nasional
 */
export function RivalsSection({ game, onUpdate, onSound, onNotice, inline = false }: RivalsSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [modalFeedback, setModalFeedback] = useState<{ text: string; isError?: boolean } | null>(null);
  const meta = ensureWorldMeta(game);
  const presMeta = ensurePresidencyMeta(game);
  const rivalQuota = meta.rivalActionsQuota ?? 3;
  const rivalLeft = meta.rivalActionsLeft ?? rivalQuota;

  const showModalFeedback = (text: string, isError = false) => {
    setModalFeedback({ text, isError });
    onNotice?.(text);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalFeedback(null);
  };

  const renderRivalQuotaBar = () => (
    <div className="flex items-center gap-2 shrink-0">
      <div
        className="flex items-center gap-1"
        aria-label={`Interaksi rival tersisa ${rivalLeft} dari ${rivalQuota} kali tahun ini`}
      >
        {Array.from({ length: rivalQuota }, (_, idx) => {
          const active = idx < rivalLeft;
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
      <span className="text-[11px] font-medium text-[#4A3525] dark:text-[#E3DAF0] tabular-nums whitespace-nowrap">
        {rivalLeft > 0
          ? `Tersisa ${rivalLeft}/${rivalQuota} kali tahun ini`
          : 'Kuota habis — lanjut tahun depan'}
      </span>
    </div>
  );

  const eduLevel = game.education.currentLevel;
  const graduatedSMA =
    eduLevel === 'Universitas' ||
    eduLevel === 'S2' ||
    eduLevel === 'S3' ||
    eduLevel === 'selesai';

  const inPolitics =
    game.career.politicalLevel >= 1 ||
    Boolean(game.career.partyId) ||
    Boolean(game.career.ministerialTitle);
  const inCollege =
    eduLevel === 'Universitas' || eduLevel === 'S2' || eduLevel === 'S3';
  const inHankam = Boolean(
    game.career.bureaucracyTrack &&
      (game.career.bureaucracyTrack.startsWith('tni_') ||
        game.career.bureaucracyTrack.startsWith('polri_') ||
        game.career.bureaucracyTrack === 'bin'),
  );

  const isBaby = game.age <= 2;
  const schoolStage: 'PAUD' | 'SD' | 'SMP' | 'SMA' | null = isBaby
    ? null
    : eduLevel === 'PAUD' || (game.age >= 3 && game.age <= 5 && eduLevel === 'prasekolah')
      ? 'PAUD'
      : eduLevel === 'SD' || (game.age >= 6 && game.age <= 12 && eduLevel === 'prasekolah')
        ? 'SD'
        : eduLevel === 'SMP' || (game.age >= 13 && game.age <= 15 && !graduatedSMA && eduLevel !== 'SMA')
          ? 'SMP'
          : eduLevel === 'SMA' || (game.age >= 16 && game.age <= 17 && !graduatedSMA)
            ? 'SMA'
            : null;

  // Baby stage (0–2 thn)
  if (isBaby) {
    if (inline) {
      return (
        <section className="space-y-1.5" aria-label="Teman Sebaya">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
            <h3 className="text-sm font-extrabold">Teman &amp; Rival</h3>
          </div>
          <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2] leading-relaxed">
            Teman main, rival belajar, dan saingan sekolah akan muncul saat kamu masuk PAUD, SD, SMP, dan SMA. Rival politik baru terbuka di usia 18+ setelah lulus SMA.
          </p>
        </section>
      );
    }
    return (
      <section className="px-card p-3.5 sm:p-4 space-y-2" aria-label="Teman Sebaya">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
          <h3 className="font-pixel text-xs sm:text-sm font-bold">Teman &amp; Rival</h3>
        </div>
        <p className="text-xs text-[#5A4331] dark:text-[#D2C7E2] leading-relaxed">
          Teman main, rival belajar, dan saingan sekolah akan muncul saat kamu masuk PAUD, SD, SMP, dan SMA. Rival politik baru terbuka di usia 18+ setelah lulus SMA.
        </p>
      </section>
    );
  }

  // SCHOOL STAGE: Teman Kelas, Rival Belajar & Musuh Tawuran
  if (schoolStage) {
    const schoolRivals = getSchoolRivalsForStage(schoolStage);
    const savedMap = meta.schoolRivals ?? {};
    const stageAge = schoolStage === 'PAUD' ? 4 : schoolStage === 'SD' ? 10 : schoolStage === 'SMP' ? 14 : 17;
    const stageEduLevel: SchoolLevel = schoolStage;

    const getSchoolState = (r: SchoolRivalDef) => {
      const saved = savedMap[r.id];
      return {
        relation: saved?.relation ?? r.defaultRelation,
        rivalry: saved?.rivalry ?? r.defaultRivalry,
        lastYear: saved?.lastYear,
        memory: saved?.memory,
      };
    };

    const handleSchoolAction = (r: SchoolRivalDef, act: SchoolActionDef) => {
      if (rivalLeft <= 0) {
        showModalFeedback(`Interaksi rival tahun ini sudah habis (0/${rivalQuota}). Lanjut +1 thn dulu.`, true);
        onSound?.('warn');
        return;
      }
      const cur = getSchoolState(r);
      if (cur.lastYear === game.year) {
        showModalFeedback(`Sudah berinteraksi dengan ${r.name} tahun ini. Lanjut +1 thn dulu.`, true);
        onSound?.('warn');
        return;
      }

      const nextStats: Stats = applyStatDelta(game.stats, act.statDelta);

      const nextGrade = clampStat(game.education.grade + (act.gradeDelta ?? 0));
      const nextRivalLeft = Math.max(0, rivalLeft - 1);
      const baseLogMsg = act.logText(r.name);
      const logMsg = `${baseLogMsg} (sisa ${nextRivalLeft}/${rivalQuota} kali tahun ini)`;
      const nextSchoolMap = {
        ...savedMap,
        [r.id]: {
          relation: clampStat(cur.relation + act.relationDelta),
          rivalry: clampStat(cur.rivalry + act.rivalryDelta),
          lastYear: game.year,
          memory: baseLogMsg,
        },
      };

      const nextGame: GameState = {
        ...game,
        stats: nextStats,
        education: {
          ...game.education,
          grade: nextGrade,
        },
        worldMeta: {
          ...meta,
          rivalActionsQuota: rivalQuota,
          rivalActionsLeft: nextRivalLeft,
          schoolRivals: nextSchoolMap,
        },
        log: [
          ...game.log,
          {
            year: game.year,
            age: game.age,
            text: logMsg,
            type: (act.tone === 'risk' ? 'warn' : act.tone === 'good' ? 'good' : 'info') as 'warn' | 'good' | 'info',
          },
        ].slice(-80),
      };

      onUpdate(nextGame, logMsg);
      setModalFeedback({ text: logMsg, isError: act.tone === 'risk' });
      onSound?.(act.tone === 'risk' ? 'warn' : 'good');
    };

    const topRival = schoolRivals[0];
    const topState = getSchoolState(topRival);

    const roleIcon = (role: SchoolRivalRole) => {
      if (role === 'rival_belajar') return <BookOpen className="w-3.5 h-3.5 text-[#255D88] dark:text-[#8AC8FA] shrink-0" />;
      if (role === 'musuh_tawuran') return <Swords className="w-3.5 h-3.5 text-[#B83224] dark:text-[#FF7866] shrink-0" />;
      return <Handshake className="w-3.5 h-3.5 text-[#2F7536] dark:text-[#7BE082] shrink-0" />;
    };

    const schoolBody = (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EFE2C5] dark:border-[#362E44]">
          <span className="text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0]">
            Batas interaksi rival per tahun
          </span>
          {renderRivalQuotaBar()}
        </div>

        {rivalLeft <= 0 && (
          <div className="rounded-lg bg-[#FCE4DF] dark:bg-[#3A2226] border border-[#B83224]/60 px-3 py-2 text-xs font-bold text-[#8F2418] dark:text-[#FF9E8E]">
            Interaksi rival tahun ini sudah habis (0/{rivalQuota}). Tekan +1 thn untuk mengisi ulang.
          </div>
        )}

        {modalFeedback && (
          <div
            className={`rounded-lg px-3 py-2 text-xs font-bold border ${
              modalFeedback.isError
                ? 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224]/60 text-[#8F2418] dark:text-[#FF9E8E]'
                : 'bg-[#DCF2DC] dark:bg-[#1E3524] border-[#4B9A52]/70 text-[#225C29] dark:text-[#8BE092]'
            }`}
          >
            {modalFeedback.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
          {schoolRivals.map((riv) => {
            const st = getSchoolState(riv);
            const doneThisYear = st.lastYear === game.year;
            return (
              <div key={riv.id} className="px-bento-tile p-3 space-y-2.5 min-w-0">
                <div className="flex items-start gap-2.5">
                  <div className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-14 h-14 overflow-hidden flex items-center justify-center shrink-0">
                    <PixelAvatarSprite
                      variant="bust"
                      gender={riv.gender}
                      age={stageAge}
                      schoolLevel={stageEduLevel}
                      avatar={pickCharacterAvatarConfig(`school:${riv.id}`, riv.gender, 'school_rival', stageAge)}
                      seed={`school:${riv.id}`}
                      size={56}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      {roleIcon(riv.role)}
                      <span className="text-xs sm:text-sm font-extrabold leading-snug truncate">
                        {riv.name}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] font-semibold">
                      {riv.roleLabel}
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-1.5">
                      <StatBar label="Hubungan" value={st.relation} max={100} tone="forest" />
                      <StatBar
                        label={riv.role === 'musuh_tawuran' ? 'Permusuhan' : 'Rivalitas'}
                        value={st.rivalry}
                        max={100}
                        tone={riv.role === 'musuh_tawuran' ? 'crimson' : 'slate'}
                      />
                    </div>
                  </div>
                </div>

                {st.memory && (
                  <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] bg-[#FFFDF7]/80 dark:bg-[#272133]/80 border border-[#3E2C1E]/15 dark:border-white/10 rounded-lg px-2.5 py-1.5">
                    <em>{st.memory}</em>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-1.5">
                  {riv.actions.map((act) => {
                    const quotaDepleted = rivalLeft <= 0;
                    return (
                      <button
                        key={act.id}
                        type="button"
                        disabled={doneThisYear || quotaDepleted}
                        onClick={() => handleSchoolAction(riv, act)}
                        className={`px-btn px-1.5 py-1.5 text-[11px] font-bold min-h-[42px] flex flex-col items-center justify-center leading-tight cursor-pointer disabled:opacity-50 ${
                          act.tone === 'risk'
                            ? 'bg-[#B83224] text-white'
                            : act.tone === 'good'
                              ? 'bg-[#E6F4E8] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#A9E8AE]'
                              : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                        }`}
                      >
                        <span>{act.label}</span>
                        <span className="text-[10px] opacity-85">
                          {doneThisYear ? 'Selesai' : quotaDepleted ? 'Kuota Habis' : act.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-[#FFF3CF]/70 dark:bg-[#3A2E1B]/55 border border-[#E5A93B]/45 px-3 py-2 text-[11px] text-[#5E3C06] dark:text-[#FFD06B]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Daftar <strong>Rival &amp; Pimpinan Politik</strong> nasional akan terbuka otomatis setelah kamu berusia 18+ / lulus SMA dan mulai meniti karier.
          </span>
        </div>
      </div>
    );

    if (inline) {
      return (
        <section className="space-y-3" aria-label={`Teman dan Rival ${schoolStage}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
                Rival Sekolah · {schoolStage} ({schoolRivals.length})
              </h3>
              <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
                {schoolStage === 'PAUD'
                  ? 'Ajak teman bermain, berbagi, atau berlomba seru di masa PAUD.'
                  : 'Hadapi rival belajar, bangun pengaruh di sekolah, atau selesaikan konflik.'}
              </p>
            </div>
          </div>
          {schoolBody}
        </section>
      );
    }

    return (
      <>
        <section className="px-card p-3.5 sm:p-4 space-y-2.5" aria-label={`Teman dan Rival ${schoolStage}`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Users className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
              <h3 className="font-pixel text-xs sm:text-sm font-bold truncate">
                Rival Sekolah · {schoolStage} ({schoolRivals.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setModalOpen(true);
                onSound?.('click');
              }}
              className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center gap-1 min-h-[34px] whitespace-nowrap cursor-pointer shrink-0"
            >
              <span>Temui</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setModalOpen(true);
              onSound?.('click');
            }}
            className="w-full px-bento-tile p-2.5 flex items-center justify-between gap-3 text-left hover:border-[#C43E2F]/50 dark:hover:border-[#FFD06B]/50 transition-colors cursor-pointer"
          >
            <div className="flex items-center -space-x-2 shrink-0">
              {schoolRivals.map((riv) => (
                <div
                  key={riv.id}
                  className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#FFFDF7] dark:border-[#1E1929] rounded-full w-9 h-9 overflow-hidden flex items-center justify-center shrink-0"
                >
                  <PixelAvatarSprite
                    variant="bust"
                    gender={riv.gender}
                    age={stageAge}
                    schoolLevel={stageEduLevel}
                    avatar={pickCharacterAvatarConfig(`school:${riv.id}`, riv.gender, 'school_rival', stageAge)}
                    seed={`school:${riv.id}`}
                    size={36}
                    className="w-full h-full"
                  />
                </div>
              ))}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold truncate">
                {topRival.name} · {schoolStage === 'PAUD' ? 'Teman Main' : 'Rival Belajar'}
              </div>
              <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] px-num truncate">
                {schoolStage === 'PAUD'
                  ? `Akrab ${topState.relation} · Lomba ${topState.rivalry} · Sisa ${rivalLeft}/${rivalQuota}`
                  : `Saingan ${topState.rivalry}% · Hub. ${topState.relation} · Sisa ${rivalLeft}/${rivalQuota}`}
              </div>
            </div>
          </button>
        </section>

        <DockSheet
          open={modalOpen}
          ariaLabel={`Teman dan Rival ${schoolStage}`}
          onClose={closeModal}
          maxWidthClass="sm:max-w-2xl"
          zIndexClass="z-[48]"
        >
              <div className="flex items-start justify-between gap-3 p-3.5 sm:p-4 border-b-2 border-[#EFE2C5] dark:border-[#362E44] bg-[#F7EED7] dark:bg-[#1E1929]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
                    <h3 className="text-sm sm:text-base font-extrabold leading-tight truncate">
                      Teman &amp; Rival {schoolStage}
                    </h3>
                  </div>
                  <p className="text-[11px] sm:text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5 leading-snug">
                    {schoolStage === 'PAUD'
                      ? 'Ajak teman bermain, berbagi, atau berlomba seru di masa PAUD.'
                      : 'Hadapi rival belajar, bangun pengaruh di sekolah, atau selesaikan konflik dengan musuh tawuran.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-btn p-1.5 bg-[#FFFBF0] dark:bg-[#352C44] min-h-[34px] min-w-[34px] flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Tutup Rival Sekolah"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 sm:p-4 overflow-y-auto space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EFE2C5] dark:border-[#362E44]">
                  <span className="text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0]">
                    Batas interaksi rival per tahun
                  </span>
                  {renderRivalQuotaBar()}
                </div>

                {rivalLeft <= 0 && (
                  <div className="rounded-lg bg-[#FCE4DF] dark:bg-[#3A2226] border border-[#B83224]/60 px-3 py-2 text-xs font-bold text-[#8F2418] dark:text-[#FF9E8E]">
                    Interaksi rival tahun ini sudah habis (0/{rivalQuota}). Tekan +1 thn untuk mengisi ulang.
                  </div>
                )}

                {modalFeedback && (
                  <div
                    className={`rounded-lg px-3 py-2 text-xs font-bold border ${
                      modalFeedback.isError
                        ? 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224]/60 text-[#8F2418] dark:text-[#FF9E8E]'
                        : 'bg-[#DCF2DC] dark:bg-[#1E3524] border-[#4B9A52]/70 text-[#225C29] dark:text-[#8BE092]'
                    }`}
                  >
                    {modalFeedback.text}
                  </div>
                )}

                {schoolRivals.map((riv) => {
                  const st = getSchoolState(riv);
                  const doneThisYear = st.lastYear === game.year;
                  return (
                    <div
                      key={riv.id}
                      className="px-bento-tile p-3 space-y-2.5 min-w-0"
                    >
                      <div className="flex items-start gap-2.5">
                        <div className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-14 h-14 overflow-hidden flex items-center justify-center shrink-0">
                          <PixelAvatarSprite
                            variant="bust"
                            gender={riv.gender}
                            age={stageAge}
                            schoolLevel={stageEduLevel}
                            avatar={pickCharacterAvatarConfig(`school:${riv.id}`, riv.gender, 'school_rival', stageAge)}
                            seed={`school:${riv.id}`}
                            size={56}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            {roleIcon(riv.role)}
                            <span className="text-xs sm:text-sm font-extrabold leading-snug truncate">
                              {riv.name}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] font-semibold">
                            {riv.roleLabel}
                          </div>
                          <div className="grid grid-cols-2 gap-2 mt-1.5">
                            <StatBar label="Hubungan" value={st.relation} max={100} tone="forest" />
                            <StatBar
                              label={riv.role === 'musuh_tawuran' ? 'Permusuhan' : 'Rivalitas'}
                              value={st.rivalry}
                              max={100}
                              tone={riv.role === 'musuh_tawuran' ? 'crimson' : 'slate'}
                            />
                          </div>
                        </div>
                      </div>

                      {st.memory && (
                        <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] bg-[#FFFDF7]/80 dark:bg-[#272133]/80 border border-[#3E2C1E]/15 dark:border-white/10 rounded-lg px-2.5 py-1.5">
                          <em>{st.memory}</em>
                        </div>
                      )}

                      <div className="grid grid-cols-3 gap-1.5">
                        {riv.actions.map((act) => {
                          const quotaDepleted = rivalLeft <= 0;
                          return (
                            <button
                              key={act.id}
                              type="button"
                              disabled={doneThisYear || quotaDepleted}
                              onClick={() => handleSchoolAction(riv, act)}
                              className={`px-btn px-1.5 py-1.5 text-[11px] font-bold min-h-[42px] flex flex-col items-center justify-center leading-tight cursor-pointer disabled:opacity-50 ${
                                act.tone === 'risk'
                                  ? 'bg-[#B83224] text-white'
                                  : act.tone === 'good'
                                    ? 'bg-[#E6F4E8] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#A9E8AE]'
                                    : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                              }`}
                            >
                              <span>{act.label}</span>
                              <span className="text-[10px] opacity-85">
                                {doneThisYear ? 'Selesai' : quotaDepleted ? 'Kuota Habis' : act.sub}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                <div className="flex items-start gap-2 rounded-xl bg-[#FFF3CF]/70 dark:bg-[#3A2E1B]/55 border border-[#E5A93B]/45 px-3 py-2 text-[11px] text-[#5E3C06] dark:text-[#FFD06B]">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Daftar <strong>Rival &amp; Pimpinan Politik</strong> nasional akan terbuka otomatis setelah kamu berusia 18+ / lulus SMA dan mulai meniti karier.
                  </span>
                </div>
              </div>
        </DockSheet>
      </>
    );
  }

  // NON-POLITICAL ADULT STAGE (Universitas / Kerja / Hankam / belum masuk partai): show campus/career rivals only
  if (!inPolitics) {
    const nonPolLabel = inCollege ? 'Kampus' : inHankam ? 'Hankam' : 'Karier';
    const nonPolRivals = inCollege ? getCampusRivals() : getCareerRivals(inHankam);
    const savedMap = meta.schoolRivals ?? {};
    const getState = (r: SchoolRivalDef) => {
      const saved = savedMap[r.id];
      return {
        relation: saved?.relation ?? r.defaultRelation,
        rivalry: saved?.rivalry ?? r.defaultRivalry,
        lastYear: saved?.lastYear,
        memory: saved?.memory,
      };
    };

    const handleNonPolAction = (r: SchoolRivalDef, act: SchoolActionDef) => {
      if (rivalLeft <= 0) {
        showModalFeedback(`Interaksi rival tahun ini sudah habis (0/${rivalQuota}). Lanjut +1 thn dulu.`, true);
        onSound?.('warn');
        return;
      }
      const cur = getState(r);
      if (cur.lastYear === game.year) {
        showModalFeedback(`Sudah berinteraksi dengan ${r.name} tahun ini. Lanjut +1 thn dulu.`, true);
        onSound?.('warn');
        return;
      }
      const nextStats = applyStatDelta(game.stats, act.statDelta);
      const nextGrade = clampStat(game.education.grade + (act.gradeDelta ?? 0));
      const nextRivalLeft = Math.max(0, rivalLeft - 1);
      const baseLogMsg = act.logText(r.name);
      const logMsg = `${baseLogMsg} (sisa ${nextRivalLeft}/${rivalQuota} kali tahun ini)`;
      const nextGame: GameState = {
        ...game,
        stats: nextStats,
        education: { ...game.education, grade: nextGrade },
        worldMeta: {
          ...meta,
          rivalActionsQuota: rivalQuota,
          rivalActionsLeft: nextRivalLeft,
          schoolRivals: {
            ...savedMap,
            [r.id]: {
              relation: clampStat(cur.relation + act.relationDelta),
              rivalry: clampStat(cur.rivalry + act.rivalryDelta),
              lastYear: game.year,
              memory: baseLogMsg,
            },
          },
        },
        log: [
          ...game.log,
          {
            year: game.year,
            age: game.age,
            text: logMsg,
            type: (act.tone === 'risk' ? 'warn' : act.tone === 'good' ? 'good' : 'info') as 'warn' | 'good' | 'info',
          },
        ].slice(-80),
      };
      onUpdate(nextGame, logMsg);
      setModalFeedback({ text: logMsg, isError: act.tone === 'risk' });
      onSound?.(act.tone === 'risk' ? 'warn' : 'good');
    };

    const topNonPol = nonPolRivals[0];
    const topNonPolSt = getState(topNonPol);

    const nonPolBody = (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EFE2C5] dark:border-[#362E44]">
          <span className="text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0]">
            Batas interaksi rival per tahun
          </span>
          {renderRivalQuotaBar()}
        </div>

        {modalFeedback && (
          <div
            className={`rounded-lg px-3 py-2 text-xs font-bold border ${
              modalFeedback.isError
                ? 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224]/60 text-[#8F2418] dark:text-[#FF9E8E]'
                : 'bg-[#DCF2DC] dark:bg-[#1E3524] border-[#4B9A52]/70 text-[#225C29] dark:text-[#8BE092]'
            }`}
          >
            {modalFeedback.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
          {nonPolRivals.map((riv, idx) => {
            const st = getState(riv);
            const doneThisYear = st.lastYear === game.year;
            const peerAge = inCollege
              ? Math.max(18, Math.min(28, game.age + [-1, 0, 1, 2][idx % 4]))
              : Math.max(22, Math.min(82, game.age + [-6, 0, 7, 16, 24][idx % 5]));
            return (
              <div key={riv.id} className="px-bento-tile p-3 space-y-2.5 min-w-0">
                <div className="flex items-start gap-2.5">
                  <div className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-14 h-14 overflow-hidden flex items-center justify-center shrink-0">
                    <PixelAvatarSprite
                      variant="bust"
                      gender={riv.gender}
                      age={peerAge}
                      avatar={pickCharacterAvatarConfig(`career:${riv.id}`, riv.gender, 'career_rival', peerAge)}
                      seed={`career:${riv.id}`}
                      size={56}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs sm:text-sm font-extrabold leading-snug truncate">
                      {riv.name}
                    </div>
                    <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] font-semibold">
                      {riv.roleLabel}
                    </div>
                    <div className="grid grid-cols-2 gap-2 mt-1.5">
                      <StatBar label="Hubungan" value={st.relation} max={100} tone="forest" />
                      <StatBar label="Persaingan" value={st.rivalry} max={100} tone="slate" />
                    </div>
                  </div>
                </div>
                {st.memory && (
                  <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] bg-[#FFFDF7]/80 dark:bg-[#272133]/80 border border-[#3E2C1E]/15 dark:border-white/10 rounded-lg px-2.5 py-1.5">
                    <em>{st.memory}</em>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-1.5">
                  {riv.actions.map((act) => {
                    const quotaDepleted = rivalLeft <= 0;
                    return (
                      <button
                        key={act.id}
                        type="button"
                        disabled={doneThisYear || quotaDepleted}
                        onClick={() => handleNonPolAction(riv, act)}
                        className={`px-btn px-1.5 py-1.5 text-[11px] font-bold min-h-[42px] flex flex-col items-center justify-center leading-tight cursor-pointer disabled:opacity-50 ${
                          act.tone === 'good'
                            ? 'bg-[#E6F4E8] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#A9E8AE]'
                            : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                        }`}
                      >
                        <span>{act.label}</span>
                        <span className="text-[10px] opacity-85">
                          {doneThisYear ? 'Selesai' : quotaDepleted ? 'Kuota Habis' : act.sub}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-[#FFF3CF]/70 dark:bg-[#3A2E1B]/55 border border-[#E5A93B]/45 px-3 py-2 text-[11px] text-[#5E3C06] dark:text-[#FFD06B]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Tokoh &amp; <strong>Rival Politik</strong> nasional hanya muncul setelah kamu bergabung ke partai atau mulai terjun ke dunia politik.
          </span>
        </div>
      </div>
    );

    if (inline) {
      return (
        <section className="space-y-3" aria-label={`Rekan dan Rival ${nonPolLabel}`}>
          <div>
            <h3 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
              Rekan &amp; Rival {nonPolLabel} ({nonPolRivals.length})
            </h3>
            <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
              Kamu belum terjun ke dunia politik — bangun relasi dan bersaing sehat di lingkungan {nonPolLabel.toLowerCase()}.
            </p>
          </div>
          {nonPolBody}
        </section>
      );
    }

    return (
      <>
        <section className="px-card p-3.5 sm:p-4 space-y-2.5" aria-label={`Rekan dan Rival ${nonPolLabel}`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Users className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
              <h3 className="font-pixel text-xs sm:text-sm font-bold truncate">
                Rival {nonPolLabel} ({nonPolRivals.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setModalOpen(true);
                onSound?.('click');
              }}
              className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center gap-1 min-h-[34px] whitespace-nowrap cursor-pointer shrink-0"
            >
              <span>Temui</span>
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => {
              setModalOpen(true);
              onSound?.('click');
            }}
            className="w-full px-bento-tile p-2.5 flex items-center justify-between gap-3 text-left hover:border-[#C43E2F]/50 dark:hover:border-[#FFD06B]/50 transition-colors cursor-pointer"
          >
            <div className="flex items-center -space-x-2 shrink-0">
              {nonPolRivals.map((riv, idx) => {
                const peerAge = inCollege
                  ? Math.max(18, Math.min(28, game.age + [-1, 0, 1, 2][idx % 4]))
                  : Math.max(22, Math.min(82, game.age + [-6, 0, 7, 16, 24][idx % 5]));
                return (
                <div
                  key={riv.id}
                  className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#FFFDF7] dark:border-[#1E1929] rounded-full w-9 h-9 overflow-hidden flex items-center justify-center shrink-0"
                >
                  <PixelAvatarSprite
                    variant="bust"
                    gender={riv.gender}
                    age={peerAge}
                    avatar={pickCharacterAvatarConfig(`career:${riv.id}`, riv.gender, 'career_rival', peerAge)}
                    seed={`career:${riv.id}`}
                    size={36}
                    className="w-full h-full"
                  />
                </div>
                );
              })}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-extrabold truncate">
                {topNonPol.name} · {inCollege ? 'Rival IPK' : 'Rekan Karier'}
              </div>
              <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] px-num truncate">
                Saingan {topNonPolSt.rivalry}% · Hub. {topNonPolSt.relation} · Sisa {rivalLeft}/${rivalQuota}
              </div>
            </div>
          </button>
        </section>

        <DockSheet
          open={modalOpen}
          ariaLabel={`Rekan dan Rival ${nonPolLabel}`}
          onClose={closeModal}
          maxWidthClass="sm:max-w-2xl"
          zIndexClass="z-[48]"
        >
              <div className="flex items-start justify-between gap-3 p-3.5 sm:p-4 border-b-2 border-[#EFE2C5] dark:border-[#362E44] bg-[#F7EED7] dark:bg-[#1E1929]">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
                    <h3 className="text-sm sm:text-base font-extrabold leading-tight truncate">
                      Rekan &amp; Rival {nonPolLabel}
                    </h3>
                  </div>
                  <p className="text-[11px] sm:text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5 leading-snug">
                    Kamu belum terjun ke dunia politik — bangun relasi dan bersaing sehat di lingkungan {nonPolLabel.toLowerCase()}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-btn p-1.5 bg-[#FFFBF0] dark:bg-[#352C44] min-h-[34px] min-w-[34px] flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label={`Tutup Rival ${nonPolLabel}`}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 sm:p-4 overflow-y-auto space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EFE2C5] dark:border-[#362E44]">
                  <span className="text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0]">
                    Batas interaksi rival per tahun
                  </span>
                  {renderRivalQuotaBar()}
                </div>

                {modalFeedback && (
                  <div
                    className={`rounded-lg px-3 py-2 text-xs font-bold border ${
                      modalFeedback.isError
                        ? 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224]/60 text-[#8F2418] dark:text-[#FF9E8E]'
                        : 'bg-[#DCF2DC] dark:bg-[#1E3524] border-[#4B9A52]/70 text-[#225C29] dark:text-[#8BE092]'
                    }`}
                  >
                    {modalFeedback.text}
                  </div>
                )}

                {nonPolRivals.map((riv, idx) => {
                  const st = getState(riv);
                  const doneThisYear = st.lastYear === game.year;
                  const peerAge = inCollege
                    ? Math.max(18, Math.min(28, game.age + [-1, 0, 1, 2][idx % 4]))
                    : Math.max(22, Math.min(82, game.age + [-6, 0, 7, 16, 24][idx % 5]));
                  return (
                    <div key={riv.id} className="px-bento-tile p-3 space-y-2.5 min-w-0">
                      <div className="flex items-start gap-2.5">
                        <div className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-14 h-14 overflow-hidden flex items-center justify-center shrink-0">
                          <PixelAvatarSprite
                            variant="bust"
                            gender={riv.gender}
                            age={peerAge}
                            avatar={pickCharacterAvatarConfig(`career:${riv.id}`, riv.gender, 'career_rival', peerAge)}
                            seed={`career:${riv.id}`}
                            size={56}
                            className="w-full h-full"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-xs sm:text-sm font-extrabold leading-snug truncate">
                            {riv.name}
                          </div>
                          <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] font-semibold">
                            {riv.roleLabel}
                          </div>
                          <div className="grid grid-cols-2 gap-2 mt-1.5">
                            <StatBar label="Hubungan" value={st.relation} max={100} tone="forest" />
                            <StatBar label="Persaingan" value={st.rivalry} max={100} tone="slate" />
                          </div>
                        </div>
                      </div>
                      {st.memory && (
                        <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] bg-[#FFFDF7]/80 dark:bg-[#272133]/80 border border-[#3E2C1E]/15 dark:border-white/10 rounded-lg px-2.5 py-1.5">
                          <em>{st.memory}</em>
                        </div>
                      )}
                      <div className="grid grid-cols-3 gap-1.5">
                        {riv.actions.map((act) => {
                          const quotaDepleted = rivalLeft <= 0;
                          return (
                            <button
                              key={act.id}
                              type="button"
                              disabled={doneThisYear || quotaDepleted}
                              onClick={() => handleNonPolAction(riv, act)}
                              className={`px-btn px-1.5 py-1.5 text-[11px] font-bold min-h-[42px] flex flex-col items-center justify-center leading-tight cursor-pointer disabled:opacity-50 ${
                                act.tone === 'good'
                                  ? 'bg-[#E6F4E8] dark:bg-[#1E3524] text-[#1E5623] dark:text-[#A9E8AE]'
                                  : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                              }`}
                            >
                              <span>{act.label}</span>
                              <span className="text-[10px] opacity-85">
                                {doneThisYear ? 'Selesai' : quotaDepleted ? 'Kuota Habis' : act.sub}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                <div className="flex items-start gap-2 rounded-xl bg-[#FFF3CF]/70 dark:bg-[#3A2E1B]/55 border border-[#E5A93B]/45 px-3 py-2 text-[11px] text-[#5E3C06] dark:text-[#FFD06B]">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    Tokoh &amp; <strong>Rival Politik</strong> nasional hanya muncul setelah kamu bergabung ke partai atau mulai terjun ke dunia politik.
                  </span>
                </div>
              </div>
        </DockSheet>
      </>
    );
  }

  // POLITICS STAGE (sudah masuk partai / jabatan politik / menteri): Real Political Rivals
  const sortedRivals = [...meta.rivals].sort((a, b) => b.electability - a.electability);
  const realIds = new Set(REAL_POLITICAL_RIVALS.map((r) => r.id));
  const hasOldFictionalRivals = meta.rivals.some((r) => !realIds.has(r.id));
  const topRival = sortedRivals[0];
  const previewRivals = sortedRivals.slice(0, 5);

  const getRivalAge = (name: string) =>
    getFigureDisplayAge(name, game.year, presMeta.politicians);

  const politicalRivalsList = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EFE2C5] dark:border-[#362E44]">
        <span className="text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0]">
          Kas Anda: <strong className="tabular-nums">Rp {Math.round(game.cash)} jt</strong> · Setiap pimpinan partai mengingat interaksi Anda.
        </span>
        <div className="flex items-center gap-2">
          {hasOldFictionalRivals && (
            <button
              type="button"
              onClick={() => {
                onUpdate(upgradeRivalsToReal(game), 'Daftar rival diperbarui ke tokoh politik nasional.');
                setModalFeedback({ text: 'Daftar rival diperbarui ke tokoh politik nasional.' });
                onSound?.('good');
              }}
              className="px-btn px-2.5 py-1 text-[11px] font-bold bg-[#FFF3CF] dark:bg-[#3A2E1B] inline-flex items-center gap-1 min-h-[32px] whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Muat Ulang</span>
            </button>
          )}
          {renderRivalQuotaBar()}
        </div>
      </div>

      {rivalLeft <= 0 && (
        <div className="rounded-lg bg-[#FCE4DF] dark:bg-[#3A2226] border border-[#B83224]/60 px-3 py-2 text-xs font-bold text-[#8F2418] dark:text-[#FF9E8E]">
          Interaksi rival tahun ini sudah habis (0/{rivalQuota}). Tekan +1 thn untuk mengisi ulang.
        </div>
      )}

      {modalFeedback && (
        <div
          className={`rounded-lg px-3 py-2 text-xs font-bold border ${
            modalFeedback.isError
              ? 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224]/60 text-[#8F2418] dark:text-[#FF9E8E]'
              : 'bg-[#DCF2DC] dark:bg-[#1E3524] border-[#4B9A52]/70 text-[#225C29] dark:text-[#8BE092]'
          }`}
        >
          {modalFeedback.text}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
        {sortedRivals.map((riv) => {
          const p = game.parties.find((pt) => pt.id === riv.partyId);
          const tpl = REAL_POLITICAL_RIVALS.find((t) => t.id === riv.id);
          const rivAge = getRivalAge(riv.name);

          return (
            <div
              key={riv.id}
              className="px-bento-tile p-3 flex flex-col justify-between gap-2.5 min-w-0"
            >
              <div className="flex items-start gap-2.5">
                <div className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-14 h-14 overflow-hidden flex items-center justify-center shrink-0">
                  <PixelAvatarSprite
                    variant="bust"
                    gender={riv.gender}
                    age={rivAge}
                    politicalLevel={tpl?.camp === 'Koalisi' ? 8 : 6}
                    suitColor={riv.suitColor}
                    avatar={pickCharacterAvatarConfig(`rival:${riv.name}`, riv.gender, 'rival', rivAge)}
                    seed={`rival:${riv.name}`}
                    size={56}
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs sm:text-sm font-extrabold leading-snug break-words">
                    {riv.name}
                  </div>
                  <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] px-num">
                    {p?.shortName ?? 'Independen'}
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-1.5">
                    <StatBar label="Elektabilitas" value={riv.electability} max={45} tone="slate" />
                    <StatBar
                      label="Hubungan"
                      value={riv.relation + 100}
                      max={200}
                      tone={riv.relation >= 0 ? 'forest' : 'crimson'}
                      displayValue={`${riv.relation > 0 ? '+' : ''}${riv.relation}`}
                    />
                  </div>
                </div>
              </div>

              {riv.memories.length > 0 && (
                <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] bg-[#FFFDF7]/80 dark:bg-[#272133]/80 border border-[#3E2C1E]/15 dark:border-white/10 rounded-lg px-2.5 py-1.5">
                  <em>{riv.memories[0]}</em>
                </div>
              )}

              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    ['temui', 'Temui', '15jt', 'Hubungan +15 · Jaringan +2'],
                    ['dukungan', 'Dukung', '25jt', 'Hubungan +28 · Jaringan +4'],
                    ['serang_isu', 'Debat', '20jt', 'Populer +2 · Elekt. rival -2'],
                  ] as const
                ).map(([act, lbl, cost, summary]) => {
                  const quotaDepleted = rivalLeft <= 0;
                  return (
                    <button
                      key={act}
                      type="button"
                      disabled={(game.age < 18 && !graduatedSMA) || quotaDepleted}
                      onClick={() => {
                        const res = interactWithRival(game, riv.id, act);
                        if (res.error) {
                          showModalFeedback(`${res.error} (Kas Anda: Rp ${Math.round(game.cash)} jt)`, true);
                          onSound?.('warn');
                        } else {
                          const nextLeft = Math.max(0, rivalLeft - 1);
                          const msg = `${lbl} ${riv.name}: ${summary} (sisa ${nextLeft}/${rivalQuota} kali tahun ini)`;
                          onUpdate(res.state, msg);
                          setModalFeedback({ text: msg });
                          onSound?.('good');
                        }
                      }}
                      className={`px-btn px-1.5 py-1.5 text-[11px] font-bold min-h-[42px] flex flex-col items-center justify-center leading-tight cursor-pointer disabled:opacity-50 ${
                        act === 'serang_isu'
                          ? 'bg-[#255D88] text-white'
                          : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                      }`}
                    >
                      <span>{lbl}</span>
                      <span className="text-[10px] opacity-80 px-num">
                        {quotaDepleted ? 'Kuota Habis' : cost}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  if (inline) {
    return (
      <section className="space-y-3" aria-label="Rival dan Pimpinan Politik">
        <div>
          <h3 className="text-sm font-extrabold text-[#1C130C] dark:text-white">
            Rival &amp; Pimpinan Politik ({sortedRivals.length})
          </h3>
          <p className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2]">
            Daftar lengkap pimpinan partai &amp; pesaing politik nasional.
          </p>
        </div>
        {politicalRivalsList}
      </section>
    );
  }

  return (
    <>
      <section className="px-card p-3.5 sm:p-4 space-y-2.5" aria-label="Rival dan Pimpinan Politik">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Users className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
            <h3 className="font-pixel text-xs sm:text-sm font-bold truncate">
              Rival Politik ({sortedRivals.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setModalOpen(true);
              onSound?.('click');
            }}
            className="px-btn px-2.5 py-1.5 text-[11px] font-bold bg-[#FFFBF0] dark:bg-[#2B2536] inline-flex items-center gap-1 min-h-[34px] whitespace-nowrap cursor-pointer shrink-0"
          >
            <span>Kelola</span>
            <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>

        {/* Clean compact preview row (avoids tall button clutter on Panggung) */}
        <button
          type="button"
          onClick={() => {
            setModalOpen(true);
            onSound?.('click');
          }}
          className="w-full px-bento-tile p-2.5 flex items-center justify-between gap-3 text-left hover:border-[#C43E2F]/50 dark:hover:border-[#FFD06B]/50 transition-colors cursor-pointer"
        >
          <div className="flex items-center -space-x-2 shrink-0">
            {previewRivals.map((riv) => {
              const tpl = REAL_POLITICAL_RIVALS.find((t) => t.id === riv.id);
              return (
                <div
                  key={riv.id}
                  className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#FFFDF7] dark:border-[#1E1929] rounded-full w-9 h-9 overflow-hidden flex items-center justify-center shrink-0"
                >
                  <PixelAvatarSprite
                    variant="bust"
                    gender={riv.gender}
                    age={getRivalAge(riv.name)}
                    politicalLevel={tpl?.camp === 'Koalisi' ? 8 : 6}
                    suitColor={riv.suitColor}
                    avatar={pickCharacterAvatarConfig(`rival:${riv.name}`, riv.gender, 'rival', getRivalAge(riv.name))}
                    seed={`rival:${riv.name}`}
                    size={36}
                    className="w-full h-full"
                  />
                </div>
              );
            })}
          </div>
          <div className="min-w-0 flex-1">
            {topRival ? (
              <>
                <div className="text-xs font-extrabold truncate">
                  Teratas: {topRival.name}
                </div>
                <div className="text-[11px] text-[#5A4331] dark:text-[#D2C7E2] px-num truncate">
                  Elektabilitas {topRival.electability}% · Hub. {topRival.relation > 0 ? `+${topRival.relation}` : topRival.relation} · Sisa {rivalLeft}/${rivalQuota}
                </div>
              </>
            ) : (
              <div className="text-xs text-[#5A4331] dark:text-[#D2C7E2]">
                Lihat daftar pimpinan &amp; rival politik.
              </div>
            )}
          </div>
        </button>
      </section>

      {/* Clean Responsive Modal for full Rival interactions */}
      <DockSheet
        open={modalOpen}
        ariaLabel="Rival dan Pimpinan Politik"
        onClose={closeModal}
        maxWidthClass="sm:max-w-3xl"
        zIndexClass="z-[48]"
      >
            <div className="flex items-start justify-between gap-3 p-3.5 sm:p-4 border-b-2 border-[#EFE2C5] dark:border-[#362E44] bg-[#F7EED7] dark:bg-[#1E1929]">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#B83224] dark:text-[#FFD06B] shrink-0" />
                  <h3 className="text-sm sm:text-base font-extrabold leading-tight truncate">
                    Rival &amp; Pimpinan Politik ({sortedRivals.length})
                  </h3>
                </div>
                <p className="text-[11px] sm:text-xs text-[#4A3525] dark:text-[#E3DAF0] mt-0.5 leading-snug">
                  Kas Anda: <strong className="tabular-nums">Rp {Math.round(game.cash)} jt</strong> · Setiap pimpinan partai mengingat interaksi Anda.
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {hasOldFictionalRivals && (
                  <button
                    type="button"
                    onClick={() => {
                      onUpdate(upgradeRivalsToReal(game), 'Daftar rival diperbarui ke tokoh politik nasional.');
                      setModalFeedback({ text: 'Daftar rival diperbarui ke tokoh politik nasional.' });
                      onSound?.('good');
                    }}
                    className="px-btn px-2.5 py-1.5 text-xs font-bold bg-[#FFF3CF] dark:bg-[#3A2E1B] inline-flex items-center gap-1 min-h-[34px] whitespace-nowrap cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Muat Ulang</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-btn p-1.5 bg-[#FFFBF0] dark:bg-[#352C44] min-h-[34px] min-w-[34px] flex items-center justify-center shrink-0 cursor-pointer"
                  aria-label="Tutup Rival Politik"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="px-3.5 sm:px-4 pt-2.5 pb-2 border-b border-[#EFE2C5] dark:border-[#362E44] flex flex-wrap items-center justify-between gap-2 bg-[#FFFDF7] dark:bg-[#241E2E]">
              <span className="text-[11px] font-bold text-[#4A3525] dark:text-[#E3DAF0]">
                Kas Anda: <strong className="tabular-nums">Rp {Math.round(game.cash)} jt</strong>
              </span>
              {renderRivalQuotaBar()}
            </div>

            {rivalLeft <= 0 && (
              <div className="mx-3.5 sm:mx-4 mt-3 rounded-lg bg-[#FCE4DF] dark:bg-[#3A2226] border border-[#B83224]/60 px-3 py-2 text-xs font-bold text-[#8F2418] dark:text-[#FF9E8E]">
                Interaksi rival tahun ini sudah habis (0/{rivalQuota}). Tekan +1 thn untuk mengisi ulang.
              </div>
            )}

            {modalFeedback && (
              <div
                className={`mx-3.5 sm:mx-4 mt-3 rounded-lg px-3 py-2 text-xs font-bold border ${
                  modalFeedback.isError
                    ? 'bg-[#FCE4DF] dark:bg-[#3A2226] border-[#B83224]/60 text-[#8F2418] dark:text-[#FF9E8E]'
                    : 'bg-[#DCF2DC] dark:bg-[#1E3524] border-[#4B9A52]/70 text-[#225C29] dark:text-[#8BE092]'
                }`}
              >
                {modalFeedback.text}
              </div>
            )}

            <div className="p-3.5 sm:p-4 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2.5 sm:gap-3">
              {sortedRivals.map((riv) => {
                const p = game.parties.find((pt) => pt.id === riv.partyId);
                const tpl = REAL_POLITICAL_RIVALS.find((t) => t.id === riv.id);
                const rivAge = getRivalAge(riv.name);

                return (
                  <div
                    key={riv.id}
                    className="px-bento-tile p-3 flex flex-col justify-between gap-2.5 min-w-0"
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="bg-[#EFE2C5] dark:bg-[#272133] border-2 border-[#3E2C1E]/55 dark:border-[#8B7BA3]/70 rounded-xl w-14 h-14 overflow-hidden flex items-center justify-center shrink-0">
                        <PixelAvatarSprite
                          variant="bust"
                          gender={riv.gender}
                          age={rivAge}
                          politicalLevel={tpl?.camp === 'Koalisi' ? 8 : 6}
                          suitColor={riv.suitColor}
                          avatar={pickCharacterAvatarConfig(`rival:${riv.name}`, riv.gender, 'rival', rivAge)}
                          seed={`rival:${riv.name}`}
                          size={56}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs sm:text-sm font-extrabold leading-snug break-words">
                          {riv.name}
                        </div>
                        <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] px-num">
                          {p?.shortName ?? 'Independen'}
                        </div>
                        <div className="grid grid-cols-2 gap-2 mt-1.5">
                          <StatBar label="Elektabilitas" value={riv.electability} max={45} tone="slate" />
                          <StatBar
                            label="Hubungan"
                            value={riv.relation + 100}
                            max={200}
                            tone={riv.relation >= 0 ? 'forest' : 'crimson'}
                            displayValue={`${riv.relation > 0 ? '+' : ''}${riv.relation}`}
                          />
                        </div>
                      </div>
                    </div>

                    {riv.memories.length > 0 && (
                      <div className="text-[11px] text-[#4A3525] dark:text-[#E3DAF0] bg-[#FFFDF7]/80 dark:bg-[#272133]/80 border border-[#3E2C1E]/15 dark:border-white/10 rounded-lg px-2.5 py-1.5">
                        <em>{riv.memories[0]}</em>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          ['temui', 'Temui', '15jt', 'Hubungan +15 · Jaringan +2'],
                          ['dukungan', 'Dukung', '25jt', 'Hubungan +28 · Jaringan +4'],
                          ['serang_isu', 'Debat', '20jt', 'Populer +2 · Elekt. rival -2'],
                        ] as const
                      ).map(([act, lbl, cost, summary]) => {
                        const quotaDepleted = rivalLeft <= 0;
                        return (
                          <button
                            key={act}
                            type="button"
                            disabled={(game.age < 18 && !graduatedSMA) || quotaDepleted}
                            onClick={() => {
                              const res = interactWithRival(game, riv.id, act);
                              if (res.error) {
                                showModalFeedback(`${res.error} (Kas Anda: Rp ${Math.round(game.cash)} jt)`, true);
                                onSound?.('warn');
                              } else {
                                const nextLeft = Math.max(0, rivalLeft - 1);
                                const msg = `${lbl} ${riv.name}: ${summary} (sisa ${nextLeft}/${rivalQuota} kali tahun ini)`;
                                onUpdate(res.state, msg);
                                setModalFeedback({ text: msg });
                                onSound?.('good');
                              }
                            }}
                            className={`px-btn px-1.5 py-1.5 text-[11px] font-bold min-h-[42px] flex flex-col items-center justify-center leading-tight cursor-pointer disabled:opacity-50 ${
                              act === 'serang_isu'
                                ? 'bg-[#255D88] text-white'
                                : 'bg-[#FFFBF0] dark:bg-[#2B2536]'
                            }`}
                          >
                            <span>{lbl}</span>
                            <span className="text-[10px] opacity-80 px-num">
                              {quotaDepleted ? 'Kuota Habis' : cost}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
      </DockSheet>
    </>
  );
}
