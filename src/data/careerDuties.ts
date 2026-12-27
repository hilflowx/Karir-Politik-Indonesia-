import { BureaucracyTrackId, Stats } from '../types/game';

export interface AgencyDutyItem {
  id: string;
  label: string;
  desc: string;
  effectHint: string;
  satisfactionDelta: number;
  performanceDelta: number;
  stressDelta: number;
  reputationDelta: number;
  statDelta?: Partial<Stats>;
  cashDelta?: number;
  approvalDelta?: number;
  isRest?: boolean;
}

export interface AgencyMetaConfig {
  shortLabel: string;
  legalBasis: string;
  reputationLabel: string;
  duties: AgencyDutyItem[];
}

export const REST_DUTY_ITEM: AgencyDutyItem = {
  id: 'duty_rest',
  label: 'Ambil Cuti & Evaluasi',
  desc: 'Istirahat resmi untuk memulihkan fokus dan menjaga motivasi kerja.',
  effectHint: 'Stres -10 · Kepuasan +5 · Sehat +1',
  satisfactionDelta: 5,
  performanceDelta: 0,
  stressDelta: -10,
  reputationDelta: 0,
  statDelta: { kesehatan: 1 },
  isRest: true,
};

export const PNS_TRANSFERABLE_TRACKS: BureaucracyTrackId[] = [
  'pns_daerah',
  'asn_kementerian',
  'asn_kemenkeu',
  'asn_diplomat',
  'asn_guru_nakes',
];

