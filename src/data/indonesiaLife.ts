import { Gender, Stats } from '../types/game';

export interface ProvinceRealInfo {
  id: number;
  kemendagriCode: string;
  capital: string;
  umpJutaPerTahun: number; // Approx annual UMP (Rp juta/tahun)
  dptJuta: number; // Approx voters (juta jiwa)
  pilkadaThresholdPct: number; // Putusan MK No. 60/2024: 6.5% - 10%
  defaultTopPartyId: string;
}

/**
 * Referensi kehidupan nyata 38 provinsi Indonesia (Kemendagri, UMP ~2025/2026, DPT KPU 2024, Putusan MK 60/2024).
 */
export const PROVINCE_REAL_INFO: Record<number, ProvinceRealInfo> = {
  1: { id: 1, kemendagriCode: '11', capital: 'Banda Aceh', umpJutaPerTahun: 44, dptJuta: 3.7, pilkadaThresholdPct: 8.5, defaultTopPartyId: 'pkb' },
  2: { id: 2, kemendagriCode: '12', capital: 'Medan', umpJutaPerTahun: 36, dptJuta: 10.8, pilkadaThresholdPct: 7.5, defaultTopPartyId: 'pdip' },
  3: { id: 3, kemendagriCode: '13', capital: 'Padang', umpJutaPerTahun: 36, dptJuta: 4.1, pilkadaThresholdPct: 8.5, defaultTopPartyId: 'gerindra' },
  4: { id: 4, kemendagriCode: '14', capital: 'Pekanbaru', umpJutaPerTahun: 42, dptJuta: 4.7, pilkadaThresholdPct: 8.5, defaultTopPartyId: 'golkar' },
  5: { id: 5, kemendagriCode: '21', capital: 'Tanjung Pinang', umpJutaPerTahun: 43, dptJuta: 1.5, pilkadaThresholdPct: 10, defaultTopPartyId: 'gerindra' },
  6: { id: 6, kemendagriCode: '15', capital: 'Jambi', umpJutaPerTahun: 39, dptJuta: 2.7, pilkadaThresholdPct: 8.5, defaultTopPartyId: 'golkar' },
  7: { id: 7, kemendagriCode: '16', capital: 'Palembang', umpJutaPerTahun: 44, dptJuta: 6.3, pilkadaThresholdPct: 7.5, defaultTopPartyId: 'gerindra' },
  8: { id: 8, kemendagriCode: '17', capital: 'Bengkulu', umpJutaPerTahun: 32, dptJuta: 1.5, pilkadaThresholdPct: 10, defaultTopPartyId: 'golkar' },
  9: { id: 9, kemendagriCode: '18', capital: 'Bandar Lampung', umpJutaPerTahun: 35, dptJuta: 6.5, pilkadaThresholdPct: 7.5, defaultTopPartyId: 'gerindra' },
  10: { id: 10, kemendagriCode: '19', capital: 'Pangkal Pinang', umpJutaPerTahun: 47, dptJuta: 1.1, pilkadaThresholdPct: 10, defaultTopPartyId: 'pdip' },
  11: { id: 11, kemendagriCode: '36', capital: 'Serang', umpJutaPerTahun: 35, dptJuta: 8.8, pilkadaThresholdPct: 7.5, defaultTopPartyId: 'golkar' },
  12: { id: 12, kemendagriCode: '31', capital: 'Jakarta', umpJutaPerTahun: 65, dptJuta: 8.2, pilkadaThresholdPct: 7.5, defaultTopPartyId: 'pks' },
  13: { id: 13, kemendagriCode: '32', capital: 'Bandung', umpJutaPerTahun: 26, dptJuta: 35.7, pilkadaThresholdPct: 6.5, defaultTopPartyId: 'gerindra' },
  14: { id: 14, kemendagriCode: '33', capital: 'Semarang', umpJutaPerTahun: 26, dptJuta: 28.3, pilkadaThresholdPct: 6.5, defaultTopPartyId: 'pdip' },
  15: { id: 15, kemendagriCode: '34', capital: 'Yogyakarta', umpJutaPerTahun: 27, dptJuta: 2.9, pilkadaThresholdPct: 8.5, defaultTopPartyId: 'pdip' },
  16: { id: 16, kemendagriCode: '35', capital: 'Surabaya', umpJutaPerTahun: 28, dptJuta: 31.4, pilkadaThresholdPct: 6.5, defaultTopPartyId: 'pkb' },
  17: { id: 17, kemendagriCode: '51', capital: 'Denpasar', umpJutaPerTahun: 36, dptJuta: 3.3, pilkadaThresholdPct: 8.5, defaultTopPartyId: 'pdip' },
  18: { id: 18, kemendagriCode: '52', capital: 'Mataram', umpJutaPerTahun: 31, dptJuta: 3.9, pilkadaThresholdPct: 8.5, defaultTopPartyId: 'gerindra' },
  19: { id: 19, kemendagriCode: '53', capital: 'Kupang', umpJutaPerTahun: 28, dptJuta: 4.0, pilkadaThresholdPct: 8.5, defaultTopPartyId: 'pdip' },
  20: { id: 20, kemendagriCode: '61', capital: 'Pontianak', umpJutaPerTahun: 35, dptJuta: 4.0, pilkadaThresholdPct: 8.5, defaultTopPartyId: 'pdip' },
  21: { id: 21, kemendagriCode: '62', capital: 'Palangkaraya', umpJutaPerTahun: 42, dptJuta: 1.9, pilkadaThresholdPct: 10, defaultTopPartyId: 'pdip' },
  22: { id: 22, kemendagriCode: '63', capital: 'Banjarbaru', umpJutaPerTahun: 42, dptJuta: 3.0, pilkadaThresholdPct: 8.5, defaultTopPartyId: 'golkar' },
  23: { id: 23, kemendagriCode: '64', capital: 'Samarinda', umpJutaPerTahun: 43, dptJuta: 2.8, pilkadaThresholdPct: 8.5, defaultTopPartyId: 'golkar' },
  24: { id: 24, kemendagriCode: '65', capital: 'Tanjung Selor', umpJutaPerTahun: 43, dptJuta: 0.5, pilkadaThresholdPct: 10, defaultTopPartyId: 'gerindra' },
  25: { id: 25, kemendagriCode: '71', capital: 'Manado', umpJutaPerTahun: 45, dptJuta: 2.0, pilkadaThresholdPct: 10, defaultTopPartyId: 'pdip' },
  26: { id: 26, kemendagriCode: '75', capital: 'Gorontalo', umpJutaPerTahun: 39, dptJuta: 0.9, pilkadaThresholdPct: 10, defaultTopPartyId: 'golkar' },
  27: { id: 27, kemendagriCode: '72', capital: 'Palu', umpJutaPerTahun: 35, dptJuta: 2.2, pilkadaThresholdPct: 8.5, defaultTopPartyId: 'nasdem' },
  28: { id: 28, kemendagriCode: '76', capital: 'Mamuju', umpJutaPerTahun: 37, dptJuta: 1.0, pilkadaThresholdPct: 10, defaultTopPartyId: 'demokrat' },
  29: { id: 29, kemendagriCode: '73', capital: 'Makassar', umpJutaPerTahun: 44, dptJuta: 6.7, pilkadaThresholdPct: 7.5, defaultTopPartyId: 'nasdem' },
  30: { id: 30, kemendagriCode: '74', capital: 'Kendari', umpJutaPerTahun: 37, dptJuta: 1.9, pilkadaThresholdPct: 10, defaultTopPartyId: 'pan' },
  31: { id: 31, kemendagriCode: '81', capital: 'Ambon', umpJutaPerTahun: 38, dptJuta: 1.3, pilkadaThresholdPct: 10, defaultTopPartyId: 'pdip' },
  32: { id: 32, kemendagriCode: '82', capital: 'Sofifi', umpJutaPerTahun: 41, dptJuta: 1.0, pilkadaThresholdPct: 10, defaultTopPartyId: 'golkar' },
  33: { id: 33, kemendagriCode: '91', capital: 'Jayapura', umpJutaPerTahun: 51, dptJuta: 0.7, pilkadaThresholdPct: 10, defaultTopPartyId: 'golkar' },
  34: { id: 34, kemendagriCode: '92', capital: 'Manokwari', umpJutaPerTahun: 43, dptJuta: 0.4, pilkadaThresholdPct: 10, defaultTopPartyId: 'golkar' },
  35: { id: 35, kemendagriCode: '93', capital: 'Merauke', umpJutaPerTahun: 51, dptJuta: 0.4, pilkadaThresholdPct: 10, defaultTopPartyId: 'nasdem' },
  36: { id: 36, kemendagriCode: '94', capital: 'Nabire', umpJutaPerTahun: 51, dptJuta: 1.1, pilkadaThresholdPct: 10, defaultTopPartyId: 'pdip' },
  37: { id: 37, kemendagriCode: '95', capital: 'Wamena', umpJutaPerTahun: 51, dptJuta: 1.3, pilkadaThresholdPct: 10, defaultTopPartyId: 'nasdem' },
  38: { id: 38, kemendagriCode: '96', capital: 'Sorong', umpJutaPerTahun: 43, dptJuta: 0.4, pilkadaThresholdPct: 10, defaultTopPartyId: 'demokrat' },
};

