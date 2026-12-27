import {
  ActivityCategory,
  ChildDevStats,
  ChildhoodStage,
  ChildhoodState,
  FriendEntry,
  GameEvent,
  GameState,
  Gender,
  Stats,
} from '../types/game';
import {
  FICTIONAL_FIRST_NAMES_FEMALE,
  FICTIONAL_FIRST_NAMES_MALE,
  FICTIONAL_LAST_NAMES,
} from './catalog';

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export function getStageForAge(age: number): ChildhoodStage {
  if (age <= 2) return 'bayi';
  if (age <= 5) return 'balita';
  if (age <= 9) return 'sd_awal';
  if (age <= 12) return 'sd_akhir';
  if (age <= 15) return 'remaja_awal';
  if (age <= 17) return 'remaja_akhir';
  return 'dewasa';
}

export const STAGE_LABELS: Record<ChildhoodStage, { label: string; ageRange: string; focus: string; edu: string }> = {
  bayi: {
    label: 'Bayi',
    ageRange: '0–2 thn',
    focus: 'Pertumbuhan fisik, motorik, berbicara & kedekatan keluarga',
    edu: 'Perkembangan Awal di Rumah',
  },
  balita: {
    label: 'Balita',
    ageRange: '3–5 thn',
    focus: 'Kreativitas, berbicara, sosial & pengetahuan dasar',
    edu: 'PAUD / Taman Kanak-Kanak (TK)',
  },
  sd_awal: {
    label: 'Anak Sekolah Dasar',
    ageRange: '6–9 thn',
    focus: 'Kecerdasan, disiplin, sosial, kreativitas & kesehatan',
    edu: 'SD (Kelas Awal)',
  },
  sd_akhir: {
    label: 'Menjelang Remaja',
    ageRange: '10–12 thn',
    focus: 'Berpikir kritis, kemandirian, uang saku & cita-cita',
    edu: 'SD (Kelas Akhir)',
  },
  remaja_awal: {
    label: 'Remaja Awal',
    ageRange: '13–15 thn',
    focus: 'Kepercayaan diri, komunikasi, OSIS & persahabatan',
    edu: 'SMP (Sekolah Menengah Pertama)',
  },
  remaja_akhir: {
    label: 'Remaja Akhir',
    ageRange: '16–17 thn',
    focus: 'Kemandirian, kepemimpinan, jurusan & rencana masa depan',
    edu: 'SMA / SMK',
  },
  dewasa: {
    label: 'Dewasa',
    ageRange: '18+ thn',
    focus: 'Karier, pendidikan tinggi, keluarga, ekonomi & politik',
    edu: 'Perguruan Tinggi / Dunia Kerja',
  },
};

export interface AgeActivity {
  id: string;
  label: string;
  description: string;
  category: ActivityCategory;
  stages: ChildhoodStage[];
  hint: string;
  devDelta?: Partial<ChildDevStats>;
  statDelta?: Partial<Stats>;
  gradeDelta?: number;
  attendanceDelta?: number;
  homeworkDelta?: number;
  achievement?: string;
  addFriendChance?: 'teman' | 'mentor';
  schoolRole?: string;
  allowanceSave?: number;
}