export const AGENCY_DUTIES_BY_TRACK: Partial<Record<BureaucracyTrackId, AgencyMetaConfig>> = {
  bin: {
    shortLabel: 'BIN',
    legalBasis: 'UU No. 17/2011 · LPNK langsung di bawah Presiden',
    reputationLabel: 'Stabilitas Intelijen',
    duties: [
      {
        id: 'bin_lidik',
        label: 'Penyelidikan & Deteksi Dini',
        desc: 'Kumpulkan bahan keterangan potensi ancaman keamanan dalam/luar negeri.',
        effectHint: 'Kinerja +8 · Reputasi +6 · Cerdas +2 · Stres +8',
        satisfactionDelta: 4,
        performanceDelta: 8,
        stressDelta: 8,
        reputationDelta: 6,
        statDelta: { kecerdasan: 2 },
      },
      {
        id: 'bin_pengamanan',
        label: 'Kontra-Intelijen & Pengamanan',
        desc: 'Cegah kebocoran informasi negara, spionase, dan ancaman objek vital.',
        effectHint: 'Kinerja +7 · Reputasi +8 · Integritas +2 · Stres +10',
        satisfactionDelta: 3,
        performanceDelta: 7,
        stressDelta: 10,
        reputationDelta: 8,
        statDelta: { integritas: 2 },
      },
      {
        id: 'bin_gal',
        label: 'Penggalangan Jaringan',
        desc: 'Bangun relasi informan strategis untuk menjaga stabilitas wilayah.',
        effectHint: 'Jaringan +3 · Kinerja +6 · Reputasi +5 · Stres +6',
        satisfactionDelta: 5,
        performanceDelta: 6,
        stressDelta: 6,
        reputationDelta: 5,
        statDelta: { jaringan: 3 },
      },
      {
        id: 'bin_laphar',
        label: 'Susun Produk Intelijen Presiden',
        desc: 'Sampaikan laporan harian & rekomendasi keamanan kepada pimpinan negara.',
        effectHint: 'Kinerja +9 · Kepuasan +6 · Jaringan +2 · Stres +7',
        satisfactionDelta: 6,
        performanceDelta: 9,
        stressDelta: 7,
        reputationDelta: 7,
        statDelta: { jaringan: 2, kecerdasan: 1 },
      },
    ],
  },
  kpk: {
    shortLabel: 'KPK',
    legalBasis: 'UU No. 19/2019 · Lembaga Negara Independen',
    reputationLabel: 'Kepercayaan Publik',
    duties: [
      {
        id: 'kpk_lhkpn',
        label: 'Verifikasi & Audit LHKPN',
        desc: 'Periksa kewajaran harta penyelenggara negara dari data transaksi.',
        effectHint: 'Kinerja +8 · Reputasi +6 · Integritas +2 · Stres +6',
        satisfactionDelta: 4,
        performanceDelta: 8,
        stressDelta: 6,
        reputationDelta: 6,
        statDelta: { integritas: 2 },
      },
      {
        id: 'kpk_cegah',
        label: 'Edukasi & Pencegahan',
        desc: 'Sosialisasi antikorupsi di kementerian, pemda, dan kampus.',
        effectHint: 'Kepuasan +7 · Populer +2 · Reputasi +5 · Stres +4',
        satisfactionDelta: 7,
        performanceDelta: 6,
        stressDelta: 4,
        reputationDelta: 5,
        statDelta: { popularitas: 2 },
        approvalDelta: 1,
      },
      {
        id: 'kpk_lidik',
        label: 'Penyelidikan & Pengumpulan Bukti',
        desc: 'Telusuri aliran dana proyek dan siapkan gelar perkara tipikor.',
        effectHint: 'Kinerja +9 · Reputasi +8 · Cerdas +2 · Stres +11',
        satisfactionDelta: 4,
        performanceDelta: 9,
        stressDelta: 11,
        reputationDelta: 8,
        statDelta: { kecerdasan: 2 },
      },
      {
        id: 'kpk_eksekusi',
        label: 'Eksekusi & Pemulihan Aset',
        desc: 'Koordinasi penyitaan aset hasil korupsi untuk dikembalikan ke kas negara.',
        effectHint: 'Kinerja +8 · Integritas +2 · Reputasi +7 · Stres +8',
        satisfactionDelta: 5,
        performanceDelta: 8,
        stressDelta: 8,
        reputationDelta: 7,
        statDelta: { integritas: 2 },
      },
    ],
  },
  bpk: {
    shortLabel: 'BPK',
    legalBasis: 'UUD 1945 & UU No. 15/2006 · Pemeriksa Keuangan Negara',
    reputationLabel: 'Akuntabilitas Negara',
    duties: [
      {
        id: 'bpk_lkpp',
        label: 'Pemeriksaan Laporan Keuangan',
        desc: 'Uji kewajaran anggaran kementerian/pemda untuk penentuan opini WTP/WDP.',
        effectHint: 'Kinerja +8 · Integritas +2 · Reputasi +6 · Stres +7',
        satisfactionDelta: 4,
        performanceDelta: 8,
        stressDelta: 7,
        reputationDelta: 6,
        statDelta: { integritas: 2 },
      },
      {
        id: 'bpk_kinerja',
        label: 'Audit Kinerja Program',
        desc: 'Nilai efisiensi proyek jalan, bansos, dan belanja modal daerah.',
        effectHint: 'Kinerja +7 · Cerdas +2 · Reputasi +5 · Stres +6',
        satisfactionDelta: 5,
        performanceDelta: 7,
        stressDelta: 6,
        reputationDelta: 5,
        statDelta: { kecerdasan: 2 },
      },
      {
        id: 'bpk_invest',
        label: 'Audit Investigatif Kerugian',
        desc: 'Hitung potensi kerugian negara pada pengadaan barang/jasa.',
        effectHint: 'Kinerja +9 · Reputasi +8 · Integritas +2 · Stres +10',
        satisfactionDelta: 3,
        performanceDelta: 9,
        stressDelta: 10,
        reputationDelta: 8,
        statDelta: { integritas: 2 },
      },
      {
        id: 'bpk_rekom',
        label: 'Pantau Tindak Lanjut Rekomendasi',
        desc: 'Pastikan instansi mengembalikan temuan selisih kas tepat waktu.',
        effectHint: 'Kepuasan +6 · Kinerja +6 · Jaringan +1 · Stres +4',
        satisfactionDelta: 6,
        performanceDelta: 6,
        stressDelta: 4,
        reputationDelta: 5,
        statDelta: { jaringan: 1 },
      },
    ],
  },
  kejaksaan: {
    shortLabel: 'Kejaksaan',
    legalBasis: 'UU No. 11/2021 · Penuntut Umum & Pengacara Negara',
    reputationLabel: 'Wibawa Hukum',
    duties: [
      {
        id: 'kej_tuntut',
        label: 'Sidang Penuntutan Perkara',
        desc: 'Susun dakwaan dan tuntutan pidana umum maupun khusus di pengadilan.',
        effectHint: 'Kinerja +8 · Reputasi +6 · Karisma +1 · Stres +8',
        satisfactionDelta: 4,
        performanceDelta: 8,
        stressDelta: 8,
        reputationDelta: 6,
        statDelta: { karisma: 1 },
      },
      {
        id: 'kej_tipikor',
        label: 'Penyidikan Tipikor Daerah',
        desc: 'Usut penyalahgunaan anggaran daerah dan pulihkan aset publik.',
        effectHint: 'Kinerja +9 · Integritas +2 · Reputasi +8 · Stres +10',
        satisfactionDelta: 3,
        performanceDelta: 9,
        stressDelta: 10,
        reputationDelta: 8,
        statDelta: { integritas: 2 },
      },
      {
        id: 'kej_rj',
        label: 'Mediasi Restorative Justice',
        desc: 'Selesaikan perkara ringan secara damai dan berkeadilan bagi warga.',
        effectHint: 'Kepuasan +8 · Populer +2 · Reputasi +6 · Stres +4',
        satisfactionDelta: 8,
        performanceDelta: 6,
        stressDelta: 4,
        reputationDelta: 6,
        statDelta: { popularitas: 2 },
        approvalDelta: 1,
      },
      {
        id: 'kej_datun',
        label: 'Pendampingan Hukum Negara',
        desc: 'Beri pertimbangan hukum untuk mencegah sengketa aset pemerintah.',
        effectHint: 'Kinerja +7 · Jaringan +2 · Cerdas +1 · Stres +5',
        satisfactionDelta: 5,
        performanceDelta: 7,
        stressDelta: 5,
        reputationDelta: 5,
        statDelta: { jaringan: 2, kecerdasan: 1 },
      },
    ],
  },
  mahkamah_agung: {
    shortLabel: 'MA',
    legalBasis: 'UUD 1945 & UU Kekuasaan Kehakiman · Peradilan Tertinggi',
    reputationLabel: 'Integritas Peradilan',
    duties: [
      {
        id: 'ma_kasasi',
        label: 'Telaah & Sidang Kasasi/PK',
        desc: 'Periksa pertimbangan hukum tingkat akhir secara objektif dan akurat.',
        effectHint: 'Kinerja +9 · Integritas +2 · Reputasi +7 · Stres +8',
        satisfactionDelta: 5,
        performanceDelta: 9,
        stressDelta: 8,
        reputationDelta: 7,
        statDelta: { integritas: 2 },
      },
      {
        id: 'ma_bina',
        label: 'Pembinaan Pengadilan Daerah',
        desc: 'Evaluasi disiplin dan kecepatan penyelesaian perkara di PN/PT.',
        effectHint: 'Kinerja +7 · Jaringan +2 · Reputasi +5 · Stres +5',
        satisfactionDelta: 5,
        performanceDelta: 7,
        stressDelta: 5,
        reputationDelta: 5,
        statDelta: { jaringan: 2 },
      },
      {
        id: 'ma_ecourt',
        label: 'Digitalisasi Arsip Putusan',
        desc: 'Dorong keterbukaan direktori putusan elektronik agar transparan.',
        effectHint: 'Kepuasan +7 · Cerdas +2 · Reputasi +6 · Stres +4',
        satisfactionDelta: 7,
        performanceDelta: 6,
        stressDelta: 4,
        reputationDelta: 6,
        statDelta: { kecerdasan: 2 },
      },
    ],
  },
  mahkamah_konstitusi: {
    shortLabel: 'MK',
    legalBasis: 'UUD 1945 · Penjaga Konstitusi & Sengketa Pemilu',
    reputationLabel: 'Wibawa Konstitusi',
    duties: [
      {
        id: 'mk_jr',
        label: 'Sidang Uji Materi UU',
        desc: 'Dengar keterangan ahli, DPR, dan pemohon terhadap norma undang-undang.',
        effectHint: 'Kinerja +9 · Cerdas +2 · Reputasi +7 · Stres +8',
        satisfactionDelta: 5,
        performanceDelta: 9,
        stressDelta: 8,
        reputationDelta: 7,
        statDelta: { kecerdasan: 2 },
      },
      {
        id: 'mk_rph',
        label: 'Rapat Permusyawaratan Hakim',
        desc: 'Susun pendapat hukum konstitusional secara independen dan ketat.',
        effectHint: 'Kinerja +8 · Integritas +2 · Reputasi +7 · Stres +7',
        satisfactionDelta: 5,
        performanceDelta: 8,
        stressDelta: 7,
        reputationDelta: 7,
        statDelta: { integritas: 2 },
      },
      {
        id: 'mk_edukasi',
        label: 'Kuliah Umum Konstitusi',
        desc: 'Berikan edukasi hak konstitusional warga di forum akademik.',
        effectHint: 'Kepuasan +8 · Populer +2 · Jaringan +1 · Stres +3',
        satisfactionDelta: 8,
        performanceDelta: 5,
        stressDelta: 3,
        reputationDelta: 5,
        statDelta: { popularitas: 2, jaringan: 1 },
      },
    ],
  },
  komisi_yudisial: {
    shortLabel: 'KY',
    legalBasis: 'UUD 1945 · Pengawas Kode Etik Hakim',
    reputationLabel: 'Kepercayaan Etik',
    duties: [
      {
        id: 'ky_awasi',
        label: 'Pemantauan Persidangan',
        desc: 'Hadir langsung di sidang rawan guna menjaga perilaku hakim tetap netral.',
        effectHint: 'Kinerja +8 · Integritas +2 · Reputasi +6 · Stres +7',
        satisfactionDelta: 4,
        performanceDelta: 8,
        stressDelta: 7,
        reputationDelta: 6,
        statDelta: { integritas: 2 },
      },
      {
        id: 'ky_seleksi',
        label: 'Wawancara Calon Hakim Agung',
        desc: 'Uji rekam jejak dan kualitas calon hakim agung secara transparan.',
        effectHint: 'Kinerja +8 · Cerdas +2 · Jaringan +2 · Stres +6',
        satisfactionDelta: 5,
        performanceDelta: 8,
        stressDelta: 6,
        reputationDelta: 7,
        statDelta: { kecerdasan: 2, jaringan: 2 },
      },
      {
        id: 'ky_laporan',
        label: 'Telaah Pengaduan Masyarakat',
        desc: 'Verifikasi laporan dugaan pelanggaran kode etik hakim dari warga.',
        effectHint: 'Kepuasan +6 · Reputasi +5 · Integritas +1 · Stres +5',
        satisfactionDelta: 6,
        performanceDelta: 6,
        stressDelta: 5,
        reputationDelta: 5,
        statDelta: { integritas: 1 },
      },
    ],
  },
  bawaslu: {
    shortLabel: 'Bawaslu',
    legalBasis: 'UU Pemilu · Pengawas Demokrasi & Pilkada',
    reputationLabel: 'Integritas Pemilu',
    duties: [
      {
        id: 'bw_awasi',
        label: 'Patroli Pengawasan Kampanye',
        desc: 'Cegah pelanggaran jadwal kampanye dan penyalahgunaan fasilitas negara.',
        effectHint: 'Kinerja +8 · Integritas +2 · Reputasi +6 · Stres +8',
        satisfactionDelta: 4,
        performanceDelta: 8,
        stressDelta: 8,
        reputationDelta: 6,
        statDelta: { integritas: 2 },
      },
      {
        id: 'bw_money',
        label: 'Penindakan Politik Uang',
        desc: 'Tindak laporan serangan fajar bersama Sentra Gakkumdu.',
        effectHint: 'Kinerja +9 · Reputasi +8 · Populer +1 · Stres +10',
        satisfactionDelta: 3,
        performanceDelta: 9,
        stressDelta: 10,
        reputationDelta: 8,
        statDelta: { popularitas: 1, integritas: 2 },
      },
      {
        id: 'bw_edukasi',
        label: 'Pengawasan Partisipatif Warga',
        desc: 'Ajak pemilih muda dan komunitas ikut mengawasi TPS.',
        effectHint: 'Kepuasan +8 · Populer +2 · Jaringan +2 · Stres +4',
        satisfactionDelta: 8,
        performanceDelta: 6,
        stressDelta: 4,
        reputationDelta: 5,
        statDelta: { popularitas: 2, jaringan: 2 },
      },
    ],
  },
  ombudsman: {
    shortLabel: 'Ombudsman',
    legalBasis: 'UU No. 37/2008 · Pengawas Pelayanan Publik',
    reputationLabel: 'Mutu Layanan Publik',
    duties: [
      {
        id: 'om_invest',
        label: 'Investigasi Maladministrasi',
        desc: 'Periksa laporan warga atas layanan izin, bansos, atau administrasi lambat.',
        effectHint: 'Kinerja +8 · Integritas +2 · Reputasi +6 · Stres +6',
        satisfactionDelta: 5,
        performanceDelta: 8,
        stressDelta: 6,
        reputationDelta: 6,
        statDelta: { integritas: 2 },
      },
      {
        id: 'om_mediasi',
        label: 'Mediasi Cepat Warga & Instansi',
        desc: 'Bantu penyelesaian keluhan masyarakat tanpa proses panjang.',
        effectHint: 'Kepuasan +8 · Populer +2 · Reputasi +6 · Stres +4',
        satisfactionDelta: 8,
        performanceDelta: 6,
        stressDelta: 4,
        reputationDelta: 6,
        statDelta: { popularitas: 2 },
      },
      {
        id: 'om_nilai',
        label: 'Sidak Kepatuhan Standar Layanan',
        desc: 'Uji transparansi tarif dan waktu tunggu loket pelayanan publik.',
        effectHint: 'Kinerja +7 · Reputasi +7 · Jaringan +1 · Stres +5',
        satisfactionDelta: 5,
        performanceDelta: 7,
        stressDelta: 5,
        reputationDelta: 7,
        statDelta: { jaringan: 1 },
      },
    ],
  },
  pns_daerah: {
    shortLabel: 'PNS Daerah',
    legalBasis: 'UU No. 20/2023 tentang ASN · Pemda / Dinas',
    reputationLabel: 'Kualitas Layanan Daerah',
    duties: [
      {
        id: 'pemda_layanan',
        label: 'Layanan Administrasi Warga',
        desc: 'Tuntaskan berkas perizinan, kependudukan, dan pelayanan kecamatan.',
        effectHint: 'Kepuasan +6 · Kinerja +7 · Reputasi +5 · Stres +5',
        satisfactionDelta: 6,
        performanceDelta: 7,
        stressDelta: 5,
        reputationDelta: 5,
        statDelta: { integritas: 1 },
      },
      {
        id: 'pemda_apbd',
        label: 'Penyusunan RKA / APBD',
        desc: 'Rancang anggaran program jalan, sekolah, dan kesehatan daerah.',
        effectHint: 'Kinerja +8 · Cerdas +2 · Reputasi +5 · Stres +7',
        satisfactionDelta: 4,
        performanceDelta: 8,
        stressDelta: 7,
        reputationDelta: 5,
        statDelta: { kecerdasan: 2 },
      },
      {
        id: 'pemda_monev',
        label: 'Monitoring Lapangan Proyek',
        desc: 'Cek langsung progres pembangunan dan serap keluhan warga.',
        effectHint: 'Kepuasan +7 · Jaringan +2 · Reputasi +6 · Stres +6',
        satisfactionDelta: 7,
        performanceDelta: 7,
        stressDelta: 6,
        reputationDelta: 6,
        statDelta: { jaringan: 2 },
      },
    ],
  },
  asn_kementerian: {
    shortLabel: 'PNS K/L',
    legalBasis: 'UU No. 20/2023 tentang ASN · Kementerian/Lembaga',
    reputationLabel: 'Reputasi Kebijakan',
    duties: [
      {
        id: 'kl_regulasi',
        label: 'Susun Draf Kebijakan / Permen',
        desc: 'Rumuskan aturan turunan yang tepat sasaran dan ramah pelaksanaan.',
        effectHint: 'Kinerja +8 · Cerdas +2 · Reputasi +6 · Stres +7',
        satisfactionDelta: 4,
        performanceDelta: 8,
        stressDelta: 7,
        reputationDelta: 6,
        statDelta: { kecerdasan: 2 },
      },
      {
        id: 'kl_rakor',
        label: 'Rakor Lintas Kementerian',
        desc: 'Sinkronkan target program nasional bersama perwakilan kementerian lain.',
        effectHint: 'Kinerja +7 · Jaringan +3 · Kepuasan +4 · Stres +6',
        satisfactionDelta: 4,
        performanceDelta: 7,
        stressDelta: 6,
        reputationDelta: 5,
        statDelta: { jaringan: 3 },
      },
      {
        id: 'kl_eval',
        label: 'Evaluasi Kinerja Nasional',
        desc: 'Audit capaian proyek strategis dan siapkan rekomendasi menteri.',
        effectHint: 'Kinerja +8 · Reputasi +7 · Integritas +1 · Stres +6',
        satisfactionDelta: 5,
        performanceDelta: 8,
        stressDelta: 6,
        reputationDelta: 7,
        statDelta: { integritas: 1 },
      },
    ],
  },
  asn_pppk: {
    shortLabel: 'PPPK',
    legalBasis: 'UU No. 20/2023 · Pegawai Perjanjian Kerja (Non-Mutasi)',
    reputationLabel: 'Capaian Kontrak',
    duties: [
      {
        id: 'pppk_teknis',
        label: 'Pelaksanaan Tugas Teknis',
        desc: 'Tuntaskan target harian unit sesuai kontrak kerja tahunan.',
        effectHint: 'Kinerja +8 · Kepuasan +5 · Reputasi +6 · Stres +6',
        satisfactionDelta: 5,
        performanceDelta: 8,
        stressDelta: 6,
        reputationDelta: 6,
      },
      {
        id: 'pppk_data',
        label: 'Pembaruan Data & Pelaporan',
        desc: 'Rapikan laporan capaian dan administrasi layanan berbasis digital.',
        effectHint: 'Kinerja +7 · Cerdas +1 · Reputasi +5 · Stres +4',
        satisfactionDelta: 4,
        performanceDelta: 7,
        stressDelta: 4,
        reputationDelta: 5,
        statDelta: { kecerdasan: 1 },
      },
      {
        id: 'pppk_kolab',
        label: 'Layanan Terpadu Warga',
        desc: 'Dampingi masyarakat langsung di garda depan instansi.',
        effectHint: 'Kepuasan +8 · Populer +1 · Integritas +1 · Stres +5',
        satisfactionDelta: 8,
        performanceDelta: 6,
        stressDelta: 5,
        reputationDelta: 5,
        statDelta: { popularitas: 1, integritas: 1 },
      },
    ],
  },
  asn_kemenkeu: {
    shortLabel: 'Kemenkeu',
    legalBasis: 'UU No. 20/2023 · Kemenkeu (Pajak/Bea Cukai/Anggaran)',
    reputationLabel: 'Kepercayaan Fiskal',
    duties: [
      {
        id: 'keu_pajak',
        label: 'Pemeriksaan Kepatuhan Pajak',
        desc: 'Pastikan penerimaan negara optimal dan adil sesuai regulasi.',
        effectHint: 'Kinerja +8 · Integritas +2 · Reputasi +7 · Stres +8',
        satisfactionDelta: 4,
        performanceDelta: 8,
        stressDelta: 8,
        reputationDelta: 7,
        statDelta: { integritas: 2 },
      },
      {
        id: 'keu_bc',
        label: 'Pengawasan Kepabeanan & Ekspor',
        desc: 'Periksa arus barang pelabuhan dan cegah penyelundupan.',
        effectHint: 'Kinerja +8 · Reputasi +6 · Jaringan +1 · Stres +8',
        satisfactionDelta: 4,
        performanceDelta: 8,
        stressDelta: 8,
        reputationDelta: 6,
        statDelta: { jaringan: 1 },
      },
      {
        id: 'keu_apbn',
        label: 'Analisis & Alokasi APBN',
        desc: 'Optimalkan belanja subsidi dan proyek prioritas lintas daerah.',
        effectHint: 'Kinerja +9 · Cerdas +2 · Kepuasan +5 · Stres +7',
        satisfactionDelta: 5,
        performanceDelta: 9,
        stressDelta: 7,
        reputationDelta: 6,
        statDelta: { kecerdasan: 2 },
      },
    ],
  },
  asn_diplomat: {
    shortLabel: 'Diplomat',
    legalBasis: 'UU No. 20/2023 · Kementerian Luar Negeri RI',
    reputationLabel: 'Citra Diplomasi RI',
    duties: [
      {
        id: 'dip_nego',
        label: 'Negosiasi & Forum Bilateral',
        desc: 'Perjuangkan kepentingan dagang dan kedaulatan RI bersama negara mitra.',
        effectHint: 'Kinerja +8 · Jaringan +3 · Reputasi +7 · Stres +7',
        satisfactionDelta: 6,
        performanceDelta: 8,
        stressDelta: 7,
        reputationDelta: 7,
        statDelta: { jaringan: 3 },
      },
      {
        id: 'dip_wni',
        label: 'Perlindungan WNI di Luar Negeri',
        desc: 'Tangani layanan konsuler dan pendampingan hukum warga Indonesia.',
        effectHint: 'Kepuasan +9 · Populer +2 · Reputasi +7 · Stres +6',
        satisfactionDelta: 9,
        performanceDelta: 7,
        stressDelta: 6,
        reputationDelta: 7,
        statDelta: { popularitas: 2 },
      },
      {
        id: 'dip_promo',
        label: 'Promosi Investasi & Budaya',
        desc: 'Hubungkan UMKM dan investor global melalui KBRI/KJRI.',
        effectHint: 'Kinerja +7 · Karisma +2 · Jaringan +2 · Stres +5',
        satisfactionDelta: 6,
        performanceDelta: 7,
        stressDelta: 5,
        reputationDelta: 6,
        statDelta: { karisma: 2, jaringan: 2 },
      },
    ],
  },
  asn_guru_nakes: {
    shortLabel: 'Guru/Nakes',
    legalBasis: 'UU No. 20/2023 · Fungsional Pendidikan & Kesehatan',
    reputationLabel: 'Kepercayaan Warga',
    duties: [
      {
        id: 'gn_layan',
        label: 'Mengajar / Layanan Medis',
        desc: 'Dampingi siswa atau pasien secara telaten dengan mutu terbaik.',
        effectHint: 'Kepuasan +9 · Kinerja +7 · Reputasi +7 · Stres +6',
        satisfactionDelta: 9,
        performanceDelta: 7,
        stressDelta: 6,
        reputationDelta: 7,
        statDelta: { integritas: 1 },
      },
      {
        id: 'gn_penyuluhan',
        label: 'Penyuluhan Warga & Komunitas',
        desc: 'Edukasi kesehatan preventif atau literasi belajar di lingkungan sekitar.',
        effectHint: 'Kepuasan +8 · Populer +2 · Jaringan +1 · Stres +4',
        satisfactionDelta: 8,
        performanceDelta: 6,
        stressDelta: 4,
        reputationDelta: 6,
        statDelta: { popularitas: 2, jaringan: 1 },
      },
      {
        id: 'gn_diklat',
        label: 'Pelatihan & Sertifikasi Profesi',
        desc: 'Perbarui metode ajar atau standar klinis untuk kenaikan jenjang.',
        effectHint: 'Kinerja +8 · Cerdas +2 · Stres +5',
        satisfactionDelta: 5,
        performanceDelta: 8,
        stressDelta: 5,
        reputationDelta: 5,
        statDelta: { kecerdasan: 2 },
      },
    ],
  },
  tni_ad_akmil: {
    shortLabel: 'TNI AD',
    legalBasis: 'UU TNI · Matra Darat (Perwira Akmil)',
    reputationLabel: 'Soliditas Korps',
    duties: [
      {
        id: 'ad_ter',
        label: 'Pembinaan Teritorial Wilayah',
        desc: 'Perkuat ketahanan desa, karya bakti, dan sinergi warga.',
        effectHint: 'Kinerja +7 · Populer +2 · Reputasi +6 · Stres +6',
        satisfactionDelta: 6,
        performanceDelta: 7,
        stressDelta: 6,
        reputationDelta: 6,
        statDelta: { popularitas: 2 },
      },
      {
        id: 'ad_latih',
        label: 'Latihan Tempur & Siaga',
        desc: 'Tingkatkan kesiapan taktis satuan dan kebugaran personel.',
        effectHint: 'Kinerja +8 · Sehat +2 · Reputasi +6 · Stres +8',
        satisfactionDelta: 5,
        performanceDelta: 8,
        stressDelta: 8,
        reputationDelta: 6,
        statDelta: { kesehatan: 2 },
      },
      {
        id: 'ad_batas',
        label: 'Pengamanan Perbatasan Darat',
        desc: 'Jaga kedaulatan patok batas dan patroli wilayah terpencil.',
        effectHint: 'Kinerja +9 · Reputasi +8 · Integritas +2 · Stres +10',
        satisfactionDelta: 4,
        performanceDelta: 9,
        stressDelta: 10,
        reputationDelta: 8,
        statDelta: { integritas: 2 },
      },
    ],
  },
  tni_al_aal: {
    shortLabel: 'TNI AL',
    legalBasis: 'UU TNI · Matra Laut (Perwira AAL)',
    reputationLabel: 'Kedaulatan Maritim',
    duties: [
      {
        id: 'al_zee',
        label: 'Patroli Laut & ZEE',
        desc: 'Amankan perairan Nusantara dari pencurian ikan dan pelanggaran batas.',
        effectHint: 'Kinerja +9 · Reputasi +8 · Sehat +1 · Stres +9',
        satisfactionDelta: 5,
        performanceDelta: 9,
        stressDelta: 9,
        reputationDelta: 8,
        statDelta: { kesehatan: 1, integritas: 1 },
      },
      {
        id: 'al_ops',
        label: 'Latihan Armada & Marinir',
        desc: 'Simulasi kesiagaan KRI dan pendaratan pengamanan pulau terluar.',
        effectHint: 'Kinerja +8 · Reputasi +6 · Sehat +2 · Stres +8',
        satisfactionDelta: 5,
        performanceDelta: 8,
        stressDelta: 8,
        reputationDelta: 6,
        statDelta: { kesehatan: 2 },
      },
      {
        id: 'al_baksos',
        label: 'Ekspedisi Surya Bhaskara Jaya',
        desc: 'Layanan kesehatan dan logistik untuk warga pulau terpencil.',
        effectHint: 'Kepuasan +9 · Populer +2 · Reputasi +6 · Stres +4',
        satisfactionDelta: 9,
        performanceDelta: 6,
        stressDelta: 4,
        reputationDelta: 6,
        statDelta: { popularitas: 2 },
      },
    ],
  },
  tni_au_aau: {
    shortLabel: 'TNI AU',
    legalBasis: 'UU TNI · Matra Udara (Perwira AAU)',
    reputationLabel: 'Kesiagaan Udara',
    duties: [
      {
        id: 'au_patrol',
        label: 'Patroli Ruang Udara Nasional',
        desc: 'Cegah pelanggaran wilayah udara dan pastikan kesiapan skadron.',
        effectHint: 'Kinerja +9 · Reputasi +8 · Cerdas +1 · Stres +9',
        satisfactionDelta: 6,
        performanceDelta: 9,
        stressDelta: 9,
        reputationDelta: 8,
        statDelta: { kecerdasan: 1, kesehatan: 1 },
      },
      {
        id: 'au_radar',
        label: 'Pemantauan Radar & Satelit',
        desc: 'Awasi lalu lintas udara 24 jam di sektor pertahanan strategis.',
        effectHint: 'Kinerja +8 · Cerdas +2 · Reputasi +6 · Stres +7',
        satisfactionDelta: 4,
        performanceDelta: 8,
        stressDelta: 7,
        reputationDelta: 6,
        statDelta: { kecerdasan: 2 },
      },
      {
        id: 'au_sar',
        label: 'Misi Angkut Kemanusiaan',
        desc: 'Kirim logistik bencana dan evakuasi cepat ke wilayah terdampak.',
        effectHint: 'Kepuasan +9 · Populer +2 · Reputasi +7 · Stres +5',
        satisfactionDelta: 9,
        performanceDelta: 7,
        stressDelta: 5,
        reputationDelta: 7,
        statDelta: { popularitas: 2 },
      },
    ],
  },
  polri_akpol: {
    shortLabel: 'Polri',
    legalBasis: 'UU No. 2/2002 · Pemelihara Kamtibmas & Penegak Hukum',
    reputationLabel: 'Kepercayaan Warga',
    duties: [
      {
        id: 'pol_kamtibmas',
        label: 'Patroli Kamtibmas Terpadu',
        desc: 'Jaga keamanan lingkungan, lalu lintas, dan respons cepat laporan warga.',
        effectHint: 'Kepuasan +6 · Kinerja +7 · Reputasi +6 · Stres +6',
        satisfactionDelta: 6,
        performanceDelta: 7,
        stressDelta: 6,
        reputationDelta: 6,
        statDelta: { popularitas: 1 },
      },
      {
        id: 'pol_sidik',
        label: 'Penyidikan Kriminal & Siber',
        desc: 'Ungkap kasus penipuan daring, pencurian, dan kejahatan terorganisasi.',
        effectHint: 'Kinerja +9 · Cerdas +2 · Reputasi +8 · Stres +9',
        satisfactionDelta: 4,
        performanceDelta: 9,
        stressDelta: 9,
        reputationDelta: 8,
        statDelta: { kecerdasan: 2 },
      },
      {
        id: 'pol_layanan',
        label: 'Inovasi Layanan Publik / SIM',
        desc: 'Percepat antrean dan transparansi layanan SKCK, SIM, serta pengaduan.',
        effectHint: 'Kepuasan +8 · Integritas +2 · Reputasi +7 · Stres +4',
        satisfactionDelta: 8,
        performanceDelta: 7,
        stressDelta: 4,
        reputationDelta: 7,
        statDelta: { integritas: 2 },
      },
    ],
  },
};