export const KEMENDAGRI_TO_PROVINCE_ID: Record<string, number> = Object.values(
  PROVINCE_REAL_INFO,
).reduce<Record<string, number>>((acc, info) => {
  acc[info.kemendagriCode] = info.id;
  return acc;
}, {});

export function getProvinceRealInfo(provinceId: number): ProvinceRealInfo {
  return PROVINCE_REAL_INFO[provinceId] ?? PROVINCE_REAL_INFO[12];
}

export const PARTY_COLORS: Record<string, string> = {
  pkb: '#2E8B57',
  gerindra: '#B83A2D',
  pdip: '#C62828',
  golkar: '#E5A93B',
  nasdem: '#1E3A8A',
  buruh: '#EA580C',
  gelora: '#0284C7',
  pks: '#F97316',
  pkn: '#991B1B',
  hanura: '#CA8A04',
  garuda: '#7C2D12',
  pan: '#2563EB',
  pbb: '#15803D',
  demokrat: '#1D4ED8',
  psi: '#E11D48',
  perindo: '#1E40AF',
  ppp: '#166534',
  ummat: '#374151',
  gerakan_rakyat: '#0F766E',
};

export function getPartyColor(partyId: string): string {
  return PARTY_COLORS[partyId] ?? '#64748B';
}

