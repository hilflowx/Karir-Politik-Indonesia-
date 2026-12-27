import { getTierConfig, TierProgramDef } from './politicalTiers';
import { CampaignPromise } from '../types/game';

export type PromiseCategory = CampaignPromise['category'];

export const WALIKOTA_PROGRAMS: TierProgramDef[] = [
  {
    id: 'wk_drainase_trotoar',
    title: 'Normalisasi Drainase & Trotoar Kota',
    cost: 0,
    category: 'pembangunan',
    budgetTag: 'APBD Kota',
    promiseCategory: 'infrastruktur',
    effectHint: 'Kepercayaan +7 · Ekonomi +3 · Publik +4',
    trustDelta: 7,
    approvalDelta: 4,
    ecoDelta: 3,
    ottRiskDelta: 1,
    statDelta: { jaringan: 1 },
  },
  {
    id: 'wk_trans_kota',
    title: 'Bus Kota & Parkir Digital',
    cost: 0,
    category: 'pelayanan',
    budgetTag: 'APBD / Retribusi',
    promiseCategory: 'infrastruktur',
    effectHint: 'Kepercayaan +6 · Publik +4 · Ekonomi +3',
    trustDelta: 6,
    approvalDelta: 4,
    ecoDelta: 3,
    ottRiskDelta: 0,
    statDelta: { popularitas: 2 },
  },
  {
    id: 'wk_pasar_rth',
    title: 'Revitalisasi Pasar Rakyat & RTH',
    cost: 0,
    category: 'pembangunan',
    budgetTag: 'APBD Kota',
    promiseCategory: 'ekonomi',
    effectHint: 'Kepercayaan +7 · Ekonomi +4 · Populer +3',
    trustDelta: 7,
    approvalDelta: 3,
    ecoDelta: 4,
    ottRiskDelta: 1,
    statDelta: { popularitas: 3, jaringan: 1 },
  },
  {
    id: 'wk_sd_smp_kota',
    title: 'SD/SMP Gratis & Seragam Pelajar',
    cost: 0,
    category: 'pelayanan',
    budgetTag: 'Dana Pendidikan',
    promiseCategory: 'pendidikan',
    effectHint: 'Kepercayaan +8 · Publik +6 · Integritas +2',
    trustDelta: 8,
    approvalDelta: 6,
    ecoDelta: 1,
    ottRiskDelta: -1,
    statDelta: { integritas: 2, popularitas: 2 },
  },
  {
    id: 'wk_tpst_pdam',
    title: 'TPST Modern & Air Bersih PDAM',
    cost: 0,
    category: 'kebijakan',
    budgetTag: 'APBD / BUMD',
    promiseCategory: 'kesehatan',
    effectHint: 'Kepercayaan +7 · Publik +4 · Integritas +2',
    trustDelta: 7,
    approvalDelta: 4,
    ecoDelta: 2,
    ottRiskDelta: -1,
    statDelta: { integritas: 2, kesehatan: 1 },
  },
  {
    id: 'wk_bansos_kota',
    title: 'Bansos Lansia & Pekerja Informal',
    cost: 0,
    category: 'bansos',
    budgetTag: 'Belanja Bansos',
    promiseCategory: 'kesejahteraan',
    effectHint: 'Kepercayaan +7 · Publik +6 · Populer +3',
    trustDelta: 7,
    approvalDelta: 6,
    ecoDelta: 0,
    ottRiskDelta: 0,
    statDelta: { popularitas: 3 },
  },
];

export const DPD_RI_PROGRAMS: TierProgramDef[] = [
  {
    id: 'dpd_dak_dbh',
    title: 'Perjuangkan Kenaikan DAK & DBH Provinsi',
    cost: 0,
    category: 'kebijakan',
    budgetTag: 'Komite IV DPD',
    promiseCategory: 'ekonomi',
    effectHint: 'Kepercayaan +8 · Ekonomi +3 · Publik +4',
    trustDelta: 8,
    approvalDelta: 4,
    ecoDelta: 3,
    ottRiskDelta: 0,
    statDelta: { jaringan: 3, popularitas: 2 },
  },
  {
    id: 'dpd_otonomi',
    title: 'Evaluasi Otonomi & Pemekaran Daerah',
    cost: 0,
    category: 'kebijakan',
    budgetTag: 'Komite I DPD',
    promiseCategory: 'integritas',
    effectHint: 'Kepercayaan +7 · Integritas +3 · Jaringan +2',
    trustDelta: 7,
    approvalDelta: 3,
    ecoDelta: 1,
    ottRiskDelta: -1,
    statDelta: { integritas: 3, jaringan: 2 },
  },
  {
    id: 'dpd_desa_batas',
    title: 'Pengawasan Dana Desa & Perbatasan',
    cost: 0,
    category: 'pelayanan',
    budgetTag: 'Komite I DPD',
    promiseCategory: 'infrastruktur',
    effectHint: 'Kepercayaan +7 · Publik +4 · OTT -2',
    trustDelta: 7,
    approvalDelta: 4,
    ecoDelta: 1,
    ottRiskDelta: -2,
    statDelta: { integritas: 2, popularitas: 1 },
  },
  {
    id: 'dpd_pangan_sda',
    title: 'Advokasi Pangan & Energi Daerah',
    cost: 0,
    category: 'pembangunan',
    budgetTag: 'Komite II DPD',
    promiseCategory: 'ekonomi',
    effectHint: 'Kepercayaan +7 · Ekonomi +4 · Jaringan +2',
    trustDelta: 7,
    approvalDelta: 3,
    ecoDelta: 4,
    ottRiskDelta: 0,
    statDelta: { jaringan: 2, kecerdasan: 1 },
  },
  {
    id: 'dpd_guru_nakes',
    title: 'Usulan Pemerataan Guru & Nakes',
    cost: 0,
    category: 'pelayanan',
    budgetTag: 'Komite III DPD',
    promiseCategory: 'pendidikan',
    effectHint: 'Kepercayaan +8 · Publik +5 · Integritas +2',
    trustDelta: 8,
    approvalDelta: 5,
    ecoDelta: 1,
    ottRiskDelta: 0,
    statDelta: { integritas: 2, popularitas: 2 },
  },
  {
    id: 'dpd_reses_prov',
    title: 'Serap Aspirasi Kab/Kota Se-Provinsi',
    cost: 0,
    category: 'bansos',
    budgetTag: 'Reses Senator',
    promiseCategory: 'kesejahteraan',
    effectHint: 'Kepercayaan +7 · Populer +4 · Jaringan +3',
    trustDelta: 7,
    approvalDelta: 4,
    ecoDelta: 0,
    ottRiskDelta: 0,
    statDelta: { popularitas: 4, jaringan: 3 },
  },
];