export const CHILDHOOD_ACTIVITIES: AgeActivity[] = [
  // 0-2 Bayi
  {
    id: 'merangkak',
    label: 'Belajar Merangkak & Berjalan',
    description: 'Melatih keseimbangan dan kekuatan fisik bersama ayah dan ibu di lantai rumah.',
    category: 'fisik',
    stages: ['bayi'],
    hint: 'Kesehatan +2 · Disiplin +1',
    statDelta: { kesehatan: 2 },
    devDelta: { disiplin: 1 },
  },
  {
    id: 'bicara_bayi',
    label: 'Belajar Berbicara',
    description: 'Menirukan kata-kata sederhana seperti “Mama”, “Papa”, dan nama benda di rumah.',
    category: 'sosial',
    stages: ['bayi'],
    hint: 'Karisma +1 · Sosial +2 · Pengetahuan +1',
    statDelta: { karisma: 1 },
    devDelta: { sosial: 2, pengetahuan: 1 },
  },
  {
    id: 'mainan_bayi',
    label: 'Bermain Balok & Mainan',
    description: 'Mengenal warna, bentuk, dan suara dari mainan kayu sederhana.',
    category: 'kreatif',
    stages: ['bayi'],
    hint: 'Kreativitas +2 · Kecerdasan +1',
    statDelta: { kecerdasan: 1 },
    devDelta: { kreativitas: 2 },
  },
  {
    id: 'dongeng_ortu',
    label: 'Mendengarkan Cerita Orang Tua',
    description: 'Mengenal kehangatan keluarga lewat dongeng Nusantara sebelum tidur.',
    category: 'sosial',
    stages: ['bayi'],
    hint: 'Sosial +2 · Integritas +1 · Pengetahuan +1',
    statDelta: { integritas: 1 },
    devDelta: { sosial: 2, pengetahuan: 1 },
  },

  // 3-5 Balita / PAUD-TK
  {
    id: 'huruf_angka',
    label: 'Belajar Huruf & Angka',
    description: 'Latihan membaca suku kata dan berhitung 1–20 di PAUD/TK.',
    category: 'akademik',
    stages: ['balita'],
    hint: 'Kecerdasan +2 · Pengetahuan +2 · Nilai +4',
    statDelta: { kecerdasan: 2 },
    devDelta: { pengetahuan: 2 },
    gradeDelta: 4,
  },
  {
    id: 'gambar_tk',
    label: 'Menggambar & Mewarnai',
    description: 'Membuat lukisan rumah, gunung, dan sawah dengan krayon warna-warni.',
    category: 'kreatif',
    stages: ['balita'],
    hint: 'Kreativitas +3 · Kepercayaan Diri +1',
    devDelta: { kreativitas: 3, kepercayaanDiri: 1 },
  },
  {
    id: 'bermain_teman_tk',
    label: 'Bermain & Belajar Berbagi',
    description: 'Bermain ayunan bersama teman sebaya dan belajar antre serta berbagi mainan.',
    category: 'sosial',
    stages: ['balita'],
    hint: 'Sosial +3 · Karisma +1 · Teman baru',
    statDelta: { karisma: 1 },
    devDelta: { sosial: 3 },
    addFriendChance: 'teman',
  },
  {
    id: 'nyanyi_tk',
    label: 'Bernyanyi & Menari',
    description: 'Menyanyikan lagu anak dan menari daerah bersama guru TK.',
    category: 'kreatif',
    stages: ['balita'],
    hint: 'Karisma +2 · Kepercayaan Diri +2 · Kesehatan +1',
    statDelta: { karisma: 2, kesehatan: 1 },
    devDelta: { kepercayaanDiri: 2 },
  },

  // 6-9 Anak SD Awal
  {
    id: 'belajar_sd',
    label: 'Belajar & Kerjakan PR',
    description: 'Rajin mengulang pelajaran membaca, menulis, dan berhitung sepulang sekolah.',
    category: 'akademik',
    stages: ['sd_awal'],
    hint: 'Kecerdasan +2 · Disiplin +2 · Nilai +5',
    statDelta: { kecerdasan: 2 },
    devDelta: { disiplin: 2, pengetahuan: 2 },
    gradeDelta: 5,
    homeworkDelta: 6,
  },
  {
    id: 'olahraga_sd',
    label: 'Olahraga & Senam Pagi',
    description: 'Lari pagi, sepak bola, atau bulu tangkis bersama teman-teman SD.',
    category: 'fisik',
    stages: ['sd_awal'],
    hint: 'Kesehatan +3 · Sosial +2',
    statDelta: { kesehatan: 3 },
    devDelta: { sosial: 2 },
  },
  {
    id: 'seni_sd',
    label: 'Belajar Menggambar / Musik',
    description: 'Ikut kelas seni sekolah untuk mengasah bakat sejak dini.',
    category: 'kreatif',
    stages: ['sd_awal'],
    hint: 'Kreativitas +3 · Kepercayaan Diri +1',
    devDelta: { kreativitas: 3, kepercayaanDiri: 1 },
  },
  {
    id: 'bantu_ortu_sd',
    label: 'Membantu Orang Tua',
    description: 'Merapikan kamar dan membantu pekerjaan rumah ringan dengan ikhlas.',
    category: 'sosial',
    stages: ['sd_awal'],
    hint: 'Disiplin +3 · Integritas +2',
    statDelta: { integritas: 2 },
    devDelta: { disiplin: 3 },
  },
  {
    id: 'lomba_sd',
    label: 'Ikut Lomba Sekolah',
    description: 'Mewakili kelas dalam lomba baca puisi, mewarnai, atau lari cepat.',
    category: 'kreatif',
    stages: ['sd_awal'],
    hint: 'Kepercayaan Diri +3 · Karisma +1 · Prestasi',
    statDelta: { karisma: 1 },
    devDelta: { kepercayaanDiri: 3 },
    achievement: 'Peserta Lomba SD',
  },

  // 10-12 Menjelang Remaja (SD Akhir)
  {
    id: 'belajar_kompleks',
    label: 'Belajar & Membaca Buku',
    description: 'Membaca ensiklopedia, buku sejarah, dan pelajaran matematika lanjut.',
    category: 'akademik',
    stages: ['sd_akhir'],
    hint: 'Kecerdasan +3 · Pengetahuan +3 · Nilai +6',
    statDelta: { kecerdasan: 3 },
    devDelta: { pengetahuan: 3, disiplin: 1 },
    gradeDelta: 6,
    homeworkDelta: 5,
  },
  {
    id: 'komputer_sd',
    label: 'Belajar Komputer & Teknologi',
    description: 'Mengenal dasar mengetik, presentasi, dan mencari ilmu dengan aman.',
    category: 'akademik',
    stages: ['sd_akhir'],
    hint: 'Pengetahuan +3 · Kreativitas +2 · Kecerdasan +2',
    statDelta: { kecerdasan: 2 },
    devDelta: { pengetahuan: 3, kreativitas: 2 },
  },
  {
    id: 'nabung_saku',
    label: 'Belajar Mengatur Uang Saku',
    description: 'Menyisihkan sebagian uang saku ke celengan untuk kebutuhan sekolah.',
    category: 'akademik',
    stages: ['sd_akhir'],
    hint: 'Disiplin +3 · Tabungan uang saku naik',
    devDelta: { disiplin: 3 },
    allowanceSave: 25,
  },
  {
    id: 'ekskul_sd_akhir',
    label: 'Ekskul & Lomba Tingkat Kota',
    description: 'Aktif berlatih pramuka, olahraga, atau cerdas cermat bersama teman.',
    category: 'fisik',
    stages: ['sd_akhir'],
    hint: 'Kepemimpinan +2 · Sosial +2 · Prestasi',
    statDelta: { karisma: 1, popularitas: 1 },
    devDelta: { kepemimpinan: 2, sosial: 2, kepercayaanDiri: 2 },
    addFriendChance: 'teman',
    achievement: 'Aktif Ekskul SD',
  },

  // 13-15 Remaja Awal (SMP)
  {
    id: 'belajar_smp',
    label: 'Fokus Belajar & Ujian SMP',
    description: 'Mempersiapkan nilai rapor tinggi untuk membuka jalur SMA unggulan.',
    category: 'akademik',
    stages: ['remaja_awal'],
    hint: 'Kecerdasan +3 · Pengetahuan +2 · Nilai +6',
    statDelta: { kecerdasan: 3 },
    devDelta: { pengetahuan: 2, disiplin: 2 },
    gradeDelta: 6,
    homeworkDelta: 5,
  },
  {
    id: 'osis_smp',
    label: 'Organisasi & Anggota OSIS',
    description: 'Ikut kepanitiaan upacara, mading, dan kegiatan sosial sekolah.',
    category: 'sosial',
    stages: ['remaja_awal'],
    hint: 'Kepemimpinan +4 · Jaringan +2 · Karisma +2',
    statDelta: { jaringan: 2, karisma: 2, popularitas: 1 },
    devDelta: { kepemimpinan: 4, sosial: 2 },
    schoolRole: 'Anggota OSIS SMP',
    achievement: 'Pengalaman OSIS SMP',
  },
  {
    id: 'public_speaking',
    label: 'Latihan Berbicara di Depan Umum',
    description: 'Berlatih pidato, diskusi kelompok, dan presentasi isu sosial remaja.',
    category: 'sosial',
    stages: ['remaja_awal'],
    hint: 'Karisma +3 · Kepercayaan Diri +3',
    statDelta: { karisma: 3 },
    devDelta: { kepercayaanDiri: 3, sosial: 1 },
  },
  {
    id: 'olahraga_seni_smp',
    label: 'Olahraga / Ekskul Seni',
    description: 'Menjaga kebugaran sekaligus menyalurkan bakat seni dan kerja tim.',
    category: 'fisik',
    stages: ['remaja_awal'],
    hint: 'Kesehatan +3 · Kreativitas +2 · Sosial +2',
    statDelta: { kesehatan: 3 },
    devDelta: { kreativitas: 2, sosial: 2 },
    addFriendChance: 'teman',
  },
  {
    id: 'kursus_smp',
    label: 'Ikut Kursus & Etika Teknologi',
    description: 'Memperdalam bahasa Inggris, literasi digital, dan bijak bermedia sosial.',
    category: 'akademik',
    stages: ['remaja_awal'],
    hint: 'Pengetahuan +3 · Integritas +2 · Mentor guru',
    statDelta: { integritas: 2, kecerdasan: 1 },
    devDelta: { pengetahuan: 3, disiplin: 1 },
    addFriendChance: 'mentor',
  },

  // 16-17 Remaja Akhir (SMA/SMK)
  {
    id: 'belajar_sma',
    label: 'Belajar Intensif & Persiapan Kuliah',
    description: 'Menyiapkan nilai rapor dan ujian masuk universitas atau peluang beasiswa.',
    category: 'akademik',
    stages: ['remaja_akhir'],
    hint: 'Kecerdasan +3 · Pengetahuan +3 · Nilai +7',
    statDelta: { kecerdasan: 3 },
    devDelta: { pengetahuan: 3, disiplin: 2 },
    gradeDelta: 7,
    homeworkDelta: 6,
  },
  {
    id: 'osis_sma',
    label: 'Pengurus / Calon Ketua OSIS',
    description: 'Memimpin proyek sekolah, lomba debat pelajar, dan dialog dengan kepala sekolah.',
    category: 'sosial',
    stages: ['remaja_akhir'],
    hint: 'Kepemimpinan +5 · Jaringan +3 · Popularitas +2',
    statDelta: { jaringan: 3, popularitas: 2, karisma: 2 },
    devDelta: { kepemimpinan: 5, kepercayaanDiri: 2 },
    schoolRole: 'Pengurus OSIS SMA',
    achievement: 'Pemimpin OSIS SMA',
  },
  {
    id: 'lomba_akademik',
    label: 'Lomba Akademik / Debat Pelajar',
    description: 'Mengikuti olimpiade sains, esai kebangsaan, atau debat tingkat provinsi.',
    category: 'akademik',
    stages: ['remaja_akhir'],
    hint: 'Kepercayaan Diri +3 · Kecerdasan +2 · Prestasi',
    statDelta: { kecerdasan: 2, popularitas: 2 },
    devDelta: { kepercayaanDiri: 3, pengetahuan: 2 },
    achievement: 'Finalis Lomba Provinsi',
  },
  {
    id: 'sosial_sma',
    label: 'Kegiatan Sosial Masyarakat',
    description: 'Ikut kerja bakti, donor darah remaja, dan literasi kampung bersama karang taruna.',
    category: 'sosial',
    stages: ['remaja_akhir'],
    hint: 'Integritas +3 · Sosial +3 · Jaringan +2',
    statDelta: { integritas: 3, jaringan: 2, popularitas: 2 },
    devDelta: { sosial: 3 },
    addFriendChance: 'mentor',
  },
  {
    id: 'keuangan_sma',
    label: 'Belajar Kelola Keuangan & Karier',
    description: 'Mempelajari dasar menabung, anggaran pribadi, dan pengenalan dunia kerja.',
    category: 'akademik',
    stages: ['remaja_akhir'],
    hint: 'Disiplin +3 · Pengetahuan +2 · Tabungan naik',
    devDelta: { disiplin: 3, pengetahuan: 2 },
    allowanceSave: 60,
  },
];

