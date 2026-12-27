export type PartyActivityCategory = 'organisasi' | 'edukasi' | 'sosial';

export type PartyActivityId =
  | 'rapat'
  | 'musda'
  | 'kaderisasi'
  | 'pendidikan_politik'
  | 'safari_politik'
  | 'diskusi_publik'
  | 'bazar_rakyat'
  | 'panggung_rakyat'
  | 'bakti_sosial'
  | 'turun_warga'
  | 'galang_dana';

export interface PartyActivityDef {
  id: PartyActivityId;
  category: PartyActivityCategory;
  name: string;
  shortDesc: string;
  /** Biaya pribadi dalam juta Rupiah (0 = gratis / didukung kas partai) */
  personalCostJt: number;
  loyaltyDelta: number;
  popularitasDelta: number;
  jaringanDelta: number;
  integritasDelta: number;
  treasuryDelta: number;
  cadreDelta: number;
  solidarityDelta: number;
  electabilityDelta: number;
  ottRiskDelta: number;
  effectHint: string;
  outcomeNote: string;
}

export const MAX_PARTY_ACTIONS_PER_YEAR = 2;

export const PARTY_ACTIVITY_CATEGORIES: {
  id: 'all' | PartyActivityCategory;
  label: string;
}[] = [
  { id: 'all', label: 'Semua' },
  { id: 'organisasi', label: 'Organisasi' },
  { id: 'edukasi', label: 'Edukasi' },
  { id: 'sosial', label: 'Sosial & Massa' },
];

/**
 * Daftar kegiatan nyata partai politik di Indonesia merujuk fungsi UU Partai Politik:
 * konsolidasi organisasi, pendidikan politik/kaderisasi, serta pelayanan sosial-budaya.
 */