export interface YearlyPriorityNeed {
  id: string;
  label: string;
  targetCategory: PromiseCategory | 'integritas';
}

export function detectYearlyPriorityNeed(input: {
  year: number;
  ottRisk: number;
  publicApproval: number;
  modalEkonomi: number;
  integritas: number;
  budget: {
    pendidikan: number;
    kesehatan: number;
    infrastruktur: number;
    bansos: number;
  };
}): YearlyPriorityNeed {
  if (input.ottRisk >= 28 || input.integritas < 55) {
    return { id: 'integritas', label: 'Audit & Integritas', targetCategory: 'integritas' };
  }
  if (input.publicApproval < 58) {
    return { id: 'kesejahteraan', label: 'Pulihkan Kepercayaan Publik', targetCategory: 'kesejahteraan' };
  }
  if (input.modalEkonomi < 52) {
    return { id: 'ekonomi', label: 'Dorong Ekonomi & Daya Beli', targetCategory: 'ekonomi' };
  }
  if (input.budget.kesehatan < 18) {
    return { id: 'kesehatan', label: 'Penguatan Kesehatan', targetCategory: 'kesehatan' };
  }
  if (input.budget.pendidikan < 18) {
    return { id: 'pendidikan', label: 'Kualitas Pendidikan', targetCategory: 'pendidikan' };
  }
  if (input.budget.infrastruktur < 18) {
    return { id: 'infrastruktur', label: 'Infrastruktur & Layanan', targetCategory: 'infrastruktur' };
  }
  const cycle: YearlyPriorityNeed[] = [
    { id: 'ekonomi', label: 'Pertumbuhan Ekonomi', targetCategory: 'ekonomi' },
    { id: 'infrastruktur', label: 'Layanan & Infrastruktur', targetCategory: 'infrastruktur' },
    { id: 'kesejahteraan', label: 'Kesejahteraan Warga', targetCategory: 'kesejahteraan' },
    { id: 'pendidikan', label: 'SDM & Pendidikan', targetCategory: 'pendidikan' },
    { id: 'kesehatan', label: 'Kesehatan Publik', targetCategory: 'kesehatan' },
    { id: 'integritas', label: 'Reformasi Tata Kelola', targetCategory: 'integritas' },
  ];
  return cycle[Math.abs(input.year) % cycle.length];
}

export function selectYearlyPrograms(
  pool: TierProgramDef[],
  year: number,
  need: YearlyPriorityNeed,
  count = 4,
): { programs: TierProgramDef[]; priorityIds: string[] } {
  if (pool.length <= count) {
    const priorityIds = pool
      .filter((p) => p.promiseCategory === need.targetCategory)
      .map((p) => p.id);
    return { programs: pool, priorityIds };
  }
  const seed = Math.abs(year * 31 + need.id.length * 7);
  const rotated = pool.map((_, i) => pool[(i + (seed % pool.length)) % pool.length]);
  const matching = rotated.filter((p) => p.promiseCategory === need.targetCategory);
  const others = rotated.filter((p) => p.promiseCategory !== need.targetCategory);
  const selected = [...matching.slice(0, 2), ...others].slice(0, count);
  const priorityIds = selected
    .filter((p) => p.promiseCategory === need.targetCategory)
    .map((p) => p.id);
  return { programs: selected, priorityIds };
}

