import {
  FacilityBlueprintId,
  FacilityCategory,
  FosterLevel,
  FoundationFocus,
  FoundationOrgan,
  FoundationRoleId,
  ReligionId,
} from '../types/game';

export const FOUNDATION_MIN_CAPITAL = 100; // Rp juta
export const ORPHANAGE_OPEN_COST = 80; // Rp juta
export const ORPHANAGE_EXPAND_COST = 60; // Rp juta (+4 slot)
export const ANIMAL_SHELTER_OPEN_COST = 50; // Rp juta
export const ANIMAL_SHELTER_EXPAND_COST = 40; // Rp juta (+12 kapasitas)

export interface FoundationFocusOption {
  id: FoundationFocus;
  label: string;
  description: string;
  integrityBonus: number;
  approvalBonus: number;
}

export const FOUNDATION_FOCUSES: FoundationFocusOption[] = [
  {
    id: 'pendidikan',
    label: 'Pendidikan & Beasiswa',
    description: 'Fokus biaya sekolah anak yatim/duafa, perpustakaan, dan pelatihan vokasi.',
    integrityBonus: 2,
    approvalBonus: 2,
  },
  {
    id: 'kemanusiaan',
    label: 'Sosial & Kemanusiaan',
    description: 'Fokus panti asuhan, rumah singgah, dan bantuan darurat warga.',
    integrityBonus: 2,
    approvalBonus: 3,
  },
  {
    id: 'lingkungan',
    label: 'Lingkungan & Satwa',
    description: 'Fokus penampungan hewan terlantar, penghijauan, dan taman publik.',
    integrityBonus: 1,
    approvalBonus: 2,
  },
  {
    id: 'keagamaan',
    label: 'Keagamaan & Kerukunan',
    description: 'Fokus rumah ibadah, majelis taklim/sekolah minggu, dan bakti lintas iman.',
    integrityBonus: 3,
    approvalBonus: 2,
  },
  {
    id: 'terpadu',
    label: 'Sosial Terpadu',
    description: 'Menggabungkan pendidikan, kemanusiaan, lingkungan, dan kerukunan umat.',
    integrityBonus: 2,
    approvalBonus: 3,
  },
];

export interface FoundationRoleDef {
  id: FoundationRoleId;
  organ: FoundationOrgan;
  organLabel: string;
  title: string;
  description: string;
}

export const FOUNDATION_ROLES: FoundationRoleDef[] = [
  {
    id: 'pembina',
    organ: 'pembina',
    organLabel: 'Organ Pembina',
    title: 'Pembina Yayasan',
    description: 'Pemegang kewenangan tertinggi: menetapkan arah, AD/ART, dan program tahunan.',
  },
  {
    id: 'ketua',
    organ: 'pengurus',
    organLabel: 'Organ Pengurus',
    title: 'Ketua Pengurus',
    description: 'Memimpin operasional harian panti, fasilitas, dan kegiatan sosial yayasan.',
  },
  {
    id: 'sekretaris',
    organ: 'pengurus',
    organLabel: 'Organ Pengurus',
    title: 'Sekretaris',
    description: 'Mengelola administrasi, perizinan, dan pendataan sekolah anak asuh.',
  },
  {
    id: 'bendahara',
    organ: 'pengurus',
    organLabel: 'Organ Pengurus',
    title: 'Bendahara',
    description: 'Mengelola dana abadi, donasi masuk, dan laporan keuangan berkala.',
  },
  {
    id: 'pengawas',
    organ: 'pengawas',
    organLabel: 'Organ Pengawas',
    title: 'Pengawas Yayasan',
    description: 'Mengawasi transparansi pengurus dan menelaah laporan sebelum disahkan.',
  },
];

export const FOSTER_LEVEL_ANNUAL_COST: Record<FosterLevel, number> = {
  PAUD: 3,
  SD: 5,
  SMP: 7,
  'SMA/SMK': 10,
  Kuliah: 18,
  Lulus: 0,
};

export const FOSTER_FIRST_NAMES_MALE = [
  'Raka', 'Bintang', 'Ilham', 'Fajar', 'Dimas', 'Rizky', 'Ardi', 'Bagas',
  'Gilang', 'Naufal', 'Taufik', 'Hadi', 'Iqbal', 'Yusuf', 'Satria', 'Zaki',
];

export const FOSTER_FIRST_NAMES_FEMALE = [
  'Aulia', 'Nadia', 'Putri', 'Salma', 'Rania', 'Dina', 'Keisha', 'Intan',
  'Siti', 'Wulan', 'Tari', 'Laras', 'Mila', 'Citra', 'Hana', 'Nisa',
];

export const FOSTER_DREAMS = [
  'Dokter Puskesmas', 'Guru Sekolah', 'Insinyur Sipil', 'Programmer',
  'Perawat', 'Pengusaha Kuliner', 'Teknisi Otomotif', 'Akuntan',
  'Bidan Desa', 'Arsitek', 'Jurnalis', 'Pengacara Rakyat',
];