export const DREAM_JOBS = [
  'Guru / Dosen',
  'Dokter',
  'Pengacara / Hakim',
  'Pengusaha',
  'Ilmuwan / Insinyur',
  'Wartawan',
  'Anggota TNI / Polri',
  'Pemimpin Daerah / Presiden',
];

export function createInitialChildhood(): ChildhoodState {
  return {
    stage: 'bayi',
    activitiesQuota: 5,
    activitiesLeft: 5,
    friendTokensQuota: 5,
    friendTokensLeft: 5,
    actionsTakenThisYear: [],
    devStats: {
      kreativitas: 10,
      kepemimpinan: 8,
      disiplin: 8,
      kepercayaanDiri: 10,
      pengetahuan: 8,
      sosial: 12,
    },
    attendance: 95,
    homeworkScore: 80,
    allowance: 0,
    dreamJob: 'Belum ditentukan',
    schoolTrack: null,
    schoolRole: 'Belum ada peran',
    afterSchoolPlan: null,
    scholarshipEligible: false,
    achievements: [],
    friends: [
      {
        id: 'mentor_ibu',
        name: 'Guru / Pembimbing Awal',
        role: 'mentor',
        gender: 'female',
        closeness: 45,
        metStage: 'bayi',
        note: 'Pendamping tumbuh kembang di lingkungan rumah.',
      },
    ],
  };
}

