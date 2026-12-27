export type AgencyGroup = 'tni_polri' | 'hukum_lembaga' | 'asn' | 'bumn';

export interface DossierField {
  label: string;
  value: string;
  flagged?: boolean; // subtle highlight hint isn't shown; player spots anomaly!
}

export interface AgencyDossier {
  id: string;
  groups: AgencyGroup[];
  docCode: string;
  title: string;
  unit: string;
  fields: DossierField[];
  isValid: boolean; // true = SAH/SETUJUI is correct; false = TOLAK/AUDIT is correct
  explanation: string;
}

export interface DispatchApproach {
  id: 'sop' | 'cepat' | 'kompromi';
  label: string;
  summary: string;
  tag: string;
  baseSuccess: number; // %
  statBonusKey: 'kecerdasan' | 'integritas' | 'jaringan';
  perfSuccess: number;
  repSuccess: number;
  satSuccess: number;
  stressDelta: number;
  integritasDelta: number;
  ottDelta: number;
  cashDelta: number;
}

export interface AgencyDispatch {
  id: string;
  groups: AgencyGroup[];
  title: string;
  brief: string;
  kpiLabel: string;
  approaches: [DispatchApproach, DispatchApproach, DispatchApproach];
}

export const AGENCY_KPI_LABEL: Record<AgencyGroup, string> = {
  tni_polri: 'Kesiapan & Penyelesaian Operasi',
  hukum_lembaga: 'Wibawa Hukum & Akurasi Audit',
  asn: 'Kualitas Layanan & Serapan SKP',
  bumn: 'Target Kinerja & Tata Kelola GCG',
};