function makeBumnMeta(shortLabel: string, clusterDesc: string): AgencyMetaConfig {
  return {
    shortLabel,
    legalBasis: 'BUMN · Pengelolaan Korporasi Strategis Negara',
    reputationLabel: 'Performa Bisnis',
    duties: [
      {
        id: `${shortLabel.toLowerCase().replace(/\W+/g, '_')}_ops`,
        label: 'Optimalisasi Operasional',
        desc: `Tingkatkan efisiensi dan mutu layanan di sektor ${clusterDesc}.`,
        effectHint: 'Kinerja +8 · Reputasi +6 · Cerdas +1 · Stres +6',
        satisfactionDelta: 5,
        performanceDelta: 8,
        stressDelta: 6,
        reputationDelta: 6,
        statDelta: { kecerdasan: 1 },
      },
      {
        id: `${shortLabel.toLowerCase().replace(/\W+/g, '_')}_biz`,
        label: 'Ekspansi & Kemitraan Strategis',
        desc: 'Kembangkan proyek bernilai tambah bersama mitra dalam/luar negeri.',
        effectHint: 'Kinerja +9 · Jaringan +2 · Reputasi +7 · Stres +8',
        satisfactionDelta: 5,
        performanceDelta: 9,
        stressDelta: 8,
        reputationDelta: 7,
        statDelta: { jaringan: 2 },
      },
      {
        id: `${shortLabel.toLowerCase().replace(/\W+/g, '_')}_gcg`,
        label: 'Tata Kelola Bersih (GCG)',
        desc: 'Audit risiko internal, efisiensi biaya, dan kepatuhan regulasi.',
        effectHint: 'Kepuasan +6 · Integritas +2 · Reputasi +6 · Stres +4',
        satisfactionDelta: 6,
        performanceDelta: 6,
        stressDelta: 4,
        reputationDelta: 6,
        statDelta: { integritas: 2 },
      },
    ],
  };
}

