export type StaffSpecialty =
  | 'administrasi'
  | 'hukum'
  | 'keuangan'
  | 'teknis'
  | 'keamanan'
  | 'komunikasi'
  | 'politik';

export interface OfficeTeamSlotDef {
  id: string;
  title: string;
  shortDesc: string;
  bonusTag: string;
  preferredSpecialties: StaffSpecialty[];
  fitHint: string;
}

function getMinistryDirjenTitle(ministerialTitle?: string | null): string {
  const k = (ministerialTitle ?? '').toLowerCase();
  if (k.includes('keuangan')) return 'Dirjen Anggaran & Pajak';
  if (k.includes('dalam negeri')) return 'Dirjen Otonomi Daerah';
  if (k.includes('kesehatan')) return 'Dirjen Pelayanan Kesehatan';
  if (k.includes('pendidikan')) return 'Dirjen Pendidikan & Vokasi';
  if (k.includes('infrastruktur') || k.includes('pekerjaan umum')) return 'Dirjen Bina Marga & SDA';
  if (k.includes('perhubungan')) return 'Dirjen Perhubungan Nasional';
  if (k.includes('esdm') || k.includes('energi')) return 'Dirjen Migas & EBTKE';
  if (k.includes('komunikasi') || k.includes('digital')) return 'Dirjen Ekosistem Digital';
  if (k.includes('pertanian') || k.includes('pangan')) return 'Dirjen Ketahanan Pangan';
  if (k.includes('pertahanan')) return 'Dirjen Strategi Pertahanan';
  if (k.includes('luar negeri')) return 'Dirjen Protokol & Perdagangan';
  if (k.includes('hukum') || k.includes('kumham')) return 'Dirjen Peraturan Perundang-undangan';
  if (k.includes('bumn') || k.includes('ekonomi')) return 'Deputi Restrukturisasi BUMN';
  if (k.includes('pariwisata')) return 'Deputi Destinasi & Ekraf';
  return 'Direktur Jenderal Utama';
}

export function getOfficeTeamLabel(level: number, ministerialTitle?: string | null): string {
  if (level >= 9) return 'Tim Kepresidenan & Istana';
  if (level === 8) return `Pejabat Inti ${ministerialTitle?.trim() || 'Kementerian'}`;
  if (level === 7) return 'Perangkat Legislatif Senayan';
  if (level === 6) return 'Tim Pemerintahan Provinsi';
  if (level === 5) return 'Perangkat DPRD Provinsi';
  if (level === 4) return 'Tim Pemerintahan Daerah';
  if (level === 3) return 'Perangkat DPRD Kab/Kota';
  if (level === 2) return 'Pengurus Inti DPC';
  return 'Struktur Tim Ranting';
}

export function getDeputyPreferredSpecialties(level: number): StaffSpecialty[] {
  if (level >= 8) return ['politik', 'administrasi', 'keuangan'];
  if (level === 4 || level === 6) return ['politik', 'administrasi'];
  return ['politik', 'komunikasi', 'hukum'];
}