export interface AdultActivityItem {
  id: string;
  label: string;
  category: 'kesehatan' | 'karier' | 'sosial' | 'warga';
  cost: number; // Rp juta
  description: string;
  hint: string;
  statDelta: Partial<Stats>;
  modalEkonomiDelta?: number;
  closenessDelta?: number;
  approvalDelta?: number;
}

export const ADULT_ACTIVITIES: AdultActivityItem[] = [
  {
    id: 'bpjs_checkup',
    label: 'Cek Kesehatan BPJS / Puskesmas',
    category: 'kesehatan',
    cost: 0,
    description: 'Pemeriksaan kesehatan rutin tahunan memanfaatkan fasilitas BPJS Kesehatan.',
    hint: 'Sehat +4, Biaya Rp 0 (BPJS)',
    statDelta: { kesehatan: 4 },
  },
  {
    id: 'olahraga_rt',
    label: 'Kerja Bakti RT/RW & Olahraga',
    category: 'sosial',
    cost: 0,
    description: 'Ikut gotong royong kampung, siskamling, dan senam bersama tetangga.',
    hint: 'Sehat +2, Populer +2, Integritas +1',
    statDelta: { kesehatan: 2, popularitas: 2, integritas: 1 },
    approvalDelta: 1,
  },
  {
    id: 'kursus_prakerja',
    label: 'Belajar & Pelatihan Mandiri',
    category: 'karier',
    cost: 0,
    description: 'Membaca buku, ikut kelas daring gratis, atau program pelatihan kerja.',
    hint: 'Cerdas +3, Jaringan +1 (Gratis)',
    statDelta: { kecerdasan: 3, jaringan: 1 },
  },
  {
    id: 'lapor_spt',
    label: 'Urus SPT Pajak, KTP & SIM',
    category: 'warga',
    cost: 0,
    description: 'Tertib administrasi kependudukan dan pelaporan SPT tahunan lewat layanan daring.',
    hint: 'Integritas +3, Modal Ekonomi +1 (Gratis)',
    statDelta: { integritas: 3 },
    modalEkonomiDelta: 1,
    approvalDelta: 1,
  },
  {
    id: 'liburan_keluarga',
    label: 'Bergaul & Silaturahmi',
    category: 'sosial',
    cost: 0,
    description: 'Ngobrol santai, kumpul bersama keluarga, teman, dan tetangga untuk menjaga keharmonisan.',
    hint: 'Sehat +2, Karisma +2, Harmonis +10 (Gratis)',
    statDelta: { kesehatan: 2, karisma: 2 },
    closenessDelta: 10,
  },
  {
    id: 'hari_besar_ri',
    label: 'Panitia 17 Agustus / Organisasi Warga',
    category: 'warga',
    cost: 0,
    description: 'Terlibat aktif dalam organisasi warga, karang taruna, atau panitia hari besar.',
    hint: 'Populer +2, Jaringan +2, Karisma +1 (Gratis)',
    statDelta: { popularitas: 2, jaringan: 2, karisma: 1 },
    approvalDelta: 1,
  },
  {
    id: 'medical_checkup_rs',
    label: 'Periksa Kesehatan Lengkap (RS)',
    category: 'kesehatan',
    cost: 3,
    description: 'Medical check-up menyeluruh di rumah sakit dengan dokter spesialis.',
    hint: 'Sehat +10 (-Rp 3 jt)',
    statDelta: { kesehatan: 10 },
  },
  {
    id: 'perjamuan_relasi',
    label: 'Perjamuan & Jamuan Relasi',
    category: 'sosial',
    cost: 10,
    description: 'Mengadakan jamuan makan malam untuk mempererat relasi tokoh, rekan bisnis, dan kolega.',
    hint: 'Jaringan +6, Karisma +4, Populer +2 (-Rp 10 jt)',
    statDelta: { jaringan: 6, karisma: 4, popularitas: 2 },
  },
  {
    id: 'bangun_citra',
    label: 'Bangun Citra & Publikasi',
    category: 'karier',
    cost: 6,
    description: 'Tampil di media, membuat konten positif, dan membangun citra baik di mata publik.',
    hint: 'Populer +8, Karisma +2, Dukungan +3 (-Rp 6 jt)',
    statDelta: { popularitas: 8, karisma: 2 },
    approvalDelta: 3,
  },
  {
    id: 'kegiatan_sosial',
    label: 'Kegiatan Sosial & Bakti Sosial',
    category: 'sosial',
    cost: 7,
    description: 'Mengeluarkan dana pribadi untuk sembako, santunan, atau bakti sosial bersama warga.',
    hint: 'Populer +5, Integritas +4, Jaringan +3 (-Rp 7 jt)',
    statDelta: { popularitas: 5, integritas: 4, jaringan: 3 },
    approvalDelta: 4,
  },
  {
    id: 'liburan_wisata',
    label: 'Liburan & Rekreasi',
    category: 'sosial',
    cost: 8,
    description: 'Menikmati hidup dengan berwisata bersama keluarga atau melepas penat di luar kota.',
    hint: 'Sehat +7, Karisma +2, Harmonis +18 (-Rp 8 jt)',
    statDelta: { kesehatan: 7, karisma: 2 },
    closenessDelta: 18,
  },
  {
    id: 'klub_hobi',
    label: 'Hobi & Klub Relasi',
    category: 'sosial',
    cost: 12,
    description: 'Bergabung di komunitas hobi bergengsi (seperti golf, otomotif, atau klub eksekutif) untuk menambah relasi.',
    hint: 'Jaringan +8, Karisma +5, Sehat +2 (-Rp 12 jt)',
    statDelta: { jaringan: 8, karisma: 5, kesehatan: 2 },
  },
];