export function createRandomFriend(
  stage: ChildhoodStage,
  role: 'teman' | 'mentor',
): FriendEntry {
  const gender: Gender = Math.random() < 0.5 ? 'male' : 'female';
  const name = `${pick(
    gender === 'male' ? FICTIONAL_FIRST_NAMES_MALE : FICTIONAL_FIRST_NAMES_FEMALE,
  )} ${pick(FICTIONAL_LAST_NAMES)}`;
  return {
    id: `fr_${Date.now()}_${Math.floor(Math.random() * 999)}`,
    name,
    role,
    gender,
    closeness: role === 'mentor' ? 50 : 40,
    metStage: stage,
    note:
      role === 'mentor'
        ? 'Guru atau pembina yang mendukung bakat Anda.'
        : `Teman sekolah sejak masa ${STAGE_LABELS[stage].label}.`,
  };
}

export function generateChildhoodEvent(state: GameState): GameEvent {
  const id = `ev_ch_${state.year}_${Math.floor(Math.random() * 10000)}`;
  const { year, age } = state;

  // 0–2 TAHUN: BAYI (Strictly age-appropriate! NO household decisions, NO speeches!)
  if (age <= 2) {
    const pool: Omit<GameEvent, 'id' | 'year' | 'age'>[] = [
      {
        category: 'childhood',
        title: 'Memilih Mainan Favorit',
        description:
          'Di atas tikar ruang tamu, ayah dan ibu meletakkan beberapa mainan untuk Anda raih.',
        choices: [
          {
            id: 'balok',
            label: 'Meraih balok kayu warna-warni',
            summary: 'Anda tampak antusias menyusun dan mengetuk balok.',
            effectHint: 'Kreativitas +2 · Kecerdasan +1',
            devDelta: { kreativitas: 2 },
            statDelta: { kecerdasan: 1 },
          },
          {
            id: 'bola',
            label: 'Mengejar bola kain lembut',
            summary: 'Melatih gerak merangkak dan keseimbangan.',
            effectHint: 'Kesehatan +2',
            statDelta: { kesehatan: 2 },
          },
          {
            id: 'peluk',
            label: 'Merentangkan tangan ke arah ibu',
            summary: 'Membuat suasana rumah penuh kehangatan.',
            effectHint: 'Sosial +2 · Integritas +1',
            devDelta: { sosial: 2 },
            statDelta: { integritas: 1 },
          },
        ],
      },
      {
        category: 'childhood',
        title: 'Cerita Pengantar Tidur',
        description:
          'Menjelang malam, orang tua membacakan buku bergambar hewan Nusantara sambil menimang Anda.',
        choices: [
          {
            id: 'dengar',
            label: 'Mendengarkan dengan tenang sampai terlelap',
            summary: 'Tidur nyenyak membantu pertumbuhan fisik.',
            effectHint: 'Kesehatan +2 · Pengetahuan +1',
            statDelta: { kesehatan: 2 },
            devDelta: { pengetahuan: 1 },
          },
          {
            id: 'oceh',
            label: 'Ikut mengoceh meniru suara hewan',
            summary: 'Orang tua tertawa gembira mendengar ocehan pertama Anda.',
            effectHint: 'Karisma +1 · Sosial +2',
            statDelta: { karisma: 1 },
            devDelta: { sosial: 2 },
          },
        ],
      },
      {
        category: 'childhood',
        title: 'Mengenal Lingkungan Sekitar',
        description:
          'Sore hari yang cerah, ayah mengajak Anda berjalan-jalan kecil di halaman rumah.',
        choices: [
          {
            id: 'tanaman',
            label: 'Mengamati kupu-kupu dan bunga',
            summary: 'Rasa ingin tahu tumbuh sejak kecil.',
            effectHint: 'Pengetahuan +2 · Kreativitas +1',
            devDelta: { pengetahuan: 2, kreativitas: 1 },
          },
          {
            id: 'sapa',
            label: 'Tersenyum dan melambai ke tetangga',
            summary: 'Semua tetangga menyukai keramahan Anda.',
            effectHint: 'Sosial +2 · Karisma +1',
            devDelta: { sosial: 2 },
            statDelta: { karisma: 1 },
          },
        ],
      },
    ];
    return { id, year, age, ...pick(pool) };
  }

  // 3–5 TAHUN: BALITA / PAUD-TK
  if (age <= 5) {
    const pool: Omit<GameEvent, 'id' | 'year' | 'age'>[] = [
      {
        category: 'childhood',
        title: 'Lomba Menggambar di TK',
        description:
          'Guru TK mengumumkan lomba menggambar akhir pekan untuk semua anak.',
        choices: [
          {
            id: 'ikut',
            label: 'Mengikuti lomba dengan penuh semangat',
            summary: 'Belajar berani tampil di depan teman-teman.',
            effectHint: 'Kreativitas +2 · Kepercayaan Diri +3',
            devDelta: { kreativitas: 2, kepercayaanDiri: 3 },
            achievement: age === 5 ? 'Peserta Lomba Gambar TK' : undefined,
          },
          {
            id: 'tidak',
            label: 'Tidak ikut dan menonton teman',
            summary: 'Tetap nyaman bermain bersama keluarga.',
            effectHint: 'Sosial +1 · Kesehatan +1',
            devDelta: { sosial: 1 },
            statDelta: { kesehatan: 1 },
          },
          {
            id: 'minta_ajar',
            label: 'Minta bantuan orang tua berlatih menggambar',
            summary: 'Keterampilan menggambar meningkat pesat.',
            effectHint: 'Kreativitas +3 · Disiplin +2',
            devDelta: { kreativitas: 3, disiplin: 2 },
          },
        ],
      },
      {
        category: 'childhood',
        title: 'Belajar Berbagi Mainan',
        description:
          'Di ruang bermain PAUD/TK, seorang teman ingin meminjam balok yang sedang Anda mainkan.',
        choices: [
          {
            id: 'bagi',
            label: 'Berbagi dan mengajak main bersama',
            summary: 'Guru memuji sikap baik Anda di depan kelas.',
            effectHint: 'Sosial +3 · Integritas +2',
            devDelta: { sosial: 3 },
            statDelta: { integritas: 2 },
          },
          {
            id: 'gantian',
            label: 'Meminta giliran bermain bergantian',
            summary: 'Belajar menyampaikan keinginan dengan sopan.',
            effectHint: 'Kepercayaan Diri +2 · Disiplin +1',
            devDelta: { kepercayaanDiri: 2, disiplin: 1 },
          },
        ],
      },
    ];
    return { id, year, age, ...pick(pool) };
  }

  // 6–9 TAHUN: ANAK SEKOLAH DASAR
  if (age <= 9) {
    const pool: Omit<GameEvent, 'id' | 'year' | 'age'>[] = [
      {
        category: 'education',
        title: 'Pekerjaan Rumah & Jadwal Bermain',
        description:
          'Teman-teman mengajak bermain layang-layang sepulang sekolah, padahal ada PR berhitung.',
        choices: [
          {
            id: 'pr_dulu',
            label: 'Selesaikan PR dulu baru ikut bermain',
            summary: 'Orang tua bangga dan nilai sekolah terjaga.',
            effectHint: 'Disiplin +3 · Kecerdasan +2 · Nilai +4',
            devDelta: { disiplin: 3 },
            statDelta: { kecerdasan: 2 },
            gradeDelta: 4,
          },
          {
            id: 'main_dulu',
            label: 'Bermain sampai sore lalu terburu-buru mengerjakan PR',
            summary: 'Hubungan sosial makin akrab, nilai sedikit turun.',
            effectHint: 'Sosial +3 · Kesehatan +1 · Nilai -2',
            devDelta: { sosial: 3 },
            statDelta: { kesehatan: 1 },
            gradeDelta: -2,
          },
        ],
      },
      {
        category: 'education',
        title: 'Pemilihan Hobi & Ekstrakurikuler SD',
        description:
          'Sekolah membuka pendaftaran kegiatan mingguan di hari Sabtu.',
        choices: [
          {
            id: 'olahraga',
            label: 'Pilih klub olahraga (futsal / senam)',
            summary: 'Badan bugar dan kompak bersama tim.',
            effectHint: 'Kesehatan +3 · Sosial +2',
            statDelta: { kesehatan: 3 },
            devDelta: { sosial: 2 },
          },
          {
            id: 'musik',
            label: 'Pilih kelas menggambar atau musik daerah',
            summary: 'Mengasah kepekaan seni dan kreativitas.',
            effectHint: 'Kreativitas +3 · Karisma +1',
            devDelta: { kreativitas: 3 },
            statDelta: { karisma: 1 },
          },
          {
            id: 'pramuka',
            label: 'Pilih Pramuka Siaga',
            summary: 'Melatih kedisiplinan dan kerja sama.',
            effectHint: 'Disiplin +2 · Kepemimpinan +2',
            devDelta: { disiplin: 2, kepemimpinan: 2 },
          },
        ],
      },
    ];
    return { id, year, age, ...pick(pool) };
  }

  // 10–12 TAHUN: MENJELANG REMAJA
  if (age <= 12) {
    const pool: Omit<GameEvent, 'id' | 'year' | 'age'>[] = [
      {
        category: 'education',
        title: 'Perlombaan Olahraga Sekolah',
        description:
          'Sekolah mengadakan pekan olahraga antarkelas di halaman utama.',
        choices: [
          {
            id: 'ikut_lomba',
            label: 'Ikut bertanding mewakili kelas',
            summary: 'Berani menerima tantangan di depan seluruh siswa.',
            effectHint: 'Kesehatan +2 · Kepercayaan Diri +3',
            statDelta: { kesehatan: 2 },
            devDelta: { kepercayaanDiri: 3 },
            achievement: 'Atlet Pekan Olahraga SD',
          },
          {
            id: 'dukung',
            label: 'Menjadi suporter dan menyemangati teman',
            summary: 'Membangun persahabatan yang hangat.',
            effectHint: 'Sosial +3 · Karisma +1',
            devDelta: { sosial: 3 },
            statDelta: { karisma: 1 },
          },
          {
            id: 'kegiatan_lain',
            label: 'Membantu guru menjaga stan perpustakaan',
            summary: 'Menambah pengetahuan dan disiplin.',
            effectHint: 'Pengetahuan +2 · Disiplin +2',
            devDelta: { pengetahuan: 2, disiplin: 2 },
          },
        ],
      },
      {
        category: 'education',
        title: 'Menggunakan Uang Saku Pertama',
        description:
          'Orang tua mulai mempercayakan uang saku mingguan agar Anda belajar tanggung jawab.',
        choices: [
          {
            id: 'tabung',
            label: 'Sisihkan separuh untuk ditabung',
            summary: 'Kebiasaan hemat sejak kecil mulai terbentuk.',
            effectHint: 'Disiplin +3 · Integritas +1',
            devDelta: { disiplin: 3 },
            statDelta: { integritas: 1 },
          },
          {
            id: 'buku',
            label: 'Beli buku cerita dan ensiklopedia mini',
            summary: 'Wawasan bertambah luas dibanding teman sebaya.',
            effectHint: 'Pengetahuan +3 · Kecerdasan +2',
            devDelta: { pengetahuan: 3 },
            statDelta: { kecerdasan: 2 },
          },
          {
            id: 'traktir',
            label: 'Belikan jajanan untuk berbagi dengan sahabat',
            summary: 'Persahabatan semakin erat.',
            effectHint: 'Sosial +3 · Popularitas +1',
            devDelta: { sosial: 3 },
            statDelta: { popularitas: 1 },
          },
        ],
      },
    ];
    return { id, year, age, ...pick(pool) };
  }

  // 13–15 TAHUN: REMAJA AWAL (SMP)
  if (age <= 15) {
    if (age === 15) {
      return {
        id,
        year,
        age,
        category: 'education',
        title: 'Tawaran Menjadi Pengurus OSIS',
        description:
          'Guru pembina melihat potensi kepemimpinan Anda dan menawarkan posisi pengurus OSIS SMP.',
        choices: [
          {
            id: 'terima_osis',
            label: 'Menerima tawaran sebagai pengurus OSIS',
            summary: 'Belajar rapat, berkoordinasi, dan memimpin acara sekolah.',
            effectHint: 'Kepemimpinan +5 · Jaringan +3 · Nilai -1',
            devDelta: { kepemimpinan: 5, kepercayaanDiri: 2 },
            statDelta: { jaringan: 3, popularitas: 2 },
            gradeDelta: -1,
            schoolRole: 'Pengurus OSIS SMP',
            achievement: 'Pengurus OSIS SMP',
          },
          {
            id: 'fokus_belajar',
            label: 'Menolak dengan sopan dan fokus ujian',
            summary: 'Peluang masuk SMA unggulan dan beasiswa semakin besar.',
            effectHint: 'Kecerdasan +3 · Nilai +6 · Disiplin +2',
            statDelta: { kecerdasan: 3 },
            devDelta: { disiplin: 2, pengetahuan: 2 },
            gradeDelta: 6,
          },
          {
            id: 'org_lain',
            label: 'Memilih aktif di komunitas olahraga / seni',
            summary: 'Mengasah bakat pribadi dan pergaulan luas.',
            effectHint: 'Kreativitas +3 · Kesehatan +2 · Sosial +2',
            devDelta: { kreativitas: 3, sosial: 2 },
            statDelta: { kesehatan: 2 },
          },
        ],
      };
    }

    return {
      id,
      year,
      age,
      category: 'education',
      title: 'Pilihan Organisasi & Pergaulan SMP',
      description:
        'Tahun ajaran baru dimulai. Beberapa kakak kelas mengajak Anda bergabung ke kegiatan sekolah.',
      choices: [
        {
          id: 'gabung_osis',
          label: 'Bergabung dengan OSIS',
          summary: 'Mengenal organisasi dan kepemimpinan sejak remaja.',
          effectHint: 'Kepemimpinan +3 · Karisma +2',
          devDelta: { kepemimpinan: 3 },
          statDelta: { karisma: 2, jaringan: 1 },
          schoolRole: 'Anggota OSIS SMP',
        },
        {
          id: 'ekskul_olahraga',
          label: 'Mengikuti ekstrakurikuler olahraga',
          summary: 'Meningkatkan kebugaran dan solidaritas tim.',
          effectHint: 'Kesehatan +3 · Sosial +2',
          statDelta: { kesehatan: 3 },
          devDelta: { sosial: 2 },
        },
        {
          id: 'ekskul_seni',
          label: 'Mengikuti ekstrakurikuler seni & debat',
          summary: 'Melatih ekspresi dan berbicara di depan umum.',
          effectHint: 'Kreativitas +3 · Kepercayaan Diri +2',
          devDelta: { kreativitas: 3, kepercayaanDiri: 2 },
        },
      ],
    };
  }

  // 16–17 TAHUN: REMAJA AKHIR (SMA / SMK)
  if (age === 17) {
    return {
      id,
      year,
      age,
      category: 'education',
      title: 'Menentukan Rencana Setelah Lulus SMA',
      description:
        'Guru BK meminta setiap siswa mengisi rencana masa depan menjelang kelulusan tahun depan.',
      choices: [
        {
          id: 'kuliah',
          label: 'Melanjutkan kuliah ke universitas',
          summary: 'Mempersiapkan akademik untuk jalur sarjana dan jaringan kampus.',
          effectHint: 'Pengetahuan +3 · Nilai +5 · Rencana Kuliah',
          devDelta: { pengetahuan: 3, disiplin: 2 },
          gradeDelta: 5,
          afterSchoolPlan: 'kuliah',
        },
        {
          id: 'kerja',
          label: 'Mempersiapkan diri langsung bekerja',
          summary: 'Belajar kemandirian ekonomi dan disiplin kerja lebih awal.',
          effectHint: 'Disiplin +3 · Kepercayaan Diri +2 · Rencana Kerja',
          devDelta: { disiplin: 3, kepercayaanDiri: 2 },
          afterSchoolPlan: 'kerja',
        },
        {
          id: 'pelatihan',
          label: 'Mengikuti pelatihan keterampilan & wirausaha',
          summary: 'Membuka peluang usaha kreatif dan keahlian praktis.',
          effectHint: 'Kreativitas +3 · Kepemimpinan +2 · Rencana Pelatihan',
          devDelta: { kreativitas: 3, kepemimpinan: 2 },
          afterSchoolPlan: 'pelatihan',
        },
      ],
    };
  }

  return {
    id,
    year,
    age,
    category: 'education',
    title: 'Pemilihan Ketua OSIS & Lomba Akademik SMA',
    description:
      'Masa SMA memberi ruang lebih besar untuk memimpin kegiatan pelajar dan merancang portofolio prestasi.',
    choices: [
      {
        id: 'ketua_osis',
        label: 'Mencalonkan diri sebagai Ketua OSIS',
        summary: 'Pengalaman kampanye dan debat pertama Anda di lingkungan sekolah!',
        effectHint: 'Kepemimpinan +5 · Karisma +3 · Popularitas +3',
        devDelta: { kepemimpinan: 5, kepercayaanDiri: 3 },
        statDelta: { karisma: 3, popularitas: 3, jaringan: 2 },
        schoolRole: 'Ketua OSIS SMA',
        achievement: 'Ketua OSIS SMA',
      },
      {
        id: 'olimpiade',
        label: 'Fokus lomba akademik & persiapan beasiswa',
        summary: 'Meningkatkan peluang beasiswa universitas negeri ternama.',
        effectHint: 'Kecerdasan +3 · Pengetahuan +3 · Nilai +6',
        statDelta: { kecerdasan: 3 },
        devDelta: { pengetahuan: 3, disiplin: 2 },
        gradeDelta: 6,
        achievement: 'Peserta Olimpiade SMA',
      },
      {
        id: 'relawan',
        label: 'Aktif di kegiatan sosial & karang taruna',
        summary: 'Membangun empati dan hubungan nyata dengan masyarakat.',
        effectHint: 'Integritas +3 · Sosial +3 · Jaringan +2',
        statDelta: { integritas: 3, jaringan: 2 },
        devDelta: { sosial: 3 },
      },
    ],
  };
}
