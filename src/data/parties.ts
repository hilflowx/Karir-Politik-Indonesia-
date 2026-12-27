import { PartyState, PartyTemplate } from '../types/game';

export const PARTY_TEMPLATES: PartyTemplate[] = [
  { id: 'pkb', name: 'Partai Kebangkitan Bangsa', shortName: 'PKB', status: 'Peserta Pemilu 2024' },
  { id: 'gerindra', name: 'Partai Gerakan Indonesia Raya', shortName: 'Gerindra', status: 'Peserta Pemilu 2024' },
  { id: 'pdip', name: 'Partai Demokrasi Indonesia Perjuangan', shortName: 'PDI Perjuangan', status: 'Peserta Pemilu 2024' },
  { id: 'golkar', name: 'Partai Golongan Karya', shortName: 'Golkar', status: 'Peserta Pemilu 2024' },
  { id: 'nasdem', name: 'Partai NasDem', shortName: 'NasDem', status: 'Peserta Pemilu 2024' },
  { id: 'buruh', name: 'Partai Buruh', shortName: 'Partai Buruh', status: 'Peserta Pemilu 2024' },
  { id: 'gelora', name: 'Partai Gelora Indonesia', shortName: 'Gelora', status: 'Peserta Pemilu 2024' },
  { id: 'pks', name: 'Partai Keadilan Sejahtera', shortName: 'PKS', status: 'Peserta Pemilu 2024' },
  { id: 'pkn', name: 'Partai Kebangkitan Nusantara', shortName: 'PKN', status: 'Peserta Pemilu 2024' },
  { id: 'hanura', name: 'Partai Hati Nurani Rakyat', shortName: 'Hanura', status: 'Peserta Pemilu 2024' },
  { id: 'garuda', name: 'Partai Garuda', shortName: 'Garuda', status: 'Peserta Pemilu 2024' },
  { id: 'pan', name: 'Partai Amanat Nasional', shortName: 'PAN', status: 'Peserta Pemilu 2024' },
  { id: 'pbb', name: 'Partai Bulan Bintang', shortName: 'PBB', status: 'Peserta Pemilu 2024' },
  { id: 'demokrat', name: 'Partai Demokrat', shortName: 'Demokrat', status: 'Peserta Pemilu 2024' },
  { id: 'psi', name: 'Partai Solidaritas Indonesia', shortName: 'PSI', status: 'Peserta Pemilu 2024' },
  { id: 'perindo', name: 'Partai Persatuan Indonesia', shortName: 'Perindo', status: 'Peserta Pemilu 2024' },
  { id: 'ppp', name: 'Partai Persatuan Pembangunan', shortName: 'PPP', status: 'Peserta Pemilu 2024' },
  { id: 'ummat', name: 'Partai Ummat', shortName: 'Ummat', status: 'Peserta Pemilu 2024' },
  { id: 'gerakan_rakyat', name: 'Partai Gerakan Rakyat', shortName: 'Gerakan Rakyat', status: 'Pendaftar Kemenkum 2026' },
];

const randInt = (min: number, max: number) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export const normalizePartyElectability = (parties: PartyState[]): PartyState[] => {
  const safe = parties.map((p) => ({
    ...p,
    electability: Math.max(0.5, p.electability),
  }));
  const total = safe.reduce((sum, p) => sum + p.electability, 0);
  if (total <= 0) return safe;
  return safe.map((p) => ({
    ...p,
    electability: Number(((p.electability / total) * 100).toFixed(2)),
  }));
};

export const createInitialParties = (): PartyState[] => {
  const raw = PARTY_TEMPLATES.map((tpl) => ({
    ...tpl,
    electability: randInt(1, 20),
    treasury: randInt(10, 100),
    cadreMachine: randInt(10, 100),
    solidarity: randInt(40, 90),
    relation: 50,
  }));
  return normalizePartyElectability(raw);
};

// ==========================================
// UU No. 2/2008 jo. UU No. 2/2011 Referensi
// Pendirian, Verifikasi, Jabatan & Perluasan
// ==========================================

export const PARTY_FOUNDING_COST_JT = 10_000; // Rp 10 Miliar (modal awal akta notaris & kantor pusat)
export const PARTY_VERIFICATION_TARGETS = {
  dpw: 100, // 100% provinsi
  dpd: 75, // 75% kabupaten/kota
  dpc: 50, // 50% kecamatan
} as const;

export const PARTY_INJECT_PRESETS_JT = [100, 500, 1000, 2500, 5000] as const;

export const PARTY_COLOR_OPTIONS = [
  { hex: '#B83224', label: 'Merah Marun' },
  { hex: '#1F5D8A', label: 'Biru Bahari' },
  { hex: '#2F7536', label: 'Hijau Zamrud' },
  { hex: '#C98A1C', label: 'Kuning Emas' },
  { hex: '#6B3FA0', label: 'Ungu Royal' },
  { hex: '#334155', label: 'Abu Arang' },
] as const;