export interface RunningMateCandidate {
  id: string;
  name: string;
  gender: Gender;
  provinceId: number;
  provinceName: string;
  partyId: string;
  roleLabel: string;
  boost: number; // election boost points
  minLevel: 4 | 6 | 9; // Pilkada Kab, Pilgub, or Pilpres
}

export const RUNNING_MATE_POOL: RunningMateCandidate[] = [
  { id: 'wm_jawa_barat', name: 'H. Dedi Kurniawan', gender: 'male', provinceId: 13, provinceName: 'Jawa Barat', partyId: 'golkar', roleLabel: 'Tokoh Birokrat & UMKM', boost: 9, minLevel: 4 },
  { id: 'wm_jawa_timur', name: 'Hj. Rina Maharani', gender: 'female', provinceId: 16, provinceName: 'Jawa Timur', partyId: 'pkb', roleLabel: 'Akademisi & Aktivis Sosial', boost: 10, minLevel: 4 },
  { id: 'wm_jawa_tengah', name: 'Dr. Bagas Prakoso', gender: 'male', provinceId: 14, provinceName: 'Jawa Tengah', partyId: 'pdip', roleLabel: 'Mantan Sekda & Ekonom', boost: 9, minLevel: 4 },
  { id: 'wm_sumut', name: 'Partogi Siregar', gender: 'male', provinceId: 2, provinceName: 'Sumatera Utara', partyId: 'nasdem', roleLabel: 'Pengusaha Daerah Sumatra', boost: 8, minLevel: 6 },
  { id: 'wm_sulsel', name: 'Andi Tenri Wulandari', gender: 'female', provinceId: 29, provinceName: 'Sulawesi Selatan', partyId: 'pan', roleLabel: 'Tokoh Pemuda Kawasan Timur', boost: 10, minLevel: 6 },
  { id: 'wm_jakarta', name: 'Ir. Hendra Gunawan', gender: 'male', provinceId: 12, provinceName: 'DKI Jakarta', partyId: 'pks', roleLabel: 'Teknokrat Tata Kota', boost: 11, minLevel: 6 },
  { id: 'wm_kaltim', name: 'Dr. Ratna Hidayat', gender: 'female', provinceId: 23, provinceName: 'Kalimantan Timur', partyId: 'demokrat', roleLabel: 'Pakar Energi & Lingkungan', boost: 9, minLevel: 6 },
  { id: 'wm_bali', name: 'I Made Sudiarta', gender: 'male', provinceId: 17, provinceName: 'Bali', partyId: 'gerindra', roleLabel: 'Tokoh Pariwisata Nusantara', boost: 8, minLevel: 9 },
  { id: 'wm_papua', name: 'Yohanes Wanggai', gender: 'male', provinceId: 33, provinceName: 'Papua', partyId: 'psi', roleLabel: 'Representasi Indonesia Timur', boost: 11, minLevel: 9 },
  { id: 'wm_nasional', name: 'Prof. Siti Rahmawati', gender: 'female', provinceId: 15, provinceName: 'DI Yogyakarta', partyId: 'pbb', roleLabel: 'Pakar Hukum Tata Negara', boost: 12, minLevel: 9 },
];