export const FOSTER_MAJORS = [
  'Pendidikan / Keguruan',
  'Kesehatan / Keperawatan',
  'Teknik & Informatika',
  'Ekonomi & Akuntansi',
  'Hukum & Sosial',
  'Vokasi / Kewirausahaan',
];

export const FOSTER_ALUMNI_CAREERS: Record<string, string[]> = {
  'Pendidikan / Keguruan': ['Guru SD/SMP', 'Pengajar Honorer & Tutor', 'Dosen Muda'],
  'Kesehatan / Keperawatan': ['Perawat Rumah Sakit', 'Bidan Desa', 'Tenaga Kesehatan Puskesmas'],
  'Teknik & Informatika': ['Teknisi Jaringan', 'Software Developer', 'Insinyur Lapangan'],
  'Ekonomi & Akuntansi': ['Staf Keuangan & Akuntansi', 'Manajer UMKM', 'Wirausaha Mandiri'],
  'Hukum & Sosial': ['Asisten Advokat', 'Pendamping Sosial', 'Analis Kebijakan Publik'],
  'Vokasi / Kewirausahaan': ['Teknisi Otomotif Andal', 'Pengusaha Kuliner', 'Desainer & Kreator'],
};

export interface FacilityBlueprint {
  id: FacilityBlueprintId;
  category: FacilityCategory;
  name: string;
  defaultTitle: string;
  description: string;
  buildCost: number; // Rp juta
  upgradeCosts: [number, number]; // L1->L2, L2->L3
  baseMaintenance: number; // Rp juta/thn
  approvalGain: number;
  integrityGain: number;
  networkGain: number;
  regionalSupportGain: number;
  healthGain?: number;
}