export const EXTRA_TIER_PROGRAMS: Record<number, TierProgramDef[]> = {
  1: [
    { id: 'kd_siskamling', title: 'Penguatan Siskamling & Pos Ronda RT', cost: 0, category: 'pelayanan', budgetTag: 'Swadaya RT', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +6 · Publik +4 · Jaringan +2', trustDelta: 6, approvalDelta: 4, ecoDelta: 0, ottRiskDelta: 0, statDelta: { popularitas: 2, jaringan: 2 } },
    { id: 'kd_posyandu', title: 'Dukung Layanan Posyandu & Lansia', cost: 0, category: 'pelayanan', budgetTag: 'Kas Warga', promiseCategory: 'kesehatan', effectHint: 'Kepercayaan +6 · Publik +4 · Integritas +2', trustDelta: 6, approvalDelta: 4, ecoDelta: 0, ottRiskDelta: 0, statDelta: { integritas: 2, kesehatan: 1 } },
    { id: 'kd_transparan', title: 'Laporan Kas Ranting Terbuka', cost: 0, category: 'kebijakan', budgetTag: 'Internal', promiseCategory: 'integritas', effectHint: 'Kepercayaan +7 · Integritas +3 · OTT -2', trustDelta: 7, approvalDelta: 2, ecoDelta: 0, ottRiskDelta: -2, statDelta: { integritas: 3 } },
  ],
  2: [
    { id: 'dpc_umkm', title: 'Bazar & Pelatihan UMKM Kecamatan', cost: 0, category: 'pembangunan', budgetTag: 'Kas DPC', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +7 · Ekonomi +3 · Populer +2', trustDelta: 7, approvalDelta: 3, ecoDelta: 3, ottRiskDelta: 0, statDelta: { popularitas: 2, jaringan: 2 } },
    { id: 'dpc_beasiswa', title: 'Kelas Belajar Gratis Anak Kader', cost: 0, category: 'pelayanan', budgetTag: 'Gotong Royong', promiseCategory: 'pendidikan', effectHint: 'Kepercayaan +7 · Publik +4 · Cerdas +1', trustDelta: 7, approvalDelta: 4, ecoDelta: 1, ottRiskDelta: 0, statDelta: { kecerdasan: 1, popularitas: 2 } },
    { id: 'dpc_verif_kader', title: 'Pemutakhiran Data Anggota & Saksi', cost: 0, category: 'organisasi', budgetTag: 'Internal', promiseCategory: 'integritas', effectHint: 'Kepercayaan +6 · Integritas +3 · Jaringan +2', trustDelta: 6, approvalDelta: 1, ecoDelta: 0, ottRiskDelta: -2, statDelta: { integritas: 3, jaringan: 2 } },
  ],
  3: [
    { id: 'dk_banggar', title: 'Kawal Transparansi APBD & Pokir', cost: 0, category: 'kebijakan', budgetTag: 'Banggar DPRD', promiseCategory: 'integritas', effectHint: 'Kepercayaan +8 · Integritas +3 · OTT -3', trustDelta: 8, approvalDelta: 3, ecoDelta: 1, ottRiskDelta: -3, statDelta: { integritas: 3 } },
    { id: 'dk_jalan_desa', title: 'Advokasi Perbaikan Jalan Penghubung', cost: 0, category: 'pembangunan', budgetTag: 'Pokir / APBD', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +7 · Ekonomi +3 · Publik +4', trustDelta: 7, approvalDelta: 4, ecoDelta: 3, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
    { id: 'dk_pangan', title: 'Pantau Harga Pasar & Pupuk Petani', cost: 0, category: 'bansos', budgetTag: 'Pengawasan', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +7 · Publik +4 · Ekonomi +2', trustDelta: 7, approvalDelta: 4, ecoDelta: 2, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
  ],
  4: [
    { id: 'bp_mpp', title: 'Percepatan Mal Pelayanan Publik (MPP)', cost: 0, category: 'pelayanan', budgetTag: 'APBD', promiseCategory: 'integritas', effectHint: 'Kepercayaan +8 · Publik +5 · OTT -2', trustDelta: 8, approvalDelta: 5, ecoDelta: 2, ottRiskDelta: -2, statDelta: { integritas: 2, popularitas: 2 } },
    { id: 'bp_iriga', title: 'Perbaikan Irigasi & Gudang Pangan', cost: 0, category: 'pembangunan', budgetTag: 'DAK / APBD', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +7 · Ekonomi +4 · Publik +3', trustDelta: 7, approvalDelta: 3, ecoDelta: 4, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
    { id: 'bp_stunting', title: 'Operasi Posyandu & Tekan Stunting', cost: 0, category: 'bansos', budgetTag: 'APBD Kes.', promiseCategory: 'kesehatan', effectHint: 'Kepercayaan +8 · Publik +5 · Sehat +1', trustDelta: 8, approvalDelta: 5, ecoDelta: 1, ottRiskDelta: 0, statDelta: { kesehatan: 1, popularitas: 3 } },
  ],
  5: [
    { id: 'dp_bumd', title: 'Audit Kinerja & Dividen BUMD Prov.', cost: 0, category: 'kebijakan', budgetTag: 'Komisi II', promiseCategory: 'integritas', effectHint: 'Kepercayaan +8 · Integritas +3 · OTT -3', trustDelta: 8, approvalDelta: 2, ecoDelta: 3, ottRiskDelta: -3, statDelta: { integritas: 3 } },
    { id: 'dp_smk', title: 'Usul Anggaran SMK & Beasiswa Prov.', cost: 0, category: 'pelayanan', budgetTag: 'APBD Prov.', promiseCategory: 'pendidikan', effectHint: 'Kepercayaan +7 · Publik +4 · Cerdas +1', trustDelta: 7, approvalDelta: 4, ecoDelta: 2, ottRiskDelta: 0, statDelta: { kecerdasan: 1, popularitas: 2 } },
    { id: 'dp_banjir', title: 'Kawal Normalisasi Sungai Lintas Kab.', cost: 0, category: 'pembangunan', budgetTag: 'APBD Prov.', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +7 · Publik +4 · Ekonomi +2', trustDelta: 7, approvalDelta: 4, ecoDelta: 2, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
  ],
  6: [
    { id: 'gv_ump', title: 'Mediasi Upah Minimum & Investasi', cost: 0, category: 'kebijakan', budgetTag: 'SK Gubernur', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +8 · Ekonomi +4 · Publik +3', trustDelta: 8, approvalDelta: 3, ecoDelta: 4, ottRiskDelta: 0, statDelta: { jaringan: 3 } },
    { id: 'gv_trans', title: 'Integrasi Transportasi Antar-Kota', cost: 0, category: 'pembangunan', budgetTag: 'APBD Prov.', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +8 · Publik +5 · Ekonomi +3', trustDelta: 8, approvalDelta: 5, ecoDelta: 3, ottRiskDelta: 0, statDelta: { popularitas: 3 } },
    { id: 'gv_rs_prov', title: 'Peningkatan RS Rujukan Provinsi', cost: 0, category: 'pelayanan', budgetTag: 'DAK / APBD', promiseCategory: 'kesehatan', effectHint: 'Kepercayaan +8 · Publik +5 · Integritas +1', trustDelta: 8, approvalDelta: 5, ecoDelta: 1, ottRiskDelta: -1, statDelta: { kesehatan: 1, popularitas: 2 } },
  ],
  7: [
    { id: 'dpr_ruu_pdp', title: 'Bahas RUU Perlindungan & Reformasi', cost: 0, category: 'kebijakan', budgetTag: 'Prolegnas', promiseCategory: 'integritas', effectHint: 'Kepercayaan +8 · Integritas +3 · OTT -2', trustDelta: 8, approvalDelta: 3, ecoDelta: 2, ottRiskDelta: -2, statDelta: { integritas: 3, kecerdasan: 1 } },
    { id: 'dpr_apbn', title: 'Rapat Banggar Awasi Defisit APBN', cost: 0, category: 'kebijakan', budgetTag: 'Banggar DPR', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +8 · Ekonomi +4 · Jaringan +2', trustDelta: 8, approvalDelta: 3, ecoDelta: 4, ottRiskDelta: -1, statDelta: { jaringan: 2 } },
    { id: 'dpr_beasiswa', title: 'Perjuangkan KIP Kuliah & Sekolah 3T', cost: 0, category: 'bansos', budgetTag: 'Komisi X', promiseCategory: 'pendidikan', effectHint: 'Kepercayaan +8 · Publik +5 · Populer +3', trustDelta: 8, approvalDelta: 5, ecoDelta: 1, ottRiskDelta: 0, statDelta: { popularitas: 3 } },
  ],
  9: [
    { id: 'pr_hilir', title: 'Percepatan Hilirisasi & Industri Hijau', cost: 0, category: 'pembangunan', budgetTag: 'APBN / PSN', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +9 · Ekonomi +6 · Jaringan +2', trustDelta: 9, approvalDelta: 4, ecoDelta: 6, ottRiskDelta: 0, statDelta: { jaringan: 2, popularitas: 2 } },
    { id: 'pr_audit_nas', title: 'Satgas Reformasi & Anti-Korupsi', cost: 0, category: 'kebijakan', budgetTag: 'Perpres', promiseCategory: 'integritas', effectHint: 'Kepercayaan +9 · Integritas +5 · OTT -5', trustDelta: 9, approvalDelta: 5, ecoDelta: 1, ottRiskDelta: -5, statDelta: { integritas: 5 } },
    { id: 'pr_kes_nas', title: 'Layanan Kesehatan & Pangan Merata', cost: 0, category: 'bansos', budgetTag: 'APBN', promiseCategory: 'kesehatan', effectHint: 'Kepercayaan +9 · Publik +6 · Populer +3', trustDelta: 9, approvalDelta: 6, ecoDelta: 2, ottRiskDelta: 0, statDelta: { popularitas: 3 } },
  ],
};

export function buildMinisterPrograms(ministerialTitle?: string | null): TierProgramDef[] {
  const raw = (ministerialTitle ?? '').trim();
  const key = raw.toLowerCase();

  if (key.includes('keuangan')) {
    return [
      { id: 'mk_pajak', title: 'Reformasi Pajak Digital (Coretax)', cost: 0, category: 'kebijakan', budgetTag: 'APBN', promiseCategory: 'integritas', effectHint: 'Kepercayaan +8 · Ekonomi +4 · OTT -3', trustDelta: 8, approvalDelta: 3, ecoDelta: 4, ottRiskDelta: -3, statDelta: { integritas: 3, kecerdasan: 1 } },
      { id: 'mk_subsidi', title: 'Ketepatan Subsidi Energi & Pangan', cost: 0, category: 'bansos', budgetTag: 'APBN', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +8 · Publik +5 · Ekonomi +2', trustDelta: 8, approvalDelta: 5, ecoDelta: 2, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
      { id: 'mk_kur', title: 'Perluasan Pembiayaan KUR UMKM', cost: 0, category: 'pembangunan', budgetTag: 'APBN / Bank', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +7 · Ekonomi +5 · Jaringan +2', trustDelta: 7, approvalDelta: 4, ecoDelta: 5, ottRiskDelta: 0, statDelta: { jaringan: 2 } },
      { id: 'mk_tkd', title: 'Transfer Daerah (DAK/DBH) Tepat Waktu', cost: 0, category: 'pelayanan', budgetTag: 'APBN', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +7 · Jaringan +4 · Publik +3', trustDelta: 7, approvalDelta: 3, ecoDelta: 3, ottRiskDelta: -1, statDelta: { jaringan: 4 } },
      { id: 'mk_audit', title: 'Audit Serapan & Efisiensi K/L', cost: 0, category: 'kebijakan', budgetTag: 'Internal', promiseCategory: 'integritas', effectHint: 'Kepercayaan +7 · Integritas +4 · OTT -4', trustDelta: 7, approvalDelta: 3, ecoDelta: 2, ottRiskDelta: -4, statDelta: { integritas: 4 } },
      { id: 'mk_rupiah', title: 'Stabilitas Fiskal & Surat Berharga', cost: 0, category: 'kebijakan', budgetTag: 'APBN', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +6 · Ekonomi +5 · Cerdas +1', trustDelta: 6, approvalDelta: 2, ecoDelta: 5, ottRiskDelta: 0, statDelta: { kecerdasan: 1, jaringan: 2 } },
      { id: 'mk_beasiswa', title: 'Perluasan Dana Abadi LPDP & Riset', cost: 0, category: 'bansos', budgetTag: 'LPDP / APBN', promiseCategory: 'pendidikan', effectHint: 'Kepercayaan +8 · Publik +4 · Cerdas +2', trustDelta: 8, approvalDelta: 4, ecoDelta: 2, ottRiskDelta: 0, statDelta: { kecerdasan: 2 } },
      { id: 'mk_jkn', title: 'Pastikan Likuiditas Dana JKN / BPJS', cost: 0, category: 'pelayanan', budgetTag: 'APBN Kes.', promiseCategory: 'kesehatan', effectHint: 'Kepercayaan +7 · Publik +5 · Integritas +1', trustDelta: 7, approvalDelta: 5, ecoDelta: 1, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
    ];
  }

  if (key.includes('dalam negeri')) {
    return [
      { id: 'md_apbd', title: 'Sinkronisasi APBD Seluruh Daerah', cost: 0, category: 'kebijakan', budgetTag: 'DIPA Kemendagri', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +8 · Ekonomi +3 · Jaringan +3', trustDelta: 8, approvalDelta: 3, ecoDelta: 3, ottRiskDelta: -1, statDelta: { jaringan: 3 } },
      { id: 'md_ikd', title: 'Digitalisasi KTP (IKD) & Dukcapil', cost: 0, category: 'pelayanan', budgetTag: 'APBN', promiseCategory: 'integritas', effectHint: 'Kepercayaan +8 · Publik +5 · Integritas +3', trustDelta: 8, approvalDelta: 5, ecoDelta: 2, ottRiskDelta: -2, statDelta: { integritas: 3, popularitas: 2 } },
      { id: 'md_evaluasi', title: 'Evaluasi Kinerja Kepala Daerah', cost: 0, category: 'kebijakan', budgetTag: 'Pengawasan', promiseCategory: 'integritas', effectHint: 'Kepercayaan +7 · Integritas +3 · OTT -3', trustDelta: 7, approvalDelta: 3, ecoDelta: 1, ottRiskDelta: -3, statDelta: { integritas: 3, jaringan: 1 } },
      { id: 'md_dana_desa', title: 'Pengawasan & Pendampingan Dana Desa', cost: 0, category: 'pembangunan', budgetTag: 'APBN / Desa', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +7 · Publik +4 · Ekonomi +2', trustDelta: 7, approvalDelta: 4, ecoDelta: 2, ottRiskDelta: -1, statDelta: { popularitas: 2 } },
      { id: 'md_stabilitas', title: 'Stabilitas Ketertiban & Ormas Daerah', cost: 0, category: 'organisasi', budgetTag: 'DIPA', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +6 · Jaringan +3 · Publik +3', trustDelta: 6, approvalDelta: 3, ecoDelta: 1, ottRiskDelta: 0, statDelta: { jaringan: 3, karisma: 1 } },
      { id: 'md_mpp', title: 'Perluasan Mal Pelayanan Publik (MPP)', cost: 0, category: 'pelayanan', budgetTag: 'Sinergi Pemda', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +7 · Publik +5 · Ekonomi +2', trustDelta: 7, approvalDelta: 5, ecoDelta: 2, ottRiskDelta: -2, statDelta: { popularitas: 2, integritas: 1 } },
      { id: 'md_inflasi', title: 'Rapat Pengendalian Inflasi Daerah', cost: 0, category: 'kebijakan', budgetTag: 'TPID Nasional', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +8 · Publik +5 · Ekonomi +3', trustDelta: 8, approvalDelta: 5, ecoDelta: 3, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
    ];
  }

  if (key.includes('infrastruktur') || key.includes('pekerjaan umum') || key.includes('perhubungan')) {
    return [
      { id: 'mi_tol', title: 'Percepatan Jalan Tol & Jembatan Nasional', cost: 0, category: 'pembangunan', budgetTag: 'APBN / KPBU', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +8 · Ekonomi +5 · Publik +4', trustDelta: 8, approvalDelta: 4, ecoDelta: 5, ottRiskDelta: 1, statDelta: { jaringan: 2, popularitas: 2 } },
      { id: 'mi_bendungan', title: 'Bendungan & Irigasi Lumbung Pangan', cost: 0, category: 'pembangunan', budgetTag: 'APBN', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +8 · Ekonomi +4 · Publik +4', trustDelta: 8, approvalDelta: 4, ecoDelta: 4, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
      { id: 'mi_hunian', title: 'Percepatan Rumah Rakyat Bersubsidi', cost: 0, category: 'bansos', budgetTag: 'APBN / FLPP', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +8 · Publik +6 · Populer +3', trustDelta: 8, approvalDelta: 6, ecoDelta: 2, ottRiskDelta: 0, statDelta: { popularitas: 3 } },
      { id: 'mi_air', title: 'SPAM Air Minum & Sanitasi Nasional', cost: 0, category: 'pelayanan', budgetTag: 'DAK / APBN', promiseCategory: 'kesehatan', effectHint: 'Kepercayaan +7 · Publik +5 · Integritas +1', trustDelta: 7, approvalDelta: 5, ecoDelta: 2, ottRiskDelta: -1, statDelta: { integritas: 1, kesehatan: 1 } },
      { id: 'mi_audit_tender', title: 'E-Katalog & Audit Tender Proyek', cost: 0, category: 'kebijakan', budgetTag: 'Pengawasan', promiseCategory: 'integritas', effectHint: 'Kepercayaan +7 · Integritas +4 · OTT -4', trustDelta: 7, approvalDelta: 2, ecoDelta: 1, ottRiskDelta: -4, statDelta: { integritas: 4 } },
      { id: 'mi_pelabuhan', title: 'Revitalisasi Pelabuhan & Angkutan 3T', cost: 0, category: 'pembangunan', budgetTag: 'APBN / BUMN', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +7 · Ekonomi +5 · Jaringan +2', trustDelta: 7, approvalDelta: 3, ecoDelta: 5, ottRiskDelta: 0, statDelta: { jaringan: 2 } },
    ];
  }

  if (key.includes('kesehatan')) {
    return [
      { id: 'ms_rs', title: 'Pembangunan RS Rujukan Daerah 3T', cost: 0, category: 'pembangunan', budgetTag: 'APBN Kes.', promiseCategory: 'kesehatan', effectHint: 'Kepercayaan +9 · Publik +6 · Sehat +2', trustDelta: 9, approvalDelta: 6, ecoDelta: 2, ottRiskDelta: 0, statDelta: { kesehatan: 2, popularitas: 3 } },
      { id: 'ms_gizi', title: 'Program Gizi & Pencegahan Stunting', cost: 0, category: 'bansos', budgetTag: 'APBN', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +8 · Publik +6 · Populer +3', trustDelta: 8, approvalDelta: 6, ecoDelta: 1, ottRiskDelta: 0, statDelta: { popularitas: 3 } },
      { id: 'ms_nakes', title: 'Insentif Dokter & Nakes Pedalaman', cost: 0, category: 'pelayanan', budgetTag: 'DIPA Kemenkes', promiseCategory: 'kesehatan', effectHint: 'Kepercayaan +7 · Publik +4 · Integritas +2', trustDelta: 7, approvalDelta: 4, ecoDelta: 1, ottRiskDelta: -1, statDelta: { integritas: 2 } },
      { id: 'ms_obat', title: 'Kemandirian Obat & Alkes Dalam Negeri', cost: 0, category: 'pembangunan', budgetTag: 'APBN / BUMN', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +7 · Ekonomi +4 · Integritas +1', trustDelta: 7, approvalDelta: 3, ecoDelta: 4, ottRiskDelta: 0, statDelta: { kecerdasan: 1, jaringan: 1 } },
      { id: 'ms_satusehat', title: 'Digitalisasi Rekam Medis Nasional', cost: 0, category: 'kebijakan', budgetTag: 'Digital', promiseCategory: 'integritas', effectHint: 'Kepercayaan +7 · Integritas +3 · OTT -3', trustDelta: 7, approvalDelta: 3, ecoDelta: 2, ottRiskDelta: -3, statDelta: { integritas: 3 } },
      { id: 'ms_bpjs', title: 'Audit Antrean & Layanan BPJS Gratis', cost: 0, category: 'pelayanan', budgetTag: 'JKN / APBN', promiseCategory: 'kesehatan', effectHint: 'Kepercayaan +8 · Publik +5 · Populer +2', trustDelta: 8, approvalDelta: 5, ecoDelta: 0, ottRiskDelta: -1, statDelta: { popularitas: 2, integritas: 1 } },
    ];
  }

  if (key.includes('pendidikan')) {
    return [
      { id: 'mp_renov', title: 'Renovasi Sekolah & Ruang Kelas 3T', cost: 0, category: 'pembangunan', budgetTag: 'APBN Dik.', promiseCategory: 'pendidikan', effectHint: 'Kepercayaan +9 · Publik +6 · Integritas +2', trustDelta: 9, approvalDelta: 6, ecoDelta: 2, ottRiskDelta: -1, statDelta: { integritas: 2, popularitas: 3 } },
      { id: 'mp_beasiswa', title: 'Perluasan KIP & Beasiswa Kuliah', cost: 0, category: 'bansos', budgetTag: 'APBN / LPDP', promiseCategory: 'pendidikan', effectHint: 'Kepercayaan +8 · Publik +6 · Cerdas +2', trustDelta: 8, approvalDelta: 6, ecoDelta: 2, ottRiskDelta: 0, statDelta: { kecerdasan: 2, popularitas: 3 } },
      { id: 'mp_guru', title: 'Sertifikasi & Tunjangan Guru', cost: 0, category: 'pelayanan', budgetTag: 'APBN Dik.', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +8 · Publik +5 · Loyalitas +2', trustDelta: 8, approvalDelta: 5, ecoDelta: 1, ottRiskDelta: -1, statDelta: { popularitas: 2, integritas: 1 } },
      { id: 'mp_vokasi', title: 'Link & Match Vokasi dengan Industri', cost: 0, category: 'kebijakan', budgetTag: 'Sinergi Industri', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +7 · Ekonomi +4 · Jaringan +2', trustDelta: 7, approvalDelta: 3, ecoDelta: 4, ottRiskDelta: 0, statDelta: { jaringan: 2, kecerdasan: 1 } },
      { id: 'mp_riset', title: 'Hibah Riset & Laboratorium Kampus', cost: 0, category: 'pembangunan', budgetTag: 'BRIN / APBN', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +6 · Cerdas +3 · Ekonomi +3', trustDelta: 6, approvalDelta: 2, ecoDelta: 3, ottRiskDelta: 0, statDelta: { kecerdasan: 3 } },
      { id: 'mp_ppdb', title: 'Transparansi PPDB & Anti-Pungli', cost: 0, category: 'kebijakan', budgetTag: 'Pengawasan', promiseCategory: 'integritas', effectHint: 'Kepercayaan +7 · Integritas +4 · OTT -3', trustDelta: 7, approvalDelta: 4, ecoDelta: 0, ottRiskDelta: -3, statDelta: { integritas: 4 } },
    ];
  }

  if (key.includes('pertahanan') || key.includes('polkam') || key.includes('bin')) {
    return [
      { id: 'mh_alutsista', title: 'Modernisasi & Perawatan Alutsista', cost: 0, category: 'pembangunan', budgetTag: 'APBN Han.', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +8 · Jaringan +3 · Publik +3', trustDelta: 8, approvalDelta: 3, ecoDelta: 2, ottRiskDelta: 0, statDelta: { jaringan: 3 } },
      { id: 'mh_perbatasan', title: 'Pengamanan Perbatasan & Laut Natuna', cost: 0, category: 'pelayanan', budgetTag: 'Operasi Han.', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +8 · Publik +5 · Populer +2', trustDelta: 8, approvalDelta: 5, ecoDelta: 1, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
      { id: 'mh_audit', title: 'Audit Terbuka Pengadaan Pertahanan', cost: 0, category: 'kebijakan', budgetTag: 'Irjen / BPK', promiseCategory: 'integritas', effectHint: 'Kepercayaan +8 · Integritas +4 · OTT -4', trustDelta: 8, approvalDelta: 3, ecoDelta: 1, ottRiskDelta: -4, statDelta: { integritas: 4 } },
      { id: 'mh_industri', title: 'Penguatan Industri Pertahanan Lokal', cost: 0, category: 'pembangunan', budgetTag: 'Defend ID', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +7 · Ekonomi +4 · Cerdas +1', trustDelta: 7, approvalDelta: 3, ecoDelta: 4, ottRiskDelta: 0, statDelta: { kecerdasan: 1, jaringan: 2 } },
      { id: 'mh_bencana', title: 'Siaga Tanggap Bencana & Evakuasi', cost: 0, category: 'bansos', budgetTag: 'Operasi Non-Mil.', promiseCategory: 'kesehatan', effectHint: 'Kepercayaan +8 · Publik +5 · Karisma +2', trustDelta: 8, approvalDelta: 5, ecoDelta: 0, ottRiskDelta: 0, statDelta: { karisma: 2, popularitas: 2 } },
    ];
  }

  if (key.includes('luar negeri')) {
    return [
      { id: 'ml_dagang', title: 'Perjanjian Dagang & Akses Ekspor', cost: 0, category: 'kebijakan', budgetTag: 'Diplomasi Ekon.', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +8 · Ekonomi +5 · Jaringan +3', trustDelta: 8, approvalDelta: 3, ecoDelta: 5, ottRiskDelta: 0, statDelta: { jaringan: 3 } },
      { id: 'ml_wni', title: 'Perkuat Perlindungan WNI & PMI', cost: 0, category: 'pelayanan', budgetTag: 'KBRI / KJRI', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +8 · Publik +5 · Populer +3', trustDelta: 8, approvalDelta: 5, ecoDelta: 1, ottRiskDelta: 0, statDelta: { popularitas: 3 } },
      { id: 'ml_ktt', title: 'Kepemimpinan ASEAN & Forum Global', cost: 0, category: 'organisasi', budgetTag: 'Diplomasi', promiseCategory: 'integritas', effectHint: 'Kepercayaan +7 · Jaringan +4 · Karisma +2', trustDelta: 7, approvalDelta: 3, ecoDelta: 2, ottRiskDelta: -1, statDelta: { jaringan: 4, karisma: 2 } },
      { id: 'ml_beasiswa', title: 'Diplomasi Beasiswa & Riset Global', cost: 0, category: 'pelayanan', budgetTag: 'Kerja Sama', promiseCategory: 'pendidikan', effectHint: 'Kepercayaan +7 · Cerdas +2 · Jaringan +2', trustDelta: 7, approvalDelta: 3, ecoDelta: 1, ottRiskDelta: 0, statDelta: { kecerdasan: 2, jaringan: 2 } },
      { id: 'ml_invest', title: 'Tarik Investasi Transisi Energi RI', cost: 0, category: 'pembangunan', budgetTag: 'Forum Global', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +7 · Ekonomi +5 · Jaringan +2', trustDelta: 7, approvalDelta: 2, ecoDelta: 5, ottRiskDelta: 0, statDelta: { jaringan: 2 } },
    ];
  }

  if (key.includes('esdm') || key.includes('energi')) {
    return [
      { id: 'me_ebt', title: 'Percepatan PLTS & Energi Terbarukan', cost: 0, category: 'pembangunan', budgetTag: 'DIPA EBTKE', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +8 · Ekonomi +4 · Publik +4', trustDelta: 8, approvalDelta: 4, ecoDelta: 4, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
      { id: 'me_bbm', title: 'Distribusi BBM 1 Harga Wilayah 3T', cost: 0, category: 'bansos', budgetTag: 'APBN / Pertamina', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +8 · Publik +6 · Populer +3', trustDelta: 8, approvalDelta: 6, ecoDelta: 2, ottRiskDelta: 0, statDelta: { popularitas: 3 } },
      { id: 'me_iup', title: 'Audit IUP Tambang & Anti-Tambang Ilegal', cost: 0, category: 'kebijakan', budgetTag: 'Pengawasan', promiseCategory: 'integritas', effectHint: 'Kepercayaan +8 · Integritas +4 · OTT -4', trustDelta: 8, approvalDelta: 4, ecoDelta: 2, ottRiskDelta: -4, statDelta: { integritas: 4 } },
      { id: 'me_hilir', title: 'Hilirisasi Mineral & Baterai Lokal', cost: 0, category: 'pembangunan', budgetTag: 'Investasi', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +7 · Ekonomi +5 · Jaringan +2', trustDelta: 7, approvalDelta: 3, ecoDelta: 5, ottRiskDelta: 0, statDelta: { jaringan: 2 } },
      { id: 'me_listrik', title: 'Listrik Desa Terpencil & Pesisir', cost: 0, category: 'pelayanan', budgetTag: 'APBN / PLN', promiseCategory: 'pendidikan', effectHint: 'Kepercayaan +8 · Publik +5 · Ekonomi +2', trustDelta: 8, approvalDelta: 5, ecoDelta: 2, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
    ];
  }

  if (key.includes('komunikasi') || key.includes('digital')) {
    return [
      { id: 'mc_bts', title: 'Perluas Jaringan 4G & Fiber Desa', cost: 0, category: 'pembangunan', budgetTag: 'BAKTI / APBN', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +8 · Ekonomi +4 · Publik +4', trustDelta: 8, approvalDelta: 4, ecoDelta: 4, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
      { id: 'mc_pdp', title: 'Penegakan Perlindungan Data Pribadi', cost: 0, category: 'kebijakan', budgetTag: 'Regulasi', promiseCategory: 'integritas', effectHint: 'Kepercayaan +8 · Integritas +4 · OTT -3', trustDelta: 8, approvalDelta: 4, ecoDelta: 1, ottRiskDelta: -3, statDelta: { integritas: 4 } },
      { id: 'mc_umkm', title: 'Pelatihan Digitalisasi UMKM Lokal', cost: 0, category: 'pelayanan', budgetTag: 'APBN Digital', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +7 · Ekonomi +4 · Populer +2', trustDelta: 7, approvalDelta: 3, ecoDelta: 4, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
      { id: 'mc_literasi', title: 'Literasi Digital & Pemberantasan Hoaks', cost: 0, category: 'pelayanan', budgetTag: 'Kampanye Publik', promiseCategory: 'pendidikan', effectHint: 'Kepercayaan +7 · Publik +4 · Cerdas +1', trustDelta: 7, approvalDelta: 4, ecoDelta: 0, ottRiskDelta: -1, statDelta: { kecerdasan: 1, integritas: 1 } },
      { id: 'mc_pdn', title: 'Keamanan Siber & Pusat Data Nasional', cost: 0, category: 'pembangunan', budgetTag: 'DIPA Komdigi', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +7 · Integritas +2 · Ekonomi +3', trustDelta: 7, approvalDelta: 3, ecoDelta: 3, ottRiskDelta: -2, statDelta: { integritas: 2 } },
    ];
  }

  if (key.includes('pertanian') || key.includes('pangan')) {
    return [
      { id: 'mpt_pupuk', title: 'Distribusi Pupuk Subsidi Tepat RDKK', cost: 0, category: 'bansos', budgetTag: 'APBN Pangan', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +8 · Publik +6 · Ekonomi +3', trustDelta: 8, approvalDelta: 6, ecoDelta: 3, ottRiskDelta: -1, statDelta: { popularitas: 3 } },
      { id: 'mpt_lumbung', title: 'Cetak Sawah & Lumbung Pangan Daerah', cost: 0, category: 'pembangunan', budgetTag: 'DIPA Kementan', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +8 · Ekonomi +5 · Publik +3', trustDelta: 8, approvalDelta: 3, ecoDelta: 5, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
      { id: 'mpt_irigasi', title: 'Pompanisasi & Saluran Irigasi Desa', cost: 0, category: 'pembangunan', budgetTag: 'APBN / DAK', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +7 · Ekonomi +4 · Publik +3', trustDelta: 7, approvalDelta: 3, ecoDelta: 4, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
      { id: 'mpt_audit', title: 'Tutup Celah Mafia Impor Pangan', cost: 0, category: 'kebijakan', budgetTag: 'Satgas Pangan', promiseCategory: 'integritas', effectHint: 'Kepercayaan +8 · Integritas +4 · OTT -4', trustDelta: 8, approvalDelta: 4, ecoDelta: 2, ottRiskDelta: -4, statDelta: { integritas: 4 } },
      { id: 'mpt_gizi', title: 'Pasokan Pangan Segar & Gizi Sekolah', cost: 0, category: 'pelayanan', budgetTag: 'Sinergi Daerah', promiseCategory: 'kesehatan', effectHint: 'Kepercayaan +8 · Publik +5 · Populer +2', trustDelta: 8, approvalDelta: 5, ecoDelta: 1, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
    ];
  }

  if (key.includes('hukum') || key.includes('kumham') || key.includes('jaksa')) {
    return [
      { id: 'mh_harmon', title: 'Pemangkasan & Harmonisasi Regulasi', cost: 0, category: 'kebijakan', budgetTag: 'DIPA Hukum', promiseCategory: 'integritas', effectHint: 'Kepercayaan +8 · Integritas +4 · OTT -4', trustDelta: 8, approvalDelta: 3, ecoDelta: 2, ottRiskDelta: -4, statDelta: { integritas: 4 } },
      { id: 'mh_bantuan', title: 'Pos Bantuan Hukum Gratis Warga Miskin', cost: 0, category: 'pelayanan', budgetTag: 'APBN', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +8 · Publik +5 · Populer +2', trustDelta: 8, approvalDelta: 5, ecoDelta: 0, ottRiskDelta: -1, statDelta: { popularitas: 2, integritas: 2 } },
      { id: 'mh_imig', title: 'Digitalisasi Paspor & Layanan Imigrasi', cost: 0, category: 'pelayanan', budgetTag: 'PNBP', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +7 · Publik +4 · Ekonomi +2', trustDelta: 7, approvalDelta: 4, ecoDelta: 2, ottRiskDelta: -2, statDelta: { popularitas: 2 } },
      { id: 'mh_aset', title: 'Perampasan Aset Kasus Korupsi Besar', cost: 0, category: 'kebijakan', budgetTag: 'Penegakan Hukum', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +9 · Integritas +4 · OTT -5', trustDelta: 9, approvalDelta: 5, ecoDelta: 3, ottRiskDelta: -5, statDelta: { integritas: 4 } },
      { id: 'mh_lapas', title: 'Reformasi Lapas & Pembinaan Vokasi', cost: 0, category: 'pelayanan', budgetTag: 'DIPA', promiseCategory: 'pendidikan', effectHint: 'Kepercayaan +7 · Publik +3 · Integritas +2', trustDelta: 7, approvalDelta: 3, ecoDelta: 0, ottRiskDelta: -1, statDelta: { integritas: 2 } },
    ];
  }

  if (key.includes('bumn') || key.includes('ekonomi') || key.includes('perindustrian')) {
    return [
      { id: 'mb_hilir', title: 'Dorong Hilirisasi & Kawasan Industri', cost: 0, category: 'pembangunan', budgetTag: 'BUMN / Investasi', promiseCategory: 'ekonomi', effectHint: 'Kepercayaan +8 · Ekonomi +5 · Jaringan +2', trustDelta: 8, approvalDelta: 3, ecoDelta: 5, ottRiskDelta: 0, statDelta: { jaringan: 2 } },
      { id: 'mb_audit', title: 'Bersih-Bersih & Audit Direksi BUMN', cost: 0, category: 'kebijakan', budgetTag: 'Pengawasan', promiseCategory: 'integritas', effectHint: 'Kepercayaan +8 · Integritas +4 · OTT -4', trustDelta: 8, approvalDelta: 4, ecoDelta: 2, ottRiskDelta: -4, statDelta: { integritas: 4 } },
      { id: 'mb_kur', title: 'Sinergi Bank Himbara untuk UMKM', cost: 0, category: 'bansos', budgetTag: 'Kredit Murah', promiseCategory: 'kesejahteraan', effectHint: 'Kepercayaan +8 · Publik +5 · Ekonomi +3', trustDelta: 8, approvalDelta: 5, ecoDelta: 3, ottRiskDelta: 0, statDelta: { popularitas: 2 } },
      { id: 'mb_infra', title: 'Percepat Proyek Logistik & Pelabuhan', cost: 0, category: 'pembangunan', budgetTag: 'Sinergi Karya', promiseCategory: 'infrastruktur', effectHint: 'Kepercayaan +7 · Ekonomi +4 · Publik +3', trustDelta: 7, approvalDelta: 3, ecoDelta: 4, ottRiskDelta: 0, statDelta: { jaringan: 2 } },
      { id: 'mb_vokasi', title: 'Program Magang Nasional di BUMN', cost: 0, category: 'pelayanan', budgetTag: 'CSR / BUMN', promiseCategory: 'pendidikan', effectHint: 'Kepercayaan +7 · Publik +4 · Cerdas +1', trustDelta: 7, approvalDelta: 4, ecoDelta: 1, ottRiskDelta: 0, statDelta: { kecerdasan: 1, popularitas: 2 } },
    ];
  }

  // Fallback tailored to the player's actual ministry title
  const baseTitle = raw || 'Kementerian';
  const tier8 = getTierConfig(8).programs;
  return tier8.map((p) => {
    const meta = inferProgramMeta(p, 8, 'menteri');
    return {
      ...p,
      title:
        p.id === 'men_proyek_strategis'
          ? `Proyek Strategis ${baseTitle}`
          : p.id === 'men_reformasi_layanan'
            ? `Digitalisasi Layanan ${baseTitle}`
            : p.title,
      budgetTag: meta.budgetTag,
      promiseCategory: meta.promiseCategory,
    };
  });
}

export function inferProgramMeta(
  prog: TierProgramDef,
  level: number,
  roleKey?: string | null,
): { budgetTag: string; promiseCategory?: PromiseCategory } {
  let budgetTag = prog.budgetTag;
  if (!budgetTag) {
    if (level === 1) budgetTag = 'Dana Ranting';
    else if (level === 2) budgetTag = 'Kas DPC';
    else if (level === 3) budgetTag = 'Pokir DPRD';
    else if (level === 4) budgetTag = roleKey === 'walikota' ? 'APBD Kota' : 'APBD Kab';
    else if (level === 5) budgetTag = 'DPRD Prov.';
    else if (level === 6) budgetTag = 'APBD Prov.';
    else if (level === 7) budgetTag = roleKey === 'dpd_ri' ? 'Komite DPD' : 'DPR RI';
    else if (level === 8) budgetTag = 'DIPA Kemen.';
    else budgetTag = 'APBN / PSN';
  }

  let promiseCategory = prog.promiseCategory;
  if (!promiseCategory) {
    const hay = `${prog.id} ${prog.title}`.toLowerCase();
    if (/(sekolah|guru|beasiswa|smk|sma|sd\/smp|pendidikan|riset)/.test(hay)) {
      promiseCategory = 'pendidikan';
    } else if (/(sehat|rs |puskesmas|bpjs|gizi|stunting|sanitasi|air bersih)/.test(hay)) {
      promiseCategory = 'kesehatan';
    } else if (/(jalan|jembatan|tol|irigasi|drainase|bus|trans-|pelabuhan|bendungan|perumahan|rumah|proyek)/.test(hay)) {
      promiseCategory = 'infrastruktur';
    } else if (/(audit|anti-pungli|bersih|korupsi|transparan|deregulasi|digitalisasi|ktp|izin|hukum|panja|apbn)/.test(hay)) {
      promiseCategory = 'integritas';
    } else if (/(pasar|umkm|industri|hilirisasi|pangan|panen|ekonomi|dagang|subsidi|kur)/.test(hay)) {
      promiseCategory = 'ekonomi';
    } else if (prog.category === 'bansos' || /(bansos|sembako|lansia|bantuan|kesejahteraan)/.test(hay)) {
      promiseCategory = 'kesejahteraan';
    }
  }

  return { budgetTag, promiseCategory };
}