export interface SalaryBreakdown {
  gross: number; // Rp juta / thn
  bpjsKes: number; // 1% pekerja (capped realistically)
  bpjsTk: number; // 3% pekerja (JHT 2% + JP 1%)
  ptkp: number; // Penghasilan Tidak Kena Pajak (Rp juta / thn)
  pph21: number; // Pajak Penghasilan Pasal 21 (tahunan)
  net: number; // Take home pay bersih
  umpAnnual: number; // UMP provinsi asal (Rp juta / thn)
  vsUmpLabel: string;
}

export function calcNetSalaryBreakdown(
  grossAnnualJuta: number,
  provinceId: number,
  hasSpouse: boolean,
  childrenCount: number,
): SalaryBreakdown {
  const info = getProvinceRealInfo(provinceId);
  const umpAnnual = info.umpJutaPerTahun;
  const gross = Math.max(0, Math.round(grossAnnualJuta));

  if (gross <= 0) {
    return {
      gross: 0,
      bpjsKes: 0,
      bpjsTk: 0,
      ptkp: 54,
      pph21: 0,
      net: 0,
      umpAnnual,
      vsUmpLabel: `UMP ${info.capital}: Rp ${umpAnnual} jt/thn`,
    };
  }

  // BPJS Kesehatan: 1% pekerja (basis maks Rp 144 jt/thn -> maks ~1.44 jt, dibulatkan)
  const bpjsKes = Math.min(2, Math.round(gross * 0.01));
  // BPJS Ketenagakerjaan: 2% JHT + 1% JP (dibatasi agar proporsional di level pejabat)
  const bpjsTk = Math.min(12, Math.round(gross * 0.03));

  // PTKP: TK/0 = 54 jt, menikah +4.5 jt, maks 3 tanggungan (+4.5 jt/anak)
  const dependents = Math.min(3, Math.max(0, childrenCount));
  const ptkp = 54 + (hasSpouse ? 4.5 : 0) + dependents * 4.5;

  const pkp = Math.max(0, gross - bpjsTk - ptkp);
  let pph21Raw = 0;
  if (pkp > 0) {
    const b1 = Math.min(pkp, 60);
    pph21Raw += b1 * 0.05;
  }
  if (pkp > 60) {
    const b2 = Math.min(pkp - 60, 190);
    pph21Raw += b2 * 0.15;
  }
  if (pkp > 250) {
    const b3 = Math.min(pkp - 250, 250);
    pph21Raw += b3 * 0.25;
  }
  if (pkp > 500) {
    pph21Raw += (pkp - 500) * 0.3;
  }
  const pph21 = Math.round(pph21Raw);
  const net = Math.max(0, gross - bpjsKes - bpjsTk - pph21);

  const ratio = umpAnnual > 0 ? gross / umpAnnual : 1;
  const vsUmpLabel =
    ratio >= 1
      ? `${ratio.toFixed(1)}× UMP ${info.capital} (Rp ${umpAnnual} jt/thn)`
      : `Di bawah UMP ${info.capital} (Rp ${umpAnnual} jt/thn)`;

  return {
    gross,
    bpjsKes,
    bpjsTk,
    ptkp,
    pph21,
    net,
    umpAnnual,
    vsUmpLabel,
  };
}