export const FACILITY_BLUEPRINTS: FacilityBlueprint[] = [
  // Gedung & Pendidikan
  {
    id: 'perpustakaan',
    category: 'gedung',
    name: 'Perpustakaan Desa',
    defaultTitle: 'Perpustakaan Rakyat {dynasty}',
    description: 'Menyediakan buku bacaan, komputer belajar, dan ruang diskusi gratis untuk pelajar.',
    buildCost: 120,
    upgradeCosts: [90, 140],
    baseMaintenance: 8,
    approvalGain: 2,
    integrityGain: 2,
    networkGain: 1,
    regionalSupportGain: 2,
  },
  {
    id: 'rumah_singgah',
    category: 'gedung',
    name: 'Rumah Singgah Pasien',
    defaultTitle: 'Rumah Singgah {dynasty}',
    description: 'Tempat tinggal sementara gratis bagi keluarga pasien rujukan dari luar kota.',
    buildCost: 180,
    upgradeCosts: [140, 210],
    baseMaintenance: 14,
    approvalGain: 3,
    integrityGain: 2,
    networkGain: 2,
    regionalSupportGain: 3,
  },
  {
    id: 'klinik_gratis',
    category: 'gedung',
    name: 'Klinik Kesehatan Gratis',
    defaultTitle: 'Klinik Peduli {dynasty}',
    description: 'Layanan pemeriksaan dasar, ibu & anak, serta obat gratis bagi warga kurang mampu.',
    buildCost: 260,
    upgradeCosts: [200, 320],
    baseMaintenance: 24,
    approvalGain: 4,
    integrityGain: 3,
    networkGain: 2,
    regionalSupportGain: 4,
    healthGain: 2,
  },
  {
    id: 'balai_latihan',
    category: 'gedung',
    name: 'Balai Pelatihan Kerja',
    defaultTitle: 'Balai Vokasi {dynasty}',
    description: 'Pelatihan menjahit, las, digital marketing, dan bahasa asing agar pemuda siap kerja.',
    buildCost: 240,
    upgradeCosts: [180, 280],
    baseMaintenance: 18,
    approvalGain: 3,
    integrityGain: 2,
    networkGain: 3,
    regionalSupportGain: 3,
  },
  {
    id: 'gedung_sekolah',
    category: 'gedung',
    name: 'Gedung Sekolah & Asrama',
    defaultTitle: 'Sekolah Harapan {dynasty}',
    description: 'Kompleks kelas dan asrama bagi anak-anak berprestasi dari keluarga prasejahtera.',
    buildCost: 420,
    upgradeCosts: [300, 480],
    baseMaintenance: 32,
    approvalGain: 5,
    integrityGain: 4,
    networkGain: 3,
    regionalSupportGain: 5,
  },
  // Taman & Ruang Publik
  {
    id: 'taman_baca',
    category: 'taman',
    name: 'Taman Bacaan Warga',
    defaultTitle: 'Taman Baca {dynasty}',
    description: 'Sudut hijau teduh dengan rak buku terbuka untuk anak-anak kampung.',
    buildCost: 80,
    upgradeCosts: [60, 100],
    baseMaintenance: 5,
    approvalGain: 2,
    integrityGain: 1,
    networkGain: 1,
    regionalSupportGain: 2,
  },
  {
    id: 'taman_kota',
    category: 'taman',
    name: 'Taman Kota & Area Bermain',
    defaultTitle: 'Taman Keluarga {dynasty}',
    description: 'Ruang terbuka hijau dengan jalur lari, pohon rindang, dan wahana bermain anak.',
    buildCost: 200,
    upgradeCosts: [150, 240],
    baseMaintenance: 14,
    approvalGain: 4,
    integrityGain: 1,
    networkGain: 2,
    regionalSupportGain: 4,
    healthGain: 2,
  },
  {
    id: 'lapangan_warga',
    category: 'taman',
    name: 'Lapangan Olahraga Warga',
    defaultTitle: 'Gelanggang Warga {dynasty}',
    description: 'Lapangan futsal/voli/bulu tangkis komunitas untuk kegiatan pemuda dan turnamen desa.',
    buildCost: 150,
    upgradeCosts: [110, 180],
    baseMaintenance: 10,
    approvalGain: 3,
    integrityGain: 1,
    networkGain: 3,
    regionalSupportGain: 3,
    healthGain: 2,
  },
  // Tempat Ibadah
  {
    id: 'masjid',
    category: 'ibadah',
    name: 'Masjid / Musala',
    defaultTitle: 'Masjid Al-Ikhlas {dynasty}',
    description: 'Rumah ibadah umat Islam lengkap dengan tempat wudu, ruang kajian, dan TPA anak.',
    buildCost: 220,
    upgradeCosts: [160, 260],
    baseMaintenance: 12,
    approvalGain: 4,
    integrityGain: 4,
    networkGain: 2,
    regionalSupportGain: 4,
  },
  {
    id: 'gereja',
    category: 'ibadah',
    name: 'Gereja',
    defaultTitle: 'Gereja Kasih {dynasty}',
    description: 'Rumah ibadah umat Kristen/Katolik dengan ruang sekolah minggu dan bakti sosial.',
    buildCost: 220,
    upgradeCosts: [160, 260],
    baseMaintenance: 12,
    approvalGain: 4,
    integrityGain: 4,
    networkGain: 2,
    regionalSupportGain: 4,
  },
  {
    id: 'pura',
    category: 'ibadah',
    name: 'Pura',
    defaultTitle: 'Pura Dharma {dynasty}',
    description: 'Tempat suci umat Hindu untuk persembahyangan, pelestarian budaya, dan gotong royong.',
    buildCost: 210,
    upgradeCosts: [150, 250],
    baseMaintenance: 11,
    approvalGain: 4,
    integrityGain: 4,
    networkGain: 2,
    regionalSupportGain: 4,
  },
  {
    id: 'vihara',
    category: 'ibadah',
    name: 'Vihara',
    defaultTitle: 'Vihara Metta {dynasty}',
    description: 'Tempat ibadah umat Buddha dengan ruang meditasi, kajian dharma, dan dapur umum.',
    buildCost: 210,
    upgradeCosts: [150, 250],
    baseMaintenance: 11,
    approvalGain: 4,
    integrityGain: 4,
    networkGain: 2,
    regionalSupportGain: 4,
  },
  {
    id: 'klenteng',
    category: 'ibadah',
    name: 'Klenteng',
    defaultTitle: 'Klenteng Harmoni {dynasty}',
    description: 'Tempat ibadah umat Konghucu sekaligus pusat pelestarian tradisi dan solidaritas warga.',
    buildCost: 200,
    upgradeCosts: [145, 240],
    baseMaintenance: 11,
    approvalGain: 4,
    integrityGain: 4,
    networkGain: 2,
    regionalSupportGain: 4,
  },
];

export interface ReligionOption {
  id: ReligionId;
  label: string;
  description: string;
}

export const RELIGIONS: ReligionOption[] = [
  { id: 'islam', label: 'Islam', description: 'Haji, Umrah, Zakat, Kurban & Sedekah.' },
  { id: 'kristen', label: 'Kristen Protestan', description: 'Ziarah Tanah Suci, Perpuluhan & Bakti Sosial.' },
  { id: 'katolik', label: 'Katolik', description: 'Ziarah Vatikan/Lourdes, Kolekte & Retreat.' },
  { id: 'hindu', label: 'Hindu', description: 'Tirta Yatra, Dana Punia & Dharma Bakti.' },
  { id: 'buddha', label: 'Buddha', description: 'Dhammayatra Bodh Gaya, Dana Paramita & Meditasi.' },
  { id: 'konghucu', label: 'Konghucu', description: 'Ziarah Leluhur, Bakti Sosial & Refleksi Diri.' },
  { id: 'netral', label: 'Umum / Lintas Iman', description: 'Retreat ketenangan, filantropi & dialog kerukunan.' },
];