export const PARTY_IDEOLOGIES: {
  id: 'pancasila' | 'nasionalis' | 'religius' | 'kerakyatan';
  label: string;
  desc: string;
  defaultCouncil: 'dewan_pembina' | 'dewan_syuro';
}[] = [
  {
    id: 'pancasila',
    label: 'Pancasila & Terbuka',
    desc: 'Moderat, inklusif lintas suku dan agama, mudah berkoalisi.',
    defaultCouncil: 'dewan_pembina',
  },
  {
    id: 'nasionalis',
    label: 'Nasionalis Kebangsaan',
    desc: 'Fokus kedaulatan negara, pertahanan, dan pembangunan strategis.',
    defaultCouncil: 'dewan_pembina',
  },
  {
    id: 'religius',
    label: 'Religius & Moralis',
    desc: 'Basis komunitas keagamaan kuat dengan Majelis/Dewan Syuro.',
    defaultCouncil: 'dewan_syuro',
  },
  {
    id: 'kerakyatan',
    label: 'Kerakyatan & Sosial',
    desc: 'Pro-buruh, petani, UMKM, dan perlindungan sosial progresif.',
    defaultCouncil: 'dewan_pembina',
  },
];

export const PARTY_RANK_LABELS: Record<string, { label: string; shortLabel: string; tier: number; scope: string }> = {
  none: { label: 'Non-Anggota', shortLabel: 'Non-Anggota', tier: 0, scope: 'Warga Sipil' },
  kader: { label: 'Kader / Anggota', shortLabel: 'Kader', tier: 1, scope: 'Basis Anggota' },
  ranting: { label: 'Pengurus Ranting / PAC', shortLabel: 'Ranting/PAC', tier: 2, scope: 'Desa & Kecamatan' },
  cabang: { label: 'Ketua DPC', shortLabel: 'DPC', tier: 3, scope: 'Kabupaten / Kota' },
  wilayah: { label: 'Pengurus DPW', shortLabel: 'DPW', tier: 4, scope: 'Provinsi' },
  pusat: { label: 'Pengurus DPP', shortLabel: 'DPP', tier: 5, scope: 'Nasional (Pusat)' },
  ketum: { label: 'Ketua Umum', shortLabel: 'Ketum', tier: 6, scope: 'Pimpinan Tertinggi DPP' },
};

export const PARTY_DPP_ROLES: {
  id: 'ketua_harian' | 'sekjen' | 'bendum';
  label: string;
  desc: string;
  bonusText: string;
}[] = [
  {
    id: 'ketua_harian',
    label: 'Ketua Harian',
    desc: 'Menjalankan koordinasi harian DPP mendampingi Ketua Umum.',
    bonusText: 'Solidaritas & konsolidasi lebih stabil',
  },
  {
    id: 'sekjen',
    label: 'Sekretaris Jenderal (Sekjen)',
    desc: 'Pengendali administrasi, surat rekomendasi pilkada, dan struktur pusat-daerah.',
    bonusText: 'Mesin kader & jaringan lebih cepat naik',
  },
  {
    id: 'bendum',
    label: 'Bendahara Umum (Bendum)',
    desc: 'Pengelola arus dana, aset, iuran, serta audit keuangan partai.',
    bonusText: 'Efisiensi biaya ekspansi & kas partai',
  },
];

export type PartyExpansionId = 'dpw' | 'dpd' | 'dpc' | 'ranting' | 'media' | 'konsolidasi';

export interface PartyExpansionDef {
  id: PartyExpansionId;
  label: string;
  shortDesc: string;
  costJt: number;
  effectHint: string;
}

export const PARTY_EXPANSION_OPTIONS: PartyExpansionDef[] = [
  {
    id: 'dpw',
    label: 'Perluas DPW (Provinsi)',
    shortDesc: 'Buka kantor tetap & SK pengurus tingkat provinsi menuju syarat 100%.',
    costJt: 750,
    effectHint: 'DPW +20% · Mesin Kader +5 · Elektabilitas +0.5%',
  },
  {
    id: 'dpd',
    label: 'Perluas DPD (Kab/Kota)',
    shortDesc: 'Bentuk kepengurusan kabupaten/kota & sekretariat tetap menuju 75%.',
    costJt: 650,
    effectHint: 'DPD +15% · Mesin Kader +6 · Elektabilitas +0.6%',
  },
  {
    id: 'dpc',
    label: 'Perluas DPC / PAC (Kecamatan)',
    shortDesc: 'Rekrut pengurus kecamatan & saksi TPS menuju syarat minimal 50%.',
    costJt: 500,
    effectHint: 'DPC +15% · Mesin Kader +7 · Elektabilitas +0.7%',
  },
  {
    id: 'ranting',
    label: 'Rekrutmen Ranting & Anak Ranting',
    shortDesc: 'Perkuat basis akar rumput desa/kelurahan dan pengkaderan pemilih baru.',
    costJt: 300,
    effectHint: 'Mesin Kader +10 · Elektabilitas +0.8%',
  },
  {
    id: 'media',
    label: 'Kampanye Media & Digital',
    shortDesc: 'Iklan ruang publik, media sosial, dan survei opini nasional.',
    costJt: 450,
    effectHint: 'Elektabilitas +1.4% · Popularitas +3',
  },
  {
    id: 'konsolidasi',
    label: 'Rakernas & Konsolidasi Internal',
    shortDesc: 'Satukan faksi daerah bersama Dewan Pembina/Syuro agar partai solid.',
    costJt: 250,
    effectHint: 'Solidaritas +12 · Hubungan Internal +5',
  },
];