export const AGENCY_DOSSIERS: AgencyDossier[] = [
  // HUKUM & PENGAWAS (Kejaksaan, MA, MK, KY, KPK, BPK, BIN, Bawaslu, Ombudsman)
  {
    id: 'hk_bap_selisih',
    groups: ['hukum_lembaga'],
    docCode: 'BAP-204/PIDSUS',
    title: 'Berkas Pengadaan Alat RS Daerah',
    unit: 'Pidana Khusus / Audit',
    fields: [
      { label: 'Pagu Anggaran', value: 'Rp 12,0 Miliar' },
      { label: 'Nilai Kontrak', value: 'Rp 14,8 Miliar', flagged: true },
      { label: 'Tanda Tangan PPK', value: 'Lengkap & Terverifikasi' },
      { label: 'Berita Acara Lelang', value: 'Hanya 1 peserta tanpa justifikasi', flagged: true },
    ],
    isValid: false,
    explanation: 'Nilai kontrak melampaui pagu Rp 2,8 M dan lelang hanya diikuti 1 peserta tanpa dasar darurat.',
  },
  {
    id: 'hk_perkara_valid',
    groups: ['hukum_lembaga'],
    docCode: 'SPRIN-118/PIDUM',
    title: 'Pelimpahan Berkas Perkara Umum',
    unit: 'Pidana Umum / Peradilan',
    fields: [
      { label: 'Nomor Register', value: 'REG-88/PN/2026 (Cocok)' },
      { label: 'Alat Bukti', value: '2 saksi + dokumen asli lengkap' },
      { label: 'Tanda Tangan Penyidik', value: 'Sah & stempel basah' },
      { label: 'Batas Masa Tahanan', value: 'Masih berlaku 28 hari' },
    ],
    isValid: true,
    explanation: 'Seluruh syarat formil & materiil terpenuhi, masa tahanan masih sah.',
  },
  {
    id: 'hk_spj_fiktif',
    groups: ['hukum_lembaga'],
    docCode: 'LHP-042/BPK-IR',
    title: 'Laporan Perjalanan Dinas Tim',
    unit: 'Pemeriksaan Keuangan',
    fields: [
      { label: 'Tanggal Tugas', value: '10–12 Mei (3 hari)' },
      { label: 'Tiket & Hotel', value: 'Terbit 14–16 Mei (selisih tanggal)', flagged: true },
      { label: 'Klaim Total', value: 'Rp 48,5 Juta' },
      { label: 'Lampiran Foto', value: 'Tidak ada bukti rapat lapangan', flagged: true },
    ],
    isValid: false,
    explanation: 'Tanggal bukti hotel tidak cocok dengan surat tugas dan tanpa bukti kegiatan lapangan.',
  },

  // TNI & POLRI
  {
    id: 'tp_logistik_valid',
    groups: ['tni_polri'],
    docCode: 'SPRIN-LOG/077',
    title: 'Penyaluran BBM Patroli & Ops.',
    unit: 'Logistik & Operasi',
    fields: [
      { label: 'Alokasi Kuota', value: '8.000 Liter Solar' },
      { label: 'Realisasi Pakai', value: '7.850 Liter (98% cocok)' },
      { label: 'Odometer Armada', value: 'Sesuai rute patroli tertulis' },
      { label: 'Otorisasi Komandan', value: 'Kode & paraf sah' },
    ],
    isValid: true,
    explanation: 'Pemakaian BBM sesuai kuota, odometer armada, dan jalur patroli resmi.',
  },
  {
    id: 'tp_izin_senjata',
    groups: ['tni_polri'],
    docCode: 'BAST-OPS/319',
    title: 'Pengadaan Suku Cadang Kendaraan',
    unit: 'Pengadaan Material',
    fields: [
      { label: 'Vendor Terpilih', value: 'CV Baru berdiri 2 minggu lalu', flagged: true },
      { label: 'Harga Satuan', value: '35% di atas harga e-katalog', flagged: true },
      { label: 'Stempel Penerimaan', value: 'Kosong / belum dicek gudang' },
      { label: 'Keterangan', value: 'Minta pencairan cepat hari ini' },
    ],
    isValid: false,
    explanation: 'Harga jauh di atas e-katalog, vendor terlalu baru, dan barang belum diterima gudang.',
  },
  {
    id: 'tp_giat_aman',
    groups: ['tni_polri'],
    docCode: 'LAP-PAM/054',
    title: 'Laporan Pengamanan Kegiatan Warga',
    unit: 'Operasi Kamtibmas',
    fields: [
      { label: 'Personel Ditugaskan', value: '24 personel (lengkap hadir)' },
      { label: 'Insiden Lapangan', value: 'Nihil / situasi kondusif' },
      { label: 'SOP Penguraian Massa', value: 'Sesuai prosedur humanis' },
      { label: 'Tanda Tangan Perwira', value: 'Terverifikasi' },
    ],
    isValid: true,
    explanation: 'Laporan pengamanan lengkap, sesuai SOP, dan personel hadir sesuai daftar tugas.',
  },

  // ASN
  {
    id: 'asn_izin_valid',
    groups: ['asn'],
    docCode: 'SK-PTSP/409',
    title: 'Permohonan Izin Usaha Mikro (NIB)',
    unit: 'Pelayanan Terpadu (PTSP)',
    fields: [
      { label: 'Kesesuaian Tata Ruang', value: 'Sesuai zona perdagangan' },
      { label: 'Dokumen Pajak/NPWP', value: 'Aktif & valid di sistem' },
      { label: 'Persetujuan Lingkungan', value: 'SPPL lengkap ditandatangani' },
      { label: 'Biaya Retribusi', value: 'Rp 0 (Sesuai aturan UMKM)' },
    ],
    isValid: true,
    explanation: 'Semua berkas teknis & zona tata ruang UMKM sesuai aturan dan bebas pungutan liar.',
  },
  {
    id: 'asn_hibah_janggal',
    groups: ['asn'],
    docCode: 'SPP-HBH/221',
    title: 'Pencairan Dana Hibah Sosial',
    unit: 'Keuangan & Bappeda',
    fields: [
      { label: 'Nama Penerima', value: 'Yayasan Sejahtera Mandiri' },
      { label: 'Rekening Tujuan', value: 'Rekening pribadi ketua (bukan yayasan)', flagged: true },
      { label: 'LPJ Tahun Lalu', value: 'Belum disetor / menunggak', flagged: true },
      { label: 'Nominal', value: 'Rp 650 Juta' },
    ],
    isValid: false,
    explanation: 'Hibah wajib ditransfer ke rekening resmi lembaga dan penerima harus melunasi LPJ sebelumnya.',
  },
  {
    id: 'asn_renja_cocok',
    groups: ['asn'],
    docCode: 'DPA-DIK/093',
    title: 'Rehabilitasi Ruang Kelas SD Negeri',
    unit: 'Dinas Teknis / Pengadaan',
    fields: [
      { label: 'Survey Kerusakan', value: 'Foto & skor struktur 42% (Rusak Sedang)' },
      { label: 'RAB Kontraktor', value: 'Rp 410 Juta (Pagu Rp 420 Juta)' },
      { label: 'Jadwal Pengerjaan', value: '90 hari kalender' },
      { label: 'Persetujuan Inspektorat', value: 'Disetujui tanpa catatan' },
    ],
    isValid: true,
    explanation: 'RAB berada di bawah pagu, bukti kerusakan terverifikasi, dan direstui Inspektorat.',
  },

  // BUMN
  {
    id: 'bumn_tender_valid',
    groups: ['bumn'],
    docCode: 'PO-GCG/512',
    title: 'Kontrak Jasa Pemeliharaan Server',
    unit: 'Pengadaan & TI',
    fields: [
      { label: 'Metode Pemilihan', value: 'Tender terbuka (5 vendor peserta)' },
      { label: 'Nilai Kontrak', value: 'Rp 3,2 M (di bawah HPS Rp 3,5 M)' },
      { label: 'SLA Layanan', value: 'Uptime 99,9% + penalti keterlambatan' },
      { label: 'Konflik Kepentingan', value: 'Nihil (cek direksi lolos)' },
    ],
    isValid: true,
    explanation: 'Tender transparan, harga di bawah HPS, SLA jelas, dan bebas konflik kepentingan.',
  },
  {
    id: 'bumn_afiliasi',
    groups: ['bumn'],
    docCode: 'MEMO-DIR/188',
    title: 'Penunjukan Langsung Konsultan',
    unit: 'Pengembangan Bisnis',
    fields: [
      { label: 'Pemilik Vendor', value: 'Kerabat dekat pejabat pengadaan', flagged: true },
      { label: 'Nilai Proyek', value: 'Rp 4,9 Miliar (tanpa tender)', flagged: true },
      { label: 'Ruang Lingkup', value: 'Kajian umum tanpa target terukur' },
      { label: 'Rekomendasi Kepatuhan', value: 'Ditunda / perlu tinjauan GCG' },
    ],
    isValid: false,
    explanation: 'Terindikasi konflik kepentingan, nilai besar tanpa tender, dan belum lolos kepatuhan GCG.',
  },
  {
    id: 'bumn_dividen_ok',
    groups: ['bumn'],
    docCode: 'LAP-KEU/701',
    title: 'Usulan Ekspansi Cabang Regional',
    unit: 'Keuangan & Manajemen Risiko',
    fields: [
      { label: 'Kajian Kelayakan (FS)', value: 'IRR 14,5% · Balik modal 3,8 thn' },
      { label: 'Sumber Dana', value: 'Kas internal (rasio utang aman)' },
      { label: 'Mitigasi Risiko', value: 'Cadangan risiko 12% tersedia' },
      { label: 'Audit Eksternal', value: 'Opini Wajar Tanpa Pengecualian' },
    ],
    isValid: true,
    explanation: 'Studi kelayakan solid, rasio utang sehat, dan didukung cadangan risiko serta audit WTP.',
  },
];