export interface SpiritualCharityAction {
  id: string;
  religions: ReligionId[];
  title: string;
  description: string;
  cost: number; // Rp juta
  integrityGain: number;
  approvalGain: number;
  stressRelief: number;
  healthGain: number;
}

export const SPIRITUAL_ANNUAL_ACTIONS: SpiritualCharityAction[] = [
  {
    id: 'zakat_sedekah',
    religions: ['islam'],
    title: 'Zakat Maal & Sedekah Rutin',
    description: 'Menyalurkan zakat dan santunan langsung kepada fakir miskin dan warga sekitar.',
    cost: 10,
    integrityGain: 2,
    approvalGain: 2,
    stressRelief: 8,
    healthGain: 1,
  },
  {
    id: 'kurban_idul_adha',
    religions: ['islam'],
    title: 'Kurban Idul Adha & Berbagi Daging',
    description: 'Membagikan paket daging kurban bagi warga prasejahtera di kampung halaman.',
    cost: 22,
    integrityGain: 2,
    approvalGain: 3,
    stressRelief: 10,
    healthGain: 1,
  },
  {
    id: 'perpuluhan_diakonia',
    religions: ['kristen'],
    title: 'Perpuluhan & Bakti Diakonia',
    description: 'Mendukung pelayanan jemaat, sembako lansia, dan pendidikan anak kurang mampu.',
    cost: 12,
    integrityGain: 2,
    approvalGain: 2,
    stressRelief: 8,
    healthGain: 1,
  },
  {
    id: 'kolekte_karitas',
    religions: ['katolik'],
    title: 'Aksi Karitas & Berbagi Kasih',
    description: 'Berbagi sembako, layanan kesehatan, dan bantuan sekolah lewat komunitas paroki.',
    cost: 12,
    integrityGain: 2,
    approvalGain: 2,
    stressRelief: 8,
    healthGain: 1,
  },
  {
    id: 'dana_punia',
    religions: ['hindu'],
    title: 'Dana Punia & Bakti Sosial Banjar',
    description: 'Menyokong upacara adat, pelestarian pura, dan bantuan warga kurang mampu.',
    cost: 12,
    integrityGain: 2,
    approvalGain: 2,
    stressRelief: 8,
    healthGain: 1,
  },
  {
    id: 'dana_paramita',
    religions: ['buddha'],
    title: 'Dana Paramita & Dapur Umum',
    description: 'Melaksanakan kebajikan pangan gratis, pengobatan warga, dan pelepasan satwa.',
    cost: 12,
    integrityGain: 2,
    approvalGain: 2,
    stressRelief: 8,
    healthGain: 1,
  },
  {
    id: 'bakti_konghucu',
    religions: ['konghucu'],
    title: 'Bakti Sosial & Sembako Imlek',
    description: 'Membagikan paket kebutuhan pokok dan beasiswa warga lintas etnis.',
    cost: 12,
    integrityGain: 2,
    approvalGain: 2,
    stressRelief: 8,
    healthGain: 1,
  },
  {
    id: 'bakti_lintas_iman',
    religions: ['netral', 'islam', 'kristen', 'katolik', 'hindu', 'buddha', 'konghucu'],
    title: 'Bakti Sosial Lintas Iman',
    description: 'Menggelar dapur umum dan dialog kerukunan bersama tokoh masyarakat setempat.',
    cost: 15,
    integrityGain: 2,
    approvalGain: 3,
    stressRelief: 8,
    healthGain: 1,
  },
];

export interface PilgrimagePackage {
  id: string;
  religions: ReligionId[];
  title: string;
  subtitle: string;
  description: string;
  cost: number; // Rp juta (sendiri)
  companionCost: number; // tambahan per pendamping (ortu/pasangan)
  minAge: number;
  kind: 'haji_reguler' | 'haji_khusus' | 'haji_furoda' | 'umrah' | 'ziarah';
  waitYears?: [number, number];
  balanceDue?: number; // Rp juta saat berangkat (khusus antrean)
  integrityGain: number;
  approvalGain: number;
  charismaGain: number;
  healthGain: number;
  stressRelief: number;
  pressureRelief: number;
}