const STAT_SHORT_LABELS: Partial<Record<keyof Stats, string>> = {
  kesehatan: 'Sehat',
  kecerdasan: 'Cerdas',
  karisma: 'Karisma',
  integritas: 'Integritas',
  popularitas: 'Populer',
  jaringan: 'Jaringan',
};

function buildDutyHint(d: AgencyDutyItem): string {
  const parts: string[] = [];
  if (d.performanceDelta > 0) parts.push(`SKP +${d.performanceDelta}`);
  if (d.reputationDelta > 0) parts.push(`Reputasi +${d.reputationDelta}`);
  if (d.satisfactionDelta !== 0) {
    parts.push(`Kepuasan ${d.satisfactionDelta > 0 ? '+' : ''}${d.satisfactionDelta}`);
  }
  if (d.statDelta) {
    for (const [k, v] of Object.entries(d.statDelta)) {
      if (v && v !== 0) {
        parts.push(`${STAT_SHORT_LABELS[k as keyof Stats] ?? k} ${v > 0 ? '+' : ''}${v}`);
      }
    }
  }
  if (d.stressDelta !== 0) {
    parts.push(`Stres ${d.stressDelta > 0 ? '+' : ''}${d.stressDelta}`);
  }
  return parts.join(' · ');
}

function normalizeAgencyMeta(meta: AgencyMetaConfig): AgencyMetaConfig {
  return {
    ...meta,
    duties: meta.duties.map((d) => {
      if (d.isRest) return d;
      const perf = Math.max(2, Math.min(3, Math.round(d.performanceDelta * 0.34)));
      const sat = Math.max(-2, Math.min(2, Math.round((d.satisfactionDelta - 3) * 0.4)));
      const rep = Math.max(1, Math.min(2, Math.round(d.reputationDelta * 0.32)));
      const stress = Math.max(5, Math.min(12, Math.round(d.stressDelta * 1.15)));
      const statDelta: Partial<Stats> | undefined = d.statDelta
        ? Object.fromEntries(
            Object.entries(d.statDelta).map(([k, v]) => [
              k,
              v && v > 0 ? Math.max(1, Math.min(2, Math.round(v * 0.5))) : v,
            ]),
          )
        : undefined;
      const scaled: AgencyDutyItem = {
        ...d,
        performanceDelta: perf,
        satisfactionDelta: sat,
        reputationDelta: rep,
        stressDelta: stress,
        statDelta,
      };
      return { ...scaled, effectHint: buildDutyHint(scaled) };
    }),
  };
}