export function getOfficeTeamSlots(
  level: number,
  regencyName: string,
  ministerialTitle?: string | null,
): OfficeTeamSlotDef[] {
  const lvl = Math.max(1, Math.min(9, Math.round(level)));
  const isCity = regencyName.trim().toLowerCase().startsWith('kota');

  if (lvl === 1) {
    return [
      { id: 'sekretaris_ranting', title: 'Sekretaris Ranting', shortDesc: 'Administrasi & absensi warga', bonusTag: 'Kepercayaan +3', preferredSpecialties: ['administrasi'], fitHint: 'Cocok: Administrasi' },
      { id: 'bendahara_ranting', title: 'Bendahara Ranting', shortDesc: 'Iuran & transparansi kas RT', bonusTag: 'Integritas +2', preferredSpecialties: ['keuangan'], fitHint: 'Cocok: Keuangan' },
      { id: 'korlap_ranting', title: 'Koordinator Lapangan', shortDesc: 'Penggerak kerja bakti & acara', bonusTag: 'Publik +2', preferredSpecialties: ['komunikasi', 'politik'], fitHint: 'Cocok: Komunikasi' },
    ];
  }
  if (lvl === 2) {
    return [
      { id: 'sekretaris_dpc', title: 'Sekretaris DPC', shortDesc: 'Koordinasi PAC & surat keputusan', bonusTag: 'Jaringan +3', preferredSpecialties: ['administrasi'], fitHint: 'Cocok: Administrasi' },
      { id: 'bendahara_dpc', title: 'Bendahara DPC', shortDesc: 'Keuangan & LPJ cabang', bonusTag: 'Integritas +2', preferredSpecialties: ['keuangan'], fitHint: 'Cocok: Keuangan' },
      { id: 'ketua_saksi', title: 'Kepala Badan Saksi', shortDesc: 'Pelatihan & kontrol saksi TPS', bonusTag: 'Kepercayaan +3', preferredSpecialties: ['keamanan', 'politik'], fitHint: 'Cocok: Keamanan / Politik' },
      { id: 'bidang_hukum', title: 'Bidang Hukum & Advokasi', shortDesc: 'Bantuan hukum & sengketa', bonusTag: 'OTT -1', preferredSpecialties: ['hukum'], fitHint: 'Cocok: Hukum' },
    ];
  }
  if (lvl === 3) {
    return [
      { id: 'staf_ahli_kab', title: 'Tenaga Ahli Komisi', shortDesc: 'Kajian Raperda & APBD', bonusTag: 'Kepercayaan +3', preferredSpecialties: ['hukum', 'keuangan'], fitHint: 'Cocok: Hukum / Keuangan' },
      { id: 'sespri_kab', title: 'Sekretaris Pribadi', shortDesc: 'Jadwal sidang & surat warga', bonusTag: 'Jaringan +2', preferredSpecialties: ['administrasi', 'komunikasi'], fitHint: 'Cocok: Administrasi' },
      { id: 'koord_dapil_kab', title: 'Koordinator Reses Dapil', shortDesc: 'Serap aspirasi konstituen', bonusTag: 'Publik +2', preferredSpecialties: ['komunikasi', 'politik'], fitHint: 'Cocok: Komunikasi / Politik' },
    ];
  }
  if (lvl === 4) {
    return [
      { id: 'sekda_kab', title: `Sekretaris Daerah (${isCity ? 'Kota' : 'Kab'})`, shortDesc: 'Penggerak birokrasi & ASN', bonusTag: 'Kepercayaan +4', preferredSpecialties: ['administrasi'], fitHint: 'Cocok: Administrasi' },
      { id: 'bappeda_kab', title: 'Kepala Bappeda', shortDesc: 'Perencanaan RPJMD & APBD', bonusTag: 'Ekonomi +2', preferredSpecialties: ['keuangan', 'teknis'], fitHint: 'Cocok: Keuangan / Teknis' },
      { id: 'kadis_pu_kab', title: 'Kepala Dinas PUPR', shortDesc: 'Jalan, drainase & proyek fisik', bonusTag: 'Publik +2', preferredSpecialties: ['teknis'], fitHint: 'Cocok: Teknis' },
      { id: 'inspektur_kab', title: 'Inspektur Daerah', shortDesc: 'Audit internal & cegah korupsi', bonusTag: 'OTT -2', preferredSpecialties: ['hukum', 'keuangan'], fitHint: 'Cocok: Hukum / Audit' },
      { id: 'ajudan_kab', title: 'Ajudan & Protokoler', shortDesc: 'Agenda dinas & pengawalan', bonusTag: 'Jaringan +2', preferredSpecialties: ['keamanan', 'komunikasi'], fitHint: 'Cocok: Keamanan / Protokol' },
    ];
  }
  if (lvl === 5) {
    return [
      { id: 'staf_ahli_prov', title: 'Tenaga Ahli Fraksi', shortDesc: 'Naskah akademik & evaluasi BUMD', bonusTag: 'Kepercayaan +3', preferredSpecialties: ['hukum', 'keuangan'], fitHint: 'Cocok: Hukum / Keuangan' },
      { id: 'sespri_prov', title: 'Sekretaris Pribadi', shortDesc: 'Agenda rapat & koordinasi dinas', bonusTag: 'Jaringan +2', preferredSpecialties: ['administrasi', 'komunikasi'], fitHint: 'Cocok: Administrasi' },
      { id: 'koord_dapil_prov', title: 'Koordinator Dapil Provinsi', shortDesc: 'Aspirasi lintas kab/kota', bonusTag: 'Publik +2', preferredSpecialties: ['komunikasi', 'politik'], fitHint: 'Cocok: Komunikasi / Politik' },
    ];
  }
  if (lvl === 6) {
    return [
      { id: 'sekda_prov', title: 'Sekretaris Daerah Provinsi', shortDesc: 'Koordinasi dinas & kepala daerah', bonusTag: 'Kepercayaan +4', preferredSpecialties: ['administrasi'], fitHint: 'Cocok: Administrasi' },
      { id: 'bappeda_prov', title: 'Kepala Bappeda Provinsi', shortDesc: 'Rencana strategis & proyek daerah', bonusTag: 'Ekonomi +2', preferredSpecialties: ['keuangan', 'teknis'], fitHint: 'Cocok: Keuangan / Teknis' },
      { id: 'bpkad_prov', title: 'Kepala BPKAD / Keuangan', shortDesc: 'Kas daerah & transfer wilayah', bonusTag: 'Integritas +2', preferredSpecialties: ['keuangan'], fitHint: 'Cocok: Keuangan' },
      { id: 'inspektur_prov', title: 'Inspektur Provinsi', shortDesc: 'Pengawasan & tindak lanjut BPK', bonusTag: 'OTT -2', preferredSpecialties: ['hukum', 'keuangan'], fitHint: 'Cocok: Hukum / Audit' },
      { id: 'ajudan_prov', title: 'Ajudan & Biro Protokol', shortDesc: 'Protokoler & kunjungan kerja', bonusTag: 'Jaringan +2', preferredSpecialties: ['keamanan', 'komunikasi'], fitHint: 'Cocok: Keamanan / Protokol' },
    ];
  }
  if (lvl === 7) {
    return [
      { id: 'ta_utama_ri', title: 'Tenaga Ahli Utama', shortDesc: 'Penyusunan DIM RUU & analisis APBN', bonusTag: 'Kepercayaan +4', preferredSpecialties: ['hukum', 'keuangan'], fitHint: 'Cocok: Hukum / Keuangan' },
      { id: 'sespri_ri', title: 'Sekretaris Pribadi Senayan', shortDesc: 'Agenda panja, komisi & RDP', bonusTag: 'Jaringan +2', preferredSpecialties: ['administrasi'], fitHint: 'Cocok: Administrasi' },
      { id: 'rumah_aspirasi', title: 'Koordinator Rumah Aspirasi', shortDesc: 'Basis suara dapil & reses', bonusTag: 'Publik +3', preferredSpecialties: ['politik', 'komunikasi'], fitHint: 'Cocok: Politik / Warga' },
      { id: 'staf_media_ri', title: 'Staf Komunikasi & Media', shortDesc: 'Rilis pers & citra parlemen', bonusTag: 'Karisma +2', preferredSpecialties: ['komunikasi'], fitHint: 'Cocok: Komunikasi' },
    ];
  }
  if (lvl === 8) {
    return [
      { id: 'sekjen_men', title: 'Sekretaris Jenderal (Sekjen)', shortDesc: 'Manajemen DIPA, SDM & regulasi', bonusTag: 'Kepercayaan +4', preferredSpecialties: ['administrasi', 'keuangan'], fitHint: 'Cocok: Birokrasi / Keuangan' },
      { id: 'irjen_men', title: 'Inspektur Jenderal (Irjen)', shortDesc: 'Audit internal & cegah kebocoran', bonusTag: 'OTT -3', preferredSpecialties: ['hukum', 'keuangan'], fitHint: 'Cocok: Hukum / Audit' },
      { id: 'dirjen_men', title: getMinistryDirjenTitle(ministerialTitle), shortDesc: 'Eksekutor teknis program utama', bonusTag: 'Ekonomi +2', preferredSpecialties: ['teknis', 'keuangan'], fitHint: 'Cocok: Teknis / Bidang' },
      { id: 'stafsus_men', title: 'Staf Khusus Menteri', shortDesc: 'Strategi komunikasi & lintas K/L', bonusTag: 'Jaringan +3', preferredSpecialties: ['komunikasi', 'politik'], fitHint: 'Cocok: Komunikasi / Politik' },
      { id: 'sespri_men', title: 'Sekretaris Pribadi / Ajudan', shortDesc: 'Jadwal Istana & protokoler resmi', bonusTag: 'Stres -2', preferredSpecialties: ['administrasi', 'keamanan'], fitHint: 'Cocok: Administrasi / Protokol' },
    ];
  }
  // Level 9 — Presiden / Wakil Presiden
  return [
    { id: 'mensesneg', title: 'Menteri Sekretaris Negara', shortDesc: 'Tata kelola Istana & kepresidenan', bonusTag: 'Kepercayaan +4', preferredSpecialties: ['administrasi', 'hukum'], fitHint: 'Cocok: Administrasi / Hukum' },
    { id: 'seskab', title: 'Sekretaris Kabinet (Seskab)', shortDesc: 'Sidang kabinet & produk Perpres', bonusTag: 'Jaringan +3', preferredSpecialties: ['hukum', 'administrasi'], fitHint: 'Cocok: Hukum / Regulasi' },
    { id: 'ksp', title: 'Kepala Staf Kepresidenan (KSP)', shortDesc: 'Pengawalan PSN & isu strategis', bonusTag: 'Publik +3', preferredSpecialties: ['politik', 'komunikasi'], fitHint: 'Cocok: Politik / Strategis' },
    { id: 'danpaspampres', title: 'Komandan Paspampres', shortDesc: 'Pengamanan VVIP & protap resmi', bonusTag: 'OTT -2', preferredSpecialties: ['keamanan'], fitHint: 'Cocok: Keamanan / TNI' },
    { id: 'stafsus_pres', title: 'Staf Khusus Presiden', shortDesc: 'Inovasi kebijakan & komunikasi', bonusTag: 'Karisma +2', preferredSpecialties: ['komunikasi', 'teknis'], fitHint: 'Cocok: Komunikasi / Inovasi' },
  ];
}