export const PILGRIMAGE_PACKAGES: PilgrimagePackage[] = [
  {
    id: 'haji_reguler',
    religions: ['islam'],
    title: 'Haji Reguler (Kemenag)',
    subtitle: 'Setoran awal Rp 25 jt · Antrean ±10–14 thn (simulasi)',
    description: 'Daftar porsi resmi pemerintah dengan setoran awal terjangkau; sisa Bipih ±Rp 55 jt dilunasi saat tahun keberangkatan tiba.',
    cost: 25,
    companionCost: 25,
    minAge: 18,
    kind: 'haji_reguler',
    waitYears: [8, 12],
    balanceDue: 55,
    integrityGain: 6,
    approvalGain: 5,
    charismaGain: 3,
    healthGain: 3,
    stressRelief: 28,
    pressureRelief: 16,
  },
  {
    id: 'haji_khusus',
    religions: ['islam'],
    title: 'Haji Khusus / Plus (PIHK)',
    subtitle: 'Setoran awal Rp 65 jt · Antrean ±5–7 thn',
    description: 'Layanan resmi PIHK dengan masa tunggu lebih singkat dan fasilitas hotel dekat Masjidil Haram; pelunasan ±Rp 145 jt.',
    cost: 65,
    companionCost: 65,
    minAge: 18,
    kind: 'haji_khusus',
    waitYears: [4, 6],
    balanceDue: 145,
    integrityGain: 6,
    approvalGain: 5,
    charismaGain: 3,
    healthGain: 4,
    stressRelief: 30,
    pressureRelief: 16,
  },
  {
    id: 'haji_furoda',
    religions: ['islam'],
    title: 'Haji Furoda / Mujamalah',
    subtitle: 'Berangkat tahun ini tanpa antre',
    description: 'Program visa undangan resmi di luar kuota reguler sehingga langsung berangkat pada tahun berjalan.',
    cost: 360,
    companionCost: 340,
    minAge: 18,
    kind: 'haji_furoda',
    integrityGain: 5,
    approvalGain: 4,
    charismaGain: 3,
    healthGain: 4,
    stressRelief: 28,
    pressureRelief: 14,
  },
  {
    id: 'umrah_reguler',
    religions: ['islam'],
    title: 'Umrah 9 Hari',
    subtitle: 'Berangkat fleksibel kapan saja',
    description: 'Perjalanan ibadah ke Makkah dan Madinah tanpa daftar tunggu untuk penyegaran iman dan batin.',
    cost: 30,
    companionCost: 28,
    minAge: 12,
    kind: 'umrah',
    integrityGain: 3,
    approvalGain: 2,
    charismaGain: 2,
    healthGain: 2,
    stressRelief: 20,
    pressureRelief: 10,
  },
  {
    id: 'ziarah_yerusalem',
    religions: ['kristen', 'katolik'],
    title: 'Ziarah Tanah Suci',
    subtitle: 'Napak tilas spiritual & doa bersama',
    description: 'Perjalanan iman mengunjungi situs-situs bersejarah dan menguatkan panggilan pelayanan.',
    cost: 48,
    companionCost: 44,
    minAge: 15,
    kind: 'ziarah',
    integrityGain: 4,
    approvalGain: 3,
    charismaGain: 2,
    healthGain: 3,
    stressRelief: 24,
    pressureRelief: 14,
  },
  {
    id: 'ziarah_vatikan_lourdes',
    religions: ['katolik'],
    title: 'Ziarah Vatikan & Lourdes',
    subtitle: 'Perjalanan devosi & refleksi',
    description: 'Ziarah rohani dan rekoleksi mendalam bersama komunitas umat Katolik dunia.',
    cost: 56,
    companionCost: 52,
    minAge: 15,
    kind: 'ziarah',
    integrityGain: 4,
    approvalGain: 3,
    charismaGain: 2,
    healthGain: 3,
    stressRelief: 24,
    pressureRelief: 14,
  },
  {
    id: 'tirta_yatra',
    religions: ['hindu'],
    title: 'Tirta Yatra Nusantara & India',
    subtitle: 'Penyucian batin & ziarah pura',
    description: 'Perjalanan suci ke pura-pura luhur untuk menenangkan pikiran dan meneguhkan dharma.',
    cost: 38,
    companionCost: 34,
    minAge: 15,
    kind: 'ziarah',
    integrityGain: 4,
    approvalGain: 3,
    charismaGain: 2,
    healthGain: 3,
    stressRelief: 24,
    pressureRelief: 14,
  },
  {
    id: 'dhammayatra',
    religions: ['buddha'],
    title: 'Dhammayatra Bodh Gaya',
    subtitle: 'Ziarah & latihan meditasi mendalam',
    description: 'Menelusuri jejak sejarah Sang Buddha sembari memperdalam kesadaran dan welas asih.',
    cost: 42,
    companionCost: 38,
    minAge: 15,
    kind: 'ziarah',
    integrityGain: 4,
    approvalGain: 3,
    charismaGain: 2,
    healthGain: 4,
    stressRelief: 26,
    pressureRelief: 14,
  },
  {
    id: 'ziarah_konghucu',
    religions: ['konghucu'],
    title: 'Ziarah Budaya & Leluhur',
    subtitle: 'Bakul kebajikan & refleksi keluarga',
    description: 'Menghormati leluhur dan mempelajari nilai kebijaksanaan klasik bersama keluarga besar.',
    cost: 34,
    companionCost: 30,
    minAge: 15,
    kind: 'ziarah',
    integrityGain: 4,
    approvalGain: 3,
    charismaGain: 2,
    healthGain: 3,
    stressRelief: 22,
    pressureRelief: 14,
  },
  {
    id: 'retreat_ketenangan',
    religions: ['netral', 'islam', 'kristen', 'katolik', 'hindu', 'buddha', 'konghucu'],
    title: 'Retreat Ketenangan & Refleksi',
    subtitle: 'Pemulihan batin di alam tenang',
    description: 'Beristirahat sejenak dari hiruk-pikuk politik dan pekerjaan untuk memulihkan fokus hidup.',
    cost: 18,
    companionCost: 14,
    minAge: 15,
    kind: 'ziarah',
    integrityGain: 2,
    approvalGain: 1,
    charismaGain: 1,
    healthGain: 4,
    stressRelief: 22,
    pressureRelief: 12,
  },
];