export function getAgencyMeta(trackId: BureaucracyTrackId): AgencyMetaConfig {
  const direct = AGENCY_DUTIES_BY_TRACK[trackId];
  if (direct) return normalizeAgencyMeta(direct);

  const customDuties: Partial<Record<BureaucracyTrackId, AgencyMetaConfig>> = {
    tni_ad_bintara: {
      shortLabel: 'TNI AD',
      legalBasis: 'PP No. 39/2010 · Pembinaan Teritorial & Regu AD',
      reputationLabel: 'Disiplin Prajurit',
      duties: [
        { id: 'ad_b_babinsa', label: 'Patroli & Sambang Babinsa', desc: 'Pantau ketahanan desa binaan dan koordinasi dengan RT/RW.', effectHint: '', satisfactionDelta: 6, performanceDelta: 8, stressDelta: 5, reputationDelta: 6, statDelta: { karisma: 1, integritas: 1 } },
        { id: 'ad_b_lat', label: 'Latihan Fisik & Menembak', desc: 'Jaga kebugaran regu, kesiapan senjata, dan apel siaga.', effectHint: '', satisfactionDelta: 4, performanceDelta: 9, stressDelta: 7, reputationDelta: 7, statDelta: { kesehatan: 2 } },
        { id: 'ad_b_bencana', label: 'Karya Bakti & Evakuasi', desc: 'Bersihkan akses desa pascabencana dan bantu perbaikan fasilitas.', effectHint: '', satisfactionDelta: 7, performanceDelta: 7, stressDelta: 6, reputationDelta: 8, statDelta: { kesehatan: 1, popularitas: 1 } },
      ],
    },
    tni_al_bintara: {
      shortLabel: 'TNI AL',
      legalBasis: 'PP No. 39/2010 · Awak KRI & Marinir',
      reputationLabel: 'Kesiapan Laut',
      duties: [
        { id: 'al_b_jaga', label: 'Jaga Anjungan & Dek KRI', desc: 'Awasi radar jarak dekat, tali tambat, dan komunikasi kapal.', effectHint: '', satisfactionDelta: 5, performanceDelta: 8, stressDelta: 6, reputationDelta: 7, statDelta: { kecerdasan: 1, kesehatan: 1 } },
        { id: 'al_b_rawat', label: 'Perawatan Mesin & Senjata', desc: 'Cek rutin lambung kapal, mesin diesel, dan perlengkapan SAR.', effectHint: '', satisfactionDelta: 4, performanceDelta: 9, stressDelta: 5, reputationDelta: 6, statDelta: { kecerdasan: 1 } },
        { id: 'al_b_patroli', label: 'Patroli Perairan Pantai', desc: 'Dampingi pemeriksaan kapal nelayan asing dan penyelundupan.', effectHint: '', satisfactionDelta: 5, performanceDelta: 9, stressDelta: 8, reputationDelta: 8, statDelta: { kesehatan: 2 } },
      ],
    },
    tni_au_bintara: {
      shortLabel: 'TNI AU',
      legalBasis: 'PP No. 39/2010 · Teknik Lanud & Radar AU',
      reputationLabel: 'Kesiapan Udara',
      duties: [
        { id: 'au_b_preflight', label: 'Inspeksi Pra-Terbang Pesawat', desc: 'Periksa hidrolik, bahan bakar, dan radio sebelum sortie.', effectHint: '', satisfactionDelta: 5, performanceDelta: 9, stressDelta: 6, reputationDelta: 7, statDelta: { kecerdasan: 2 } },
        { id: 'au_b_radar', label: 'Jaga Konsol Radar Lanud', desc: 'Pantau lintasan udara dan laporkan kontak tanpa kode IFF.', effectHint: '', satisfactionDelta: 4, performanceDelta: 8, stressDelta: 7, reputationDelta: 7, statDelta: { kecerdasan: 1, integritas: 1 } },
        { id: 'au_b_gse', label: 'Pemeliharaan Landasan & GSE', desc: 'Pastikan lampu landasan, hanggar, dan alat bantu siap operasi.', effectHint: '', satisfactionDelta: 5, performanceDelta: 7, stressDelta: 5, reputationDelta: 6, statDelta: { kesehatan: 1 } },
      ],
    },
    polri_bintara: {
      shortLabel: 'Polri',
      legalBasis: 'UU Polri · Bhabinkamtibmas & Patroli',
      reputationLabel: 'Kepercayaan Warga',
      duties: [
        { id: 'pol_b_sambang', label: 'Sambang Bhabinkamtibmas', desc: 'Dengar keluhan keamanan warga dan cegah konflik lingkungan.', effectHint: '', satisfactionDelta: 6, performanceDelta: 8, stressDelta: 4, reputationDelta: 8, statDelta: { karisma: 1, integritas: 1 } },
        { id: 'pol_b_atur', label: 'Pengaturan Lalu Lintas', desc: 'Urai kemacetan jam sibuk dan tindak pelanggaran secara tertib.', effectHint: '', satisfactionDelta: 4, performanceDelta: 8, stressDelta: 6, reputationDelta: 6, statDelta: { kesehatan: 1 } },
        { id: 'pol_b_spkt', label: 'Layanan Laporan SPKT', desc: 'Terima laporan kehilangan dan bantu proses administrasi warga.', effectHint: '', satisfactionDelta: 6, performanceDelta: 7, stressDelta: 5, reputationDelta: 7, statDelta: { integritas: 2 } },
      ],
    },
    bumn_bank: {
      shortLabel: 'Bank Himbara',
      legalBasis: 'BUMN Jasa Keuangan · OJK & GCG',
      reputationLabel: 'Kesehatan Kredit',
      duties: [
        { id: 'bb_kredit', label: 'Analisis Kelayakan Kredit', desc: 'Evaluasi arus kas UMKM, agunan, dan riwayat SLIK nasabah.', effectHint: '', satisfactionDelta: 5, performanceDelta: 9, stressDelta: 6, reputationDelta: 7, statDelta: { kecerdasan: 2 } },
        { id: 'bb_npl', label: 'Penagihan & Restrukturisasi', desc: 'Tekan rasio kredit macet (NPL) lewat skema cicilan sehat.', effectHint: '', satisfactionDelta: 4, performanceDelta: 8, stressDelta: 7, reputationDelta: 7, statDelta: { jaringan: 1, integritas: 1 } },
        { id: 'bb_dana', label: 'Himpun Dana & Nasabah VIP', desc: 'Perluas portofolio tabungan bisnis dan produk investasi bank.', effectHint: '', satisfactionDelta: 5, performanceDelta: 8, stressDelta: 5, reputationDelta: 6, statDelta: { karisma: 1, jaringan: 1 } },
      ],
    },
    bumn_energi: {
      shortLabel: 'Energi BUMN',
      legalBasis: 'BUMN Energi & ESDM · Transisi Bersih',
      reputationLabel: 'Keandalan Pasokan',
      duties: [
        { id: 'be_gardu', label: 'Inspeksi Pembangkit & Gardu', desc: 'Cegah gangguan blackout lewat perawatan preventif jaringan.', effectHint: '', satisfactionDelta: 5, performanceDelta: 9, stressDelta: 7, reputationDelta: 7, statDelta: { kecerdasan: 1, kesehatan: 1 } },
        { id: 'be_bbm', label: 'Distribusi BBM & LPG Daerah', desc: 'Pastikan stok energi wilayah terpencil bebas kelangkaan.', effectHint: '', satisfactionDelta: 6, performanceDelta: 8, stressDelta: 6, reputationDelta: 8, statDelta: { jaringan: 1 } },
        { id: 'be_ebt', label: 'Program Energi Terbarukan', desc: 'Kembangkan proyek surya/panas bumi dan efisiensi emisi.', effectHint: '', satisfactionDelta: 6, performanceDelta: 8, stressDelta: 5, reputationDelta: 7, statDelta: { kecerdasan: 2 } },
      ],
    },
    bumn_telko: {
      shortLabel: 'Telko BUMN',
      legalBasis: 'BUMN Telekomunikasi & Digital',
      reputationLabel: 'Kualitas Jaringan',
      duties: [
        { id: 'bt_bts', label: 'Perluasan BTS & Fiber', desc: 'Survey lokasi baru dan percepat instalasi jaringan 4G/5G.', effectHint: '', satisfactionDelta: 5, performanceDelta: 9, stressDelta: 6, reputationDelta: 7, statDelta: { kecerdasan: 1, jaringan: 1 } },
        { id: 'bt_sla', label: 'Penanganan Gangguan Massal', desc: 'Pulihkan konektivitas node utama dan jaga SLA pelanggan.', effectHint: '', satisfactionDelta: 5, performanceDelta: 8, stressDelta: 8, reputationDelta: 7, statDelta: { kecerdasan: 2 } },
        { id: 'bt_siber', label: 'Keamanan Data & Cloud', desc: 'Perketat proteksi data pelanggan serta integrasi layanan digital.', effectHint: '', satisfactionDelta: 6, performanceDelta: 7, stressDelta: 5, reputationDelta: 7, statDelta: { integritas: 1, kecerdasan: 1 } },
      ],
    },
    bumn_infra: {
      shortLabel: 'Infra BUMN',
      legalBasis: 'BUMN Infrastruktur & Logistik',
      reputationLabel: 'Ketepatan Proyek',
      duties: [
        { id: 'bi_rute', label: 'Atur Slot Armada & Tol', desc: 'Urai antrean pelabuhan, kereta, atau gerbang tol saat puncak.', effectHint: '', satisfactionDelta: 5, performanceDelta: 9, stressDelta: 7, reputationDelta: 7, statDelta: { jaringan: 1, kecerdasan: 1 } },
        { id: 'bi_k3', label: 'Audit K3 & Progres Proyek', desc: 'Pastikan pembangunan tepat waktu sesuai mutu keselamatan.', effectHint: '', satisfactionDelta: 5, performanceDelta: 8, stressDelta: 5, reputationDelta: 8, statDelta: { integritas: 2 } },
        { id: 'bi_biaya', label: 'Efisiensi Anggaran & Tender', desc: 'Cegah pembengkakan biaya material dan pengadaan subkontraktor.', effectHint: '', satisfactionDelta: 4, performanceDelta: 8, stressDelta: 6, reputationDelta: 6, statDelta: { kecerdasan: 1 } },
      ],
    },
    bumn_industri: {
      shortLabel: 'Industri BUMN',
      legalBasis: 'BUMN Manufaktur & Pertahanan',
      reputationLabel: 'Mutu Produksi',
      duties: [
        { id: 'bind_qc', label: 'Inspeksi Quality Control', desc: 'Uji kekuatan baja/komponen sebelum batch dikirim ke klien.', effectHint: '', satisfactionDelta: 5, performanceDelta: 9, stressDelta: 5, reputationDelta: 8, statDelta: { integritas: 1, kecerdasan: 1 } },
        { id: 'bind_kuota', label: 'Kejar Kuota Lini Pabrik', desc: 'Atur jadwal shift mesin agar pesanan alutsista tepat waktu.', effectHint: '', satisfactionDelta: 4, performanceDelta: 9, stressDelta: 8, reputationDelta: 7, statDelta: { kesehatan: 1 } },
        { id: 'bind_stok', label: 'Kelola Rantai Pasok Bahan', desc: 'Pastikan bahan baku impor/lokal aman dari gangguan pengiriman.', effectHint: '', satisfactionDelta: 5, performanceDelta: 7, stressDelta: 5, reputationDelta: 6, statDelta: { jaringan: 2 } },
      ],
    },
    bumn_pangan: {
      shortLabel: 'Pangan BUMN',
      legalBasis: 'BUMN Pangan, Pupuk & Kesehatan',
      reputationLabel: 'Stabilitas Stok',
      duties: [
        { id: 'bp_stok', label: 'Audit Gudang Beras & Pangan', desc: 'Pastikan kualitas cadangan pangan nasional terjaga baik.', effectHint: '', satisfactionDelta: 6, performanceDelta: 8, stressDelta: 5, reputationDelta: 7, statDelta: { integritas: 2 } },
        { id: 'bp_pupuk', label: 'Distribusi Pupuk Subsidi', desc: 'Awasi penyaluran tepat sasaran ke kelompok tani daerah.', effectHint: '', satisfactionDelta: 6, performanceDelta: 9, stressDelta: 6, reputationDelta: 8, statDelta: { jaringan: 1 } },
        { id: 'bp_farma', label: 'Percepat Produksi Obat', desc: 'Koordinasikan rantai pasok vaksin dan obat esensial rumah sakit.', effectHint: '', satisfactionDelta: 5, performanceDelta: 8, stressDelta: 6, reputationDelta: 7, statDelta: { kesehatan: 1, kecerdasan: 1 } },
      ],
    },
    bumn_wisata: {
      shortLabel: 'Wisata BUMN',
      legalBasis: 'BUMN Pariwisata & Kawasan Industri',
      reputationLabel: 'Okupansi & Citra',
      duties: [
        { id: 'bw_fas', label: 'Tingkatkan Fasilitas Destinasi', desc: 'Rapikan akses bandara, penunjuk arah, dan kebersihan kawasan.', effectHint: '', satisfactionDelta: 6, performanceDelta: 8, stressDelta: 5, reputationDelta: 7, statDelta: { karisma: 1 } },
        { id: 'bw_inv', label: 'Roadshow Tarik Investor', desc: 'Presentasikan peluang lahan kawasan industri dan hotel baru.', effectHint: '', satisfactionDelta: 5, performanceDelta: 9, stressDelta: 7, reputationDelta: 8, statDelta: { jaringan: 2 } },
        { id: 'bw_peak', label: 'Kendali Lonjakan Liburan', desc: 'Atur antrean pengunjung dan siapkan tim layanan darurat.', effectHint: '', satisfactionDelta: 5, performanceDelta: 8, stressDelta: 6, reputationDelta: 6, statDelta: { karisma: 1, kesehatan: 1 } },
      ],
    },
  };

  if (customDuties[trackId]) return normalizeAgencyMeta(customDuties[trackId]!);

  if (trackId === 'tni_akmil' || trackId === 'tni_bintara' || trackId === 'tni_polri') {
    return normalizeAgencyMeta({ ...AGENCY_DUTIES_BY_TRACK.tni_ad_akmil!, shortLabel: 'TNI AD' });
  }
  if (trackId === 'yudikatif') return normalizeAgencyMeta(AGENCY_DUTIES_BY_TRACK.mahkamah_agung!);
  if (trackId === 'lembaga') return normalizeAgencyMeta(AGENCY_DUTIES_BY_TRACK.kpk!);

  return normalizeAgencyMeta(makeBumnMeta('BUMN', 'strategis negara'));
}

export function getSkpPredicate(score: number): { label: string; colorClass: string } {
  if (score >= 85) return { label: 'Sangat Baik', colorClass: 'text-[#1E5623] dark:text-[#8BE092]' };
  if (score >= 70) return { label: 'Baik', colorClass: 'text-[#2E5A88] dark:text-[#8EC5F0]' };
  if (score >= 50) return { label: 'Cukup', colorClass: 'text-[#9E6B15] dark:text-[#FFD06B]' };
  return { label: 'Kurang', colorClass: 'text-[#B83224] dark:text-[#FF8A7A]' };
}
