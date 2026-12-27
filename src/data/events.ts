import { GameEvent, GameState } from '../types/game';
import { generateChildhoodEvent } from './childhood';

const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export function generateAnnualEvent(state: GameState): GameEvent {
  // Strictly delegate ages 0-17 to realistic age-gated childhood & teen events
  if (state.age < 18) {
    return generateChildhoodEvent(state);
  }

  const id = `evt_${state.year}_${Math.floor(Math.random() * 10000)}`;
  const year = state.year;
  const age = state.age;

  // Situational 2-choice questions & ethical dilemmas tailored to player's exact job/office
  // (Ref: Pasal 12B/12C UU Tipikor — wajib lapor gratifikasi KPK via GOL maksimal 30 hari kerja)
  const rolePool: Omit<GameEvent, 'id' | 'year' | 'age'>[] = [];
  const track = state.career.bureaucracyTrack;
  const wp = state.career.workPath;
  const hasOffice = state.career.politicalLevel >= 1 || Boolean(state.career.ministerialTitle);

  if (wp === 'pns' || track === 'pns_daerah') {
    rolePool.push(
      {
        category: 'career',
        title: 'Amplop "Uang Pelicin" Tender Pengadaan',
        description:
          'Seorang kontraktor menitipkan amplop tebal agar perusahaannya dimenangkan pada proyek pengadaan kantor. Menurut UU Tipikor, gratifikasi terkait jabatan wajib dilaporkan ke KPK (aplikasi GOL) maksimal 30 hari kerja.',
        choices: [
          {
            id: 'asn_reject_gol',
            label: 'Tolak & laporkan lewat UPG / GOL KPK (30 hari kerja)',
            summary: 'Terhindar dari pidana suap Pasal 12B dan reputasi integritasmu naik.',
            effectHint: 'Integritas +6 · Risiko OTT -5 · Aman hukum',
            statDelta: { integritas: 6, kecerdasan: 1 },
            ottRiskDelta: -5,
          },
          {
            id: 'asn_take_bribe',
            label: 'Terima diam-diam sebagai "uang terima kasih"',
            summary: 'Uang tunai langsung masuk kas, tapi ancaman OTT & pidana 4–20 tahun mengintai.',
            effectHint: 'Kas +120 jt · Dana tak resmi +120 jt · Risiko OTT +16',
            cashDelta: 120,
            dirtyFundDelta: 120,
            ottRiskDelta: 16,
            statDelta: { integritas: -7 },
          },
        ],
      },
      {
        category: 'career',
        title: 'Titipan Kelulusan Honorer dari Kerabat',
        description:
          'Kerabat pejabat meminta kamu membantu meloloskan anaknya dalam seleksi administrasi kantor tanpa antre sesuai syarat.',
        choices: [
          {
            id: 'asn_refuse_nepotism',
            label: 'Tolak halus dan jalankan seleksi sesuai nilai asli',
            summary: 'Relasi keluarga agak renggang, tapi prinsip bersihmu dihormati rekan.',
            effectHint: 'Integritas +5 · Kepuasan publik +3 · Jaringan -1',
            statDelta: { integritas: 5, jaringan: -1 },
            approvalDelta: 3,
          },
          {
            id: 'asn_accept_nepotism',
            label: 'Bantu selipkan berkasnya demi hubungan baik',
            summary: 'Koneksi elite menguat, namun membuka celah laporan maladministrasi.',
            effectHint: 'Jaringan +4 · Integritas -4 · Risiko OTT +4',
            statDelta: { jaringan: 4, integritas: -4 },
            ottRiskDelta: 4,
          },
        ],
      },
    );
  }

  if (
    track === 'kejaksaan' ||
    track === 'yudikatif' ||
    track === 'mahkamah_agung' ||
    track === 'mahkamah_konstitusi' ||
    track === 'komisi_yudisial'
  ) {
    rolePool.push(
      {
        category: 'career',
        title: 'Tawaran "Transaksi Perkara" Tuntutan Ringan',
        description:
          'Pengacara terdakwa kasus besar diam-diam menawarkan uang besar agar tuntutan atau vonis diperingan dari fakta persidangan.',
        choices: [
          {
            id: 'law_refuse_bribe',
            label: 'Tolak tegas & catat percobaan suap ke pengawas',
            summary: 'Keadilan ditegakkan dan nama baikmu melambung di institusi hukum.',
            effectHint: 'Integritas +8 · Populer +3 · Risiko OTT -6',
            statDelta: { integritas: 8, popularitas: 3 },
            ottRiskDelta: -6,
          },
          {
            id: 'law_sell_case',
            label: 'Terima suap dan ubah redaksi berkas',
            summary: 'Uang sangat besar langsung diterima, tapi risiko OTT KPK melonjak tajam.',
            effectHint: 'Kas +250 jt · Dana tak resmi +250 jt · Risiko OTT +22',
            cashDelta: 250,
            dirtyFundDelta: 250,
            ottRiskDelta: 22,
            statDelta: { integritas: -10 },
          },
        ],
      },
    );
  }

  if (
    track === 'tni_polri' ||
    track === 'tni_akmil' ||
    track === 'tni_bintara' ||
    track === 'tni_ad_akmil' ||
    track === 'tni_ad_bintara' ||
    track === 'tni_al_aal' ||
    track === 'tni_al_bintara' ||
    track === 'tni_au_aau' ||
    track === 'tni_au_bintara' ||
    track === 'polri_akpol' ||
    track === 'polri_bintara'
  ) {
    rolePool.push(
      {
        category: 'career',
        title: 'Tawaran Setoran Pengamanan & Hentikan Kasus',
        description:
          'Pemilik usaha hiburan meminta agar pemeriksaan izin dan laporan warga "ditutup saja" dengan imbalan setoran bulanan.',
        choices: [
          {
            id: 'aparat_clean',
            label: 'Tolak setoran & proses sesuai aturan hukum',
            summary: 'Kepercayaan warga terhadap aparat meningkat dan karier lebih aman.',
            effectHint: 'Integritas +6 · Kepuasan +5 · Risiko OTT -5',
            statDelta: { integritas: 6, popularitas: 2 },
            approvalDelta: 5,
            ottRiskDelta: -5,
          },
          {
            id: 'aparat_dirty',
            label: 'Terima setoran pengamanan di bawah meja',
            summary: 'Kas bertambah cepat, namun rawan terungkap media dan Propam/KPK.',
            effectHint: 'Kas +150 jt · Dana tak resmi +150 jt · Risiko OTT +18',
            cashDelta: 150,
            dirtyFundDelta: 150,
            ottRiskDelta: 18,
            statDelta: { integritas: -8 },
          },
        ],
      },
    );
  }

  if (
    track === 'bumn' ||
    track === 'bumn_bank' ||
    track === 'bumn_energi' ||
    track === 'bumn_telko' ||
    track === 'bumn_infra' ||
    track === 'bumn_industri' ||
    track === 'bumn_pangan' ||
    track === 'bumn_wisata' ||
    track === 'bin' ||
    track === 'lembaga' ||
    track === 'kpk' ||
    track === 'bpk' ||
    track === 'bawaslu' ||
    track === 'ombudsman'
  ) {
    rolePool.push(
      {
        category: 'career',
        title: 'Skema Cashback & Mark-up Vendor',
        description:
          'Rekan vendor mengusulkan menaikkan harga kontrak 10% agar selisihnya bisa dibagi sebagai "komisi pribadi".',
        choices: [
          {
            id: 'bumn_audit',
            label: 'Tolak mark-up & wajibkan lelang transparan',
            summary: 'Anggaran lembaga hemat dan kamu dipandang profesional bersih.',
            effectHint: 'Integritas +6 · Kecerdasan +2 · Risiko OTT -4',
            statDelta: { integritas: 6, kecerdasan: 2 },
            ottRiskDelta: -4,
          },
          {
            id: 'bumn_markup',
            label: 'Setujui selisih harga untuk komisi pribadi',
            summary: 'Keuntungan besar cepat masuk, tapi jejak audit rawan terbongkar.',
            effectHint: 'Kas +200 jt · Dana tak resmi +200 jt · Risiko OTT +19',
            cashDelta: 200,
            dirtyFundDelta: 200,
            ottRiskDelta: 19,
            statDelta: { integritas: -8 },
          },
        ],
      },
    );
  }

  if (wp === 'pengusaha' || state.businesses.length > 0) {
    rolePool.push(
      {
        category: 'career',
        title: 'Dilema Tender: Bayar Pelicin atau Main Bersih?',
        description:
          'Usahamu ikut tender besar daerah. Pesaing memberi kode harus menyetor "fee" agar berkas lolos, padahal cara itu melanggar hukum.',
        choices: [
          {
            id: 'biz_fair',
            label: 'Ikut lelang jujur lewat e-procurement resmi',
            summary: 'Margin mungkin lebih tipis, tapi usaha aman dari jerat pidana.',
            effectHint: 'Integritas +5 · Modal ekonomi +2 · Risiko OTT -4',
            statDelta: { integritas: 5, kecerdasan: 1 },
            modalEkonomiDelta: 2,
            ottRiskDelta: -4,
          },
          {
            id: 'biz_bribe',
            label: 'Berikan uang pelicin demi menang proyek',
            summary: 'Proyek besar langsung cair, tapi kamu berisiko terseret kasus suap.',
            effectHint: 'Kas +160 jt · Dana tak resmi +100 jt · Risiko OTT +14',
            cashDelta: 160,
            dirtyFundDelta: 100,
            ottRiskDelta: 14,
            statDelta: { integritas: -6, jaringan: 3 },
          },
        ],
      },
    );
  }

  if (wp === 'swasta' || wp === 'profesional') {
    rolePool.push(
      {
        category: 'career',
        title: 'Komisi Vendor & Kuitansi Pengeluaran',
        description:
          'Pihak vendor menawarkan komisi tunai agar produk mereka direkomendasikan kepada klien/manajemen tanpa perbandingan harga.',
        choices: [
          {
            id: 'pro_honest',
            label: 'Tolak komisi & rekomendasikan pilihan terbaik',
            summary: 'Klien percaya penuh dan peluang naik jabatan makin terbuka.',
            effectHint: 'Integritas +5 · Karisma +2 · Kecerdasan +1',
            statDelta: { integritas: 5, karisma: 2, kecerdasan: 1 },
          },
          {
            id: 'pro_commission',
            label: 'Terima komisi dan tutup mulut',
            summary: 'Tambahan uang cepat, namun merusak kode etik profesimu.',
            effectHint: 'Kas +60 jt · Integritas -5 · Risiko OTT +8',
            cashDelta: 60,
            dirtyFundDelta: 60,
            ottRiskDelta: 8,
            statDelta: { integritas: -5 },
          },
        ],
      },
    );
  }

  if (wp === 'lsm') {
    rolePool.push(
      {
        category: 'career',
        title: 'Dana Hibah Bersyarat dari Tokoh Politik',
        description:
          'Sebuah yayasan menawarkan donasi besar untuk LSM kamu, dengan syarat berhenti mengkritik proyek tambang mereka.',
        choices: [
          {
            id: 'lsm_independent',
            label: 'Tolak donasi & jaga suara warga',
            summary: 'Keuangan tetap ketat, tapi kepercayaan masyarakat meroket.',
            effectHint: 'Integritas +7 · Populer +5 · Kepuasan +5',
            statDelta: { integritas: 7, popularitas: 5 },
            approvalDelta: 5,
          },
          {
            id: 'lsm_take_grant',
            label: 'Terima donasi dan lunakkan sikap kritik',
            summary: 'Operasional organisasi aman, namun kredibilitas aktivismu turun.',
            effectHint: 'Kas +90 jt · Integritas -6 · Populer -3',
            cashDelta: 90,
            statDelta: { integritas: -6, popularitas: -3, jaringan: 2 },
          },
        ],
      },
    );
  }

  if (hasOffice) {
    rolePool.push(
      {
        category: 'policy',
        title: 'Bingkisan & Uang Saku Proyek dari Pengusaha',
        description:
          'Sehari setelah tanda tangan izin wilayah, utusan pengusaha mengirim bingkisan berisi uang tunai ke ruang kerjamu.',
        choices: [
          {
            id: 'off_report_kpk',
            label: 'Tolak & lapor gratifikasi ke KPK (maks 30 hari kerja)',
            summary: 'Sesuai Pasal 12C UU Tipikor, pelaporan resmi melindungimu dari jerat pidana.',
            effectHint: 'Integritas +7 · Risiko OTT -6 · Populer +3',
            statDelta: { integritas: 7, popularitas: 3 },
            approvalDelta: 4,
            ottRiskDelta: -6,
          },
          {
            id: 'off_keep_cash',
            label: 'Simpan uangnya sebagai dana operasional pribadi',
            summary: 'Kas pribadi bertambah drastis, namun berisiko dijerat OTT KPK.',
            effectHint: 'Kas +220 jt · Dana tak resmi +220 jt · Risiko OTT +20',
            cashDelta: 220,
            dirtyFundDelta: 220,
            ottRiskDelta: 20,
            statDelta: { integritas: -9 },
          },
        ],
      },
    );
  }

  // Trigger role-specific 2-choice dilemma ~65% of the time when available
  // (Only for players who actually hold a job/office/business)
  if (rolePool.length > 0 && Math.random() < 0.65) {
    return { id, year, age, ...pick(rolePool) };
  }

  const isInHighSchool = state.education.currentLevel === 'SMA' && age <= 20;
  const isInCollege = state.education.currentLevel === 'Universitas' && age <= 26;
  const isYoungUnestablished = !hasOffice && wp === 'none' && !track && state.businesses.length === 0;
  const hasPartyLeadership =
    state.career.partyRank === 'cabang' ||
    state.career.partyRank === 'wilayah' ||
    state.career.partyRank === 'pusat' ||
    state.career.partyRank === 'ketum';
  const hasPublicProfile =
    hasOffice ||
    (age >= 27 && (state.stats.popularitas >= 50 || hasPartyLeadership || state.businesses.length >= 1));

  // STAGE A: Mahasiswa / SMA Akhir / Anak Muda (18–22 atau sedang kuliah belum mapan)
  // Ref: realitas UKT, magang MSIB, organisasi kampus, skripsi/joki, paylater, ordal lomba
  if (!hasOffice && (isInHighSchool || isInCollege || (age <= 22 && isYoungUnestablished))) {
    const levelLabel = isInHighSchool ? 'sekolah' : 'kampus';
    const studentYouthPool: Omit<GameEvent, 'id' | 'year' | 'age'>[] = [
      {
        category: 'education',
        title: isInHighSchool ? 'Uang Saku Menipis & Ajakan Kerja Paruh Waktu' : 'Dilema UKT & Kerja Sampingan',
        description: isInHighSchool
          ? 'Pengeluaran sekolah dan kebutuhan harian sedang tinggi. Kamu ditawari bantu jaga kedai teman sepulang sekolah.'
          : 'Jadwal pembayaran UKT semester depan cukup berat bagi keluarga. Kamu ditawari kerja paruh waktu (freelance/penjaga kedai), tapi jam belajarmu bakal terpotong.',
        choices: [
          {
            id: 'stu_parttime',
            label: isInHighSchool ? 'Ambil kerja paruh waktu & kelola waktu belajar' : 'Ambil kerja sampingan biar tidak membebani keluarga',
            summary: 'Dapat penghasilan kecil dan pengalaman kerja nyata, tapi tenaga sedikit terkuras.',
            effectHint: 'Kas +12 jt · Jaringan +2 · Kesehatan -2',
            cashDelta: 12,
            statDelta: { jaringan: 2, kesehatan: -2 },
          },
          {
            id: 'stu_focus_aid',
            label: isInHighSchool ? 'Fokus belajar & kejar beasiswa prestasi' : 'Fokus kuliah & ajukan keringanan UKT / beasiswa',
            summary: 'Prestasi akademik terjaga dan peluang beasiswa makin terbuka.',
            effectHint: 'Kecerdasan +4 · Integritas +2 · Populer +1',
            statDelta: { kecerdasan: 4, integritas: 2, popularitas: 1 },
          },
        ],
      },
      {
        category: 'education',
        title: isInHighSchool ? 'Pilihan Ekskul Aktif atau Bimbel Ujian' : 'Tawaran Magang (MSIB) vs Kuliah Penuh',
        description: isInHighSchool
          ? 'Menjelang kelulusan, jadwal ekskul dan try out ujian bentrok.'
          : 'Sebuah perusahaan membuka magang bersertifikat penuh waktu untuk menambah isi CV, namun jadwalnya bertabrakan dengan mata kuliah dan organisasi kampus.',
        choices: [
          {
            id: 'stu_intern_cv',
            label: isInHighSchool ? 'Ikut ekskul & bangun kepercayaan diri' : 'Ambil magang demi pengalaman kerja & uang saku',
            summary: 'Jaringan kerja awal mulai terbentuk dan dompet terasa lebih lega.',
            effectHint: 'Kas +15 jt · Jaringan +4 · Karisma +2',
            cashDelta: 15,
            statDelta: { jaringan: 4, karisma: 2 },
          },
          {
            id: 'stu_study_solid',
            label: isInHighSchool ? 'Fokus bimbel agar nilai ujian maksimal' : 'Fokus tuntaskan mata kuliah tepat waktu',
            summary: 'Dasar ilmu makin kuat dan nilai akademik naik stabil.',
            effectHint: 'Kecerdasan +5 · Integritas +2',
            statDelta: { kecerdasan: 5, integritas: 2 },
          },
        ],
      },
      {
        category: 'education',
        title: isInHighSchool ? 'Ajakan Masuk Pengurus OSIS' : 'Tawaran Maju Pengurus BEM / Himpunan',
        description: `Teman-teman mendorong kamu mencalonkan diri di organisasi ${levelLabel}. Kamu akan lebih dikenal, tetapi risiko begadang rapat dan capek juga besar.`,
        choices: [
          {
            id: 'stu_run_org',
            label: 'Terima tantangan & ikut kepengurusan organisasi',
            summary: 'Kemampuan bicara di depan umum dan relasi pertemanan meningkat pesat.',
            effectHint: 'Populer +5 · Karisma +4 · Jaringan +4 · Sehat -2',
            statDelta: { popularitas: 5, karisma: 4, jaringan: 4, kesehatan: -2 },
          },
          {
            id: 'stu_stay_member',
            label: 'Tetap jadi anggota biasa agar waktu istirahat aman',
            summary: 'Kesehatan dan fokus belajar tetap terjaga tanpa beban rapat.',
            effectHint: 'Sehat +3 · Kecerdasan +3',
            statDelta: { kesehatan: 3, kecerdasan: 3 },
          },
        ],
      },
      {
        category: 'education',
        title: 'Tugas Akhir / Ujian & Godaan "Jasa Joki"',
        description:
          'Deadline tugas berat semakin dekat dan badan sudah lelah. Seorang kenalan menawarkan jasa joki tugas supaya langsung selesai dengan cepat.',
        choices: [
          {
            id: 'stu_honest_work',
            label: 'Tolak joki & kerjakan jujur meski harus revisi',
            summary: 'Ilmu benar-benar terserap dan nama baikmu aman dari sanksi akademik.',
            effectHint: 'Integritas +6 · Kecerdasan +4 · Sehat -1',
            statDelta: { integritas: 6, kecerdasan: 4, kesehatan: -1 },
          },
          {
            id: 'stu_use_joki',
            label: 'Pakai jasa joki agar cepat beres',
            summary: 'Hemat tenaga sesaat, tapi uang terpakai dan integritas akademik tercoreng.',
            effectHint: 'Kas -3 jt · Integritas -6 · Kecerdasan -2',
            cashDelta: -3,
            statDelta: { integritas: -6, kecerdasan: -2 },
          },
        ],
      },
      {
        category: 'family',
        title: 'Tekanan Nongkrong & Tawaran Paylater / Pinjol',
        description:
          'Lingkaran pertemanan sering nongkrong di kafe mahal dan pamer gawai baru. Muncul godaan memakai paylater/pinjol demi ikut gaya hidup mereka.',
        choices: [
          {
            id: 'stu_no_paylater',
            label: 'Tolak utang konsumtif & hidup sesuai isi dompet',
            summary: 'Pikiran lebih tenang, bebas cicilan, dan skor kredit masa depan tetap bersih.',
            effectHint: 'Integritas +4 · Kas +5 jt · Kecerdasan +2',
            cashDelta: 5,
            statDelta: { integritas: 4, kecerdasan: 2 },
          },
          {
            id: 'stu_use_paylater',
            label: 'Pakai paylater demi ikut tren & gengsi teman',
            summary: 'Terlihat keren sesaat di media sosial, tetapi cicilan mulai membebani.',
            effectHint: 'Kas -10 jt · Populer +3 · Integritas -2',
            cashDelta: -10,
            statDelta: { popularitas: 3, integritas: -2 },
          },
        ],
      },
      {
        category: 'crisis',
        title: `Banjir di Sekitar ${state.provinceName} — Aksi Relawan Muda`,
        description: `Curah hujan tinggi merendam sejumlah rumah di ${state.provinceName}. Komunitas mahasiswa dan pemuda membuka posko bantuan darurat.`,
        choices: [
          {
            id: 'stu_volunteer',
            label: 'Ikut jadi relawan posko & bantu dapur umum warga',
            summary: 'Banyak warga terbantu dan kamu mendapat banyak teman lintas komunitas.',
            effectHint: 'Populer +4 · Integritas +4 · Jaringan +3 · Sehat -2',
            statDelta: { popularitas: 4, integritas: 4, jaringan: 3, kesehatan: -2 },
            approvalDelta: 3,
          },
          {
            id: 'stu_donate_small',
            label: 'Bantu sebar info posko & kirim donasi kecil',
            summary: 'Tetap peduli sesuai kemampuan tanpa mengganggu jadwal kuliah.',
            effectHint: 'Integritas +2 · Populer +2 · Kas -2 jt',
            cashDelta: -2,
            statDelta: { integritas: 2, popularitas: 2 },
          },
        ],
      },
      {
        category: 'education',
        title: 'Ajakan Patungan Jualan Kecil / Jastip',
        description:
          'Dua teman mengajakmu patungan membuka usaha kecil-kecilan (snack, kopi literan, atau jastip) di lingkungan kampus dan media sosial.',
        choices: [
          {
            id: 'stu_join_hustle',
            label: 'Ikut patungan dan belajar jualan dari nol',
            summary: 'Modal kecil mulai berputar dan kemampuan negosiasimu terasah.',
            effectHint: 'Kas +10 jt · Jaringan +3 · Modal ekonomi +1',
            cashDelta: 10,
            statDelta: { jaringan: 3, karisma: 1 },
            modalEkonomiDelta: 1,
          },
          {
            id: 'stu_skip_hustle',
            label: 'Simpan uang saku dulu untuk kebutuhan kuliah',
            summary: 'Keuangan aman dari risiko rugi usaha pemula.',
            effectHint: 'Kecerdasan +2 · Integritas +1 · Kas +3 jt',
            cashDelta: 3,
            statDelta: { kecerdasan: 2, integritas: 1 },
          },
        ],
      },
      {
        category: 'education',
        title: 'Tawaran "Jalur Belakang" di Kepanitiaan / Lomba',
        description:
          'Seorang senior menawarkan meloloskan namamu di seleksi panitia/lomba bergengsi tanpa ikut wawancara lengkap.',
        choices: [
          {
            id: 'stu_fair_select',
            label: 'Tolak jalur belakang & ikut seleksi secara jujur',
            summary: 'Rekan seangkatan menghargai prinsipmu dan kamu belajar tampil percaya diri.',
            effectHint: 'Integritas +5 · Karisma +2 · Kecerdasan +1',
            statDelta: { integritas: 5, karisma: 2, kecerdasan: 1 },
          },
          {
            id: 'stu_take_ordal',
            label: 'Terima tawaran biar langsung masuk jajaran inti',
            summary: 'Akses jaringan cepat terbuka, tetapi namamu mulai dicap kurang sportif.',
            effectHint: 'Jaringan +3 · Integritas -4',
            statDelta: { jaringan: 3, integritas: -4 },
          },
        ],
      },
      {
        category: 'career',
        title: 'Konten Media Sosial: Edukasi atau Sensasi?',
        description:
          'Akun media sosialmu mulai ramai dilihat anak muda sekitar. Teman menyarankan membuat konten yang sedikit kontroversial biar cepat viral.',
        choices: [
          {
            id: 'stu_edu_content',
            label: 'Pilih konten positif, tips belajar, & aktivitas warga',
            summary: 'Pertumbuhan pengikut bertahap tetapi reputasimu bersih dan dipercaya.',
            effectHint: 'Integritas +3 · Populer +3 · Karisma +2',
            statDelta: { integritas: 3, popularitas: 3, karisma: 2 },
          },
          {
            id: 'stu_drama_content',
            label: 'Ikut tren sensasional demi kejar penonton cepat',
            summary: 'Nama cepat ramai, namun rawan dihujat dan meninggalkan jejak digital buruk.',
            effectHint: 'Populer +6 · Integritas -4',
            statDelta: { popularitas: 6, integritas: -4 },
          },
        ],
      },
    ];

    return { id, year, age, ...pick(studentYouthPool) };
  }

  // STAGE B: Fresh Graduate / Pekerja Awal & Warga Muda (22–27, belum pejabat/tokoh besar)
  if (!hasOffice && !hasPublicProfile && age <= 27) {
    const youngAdultPool: Omit<GameEvent, 'id' | 'year' | 'age'>[] = [
      {
        category: 'career',
        title: 'Lowongan Kerja & Tawaran "Jalur Orang Dalam"',
        description:
          'Persaingan kerja untuk lulusan baru sangat ketat. Ada kenalan yang menawarkan jasa calo agar lolos seleksi dengan biaya tertentu.',
        choices: [
          {
            id: 'ya_reject_calo',
            label: 'Tolak calo & persiapkan tes/wawancara secara murni',
            summary: 'Terhindar dari penipuan dan kepercayaan diri meningkat saat diterima.',
            effectHint: 'Integritas +6 · Kecerdasan +3',
            statDelta: { integritas: 6, kecerdasan: 3 },
          },
          {
            id: 'ya_pay_calo',
            label: 'Bayar calo karena takut kalah bersaing',
            summary: 'Tabungan terkuras dan rawan terseret masalah hukum atau penipuan.',
            effectHint: 'Kas -15 jt · Integritas -6 · Risiko OTT +4',
            cashDelta: -15,
            statDelta: { integritas: -6 },
            ottRiskDelta: 4,
          },
        ],
      },
      {
        category: 'career',
        title: 'Gaji Awal vs Tekanan Lembur (Burnout)',
        description:
          'Beban pekerjaan awal karier cukup berat dengan gaji pas-pasan dibanding biaya kos dan makan. Atasan meminta lembur rutin akhir pekan.',
        choices: [
          {
            id: 'ya_balance_skill',
            label: 'Atur batas jam kerja & ikut kursus peningkatan skill',
            summary: 'Kesehatan terjaga dan nilai tawarmu di dunia kerja pelan-pelan naik.',
            effectHint: 'Sehat +3 · Kecerdasan +4 · Integritas +1',
            statDelta: { kesehatan: 3, kecerdasan: 4, integritas: 1 },
          },
          {
            id: 'ya_push_overtime',
            label: 'Terima semua lembur demi bonus & kesan rajin',
            summary: 'Tambahan penghasilan masuk, tetapi tubuh dan pikiran mulai kelelahan.',
            effectHint: 'Kas +20 jt · Jaringan +2 · Sehat -4',
            cashDelta: 20,
            statDelta: { jaringan: 2, kesehatan: -4 },
          },
        ],
      },
      {
        category: 'family',
        title: 'Godaan Gaya Hidup & Skor Kredit (SLIK OJK)',
        description:
          'Melihat teman sebaya liburan dan beli barang baru di media sosial memicu keinginan ambil cicilan paylater/pinjol besar.',
        choices: [
          {
            id: 'ya_clean_credit',
            label: 'Tahan gengsi, sisihkan dana darurat & jaga SLIK bersih',
            summary: 'Sangat menguntungkan nanti saat butuh KPR, modal usaha, atau seleksi BUMN.',
            effectHint: 'Integritas +4 · Modal ekonomi +1 · Kas +10 jt',
            cashDelta: 10,
            statDelta: { integritas: 4, kecerdasan: 2 },
            modalEkonomiDelta: 1,
          },
          {
            id: 'ya_lifestyle_debt',
            label: 'Ikut gaya hidup demi terlihat sukses di sosmed',
            summary: 'Penampilan membaik sesaat, tetapi arus kas bulanan makin sempit.',
            effectHint: 'Kas -20 jt · Populer +3 · Integritas -2',
            cashDelta: -20,
            statDelta: { popularitas: 3, integritas: -2 },
          },
        ],
      },
      {
        category: 'family',
        title: 'Bantu Orang Tua atau Fokus Tabung Dana Darurat',
        description:
          'Orang tua di kampung menanyakan kabar sambil bercerita biaya kebutuhan rumah dan perbaikan atap sedang naik.',
        choices: [
          {
            id: 'ya_help_parents',
            label: 'Kirim bantuan sesuai kemampuan untuk orang tua',
            summary: 'Hubungan keluarga semakin hangat dan berkah.',
            effectHint: 'Kas -12 jt · Integritas +4 · Karisma +2',
            cashDelta: -12,
            statDelta: { integritas: 4, karisma: 2 },
          },
          {
            id: 'ya_explain_save',
            label: 'Jelaskan kondisi keuangan jujur & bantu kirim secukupnya',
            summary: 'Orang tua mengerti dan tabungan awalmu tetap terjaga.',
            effectHint: 'Kas -4 jt · Kecerdasan +2 · Integritas +2',
            cashDelta: -4,
            statDelta: { kecerdasan: 2, integritas: 2 },
          },
        ],
      },
      {
        category: 'crisis',
        title: `Banjir di Lingkungan Tempat Tinggal (${state.provinceName})`,
        description:
          'Hujan deras menggenangi akses jalan dan beberapa rumah tetangga di lingkungan RT tempatmu tinggal.',
        choices: [
          {
            id: 'ya_gotong_royong',
            label: 'Ikut gotong royong evakuasi & dapur umum RT',
            summary: 'Warga sekitar makin mengenal dan menghargaimu.',
            effectHint: 'Populer +4 · Integritas +3 · Jaringan +3 · Sehat -1',
            statDelta: { popularitas: 4, integritas: 3, jaringan: 3, kesehatan: -1 },
            approvalDelta: 3,
          },
          {
            id: 'ya_send_aid',
            label: 'Sumbang sembako/air bersih lewat pengurus RT',
            summary: 'Membantu sesuai waktu tanpa mengganggu jadwal kerja.',
            effectHint: 'Kas -5 jt · Integritas +2 · Populer +1',
            cashDelta: -5,
            statDelta: { integritas: 2, popularitas: 1 },
          },
        ],
      },
      {
        category: 'crisis',
        title: 'Kabar Viral & Gosip di Grup Lingkungan / Kantor',
        description:
          'Beredar tangkapan layar yang memelintir ucapanmu di grup chat teman/kantor hingga memicu salah paham.',
        choices: [
          {
            id: 'ya_clarify_calm',
            label: 'Klarifikasi tenang dengan konteks lengkap & kepala dingin',
            summary: 'Salah paham reda dan orang menilai kamu dewasa.',
            effectHint: 'Integritas +3 · Karisma +2 · Kecerdasan +2',
            statDelta: { integritas: 3, karisma: 2, kecerdasan: 2 },
          },
          {
            id: 'ya_ignore_gossip',
            label: 'Biarkan saja dan fokus bekerja seperti biasa',
            summary: 'Hemat energi, meski sebagian rekan masih bertanya-tanya.',
            effectHint: 'Sehat +2 · Populer -2',
            statDelta: { kesehatan: 2, popularitas: -2 },
          },
        ],
      },
    ];

    return { id, year, age, ...pick(youngAdultPool) };
  }

  // Policy delayed-effect dilemmas when holding political office (level >= 4)
  if (state.career.politicalLevel >= 4) {
    const policyPool: Omit<GameEvent, 'id' | 'year' | 'age'>[] = [
      {
        category: 'policy',
        title: 'Program Makan Bergizi Gratis (MBG) & SPPG',
        description:
          'Dapur Satuan Pelayanan Pemenuhan Gizi (SPPG) diperluas di berbagai daerah (Inpres 9/2025). Muncul perdebatan antara kecepatan perluasan penerima manfaat dan pengawasan mutu higienitas serta efisiensi anggaran.',
        choices: [
          {
            id: 'mbg_expand_fast',
            label: 'Percepat perluasan dapur SPPG di seluruh kecamatan',
            summary: 'Kepuasan orang tua dan siswa naik cepat, tetapi beban fiskal serta risiko kendala logistik meningkat tahun depan.',
            effectHint: 'Popularitas +7 · Kepuasan +10 · Kas -110 jt · Evaluasi +1 thn',
            cashDelta: -110,
            statDelta: { popularitas: 7, karisma: 2 },
            approvalDelta: 10,
            delayedEffect: {
              triggerYear: year + 1,
              label: 'Evaluasi Logistik & Anggaran MBG',
              description: 'Audit serentak meminta penyesuaian rantai pasok pangan dan efisiensi anggaran daerah.',
              statDelta: { integritas: -1, jaringan: 1 },
              cashDelta: -85,
              approvalDelta: -4,
              economyDelta: 1,
              ottRiskDelta: 0,
            },
          },
          {
            id: 'mbg_staged_audit',
            label: 'Laksanakan bertahap dengan standar higienitas ketat',
            summary: 'Pertumbuhan cakupan lebih pelan, tetapi keamanan pangan dan kepercayaan publik lebih terjaga.',
            effectHint: 'Integritas +4 · Kecerdasan +2 · Kas -60 jt',
            cashDelta: -60,
            statDelta: { integritas: 4, kecerdasan: 2, popularitas: 3 },
            approvalDelta: 5,
            delayedEffect: {
              triggerYear: year + 2,
              label: 'Model SPPG Percontohan Diapresiasi',
              description: 'Standar higienitas dan keterlibatan petani lokal menjadi rujukan nasional.',
              statDelta: { popularitas: 4, integritas: 2 },
              cashDelta: 40,
              approvalDelta: 6,
              economyDelta: 1,
              ottRiskDelta: 0,
            },
          },
        ],
      },
      {
        category: 'policy',
        title: 'Koperasi Desa Merah Putih (Kopdes / KDKMP)',
        description:
          'Pemerintah mendorong pembentukan Koperasi Desa Merah Putih sebagai off-taker bahan pangan lokal untuk MBG dan penyalur kebutuhan desa. Lembaga pengawas mengingatkan pentingnya transparansi tata kelola dan audit kas koperasi.',
        choices: [
          {
            id: 'kopdes_full_launch',
            label: 'Integrasikan penuh Kopdes sebagai pemasok utama daerah',
            summary: 'Perputaran ekonomi desa naik cepat, namun membutuhkan pendampingan pengurus agar terhindar dari salah kelola.',
            effectHint: 'Modal ekonomi +2 · Popularitas +5 · Kas -75 jt · Audit +2 thn',
            cashDelta: -75,
            modalEkonomiDelta: 2,
            statDelta: { popularitas: 5, jaringan: 3 },
            approvalDelta: 7,
            delayedEffect: {
              triggerYear: year + 2,
              label: 'Laporan Pengawasan Tata Kelola Kopdes',
              description: 'Sejumlah koperasi tumbuh kuat, tetapi beberapa memerlukan pembinaan pembukuan ketat.',
              statDelta: { jaringan: 2 },
              cashDelta: -40,
              approvalDelta: -2,
              economyDelta: 2,
              ottRiskDelta: 2,
            },
          },
          {
            id: 'kopdes_audit_digital',
            label: 'Wajibkan pembukuan digital & pendampingan transparan',
            summary: 'Tahap awal terasa lebih rumit di tingkat desa, namun risiko kebocoran dana jauh lebih kecil.',
            effectHint: 'Integritas +5 · Jaringan +2 · Risiko OTT -3',
            cashDelta: -50,
            statDelta: { integritas: 5, jaringan: 2, kecerdasan: 1 },
            approvalDelta: 4,
            ottRiskDelta: -3,
          },
        ],
      },
      {
        category: 'policy',
        title: 'Mandatori Biodiesel Sawit B40 menuju B50 & DMO',
        description:
          'Setelah implementasi B40, pemerintah mengkaji percepatan biodiesel sawit B50 (Kepmen ESDM 2026) untuk menekan impor solar. Pelaku industri menyoroti pungutan ekspor BPDP dan potensi tekanan harga minyak goreng domestik.',
        choices: [
          {
            id: 'sawit_push_b50',
            label: 'Dukung penuh target B50 untuk kedaulatan energi',
            summary: 'Impor BBM berkurang dan sektor hilirisasi tumbuh, tetapi harga minyak goreng lokal perlu diantisipasi.',
            effectHint: 'Modal ekonomi +3 · Jaringan +3 · Tekanan harga +1 thn',
            modalEkonomiDelta: 3,
            statDelta: { jaringan: 3, popularitas: 2 },
            approvalDelta: 4,
            delayedEffect: {
              triggerYear: year + 1,
              label: 'Penyesuaian Pasokan DMO Minyak Goreng',
              description: 'Serapan CPO domestik tinggi membuat pemerintah perlu menstabilkan harga minyak goreng rakyat.',
              statDelta: { popularitas: -4 },
              cashDelta: -60,
              approvalDelta: -6,
              economyDelta: 2,
              ottRiskDelta: 0,
            },
          },
          {
            id: 'sawit_balance_dmo',
            label: 'Prioritaskan pasokan DMO & stabilitas harga minyak goreng',
            summary: 'Daya beli rumah tangga lebih aman, tetapi target pengurangan impor solar berjalan lebih bertahap.',
            effectHint: 'Popularitas +5 · Integritas +2 · Ekonomi +1',
            statDelta: { popularitas: 5, integritas: 2 },
            modalEkonomiDelta: 1,
            approvalDelta: 7,
          },
        ],
      },
      {
        category: 'policy',
        title: 'Tata Kelola Lahan Sawit & Sertifikasi ISPO',
        description:
          'Tuntutan pasar global soal keberlanjutan menguat. Pemangku kepentingan mengusulkan antara intensifikasi lewat Peremajaan Sawit Rakyat (PSR) atau perluasan areal tanam baru di luar Jawa.',
        choices: [
          {
            id: 'ispo_psr',
            label: 'Fokus intensifikasi PSR & sertifikasi ISPO petani rakyat',
            summary: 'Ekspor berkelanjutan menguat dan hutan tetap terjaga, meski hasil panen butuh waktu 2–3 tahun.',
            effectHint: 'Integritas +5 · Popularitas +3 · Ekonomi +2 (+2 thn)',
            cashDelta: -65,
            statDelta: { integritas: 5, popularitas: 3 },
            approvalDelta: 6,
            delayedEffect: {
              triggerYear: year + 2,
              label: 'Akses Pasar Ekspor Sawit Berkelanjutan',
              description: 'Produk sawit bersertifikasi ISPO memperoleh harga jual lebih stabil di pasar internasional.',
              statDelta: { jaringan: 3, popularitas: 2 },
              cashDelta: 120,
              approvalDelta: 5,
              economyDelta: 2,
              ottRiskDelta: 0,
            },
          },
          {
            id: 'expand_estate',
            label: 'Perluas areal tanam baru demi kejar volume produksi',
            summary: 'Pendapatan jangka pendek naik cepat, tetapi isu lingkungan dan sengketa lahan berpotensi muncul.',
            effectHint: 'Kas +140 jt · Modal ekonomi +2 · Dampak lingkungan +3 thn',
            cashDelta: 140,
            modalEkonomiDelta: 2,
            statDelta: { jaringan: 3, integritas: -3 },
            delayedEffect: {
              triggerYear: year + 3,
              label: 'Sengketa Batas Lahan & Tekanan Lingkungan',
              description: 'Kelompok masyarakat menuntut penataan ulang tata ruang dan pemulihan kawasan gambut.',
              statDelta: { popularitas: -5, integritas: -2 },
              cashDelta: -70,
              approvalDelta: -9,
              economyDelta: -1,
              ottRiskDelta: 2,
            },
          },
        ],
      },
      {
        category: 'policy',
        title: 'Reforma Agraria (BRAN) & Konflik Lahan',
        description:
          'Badan Reforma Agraria Nasional (BRAN) mempercepat penataan ulang sertifikat tanah dan penyelesaian sengketa lahan warga dengan korporasi maupun kawasan negara.',
        choices: [
          {
            id: 'bran_citizen',
            label: 'Prioritaskan sertifikasi lahan petani & masyarakat adat',
            summary: 'Kepercayaan akar rumput melonjak, proses mediasi dengan pemegang izin memerlukan waktu.',
            effectHint: 'Popularitas +6 · Integritas +4 · Kepuasan +8',
            cashDelta: -45,
            statDelta: { popularitas: 6, integritas: 4 },
            approvalDelta: 8,
          },
          {
            id: 'bran_joint_med',
            label: 'Bentuk tim mediasi bersama untuk kepastian investasi',
            summary: 'Iklim usaha terjaga dan konflik mereda secara kompromi.',
            effectHint: 'Jaringan +4 · Modal ekonomi +2 · Kecerdasan +2',
            modalEkonomiDelta: 2,
            statDelta: { jaringan: 4, kecerdasan: 2 },
            approvalDelta: 4,
          },
        ],
      },
      {
        category: 'policy',
        title: 'Dilema Kenaikan Harga BBM & Subsidi',
        description:
          'Beban subsidi energi membengkak dan menekan anggaran. Penasihat menyarankan penyesuaian harga BBM bersubsidi.',
        choices: [
          {
            id: 'raise_bbm',
            label: 'Naikkan harga BBM dan realokasi ke infrastruktur',
            summary: 'Anggaran lega, tetapi popularitas turun tajam dan memicu inflasi 2–3 tahun lagi.',
            effectHint: 'Kas +120 jt · Popularitas -8 · Dampak tertunda +2 thn',
            cashDelta: 120,
            statDelta: { popularitas: -8 },
            approvalDelta: -14,
            delayedEffect: {
              triggerYear: year + 2,
              label: 'Dampak Inflasi Kenaikan BBM',
              description: 'Kenaikan harga pangan memicu demonstrasi dan menurunkan kepuasan publik.',
              statDelta: { popularitas: -5 },
              cashDelta: 0,
              approvalDelta: -10,
              economyDelta: 1,
              ottRiskDelta: 0,
            },
          },
          {
            id: 'hold_bbm',
            label: 'Tahan harga BBM dengan tambahan subsidi',
            summary: 'Warga tenang tahun ini, namun tekanan anggaran muncul tahun depan.',
            effectHint: 'Popularitas +4 · Dampak tertunda +1 thn',
            statDelta: { popularitas: 4 },
            approvalDelta: 6,
            delayedEffect: {
              triggerYear: year + 1,
              label: 'Defisit Anggaran Subsidi BBM',
              description: 'Ruang fiskal menyempit akibat subsidi energi tahun lalu.',
              statDelta: { jaringan: -2 },
              cashDelta: -90,
              approvalDelta: -4,
              economyDelta: -1,
              ottRiskDelta: 0,
            },
          },
        ],
      },
      {
        category: 'policy',
        title: 'Penggusuran Lahan untuk Proyek Strategis',
        description: `Proyek jalan tol dan kawasan industri di ${state.provinceName} membutuhkan pembebasan lahan padat penduduk.`,
        choices: [
          {
            id: 'force_evict',
            label: 'Lanjutkan pembebasan lahan sesuai jadwal',
            summary: 'Ekonomi daerah naik saat selesai, tetapi warga terdampak marah.',
            effectHint: 'Popularitas -7 · Ekonomi +2 (tertunda +2 thn)',
            statDelta: { popularitas: -7, jaringan: 3 },
            approvalDelta: -10,
            delayedEffect: {
              triggerYear: year + 2,
              label: 'Proyek Strategis Selesai Beroperasi',
              description: 'Pertumbuhan ekonomi dan investasi daerah meningkat tajam.',
              statDelta: { jaringan: 4, popularitas: 3 },
              cashDelta: 160,
              approvalDelta: 7,
              economyDelta: 2,
              ottRiskDelta: 0,
            },
          },
          {
            id: 'fair_comp',
            label: 'Berikan ganti rugi penuh dan relokasi layak',
            summary: 'Biaya besar di awal, namun citra publik dan integritas terjaga.',
            effectHint: 'Kas -140 jt · Integritas +4 · Popularitas +4',
            cashDelta: -140,
            statDelta: { integritas: 4, popularitas: 4 },
            approvalDelta: 8,
          },
        ],
      },
      {
        category: 'policy',
        title: 'Program Bantuan Sosial Skala Besar',
        description:
          'Menjelang tahun politik, tim Anda mengusulkan peluncuran program bantuan tunai besar-besaran.',
        choices: [
          {
            id: 'launch_big',
            label: 'Luncurkan paket bansos penuh',
            summary: 'Popularitas naik cepat, anggaran tertekan tahun berikutnya.',
            effectHint: 'Popularitas +9 · Kepuasan +12 · Tekanan anggaran +1 thn',
            statDelta: { popularitas: 9 },
            approvalDelta: 12,
            cashDelta: -80,
            delayedEffect: {
              triggerYear: year + 1,
              label: 'Tekanan Fiskal Program Bansos',
              description: 'Defisit kas membuat proyek daerah lain tertunda.',
              statDelta: { jaringan: -2 },
              cashDelta: -110,
              approvalDelta: -5,
              economyDelta: -1,
              ottRiskDelta: 0,
            },
          },
          {
            id: 'targeted_bansos',
            label: 'Salurkan bansos tepat sasaran berbasis data',
            summary: 'Kenaikan moderat tetapi berkelanjutan.',
            effectHint: 'Popularitas +4 · Integritas +3 · Kas -35 jt',
            cashDelta: -35,
            statDelta: { popularitas: 4, integritas: 3 },
            approvalDelta: 5,
          },
        ],
      },
    ];
    if (Math.random() < 0.72) {
      return { id, year, age, ...pick(policyPool) };
    }
  }

  // STAGE C: Dewasa Mapan & Tokoh Publik — strictly gated so national TV/politics events only appear when appropriate
  const adultPool: Omit<GameEvent, 'id' | 'year' | 'age'>[] = [
    {
      category: 'crisis',
      title: 'Bencana Banjir & Tanah Longsor',
      description: `Curah hujan ekstrem merendam sejumlah wilayah di ${state.provinceName}. Warga menanti uluran tangan.`,
      choices: [
        {
          id: 'visit_site',
          label: 'Turun langsung menyapa warga dan bantu logistik',
          summary: 'Biaya sedang, dukungan warga naik tajam.',
          effectHint: 'Kas -30 jt · Popularitas +6 · Karisma +2',
          cashDelta: -30,
          statDelta: { popularitas: 6, karisma: 2, kesehatan: -2 },
          approvalDelta: 8,
        },
        {
          id: 'coordinate_remote',
          label: hasOffice ? 'Koordinasikan posko dari kantor' : 'Kirim donasi terkoordinasi lewat posko resmi',
          summary: 'Aman dan terukur, dampak citra lebih kecil.',
          effectHint: 'Kecerdasan +2 · Popularitas +1',
          statDelta: { kecerdasan: 2, popularitas: 1 },
          approvalDelta: 2,
        },
      ],
    },
    {
      category: 'crisis',
      title: hasPublicProfile ? 'Hoaks dan Isu Viral di Media Sosial' : 'Kabar Miring & Salah Paham di Lingkaran Kerja',
      description: hasPublicProfile
        ? 'Sebuah potongan video lama beredar luas disertai narasi menyesatkan tentang rekam jejak Anda.'
        : 'Beredar cerita keliru mengenai kinerja Anda di grup komunitas dan rekan kerja.',
      choices: [
        {
          id: 'clarify_calm',
          label: 'Rilis klarifikasi terbuka dengan bukti data',
          summary: 'Meredam isu dan menguatkan kredibilitas.',
          effectHint: 'Integritas +3 · Kecerdasan +2 · Popularitas +2',
          statDelta: { integritas: 3, kecerdasan: 2, popularitas: 2 },
        },
        {
          id: 'ignore',
          label: 'Diamkan sampai tren mereda sendiri',
          summary: 'Hemat biaya tetapi berisiko menggerus kepercayaan.',
          effectHint: 'Popularitas -4',
          statDelta: { popularitas: -4 },
          approvalDelta: -4,
        },
      ],
    },
  ];

  // Add UMKM / local citizen discourse for any working adult >= 28
  if (age >= 25 || wp !== 'none' || hasOffice) {
    adultPool.push({
      category: 'policy',
      title: 'Diskursus Warga: Harga Pangan & Ekonomi Lokal',
      description: `Di ${state.provinceName}, warga dan pelaku UMKM berdiskusi hangat mengenai biaya hidup, harga minyak goreng, dan akses pasar lokal.`,
      choices: [
        {
          id: 'townhall_umkm',
          label: 'Ikut obrolan warga bersama petani, UMKM & orang tua murid',
          summary: 'Nama Anda dikenal dekat dengan persoalan ekonomi rakyat.',
          effectHint: 'Popularitas +5 · Karisma +2 · Kas -20 jt',
          cashDelta: -20,
          statDelta: { popularitas: 5, karisma: 2 },
          approvalDelta: 6,
        },
        {
          id: 'policy_paper',
          label: 'Tulis catatan saran perbaikan distribusi pangan lokal',
          summary: 'Menarik perhatian komunitas, akademisi, dan rekan seprofesi.',
          effectHint: 'Kecerdasan +3 · Jaringan +3 · Integritas +2',
          statDelta: { kecerdasan: 3, jaringan: 3, integritas: 2 },
        },
      ],
    });
  }

  // Only politicians, party members, or well-known figures get national DPR/MK issues
  if (hasOffice || Boolean(state.career.partyId) || state.stats.popularitas >= 40) {
    adultPool.push(
      {
        category: 'policy',
        title: 'Dinamika Koalisi Besar DPR & Check and Balances',
        description:
          'Mayoritas kursi parlemen tergabung dalam koalisi besar pemerintah. Akademisi dan publik memperdebatkan efektivitas fungsi pengawasan DPR terhadap kebijakan eksekutif.',
        choices: [
          {
            id: 'coalition_stability',
            label: 'Dorong stabilitas koalisi agar legislasi cepat tuntas',
            summary: 'Program strategis lebih lancar, tetapi kritik soal minimnya oposisi muncul.',
            effectHint: 'Jaringan +4 · Kepuasan +2 · Debat publik',
            statDelta: { jaringan: 4, popularitas: 1 },
            approvalDelta: 2,
          },
          {
            id: 'coalition_oversight',
            label: 'Perkuat ruang dialog publik & hak pengawasan parlemen',
            summary: 'Legitimasi demokrasi dan kepercayaan masyarakat sipil menguat.',
            effectHint: 'Integritas +4 · Karisma +2 · Kepuasan +5',
            statDelta: { integritas: 4, karisma: 2, kecerdasan: 1 },
            approvalDelta: 5,
          },
        ],
      },
      {
        category: 'policy',
        title: 'Putusan MK terkait UU TNI & Jabatan Sipil',
        description:
          'Diskusi nasional menguat pasca putusan Mahkamah Konstitusi (197/PUU-XXIII/2025) yang memperjelas batasan penugasan prajurit aktif di kementerian dan lembaga sipil.',
        choices: [
          {
            id: 'mk_strict_civil',
            label: 'Tegakkan profesionalisme sipil sesuai tafsir konstitusi',
            summary: 'Dinilai kuat menjaga supremasi sipil dan reformasi birokrasi.',
            effectHint: 'Integritas +5 · Kecerdasan +2 · Kepuasan +5',
            statDelta: { integritas: 5, kecerdasan: 2 },
            approvalDelta: 5,
          },
          {
            id: 'mk_pragmatic_coord',
            label: 'Susun aturan transisi koordinasi pertahanan-sipil',
            summary: 'Menjaga sinergi stabilitas nasional sembari menyesuaikan aturan teknis.',
            effectHint: 'Jaringan +3 · Popularitas +2',
            statDelta: { jaringan: 3, popularitas: 2 },
            approvalDelta: 3,
          },
        ],
      },
    );
  }

  // Only office holders face citizen/student demonstrations directed at them
  if (hasOffice) {
    adultPool.push({
      category: 'crisis',
      title: 'Demonstrasi Warga & Mahasiswa',
      description: 'Ratusan massa menggelar aksi damai menuntut transparansi anggaran dan lapangan kerja.',
      choices: [
        {
          id: 'dialogue',
          label: 'Undang perwakilan massa untuk berdialog terbuka',
          summary: 'Menurunkan tensi dan menaikkan simpati.',
          effectHint: 'Karisma +3 · Integritas +2 · Kepuasan +6',
          statDelta: { karisma: 3, integritas: 2, popularitas: 2 },
          approvalDelta: 6,
        },
        {
          id: 'firm_statement',
          label: 'Keluarkan pernyataan tegas menjaga ketertiban',
          summary: 'Dukungan elite naik, warga kecewa.',
          effectHint: 'Jaringan +3 · Popularitas -4',
          statDelta: { jaringan: 3, popularitas: -4 },
          approvalDelta: -6,
        },
      ],
    });
  }

  // College & Side Job everyday life events
  const isInCollegeNow =
    state.education.currentLevel === 'Universitas' ||
    state.education.currentLevel === 'S2' ||
    state.education.currentLevel === 'S3';
  if (isInCollegeNow) {
    adultPool.push({
      category: 'education',
      title: 'Tawaran Proyek Skripsi & Lomba Inovasi Kampus',
      description:
        'Dosen pembimbing menawarkan tim kamu mengikuti kompetisi riset nasional berhadiah dana pembinaan dan relasi industri.',
      choices: [
        {
          id: 'campus_join_comp',
          label: 'Ikut lomba dan siapkan riset terbaik bersama tim',
          summary: 'Menambah pengalaman, nilai akademik, dan jaringan profesional.',
          effectHint: 'Cerdas +3 · Jaringan +2 · Nilai +3 · Kas +10 jt',
          statDelta: { kecerdasan: 3, jaringan: 2 },
          gradeDelta: 3,
          cashDelta: 10,
        },
        {
          id: 'campus_skip_rest',
          label: 'Fokus jaga kesehatan & rutinitas kuliah biasa',
          summary: 'Tenaga tetap prima untuk kuliah dan kerja sampingan.',
          effectHint: 'Kesehatan +3 · Nilai +1',
          statDelta: { kesehatan: 3 },
          gradeDelta: 1,
        },
      ],
    });
  }

  if (state.career.sideJobId) {
    adultPool.push({
      category: 'career',
      title: 'Shift Tambahan & Bonus Pelanggan Ramai',
      description:
        `Di tempat kerja sampinganmu (${state.career.sideJobTitle ?? 'paruh waktu'}), pesanan minggu ini melonjak tinggi dan atasan menawarkan bonus lembur.`,
      choices: [
        {
          id: 'sidejob_overtime',
          label: 'Ambil shift tambahan demi bonus uang saku',
          summary: 'Tabungan cepat bertambah, meski tubuh terasa sedikit lelah.',
          effectHint: 'Kas +12 jt · Jaringan +1 · Kesehatan -1',
          cashDelta: 12,
          statDelta: { jaringan: 1, kesehatan: -1 },
        },
        {
          id: 'sidejob_balance',
          label: 'Jaga jam kerja normal & rapikan catatan keuangan',
          summary: 'Kualitas pelayanan tetap terjaga dan fisik tetap fit.',
          effectHint: 'Kas +5 jt · Integritas +2 · Kesehatan +1',
          cashDelta: 5,
          statDelta: { integritas: 2, kesehatan: 1 },
        },
      ],
    });
  }

  // Owned Business (UMKM / Supermarket / Mall) dynamic events
  if (state.businesses.length >= 1) {
    const sampleBiz = state.businesses[0];
    adultPool.push(
      {
        category: 'career',
        title: `Ulasan Viral tentang ${sampleBiz.name}`,
        description:
          'Seorang kreator lokal mengunggah ulasan positif tentang usahamu dan mendadak banyak pembeli baru berdatangan.',
        choices: [
          {
            id: 'biz_scale_stock',
            label: 'Tambah stok & promo sambutan pembeli baru',
            summary: 'Momentum viral berhasil diubah menjadi lonjakan omzet.',
            effectHint: 'Kas +35 jt · Populer +3 · Modal Ekon. +2',
            cashDelta: 35,
            modalEkonomiDelta: 2,
            statDelta: { popularitas: 3, karisma: 1 },
          },
          {
            id: 'biz_keep_quality',
            label: 'Fokus jaga kualitas pelayanan & bangun pelanggan tetap',
            summary: 'Kepercayaan pelanggan tumbuh stabil dalam jangka panjang.',
            effectHint: 'Kas +20 jt · Integritas +2 · Jaringan +2',
            cashDelta: 20,
            statDelta: { integritas: 2, jaringan: 2 },
          },
        ],
      },
      {
        category: 'career',
        title: `Kenaikan Harga Bahan Baku di ${sampleBiz.name}`,
        description:
          'Pemasok utama menaikkan harga distribusi akibat cuaca dan biaya logistik. Kamu harus menentukan langkah cepat.',
        choices: [
          {
            id: 'biz_local_supplier',
            label: 'Cari pemasok lokal alternatif agar harga tetap terjangkau',
            summary: 'Margin agak tipis sesaat, tapi pelanggan setia bertahan.',
            effectHint: 'Jaringan +2 · Integritas +2 · Kas -8 jt',
            cashDelta: -8,
            statDelta: { jaringan: 2, integritas: 2 },
          },
          {
            id: 'biz_raise_price',
            label: 'Sesuaikan harga jual mengikuti pasar',
            summary: 'Kas tetap aman, meski sebagian pembeli sempat mengeluh.',
            effectHint: 'Kas +15 jt · Popularitas -1',
            cashDelta: 15,
            statDelta: { popularitas: -1 },
          },
        ],
      },
    );
  }

  // Family & Everyday life events
  if (state.family.spouse) {
    adultPool.push({
      category: 'family',
      title: 'Rencana Liburan Akhir Pekan Keluarga',
      description:
        `${state.family.spouse.name} mengajak mengatur waktu quality time keluarga di tengah kesibukan pekerjaan tahun ini.`,
      choices: [
        {
          id: 'fam_trip',
          label: 'Luangkan waktu liburan kecil bersama keluarga',
          summary: 'Hubungan keluarga makin hangat dan pikiran terasa segar.',
          effectHint: 'Kas -6 jt · Kesehatan +3 · Karisma +2 · Kedekatan +6',
          cashDelta: -6,
          closenessDelta: 6,
          statDelta: { kesehatan: 3, karisma: 2 },
        },
        {
          id: 'fam_save',
          label: 'Masak bersama di rumah dan hemat pengeluaran',
          summary: 'Tetap akrab tanpa menguras tabungan rumah tangga.',
          effectHint: 'Kedekatan +4 · Integritas +1 · Kas +4 jt',
          cashDelta: 4,
          closenessDelta: 4,
          statDelta: { integritas: 1 },
        },
      ],
    });
  }

  // Everyday community / neighborhood event
  adultPool.push({
    category: 'family',
    title: 'Gotong Royong & Bazar Warga di Lingkungan Rumah',
    description:
      'Pengurus RT/RW mengajak warga ikut kerja bakti dan bazar UMKM setempat untuk mempererat silaturahmi lingkungan.',
    choices: [
      {
        id: 'rt_join_active',
        label: 'Hadir aktif & bantu koordinasi warga sekitar',
        summary: 'Nama baikmu dikenal luas di lingkungan tempat tinggal.',
        effectHint: 'Popularitas +2 · Jaringan +2 · Kesehatan +1',
        statDelta: { popularitas: 2, jaringan: 2, kesehatan: 1 },
      },
      {
        id: 'rt_donate',
        label: 'Sumbang konsumsi & dukung bazar warga',
        summary: 'Kontribusi nyata membantu pelaku UMKM kecil di sekitar.',
        effectHint: 'Kas -5 jt · Integritas +3 · Popularitas +2',
        cashDelta: -5,
        statDelta: { integritas: 3, popularitas: 2 },
      },
    ],
  });

  // Hankam (TNI / Polri / BIN) specific events
  const isHankam = Boolean(
    track && (track.startsWith('tni_') || track.startsWith('polri_') || track === 'bin'),
  );
  if (isHankam) {
    adultPool.push(
      {
        category: 'career',
        title: 'Latihan Gabungan & Uji Ketahanan Satuan',
        description:
          'Pimpinan menjadwalkan latihan kesiapsiagaan lintas kesatuan dengan standar fisik dan koordinasi yang ketat.',
        choices: [
          {
            id: 'hankam_lead_drill',
            label: 'Pimpin langsung simulasi lapangan sampai tuntas',
            summary: 'Reputasi disiplin naik tajam, meski menguras stamina.',
            effectHint: 'Jaringan +3 · Popularitas +2 · Kesehatan -2',
            statDelta: { jaringan: 3, popularitas: 2, kesehatan: -2 },
          },
          {
            id: 'hankam_tactics',
            label: 'Fokus perancangan taktik & evaluasi logistik',
            summary: 'Lebih aman untuk fisik dan mengasah kecerdasan strategi.',
            effectHint: 'Kecerdasan +3 · Integritas +2',
            statDelta: { kecerdasan: 3, integritas: 2 },
          },
        ],
      },
      {
        category: 'crisis',
        title: 'Operasi Kemanusiaan & Tanggap Bencana Daerah',
        description:
          'Curah hujan ekstrem memicu banjir di wilayah tugas. Satuan diminta segera mendirikan posko evakuasi dan dapur umum.',
        choices: [
          {
            id: 'hankam_rescue',
            label: 'Turun langsung memimpin evakuasi warga',
            summary: 'Warga sangat mengapresiasi keberanian dan pengabdianmu.',
            effectHint: 'Popularitas +4 · Integritas +3 · Kesehatan -2',
            statDelta: { popularitas: 4, integritas: 3, kesehatan: -2 },
          },
          {
            id: 'hankam_logistics',
            label: 'Atur distribusi logistik & bantuan pribadi secukupnya',
            summary: 'Bantuan tepat sasaran tanpa kelelahan berlebih.',
            effectHint: 'Kas -8 jt · Jaringan +3 · Integritas +2',
            cashDelta: -8,
            statDelta: { jaringan: 3, integritas: 2 },
          },
        ],
      },
      {
        category: 'career',
        title: 'Evaluasi Etik & Netralitas Aparat',
        description:
          'Jelang dinamika daerah yang memanas, muncul ajakan informal dari tokoh lokal untuk memberi perlakuan khusus.',
        choices: [
          {
            id: 'hankam_neutral',
            label: 'Pegangi sumpah jabatan dan jaga netralitas penuh',
            summary: 'Integritasmu menjadi teladan bagi junior di kesatuan.',
            effectHint: 'Integritas +5 · Risiko OTT -4 · Jaringan -1',
            statDelta: { integritas: 5, jaringan: -1 },
            ottRiskDelta: -4,
          },
          {
            id: 'hankam_informal',
            label: 'Hadiri silaturahmi tertutup dengan penuh kehati-hatian',
            summary: 'Jaringan meluas, namun memicu sorotan etik.',
            effectHint: 'Jaringan +4 · Integritas -2 · Risiko OTT +4',
            statDelta: { jaringan: 4, integritas: -2 },
            ottRiskDelta: 4,
          },
        ],
      },
    );
  }

  // Private sector / professional specific events
  if (wp === 'swasta' || wp === 'profesional') {
    adultPool.push(
      {
        category: 'career',
        title: 'Tawaran Proyek Strategis Lintas Kota',
        description:
          'Perusahaan membuka peluang memimpin proyek ekspansi penting dengan target ketat namun imbalan menarik.',
        choices: [
          {
            id: 'priv_take_project',
            label: 'Ambil tanggung jawab penuh atas proyek ekspansi',
            summary: 'Bonus masuk dan jaringan industri berkembang pesat.',
            effectHint: 'Kas +35 jt · Jaringan +3 · Kesehatan -2',
            cashDelta: 35,
            statDelta: { jaringan: 3, kesehatan: -2 },
          },
          {
            id: 'priv_share_team',
            label: 'Kerjakan bertahap bersama tim agar seimbang',
            summary: 'Stamina terjaga dan reputasi kepemimpinan meningkat.',
            effectHint: 'Kas +18 jt · Karisma +2 · Kecerdasan +2',
            cashDelta: 18,
            statDelta: { karisma: 2, kecerdasan: 2 },
          },
        ],
      },
      {
        category: 'career',
        title: 'Audit Efisiensi & Restrukturisasi Divisi',
        description:
          'Manajemen meminta masukan untuk memangkas biaya operasional tanpa mengorbankan kualitas layanan pelanggan.',
        choices: [
          {
            id: 'priv_workflow',
            label: 'Benahi alur kerja digital & pertahankan tim inti',
            summary: 'Langkah adil ini menuai rasa hormat dari rekan kerja.',
            effectHint: 'Integritas +3 · Kecerdasan +2 · Karisma +2',
            statDelta: { integritas: 3, kecerdasan: 2, karisma: 2 },
          },
          {
            id: 'priv_cut_cost',
            label: 'Lakukan pemangkasan agresif demi margin tahunan',
            summary: 'Bonus kinerja cair besar, tetapi hubungan rekan merenggang.',
            effectHint: 'Kas +45 jt · Integritas -2 · Jaringan -2',
            cashDelta: 45,
            statDelta: { integritas: -2, jaringan: -2 },
          },
        ],
      },
      {
        category: 'career',
        title: 'Negosiasi Kenaikan Gaji & Evaluasi KPI',
        description:
          'Pencapaian tahunanmu melampaui rata-rata divisi. Kini saatnya menentukan strategi dalam sesi evaluasi tahunan.',
        choices: [
          {
            id: 'priv_ask_raise',
            label: 'Ajukan penyesuaian gaji & bonus berbasis data KPI',
            summary: 'Argumentasi kuat membuahkan hasil finansial langsung.',
            effectHint: 'Kas +28 jt · Karisma +2',
            cashDelta: 28,
            statDelta: { karisma: 2 },
          },
          {
            id: 'priv_ask_training',
            label: 'Minta dukungan pelatihan eksekutif & sertifikasi',
            summary: 'Investasi jangka panjang yang mengangkat daya saing karier.',
            effectHint: 'Kecerdasan +4 · Jaringan +2',
            statDelta: { kecerdasan: 4, jaringan: 2 },
          },
        ],
      },
    );
  }

  // Late-life & retirement reflection events (age >= 58)
  if (age >= 58) {
    adultPool.push(
      {
        category: 'family',
        title: 'Undangan Dewan Pertimbangan Tokoh Daerah',
        description:
          'Pengalaman panjangmu membuat tokoh muda setempat meminta kesediaan menjadi penasihat kehormatan dalam forum warga.',
        choices: [
          {
            id: 'ret_mentor',
            label: 'Terima & bimbing generasi penerus daerah',
            summary: 'Warisan moral dan pengaruhmu tetap hidup di masyarakat.',
            effectHint: 'Integritas +3 · Popularitas +3 · Jaringan +2',
            statDelta: { integritas: 3, popularitas: 3, jaringan: 2 },
          },
          {
            id: 'ret_rest',
            label: 'Tolak secara halus demi fokus istirahat & keluarga',
            summary: 'Tubuh lebih bugar dan pikiran terasa jauh lebih tenang.',
            effectHint: 'Kesehatan +4 · Karisma +1',
            statDelta: { kesehatan: 4, karisma: 1 },
          },
        ],
      },
      {
        category: 'family',
        title: 'Pemeriksaan Kesehatan Usia Senja',
        description:
          'Dokter menyarankan pemeriksaan menyeluruh dan penyesuaian gaya hidup agar kualitas masa tua tetap optimal.',
        choices: [
          {
            id: 'ret_checkup_full',
            label: 'Jalani pemeriksaan lengkap & terapi rutin',
            summary: 'Kondisi tubuh stabil dan risiko komplikasi menurun.',
            effectHint: 'Kas -12 jt · Kesehatan +5',
            cashDelta: -12,
            statDelta: { kesehatan: 5 },
          },
          {
            id: 'ret_light_walk',
            label: 'Andalkan jalan pagi & kontrol dasar seadanya',
            summary: 'Lebih hemat, tetapi peningkatan kesehatan terbatas.',
            effectHint: 'Kesehatan +2',
            statDelta: { kesehatan: 2 },
          },
        ],
      },
      {
        category: 'family',
        title: 'Musyawarah Warisan & Estafet Dinasti',
        description:
          `Keluarga besar ${state.dynastyName} berkumpul membahas masa depan nilai keluarga, pendidikan anak-cucu, dan pengelolaan aset.`,
        choices: [
          {
            id: 'ret_family_charter',
            label: 'Susun pesan nilai keluarga & rencana pendidikan penerus',
            summary: 'Persatuan keluarga menguat dan reputasi dinasti terjaga.',
            effectHint: 'Integritas +3 · Karisma +2 · Jaringan +2',
            statDelta: { integritas: 3, karisma: 2, jaringan: 2 },
          },
          {
            id: 'ret_endowment',
            label: 'Sisihkan dana sosial keluarga untuk masyarakat sekitar',
            summary: 'Nama keluarga harum sebagai dermawan di kampung halaman.',
            effectHint: 'Kas -20 jt · Popularitas +4 · Integritas +3',
            cashDelta: -20,
            statDelta: { popularitas: 4, integritas: 3 },
          },
        ],
      },
    );
  }

  // Only workers/officials/business owners get contractor project bribe offers
  if (hasOffice || wp === 'pns' || wp === 'pengusaha' || Boolean(track) || state.businesses.length >= 1) {
    adultPool.push({
      category: 'career',
      title: 'Tawaran Proyek dari Pengusaha Daerah',
      description:
        'Seorang pengusaha menawarkan fee besar bila Anda memuluskan akses proyek logistik daerah.',
      choices: [
        {
          id: 'refuse_clean',
          label: 'Tolak tegas dan laporkan ke prosedur resmi',
          summary: 'Integritas melesat dan risiko OTT menurun.',
          effectHint: 'Integritas +5 · Risiko OTT -5',
          statDelta: { integritas: 5 },
          ottRiskDelta: -5,
        },
        {
          id: 'accept_fee',
          label: 'Terima fee sebagai dana taktis',
          summary: 'Kas bertambah cepat, namun bahaya OTT KPK mengintai.',
          effectHint: 'Kas +180 jt · Dana tidak resmi +180 jt · Risiko OTT +16',
          cashDelta: 180,
          dirtyFundDelta: 180,
          ottRiskDelta: 16,
          statDelta: { integritas: -6 },
        },
      ],
    });
  }

  // Strictly gate national TV hilirisasi/B50 panel invitation to established public figures/officials!
  if (hasPublicProfile) {
    adultPool.push({
      category: 'career',
      title: 'Undangan Forum Dialog Nasional',
      description:
        'Stasiun televisi mengundang Anda sebagai panelis membahas hilirisasi energi, sawit B50, dan pangan nasional.',
      choices: [
        {
          id: 'data_speech',
          label: 'Sajikan paparan berbasis data & solusi konkret',
          summary: 'Diapresiasi kalangan akademisi dan elite.',
          effectHint: 'Kecerdasan +2 · Jaringan +3 · Popularitas +3',
          statDelta: { kecerdasan: 2, jaringan: 3, popularitas: 3 },
        },
        {
          id: 'populist_speech',
          label: 'Gunakan pidato emosional yang membakar semangat',
          summary: 'Potongan klip Anda viral di masyarakat.',
          effectHint: 'Karisma +3 · Popularitas +5',
          statDelta: { karisma: 3, popularitas: 5 },
        },
      ],
    });
  }

  // Party solidarity event if in a party
  if (state.career.partyId) {
    const party = state.parties.find((p) => p.id === state.career.partyId);
    if (party && party.solidarity < 45) {
      return {
        id,
        year,
        age,
        category: 'party',
        title: `Konflik Internal ${party.shortName}`,
        description: `Soliditas ${party.name} sedang rapuh (${party.solidarity}/100). Dua kubu saling berebut pengaruh jelang Munas.`,
        choices: [
          {
            id: 'unify',
            label: 'Rangkul kedua kubu lewat musyawarah',
            summary: 'Loyalitas dan jaringan menguat.',
            effectHint: 'Loyalitas +8 · Jaringan +3 · Kas -20 jt',
            cashDelta: -20,
            loyaltyDelta: 8,
            statDelta: { jaringan: 3, karisma: 1 },
          },
          {
            id: 'pick_side',
            label: 'Merapat ke kubu pimpinan terkuat',
            summary: 'Aman bila kubu itu menang, berisiko bila kalah.',
            effectHint: 'Loyalitas +4 · Jaringan +4 · Integritas -2',
            loyaltyDelta: 4,
            statDelta: { jaringan: 4, integritas: -2 },
          },
        ],
      };
    }
  }

  return { id, year, age, ...pick(adultPool) };
}