export const FOUNDATION_INITIAL_CAPITAL_PRESETS = [100, 200, 350, 500, 1000] as const;
export const FOUNDATION_DONATE_PRESETS = [25, 50, 100, 250, 500] as const;

export const RANDOM_FOUNDATION_NAMES: string[] = [
  'Yayasan Cahaya Harapan Nusantara',
  'Yayasan Bakti Mandiri',
  'Yayasan Tunas Bangsa',
  'Yayasan Pelita Kasih',
  'Yayasan Bina Insan Mulia',
  'Yayasan Karya Sejahtera',
  'Yayasan Lentera Ilmu',
  'Yayasan Sinar Kebajikan',
  'Yayasan Amanah Warga',
  'Yayasan Cipta Asa',
];

export const RANDOM_ORPHANAGE_NAMES: string[] = [
  'Panti Asuhan Cahaya Harapan',
  'Rumah Yatim Kasih Nusantara',
  'Panti Bintang Kecil',
  'Graha Asuh Tunas Mulia',
  'Panti Harapan Bangsa',
  'Rumah Anak Ceria',
  'Panti Pelita Hati',
  'Wisma Kasih Bunda',
];

export const RANDOM_SHELTER_NAMES: string[] = [
  'Rumah Satwa Sahabat',
  'Suaka Kaki Empat',
  'Shelter Peduli Satwa',
  'Taman Satwa Harapan',
  'Panti Kasih Hewan',
  'Loka Satwa Mandiri',
  'Pondok Sahabat Bulu',
  'Rumah Pulih Satwa',
];

export const RANDOM_FACILITY_NAMES: Record<FacilityBlueprintId, string[]> = {
  perpustakaan: [
    'Perpustakaan Sinar Ilmu',
    'Rumah Baca Lentera Desa',
    'Perpustakaan Cahaya Aksara',
    'Pustaka Tunas Bangsa',
  ],
  rumah_singgah: [
    'Rumah Singgah Harapan',
    'Wisma Peduli Keluarga',
    'Rumah Teduh Pasien',
    'Graha Singgah Kasih',
  ],
  klinik_gratis: [
    'Klinik Sehat Bersama',
    'Klinik Peduli Rakyat',
    'Balai Kesehatan Harmoni',
    'Klinik Utama Bakti',
  ],
  balai_latihan: [
    'Balai Vokasi Karya Mandiri',
    'Pusat Pelatihan Pemuda Nusantara',
    'Balai Keterampilan Terampil',
    'Rumah Karya Kreatif',
  ],
  gedung_sekolah: [
    'Sekolah Harapan Nusantara',
    'Kompleks Pendidikan Tunas Ilmu',
    'Asrama & Sekolah Pelita Bangsa',
    'Sekolah Bakti Cendekia',
  ],
  taman_baca: [
    'Taman Baca Rimbun Ilmu',
    'Sudut Baca Pohon Teduh',
    'Taman Aksara Warga',
    'Saung Baca Ceria',
  ],
  taman_kota: [
    'Taman Lembah Hijau',
    'Taman Kota Harmoni',
    'Taman Bermain Ceria',
    'Taman Asri Nusantara',
  ],
  lapangan_warga: [
    'Gelanggang Pemuda Mandiri',
    'Lapangan Olahraga Bersatu',
    'Arena Komunitas Sehat',
    'Lapangan Karya Warga',
  ],
  masjid: [
    'Masjid Al-Falah',
    'Masjid Al-Ikhlas',
    'Masjid Nurul Huda',
    'Masjid Baiturrahman',
    'Masjid An-Nur',
  ],
  gereja: [
    'Gereja Kasih Sejati',
    'Gereja Damai Sentosa',
    'Gereja Immanuel Harapan',
    'Gereja Pelita Kasih',
  ],
  pura: [
    'Pura Dharma Kerti',
    'Pura Agung Tirta Sari',
    'Pura Luhur Santi',
    'Pura Candra Buana',
  ],
  vihara: [
    'Vihara Metta Karuna',
    'Vihara Dharma Cakra',
    'Vihara Bodhi Loka',
    'Vihara Santi Mandala',
  ],
  klenteng: [
    'Klenteng Harmoni Abadi',
    'Klenteng Tri Dharma',
    'Klenteng Cahaya Kebajikan',
    'Klenteng Sumber Berkah',
  ],
};