export const PARTY_ACTIVITIES: PartyActivityDef[] = [
  {
    id: 'rapat',
    category: 'organisasi',
    name: 'Rakernas / Rapat Kerja',
    shortDesc: 'Evaluasi program tahunan bersama pengurus pusat dan daerah serta rumusan strategi pemilu.',
    personalCostJt: 0,
    loyaltyDelta: 6,
    popularitasDelta: 0,
    jaringanDelta: 3,
    integritasDelta: 0,
    treasuryDelta: 0,
    cadreDelta: 1,
    solidarityDelta: 2,
    electabilityDelta: 0.1,
    ottRiskDelta: 0,
    effectHint: 'Loyalitas +6 · Jaringan +3 · Solid +2',
    outcomeNote: 'Rakernas berhasil menyatukan target struktur dan memperkuat loyalitas Anda di internal partai.',
  },
  {
    id: 'musda',
    category: 'organisasi',
    name: 'Musda / Muscab',
    shortDesc: 'Musyawarah tingkat daerah untuk menyegarkan kepengurusan cabang dan program lokal.',
    personalCostJt: 0,
    loyaltyDelta: 5,
    popularitasDelta: 1,
    jaringanDelta: 3,
    integritasDelta: 0,
    treasuryDelta: 0,
    cadreDelta: 2,
    solidarityDelta: 2,
    electabilityDelta: 0.2,
    ottRiskDelta: 0,
    effectHint: 'Loyalitas +5 · Kader +2 · Jaringan +3',
    outcomeNote: 'Musda merapikan barisan pengurus cabang dan menghidupkan mesin politik daerah.',
  },
  {
    id: 'kaderisasi',
    category: 'organisasi',
    name: 'Kaderisasi Berjenjang',
    shortDesc: 'Pelatihan ideologi, tata kelola publik, dan kepemimpinan bagi anggota muda partai.',
    personalCostJt: 0,
    loyaltyDelta: 5,
    popularitasDelta: 0,
    jaringanDelta: 2,
    integritasDelta: 2,
    treasuryDelta: 0,
    cadreDelta: 3,
    solidarityDelta: 1,
    electabilityDelta: 0.1,
    ottRiskDelta: 0,
    effectHint: 'Kader +3 · Loyalitas +5 · Integritas +2',
    outcomeNote: 'Kaderisasi melahirkan barisan juru bicara dan calon pemimpin muda yang lebih berintegritas.',
  },
  {
    id: 'pendidikan_politik',
    category: 'edukasi',
    name: 'Pendidikan Politik',
    shortDesc: 'Penyuluhan hak warga negara, literasi pemilu, dan kampanye anti politik uang.',
    personalCostJt: 0,
    loyaltyDelta: 4,
    popularitasDelta: 2,
    jaringanDelta: 2,
    integritasDelta: 3,
    treasuryDelta: 0,
    cadreDelta: 1,
    solidarityDelta: 0,
    electabilityDelta: 0.2,
    ottRiskDelta: -1,
    effectHint: 'Integritas +3 · Populer +2 · Loyalitas +4',
    outcomeNote: 'Program pendidikan politik meningkatkan kepercayaan publik terhadap citra bersih partai.',
  },
  {
    id: 'safari_politik',
    category: 'edukasi',
    name: 'Safari Politik Daerah',
    shortDesc: 'Kunjungan keliling ke ranting, tokoh masyarakat, dan komunitas akar rumput lintas wilayah.',
    personalCostJt: 15,
    loyaltyDelta: 4,
    popularitasDelta: 4,
    jaringanDelta: 4,
    integritasDelta: 0,
    treasuryDelta: 0,
    cadreDelta: 1,
    solidarityDelta: 1,
    electabilityDelta: 0.4,
    ottRiskDelta: 0,
    effectHint: 'Populer +4 · Jaringan +4 · Elektab. +0,4%',
    outcomeNote: 'Safari politik mempererat koneksi ke tokoh daerah dan mendongkrak elektabilitas partai.',
  },
  {
    id: 'diskusi_publik',
    category: 'edukasi',
    name: 'Diskusi Publik & Sarasehan',
    shortDesc: 'Forum dialog kebijakan bersama akademisi, media lokal, dan perwakilan mahasiswa.',
    personalCostJt: 0,
    loyaltyDelta: 3,
    popularitasDelta: 2,
    jaringanDelta: 3,
    integritasDelta: 2,
    treasuryDelta: 0,
    cadreDelta: 0,
    solidarityDelta: 0,
    electabilityDelta: 0.2,
    ottRiskDelta: 0,
    effectHint: 'Jaringan +3 · Populer +2 · Integritas +2',
    outcomeNote: 'Gagasan kebijakan dari sarasehan mendapat sorotan positif dari kalangan muda dan media.',
  },
  {
    id: 'bazar_rakyat',
    category: 'sosial',
    name: 'Bazar Rakyat & Sembako Murah',
    shortDesc: 'Pasar murah sembako bersubsidi dan lapak UMKM binaan untuk meringankan beban warga.',
    personalCostJt: 20,
    loyaltyDelta: 4,
    popularitasDelta: 5,
    jaringanDelta: 2,
    integritasDelta: 1,
    treasuryDelta: -1,
    cadreDelta: 0,
    solidarityDelta: 1,
    electabilityDelta: 0.5,
    ottRiskDelta: 0,
    effectHint: 'Populer +5 · Elektab. +0,5% · Loyalitas +4',
    outcomeNote: 'Antrean warga ramai namun tertib; produk UMKM lokal laris dan simpati masyarakat menguat.',
  },
  {
    id: 'panggung_rakyat',
    category: 'sosial',
    name: 'Panggung Rakyat & Pentas Budaya',
    shortDesc: 'Hiburan musik daerah, seni tradisional, dan senam sehat untuk merangkul massa luas.',
    personalCostJt: 25,
    loyaltyDelta: 3,
    popularitasDelta: 6,
    jaringanDelta: 2,
    integritasDelta: 0,
    treasuryDelta: -2,
    cadreDelta: 0,
    solidarityDelta: 2,
    electabilityDelta: 0.6,
    ottRiskDelta: 0,
    effectHint: 'Populer +6 · Elektab. +0,6% · Solid +2',
    outcomeNote: 'Ribuan warga menghadiri panggung rakyat dan mengenal visi partai lewat suasana akrab.',
  },
  {
    id: 'bakti_sosial',
    category: 'sosial',
    name: 'Bakti Sosial & Donor Darah',
    shortDesc: 'Layanan cek kesehatan gratis, donor darah, dan santunan bagi warga terdampak bencana.',
    personalCostJt: 10,
    loyaltyDelta: 4,
    popularitasDelta: 4,
    jaringanDelta: 1,
    integritasDelta: 2,
    treasuryDelta: -1,
    cadreDelta: 0,
    solidarityDelta: 1,
    electabilityDelta: 0.3,
    ottRiskDelta: -1,
    effectHint: 'Populer +4 · Integritas +2 · Elektab. +0,3%',
    outcomeNote: 'Aksi kemanusiaan membantu warga secara langsung dan memperkuat reputasi sosial partai.',
  },
  {
    id: 'galang_dana',
    category: 'organisasi',
    name: 'Galang Dana Internal',
    shortDesc: 'Menghimpun iuran simpatisan dan donatur usaha untuk memperkuat kas operasional partai.',
    personalCostJt: 0,
    loyaltyDelta: 5,
    popularitasDelta: 0,
    jaringanDelta: 2,
    integritasDelta: -1,
    treasuryDelta: 4,
    cadreDelta: 0,
    solidarityDelta: 0,
    electabilityDelta: 0,
    ottRiskDelta: 3,
    effectHint: 'Kas +4 · Loyalitas +5 · Risiko OTT +3%',
    outcomeNote: 'Kas partai bertambah untuk logistik kampanye, namun sumber dana tetap rawan sorotan pengawas.',
  },
];

export const PARTY_ACTIVITY_MAP: Record<string, PartyActivityDef> = Object.fromEntries(
  PARTY_ACTIVITIES.map((a) => [a.id, a]),
);