export const AGENCY_DISPATCHES: AgencyDispatch[] = [
  {
    id: 'dsp_hukum_aset',
    groups: ['hukum_lembaga'],
    title: 'Target Pemulihan Aset & Penuntutan',
    brief: 'Pimpinan meminta percepatan penanganan berkas prioritas yang melibatkan pejabat daerah.',
    kpiLabel: 'Target: Akurasi Berkas & Wibawa Hukum',
    approaches: [
      { id: 'sop', label: 'Prosedur Ketat', summary: 'Lengkapi bukti berlapis sesuai hukum.', tag: 'Aman · Integritas+', baseSuccess: 84, statBonusKey: 'integritas', perfSuccess: 8, repSuccess: 6, satSuccess: 4, stressDelta: 8, integritasDelta: 3, ottDelta: -2, cashDelta: 0 },
      { id: 'cepat', label: 'Eksekusi Cepat', summary: 'Teken jadwal sidang kilat demi target.', tag: 'SKP++ · Stres++', baseSuccess: 66, statBonusKey: 'kecerdasan', perfSuccess: 13, repSuccess: 9, satSuccess: 3, stressDelta: 16, integritasDelta: 0, ottDelta: 0, cashDelta: 0 },
      { id: 'kompromi', label: 'Tutup Kompromi', summary: 'Lobi penyelesaian di luar sorotan.', tag: 'Jaringan+ · OTT+', baseSuccess: 74, statBonusKey: 'jaringan', perfSuccess: 6, repSuccess: 5, satSuccess: 2, stressDelta: 4, integritasDelta: -4, ottDelta: 7, cashDelta: 6 },
    ],
  },
  {
    id: 'dsp_tp_operasi',
    groups: ['tni_polri'],
    title: 'Operasi Pengamanan Wilayah Rawan',
    brief: 'Markas menugaskan unitmu menangani gangguan keamanan & laporan warga lintas kecamatan.',
    kpiLabel: 'Target: Kamtibmas & Disiplin Pasukan',
    approaches: [
      { id: 'sop', label: 'Pendekatan Humanis', summary: 'Koordinasi tokoh warga & patroli rutin.', tag: 'Aman · Publik+', baseSuccess: 83, statBonusKey: 'integritas', perfSuccess: 8, repSuccess: 7, satSuccess: 5, stressDelta: 9, integritasDelta: 3, ottDelta: -2, cashDelta: 0 },
      { id: 'cepat', label: 'Tindak Tegas Cepat', summary: 'Gelar pasukan penuh untuk hasil instan.', tag: 'Reputasi++ · Stres++', baseSuccess: 67, statBonusKey: 'kecerdasan', perfSuccess: 13, repSuccess: 10, satSuccess: 2, stressDelta: 17, integritasDelta: 0, ottDelta: 0, cashDelta: 0 },
      { id: 'kompromi', label: 'Negosiasi Elit Lokal', summary: 'Redam ketegangan lewat jaringan pribadi.', tag: 'Jaringan+ · OTT+', baseSuccess: 72, statBonusKey: 'jaringan', perfSuccess: 6, repSuccess: 5, satSuccess: 2, stressDelta: 5, integritasDelta: -3, ottDelta: 6, cashDelta: 4 },
    ],
  },
  {
    id: 'dsp_asn_serapan',
    groups: ['asn'],
    title: 'Percepatan Serapan Anggaran Kuartal IV',
    brief: 'Atasan menekan dinas karena serapan masih 62% sementara warga menunggu perbaikan layanan.',
    kpiLabel: 'Target: Serapan Bersih & SKP',
    approaches: [
      { id: 'sop', label: 'Verifikasi E-Katalog', summary: 'Serap anggaran tertib tanpa mark-up.', tag: 'Aman · Integritas+', baseSuccess: 85, statBonusKey: 'integritas', perfSuccess: 8, repSuccess: 6, satSuccess: 4, stressDelta: 8, integritasDelta: 3, ottDelta: -2, cashDelta: 0 },
      { id: 'cepat', label: 'Lembur Tim Teknis', summary: 'Kejar 95% serapan sebelum tutup buku.', tag: 'SKP++ · Stres++', baseSuccess: 68, statBonusKey: 'kecerdasan', perfSuccess: 14, repSuccess: 8, satSuccess: 1, stressDelta: 16, integritasDelta: 1, ottDelta: 0, cashDelta: 0 },
      { id: 'kompromi', label: 'Percepat Rekanan Lama', summary: 'Pakai vendor langganan agar cepat cair.', tag: 'Cepat · Risiko OTT+', baseSuccess: 75, statBonusKey: 'jaringan', perfSuccess: 7, repSuccess: 4, satSuccess: 2, stressDelta: 4, integritasDelta: -3, ottDelta: 7, cashDelta: 5 },
    ],
  },
  {
    id: 'dsp_bumn_kpi',
    groups: ['bumn'],
    title: 'Target Laba & Tender Proyek Strategis',
    brief: 'Direksi dan pemegang saham menuntut kenaikan efisiensi 15% pada proyek tahun berjalan.',
    kpiLabel: 'Target: KPI Korporasi & GCG',
    approaches: [
      { id: 'sop', label: 'Efisiensi & GCG Ketat', summary: 'Audit biaya & buka tender digital.', tag: 'Aman · Integritas+', baseSuccess: 84, statBonusKey: 'integritas', perfSuccess: 9, repSuccess: 6, satSuccess: 4, stressDelta: 8, integritasDelta: 3, ottDelta: -2, cashDelta: 0 },
      { id: 'cepat', label: 'Ekspansi Agresif', summary: 'Kejar kontrak besar dalam tenggat pendek.', tag: 'KPI++ · Stres++', baseSuccess: 65, statBonusKey: 'kecerdasan', perfSuccess: 14, repSuccess: 10, satSuccess: 2, stressDelta: 17, integritasDelta: 0, ottDelta: 0, cashDelta: 0 },
      { id: 'kompromi', label: 'Konsorsium Koneksi', summary: 'Gandeng grup kenalan untuk tutup target.', tag: 'Kas+ · OTT+', baseSuccess: 76, statBonusKey: 'jaringan', perfSuccess: 8, repSuccess: 5, satSuccess: 2, stressDelta: 5, integritasDelta: -4, ottDelta: 8, cashDelta: 8 },
    ],
  },
];

export function pickDossierForYear(group: AgencyGroup, year: number): AgencyDossier {
  const pool = AGENCY_DOSSIERS.filter((d) => d.groups.includes(group));
  return pool[year % pool.length] ?? AGENCY_DOSSIERS[0];
}

export function pickDispatchForYear(group: AgencyGroup, year: number): AgencyDispatch {
  const pool = AGENCY_DISPATCHES.filter((d) => d.groups.includes(group));
  return pool[year % pool.length] ?? AGENCY_DISPATCHES[0];
}