export function pickRandomName(pool: readonly string[], exclude?: string): string {
  if (pool.length === 0) return '';
  if (pool.length === 1) return pool[0];
  const filtered = exclude ? pool.filter((item) => item !== exclude) : pool;
  const list = filtered.length > 0 ? filtered : pool;
  return list[Math.floor(Math.random() * list.length)];
}

// ==========================================
// Aksi Publik, Mahasiswa & Kritik Pemerintah
// ==========================================

export const PUBLIC_ACTION_QUOTA_PER_YEAR = 3;

export type PublicActionCategory = 'mahasiswa' | 'kritik' | 'aksi_sipil';

export interface PublicActionDef {
  id: string;
  category: PublicActionCategory;
  title: string;
  subtitle: string;
  description: string;
  studentOnly?: boolean;
  minAge: number;
  costJt: number;
  intensity: 'rendah' | 'sedang' | 'tinggi';
  effectPreview: string;
  riskNote: string;
}

export const PUBLIC_ACTION_DEFS: PublicActionDef[] = [
  // Mahasiswa
  {
    id: 'demo_mahasiswa',
    category: 'mahasiswa',
    title: 'Ikut Demonstrasi Mahasiswa',
    subtitle: 'Aksi kampus & jalanan · Isu UKT, RUU & transparansi',
    description: 'Bergabung bersama aliansi BEM dan mahasiswa menyuarakan tuntutan publik di gedung DPRD/DPR.',
    studentOnly: true,
    minAge: 17,
    costJt: 0,
    intensity: 'tinggi',
    effectPreview: 'Populer +4..7 · Jaringan +3..5 · Pengaruh +7',
    riskNote: 'Risiko fisik (-2..5 kesehatan) & sorotan media jika aksi memanas.',
  },
  {
    id: 'kajian_kampus',
    category: 'mahasiswa',
    title: 'Diskusi Publik & Kajian Kampus',
    subtitle: 'Forum ilmiah · Diskusi kebijakan & konstitusi',
    description: 'Menjadi pembicara atau panitia diskusi lintas fakultas membahas isu ekonomi, hukum, dan demokrasi.',
    studentOnly: true,
    minAge: 17,
    costJt: 0,
    intensity: 'rendah',
    effectPreview: 'Cerdas +2 · Karisma +2 · Jaringan +3 · Pengaruh +4',
    riskNote: 'Risiko rendah, membangun reputasi intelektual sejak dini.',
  },
  {
    id: 'solidaritas_kampus',
    category: 'mahasiswa',
    title: 'Aksi Solidaritas & Pengabdian Warga',
    subtitle: 'Bakti sosial · Posko bantuan & advokasi rakyat',
    description: 'Menggalang logistik mahasiswa untuk membantu warga terdampak bencana atau penggusuran.',
    studentOnly: true,
    minAge: 17,
    costJt: 0,
    intensity: 'rendah',
    effectPreview: 'Integritas +2 · Populer +3 · Pengaruh +5',
    riskNote: 'Aman, memperkuat dukungan moral masyarakat.',
  },
  // Kritik Pemerintah
  {
    id: 'kritik_medsos',
    category: 'kritik',
    title: 'Utas Kritik di Media Sosial',
    subtitle: 'Suara digital · Bedah data & anggaran publik',
    description: 'Membagikan analisis tajam terkait kebijakan pemerintah, inflasi, atau pelayanan publik agar viral di warganet.',
    minAge: 17,
    costJt: 0,
    intensity: 'sedang',
    effectPreview: 'Populer +3..6 · Pengaruh +5 · Jaringan +1',
    riskNote: 'Berisiko memicu serangan buzzer (hoaks +3..6) atau teguran partai jika sedang menjabat.',
  },
  {
    id: 'opini_media',
    category: 'kritik',
    title: 'Tulis Opini di Media Nasional',
    subtitle: 'Kolom publik · Kritik konstruktif & solusi kebijakan',
    description: 'Menulis esai analisis di surat kabar nasional untuk mengkritisi regulasi dan menawarkan gagasan alternatif.',
    minAge: 18,
    costJt: 0,
    intensity: 'rendah',
    effectPreview: 'Cerdas +1 · Integritas +2 · Populer +3 · Pengaruh +5',
    riskNote: 'Risiko kecil, dihormati kalangan akademisi dan jurnalis.',
  },
  {
    id: 'audiensi_rdp',
    category: 'kritik',
    title: 'Audiensi / RDP dengan Pemerintah',
    subtitle: 'Jalur resmi · Sampaikan catatan & aspirasi warga',
    description: 'Hadir dalam rapat dengar pendapat bersama DPRD/kementerian membawa kajian masalah dan keluhan masyarakat.',
    minAge: 18,
    costJt: 5,
    intensity: 'sedang',
    effectPreview: 'Jaringan +4 · Integritas +2 · Populer +2 · Pengaruh +6',
    riskNote: 'Risiko moderat, kadang memicu gesekan jika berseberangan dengan pejabat.',
  },
  {
    id: 'petisi_warga',
    category: 'kritik',
    title: 'Galang Petisi Warga & Uji Publik',
    subtitle: 'Tekanan sipil · Tanda tangan kolektif',
    description: 'Menginisiasi petisi daring dan pengumpulan tanda tangan menuntut evaluasi proyek atau kebijakan bermasalah.',
    minAge: 17,
    costJt: 2,
    intensity: 'sedang',
    effectPreview: 'Populer +4 · Integritas +2 · Jaringan +2 · Pengaruh +6',
    riskNote: 'Bisa memicu sorotan tekanan politik jika menyentuh proyek besar.',
  },
  // Aksi Sipil & Kemasyarakatan
  {
    id: 'aksi_jalanan',
    category: 'aksi_sipil',
    title: 'Aksi Turun ke Jalan (Sipil / Buruh / Lingkungan)',
    subtitle: 'Unjuk rasa terbuka · Koalisi masyarakat sipil',
    description: 'Ikut turun berorasi dalam aksi damai anti-korupsi, hak buruh, atau penyelamatan lingkungan hidup.',
    minAge: 17,
    costJt: 0,
    intensity: 'tinggi',
    effectPreview: 'Populer +5..8 · Jaringan +3 · Integritas +2 · Pengaruh +8',
    riskNote: 'Risiko seimbang: kelelahan fisik (-3..6 kesehatan), sorotan hoaks/tekanan bila ricuh.',
  },
  {
    id: 'relawan_bencana',
    category: 'aksi_sipil',
    title: 'Relawan Bencana & Kerja Bakti Daerah',
    subtitle: 'Aksi nyata · Logistik, evakuasi & sanitasi',
    description: 'Turun langsung membantu evakuasi warga, dapur umum, dan pemulihan lingkungan bersama komunitas lokal.',
    minAge: 17,
    costJt: 0,
    intensity: 'rendah',
    effectPreview: 'Integritas +3 · Populer +3 · Jaringan +2 · Pengaruh +5',
    riskNote: 'Berdampak positif luas dan menumbuhkan kepercayaan warga.',
  },
];

export const COMMUNITY_CONTACT_ROLES: {
  id: 'jurnalis' | 'aktivis' | 'tokoh_agama' | 'pengusaha' | 'akademisi';
  label: string;
  orgs: string[];
  bonusHint: string;
}[] = [
  {
    id: 'jurnalis',
    label: 'Jurnalis Senior',
    orgs: ['Redaksi Harian Nusantara', 'Desk Politik TV Nasional', 'Portal Investigasi Independent', 'Radio Suara Publik'],
    bonusHint: 'Populer & kontrol media',
  },
  {
    id: 'aktivis',
    label: 'Aktivis LSM',
    orgs: ['Koalisi Anti-Korupsi Daerah', 'Wahana Lingkungan Rakyat', 'Lembaga Bantuan Hukum Warga', 'Forum Transparansi Anggaran'],
    bonusHint: 'Integritas & pengaruh sipil',
  },
  {
    id: 'tokoh_agama',
    label: 'Tokoh Agama',
    orgs: ['Majelis Kerukunan Umat', 'Pesantren / Komunitas Iman', 'Forum Lintas Agama Daerah', 'Yayasan Dakwah & Sosial'],
    bonusHint: 'Integritas & suara akar rumput',
  },
  {
    id: 'pengusaha',
    label: 'Pengusaha Daerah',
    orgs: ['KADIN Daerah', 'Asosiasi UMKM Nusantara', 'Himpunan Pengusaha Muda', 'Koperasi Niaga Sentosa'],
    bonusHint: 'Jaringan & dukungan dana',
  },
  {
    id: 'akademisi',
    label: 'Akademisi / Guru Besar',
    orgs: ['Pusat Studi Kebijakan Publik', 'Fakultas Hukum & Pemerintahan', 'Lembaga Survei Nasional', 'Forum Ekonom Kampus'],
    bonusHint: 'Kecerdasan & kredibilitas',
  },
];

