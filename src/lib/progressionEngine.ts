import {
  AchievementDef,
  BudgetAllocation,
  CampaignPromise,
  CareerEndingResult,
  GameState,
} from '../types/game';
import { POLITICAL_LADDER } from '../data/catalog';
import { computeNetWorthBreakdown } from './scoreCalc';

export const ACHIEVEMENTS_CATALOG: AchievementDef[] = [
  {
    id: 'edu_s1',
    category: 'pendidikan',
    title: 'Sarjana Nusantara',
    description: 'Menyelesaikan pendidikan S1 (Universitas).',
  },
  {
    id: 'edu_s2',
    category: 'pendidikan',
    title: 'Cendekiawan Magister',
    description: 'Meraih gelar S2 Magister.',
  },
  {
    id: 'edu_s3',
    category: 'pendidikan',
    title: 'Doktor Kehormatan',
    description: 'Menuntaskan pendidikan tertinggi S3 (Doktor).',
  },
  {
    id: 'career_biz',
    category: 'karier',
    title: 'Pengusaha Mandiri',
    description: 'Memiliki minimal 2 unit usaha aktif.',
  },
  {
    id: 'career_pro',
    category: 'karier',
    title: 'Aparatur Senior',
    description: 'Mencapai jenjang karier birokrasi/swasta tingkat tinggi.',
  },
  {
    id: 'pol_dprd',
    category: 'politik',
    title: 'Wakil Rakyat Daerah',
    description: 'Terpilih duduk di kursi DPRD.',
  },
  {
    id: 'pol_head',
    category: 'politik',
    title: 'Kepala Daerah',
    description: 'Menjabat Bupati/Wali Kota atau Gubernur.',
  },
  {
    id: 'pol_dpr',
    category: 'politik',
    title: 'Senator Senayan',
    description: 'Terpilih menjadi anggota DPR RI.',
  },
  {
    id: 'pol_minister',
    category: 'politik',
    title: 'Pembantu Presiden',
    description: 'Dipercaya menjabat Menteri di Kabinet.',
  },
  {
    id: 'pol_president',
    category: 'politik',
    title: 'Presiden Republik',
    description: 'Memenangkan Pilpres dan dilantik sebagai Presiden RI.',
  },
  {
    id: 'wealth_1m',
    category: 'kekayaan',
    title: 'Miliarder Pertama',
    description: 'Kekayaan bersih mencapai Rp 1.000 juta (Rp 1 miliar).',
  },
  {
    id: 'wealth_investor',
    category: 'kekayaan',
    title: 'Investor Cerdas',
    description: 'Memiliki portofolio investasi senilai minimal Rp 200 juta.',
  },
  {
    id: 'family_married',
    category: 'keluarga',
    title: 'Rumah Tangga Harmonis',
    description: 'Menikah dan membangun keluarga.',
  },
  {
    id: 'family_heir',
    category: 'keluarga',
    title: 'Pewaris Dinasti',
    description: 'Memiliki anak sebagai penerus generasi berikutnya.',
  },
  {
    id: 'lead_clean',
    category: 'kepemimpinan',
    title: 'Pejabat Berintegritas',
    description: 'Menjaga integritas ≥ 80 tanpa catatan OTT.',
  },
  {
    id: 'lead_popular',
    category: 'kepemimpinan',
    title: 'Dicintai Rakyat',
    description: 'Meraih tingkat kepuasan publik ≥ 80%.',
  },
  {
    id: 'special_dynasty',
    category: 'khusus',
    title: 'Lintas Generasi',
    description: 'Melanjutkan permainan hingga generasi ke-2 atau lebih.',
  },
  {
    id: 'special_promises',
    category: 'khusus',
    title: 'Menepati Janji',
    description: 'Berhasil menyelesaikan minimal 2 janji kampanye.',
  },
];

export function evaluateAchievementIds(state: GameState): string[] {
  const existing = new Set(state.worldMeta?.achievementsUnlocked ?? []);
  const net = computeNetWorthBreakdown(state);
  const completedPromises = (state.worldMeta?.campaignPromises ?? []).filter(
    (p) => p.status === 'selesai',
  ).length;

  const unlock = (id: string, cond: boolean) => {
    if (cond) existing.add(id);
  };

  unlock('edu_s1', Boolean(state.education.graduatedUniversity));
  unlock('edu_s2', Boolean(state.education.graduatedS2));
  unlock('edu_s3', Boolean(state.education.graduatedS3));
  unlock('career_biz', state.businesses.length >= 2);
  unlock(
    'career_pro',
    state.career.bureaucracyRankIndex >= 3 || (state.career.privateRankIndex ?? 0) >= 3,
  );
  unlock('pol_dprd', state.career.politicalLevel >= 3);
  unlock('pol_head', state.career.politicalLevel === 4 || state.career.politicalLevel >= 6);
  unlock('pol_dpr', state.career.politicalLevel >= 7);
  unlock('pol_minister', state.career.politicalLevel >= 8 || Boolean(state.career.ministerialTitle));
  unlock(
    'pol_president',
    state.career.politicalLevel === 9 || Boolean(state.career.formerPresident) || (state.career.presidentialTermsServed ?? 0) >= 1,
  );
  unlock('wealth_1m', net.netWorth >= 1000);
  unlock('wealth_investor', net.investmentValue >= 200);
  unlock('family_married', Boolean(state.family.spouse));
  unlock('family_heir', state.family.children.length > 0);
  unlock('lead_clean', state.stats.integritas >= 80 && state.ottCount === 0 && state.age >= 25);
  unlock('lead_popular', state.publicApproval >= 80 && state.career.politicalLevel >= 3);
  unlock('special_dynasty', state.generation >= 2);
  unlock('special_promises', completedPromises >= 2);

  return Array.from(existing);
}

export function isPromiseMetricMet(
  p: CampaignPromise,
  economy: number,
  approval: number,
  budget: BudgetAllocation,
  integrity: number,
  trust: number,
): boolean {
  switch (p.metric) {
    case 'economy':
      return economy >= p.targetValue;
    case 'approval':
      return approval >= p.targetValue;
    case 'education_budget':
      return budget.pendidikan >= p.targetValue;
    case 'health_budget':
      return budget.kesehatan >= p.targetValue;
    case 'infra_budget':
      return budget.infrastruktur >= p.targetValue;
    case 'bansos_budget':
      return budget.bansos >= p.targetValue;
    case 'integrity':
      return integrity >= p.targetValue;
    case 'trust':
      return trust >= p.targetValue;
    default:
      return false;
  }
}

export function getPromiseTemplates(state: GameState, targetLevel: number): CampaignPromise[] {
  const isCity = state.regencyName.trim().toLowerCase().startsWith('kota');
  const isDpd = state.worldMeta?.governance?.legislatureChamber === 'dpd_ri';
  const econTarget = Math.min(95, Math.max(25, state.modalEkonomi + 8));
  const approvalTarget = Math.min(90, Math.max(68, state.publicApproval + 8));
  const intTarget = Math.min(92, Math.max(65, state.stats.integritas + 6));

  const mk = (
    id: string,
    title: string,
    category: CampaignPromise['category'],
    description: string,
    metric: CampaignPromise['metric'],
    targetValue: number,
    startValue: number,
    budgetTag: string,
    requiredSteps = 2,
    programCost = 0,
  ): CampaignPromise => ({
    id,
    title,
    category,
    description,
    targetOfficeLevel: targetLevel,
    metric,
    targetValue,
    startValue,
    status: 'belum_dikerjakan',
    progress: 0,
    executedSteps: 0,
    requiredSteps,
    programCost,
    budgetTag,
  });

  if (targetLevel === 3) {
    return [
      mk(`pr_dprd_umkm_${targetLevel}`, 'Perda UMKM & Pasar Lokal', 'ekonomi', `Dorong ekonomi lokal hingga indeks ${econTarget}.`, 'economy', econTarget, state.modalEkonomi, 'Pokir DPRD', 2),
      mk(`pr_dprd_edu_${targetLevel}`, 'Insentif Guru & Sekolah Dasar', 'pendidikan', 'Kawal porsi anggaran pendidikan min. 24%.', 'education_budget', 24, state.budget.pendidikan, 'APBD Kab/Kota', 2),
      mk(`pr_dprd_kes_${targetLevel}`, 'Layanan Puskesmas & BPJS', 'kesehatan', 'Kawal porsi anggaran kesehatan min. 20%.', 'health_budget', 20, state.budget.kesehatan, 'APBD Kab/Kota', 2),
      mk(`pr_dprd_infra_${targetLevel}`, 'Perbaikan Jalan & Drainase Dapil', 'infrastruktur', 'Kawal porsi infrastruktur min. 26%.', 'infra_budget', 26, state.budget.infrastruktur, 'Pokir DPRD', 2),
      mk(`pr_dprd_clean_${targetLevel}`, 'Pengawasan APBD Transparan', 'integritas', `Jaga integritas pribadi min. ${intTarget}.`, 'integrity', intTarget, state.stats.integritas, 'Fungsi Pengawasan', 2),
      mk(`pr_dprd_warga_${targetLevel}`, 'Reses & Aspirasi Konstituen', 'kesejahteraan', `Raih kepuasan publik min. ${approvalTarget}%.`, 'approval', approvalTarget, state.publicApproval, 'Reses Dapil', 2),
    ];
  }

  if (targetLevel === 4) {
    const scope = isCity ? 'Kota' : 'Kab.';
    return [
      mk(
        `pr_kd_infra_${targetLevel}`,
        isCity ? 'Drainase Anti-Banjir & Bus Kota' : 'Jalan Poros & Irigasi Desa',
        'infrastruktur',
        `Alokasi infrastruktur ${scope} min. 28%.`,
        'infra_budget',
        28,
        state.budget.infrastruktur,
        `APBD ${scope}`,
        2,
      ),
      mk(`pr_kd_edu_${targetLevel}`, 'SD/SMP Gratis & Seragam', 'pendidikan', `Alokasi pendidikan ${scope} min. 25%.`, 'education_budget', 25, state.budget.pendidikan, 'Dana Pendidikan', 2),
      mk(`pr_kd_kes_${targetLevel}`, isCity ? 'TPST Modern & Air Bersih PDAM' : 'Puskesmas & Air Bersih Desa', 'kesehatan', `Alokasi kesehatan ${scope} min. 22%.`, 'health_budget', 22, state.budget.kesehatan, `APBD ${scope}`, 2),
      mk(`pr_kd_econ_${targetLevel}`, isCity ? 'Revitalisasi Pasar & RTH Kota' : 'Pasar Tani & UMKM Daerah', 'ekonomi', `Indeks ekonomi naik ke min. ${econTarget}.`, 'economy', econTarget, state.modalEkonomi, `APBD ${scope}`, 2),
      mk(`pr_kd_clean_${targetLevel}`, 'Layanan KTP Cepat & Anti-Pungli', 'integritas', `Integritas pemerintahan min. ${intTarget}.`, 'integrity', intTarget, state.stats.integritas, 'Reformasi Birokrasi', 2),
      mk(`pr_kd_bansos_${targetLevel}`, 'Bansos Lansia & Warga Rentan', 'kesejahteraan', `Kepuasan publik min. ${approvalTarget}%.`, 'approval', approvalTarget, state.publicApproval, 'Belanja Bansos', 2),
    ];
  }

  if (targetLevel === 5 || targetLevel === 6) {
    const isExec = targetLevel === 6;
    const tag = isExec ? 'APBD Prov.' : 'DPRD Prov.';
    return [
      mk(`pr_pr_infra_${targetLevel}`, 'Trans-Provinsi & Jalan Antar-Kota', 'infrastruktur', 'Alokasi infrastruktur provinsi min. 28%.', 'infra_budget', 28, state.budget.infrastruktur, tag, 2),
      mk(`pr_pr_edu_${targetLevel}`, 'SMA/SMK Gratis & Beasiswa', 'pendidikan', 'Alokasi pendidikan provinsi min. 25%.', 'education_budget', 25, state.budget.pendidikan, tag, 2),
      mk(`pr_pr_kes_${targetLevel}`, 'RS Rujukan Regional Provinsi', 'kesehatan', 'Alokasi kesehatan provinsi min. 22%.', 'health_budget', 22, state.budget.kesehatan, tag, 2),
      mk(`pr_pr_econ_${targetLevel}`, 'Kawasan Industri & Harga Panen', 'ekonomi', `Indeks ekonomi provinsi min. ${econTarget}.`, 'economy', econTarget, state.modalEkonomi, tag, 2),
      mk(`pr_pr_clean_${targetLevel}`, 'Digitalisasi Layanan & Anti-Pungli', 'integritas', `Jaga integritas min. ${intTarget}.`, 'integrity', intTarget, state.stats.integritas, 'Tata Kelola', 2),
      mk(`pr_pr_bansos_${targetLevel}`, 'Operasi Pasar & Jaring Sosial', 'kesejahteraan', `Kepuasan publik min. ${approvalTarget}%.`, 'approval', approvalTarget, state.publicApproval, tag, 2),
    ];
  }

  if (targetLevel === 7) {
    return [
      mk(
        `pr_nas_leg_${targetLevel}`,
        isDpd ? 'Perjuangkan Kenaikan DAK/DBH' : 'UU Perlindungan Publik & UMKM',
        'ekonomi',
        `Dorong indeks ekonomi nasional min. ${econTarget}.`,
        'economy',
        econTarget,
        state.modalEkonomi,
        isDpd ? 'Komite IV DPD' : 'Legislasi DPR',
        2,
      ),
      mk(`pr_nas_edu_${targetLevel}`, isDpd ? 'Pemerataan Guru Provinsi' : 'Kawal Anggaran Pendidikan 25%', 'pendidikan', 'Prioritas anggaran pendidikan min. 25%.', 'education_budget', 25, state.budget.pendidikan, 'APBN Pendidikan', 2),
      mk(`pr_nas_kes_${targetLevel}`, isDpd ? 'Akses Nakes Daerah 3T' : 'Pengawasan BPJS & Kesehatan', 'kesehatan', 'Prioritas anggaran kesehatan min. 22%.', 'health_budget', 22, state.budget.kesehatan, 'APBN Kes.', 2),
      mk(`pr_nas_infra_${targetLevel}`, isDpd ? 'Dana Desa & Perbatasan' : 'Kawal Proyek Jalan Dapil', 'infrastruktur', 'Prioritas infrastruktur min. 28%.', 'infra_budget', 28, state.budget.infrastruktur, 'APBN Infra.', 2),
      mk(`pr_nas_clean_${targetLevel}`, 'Audit APBN & Parlemen Bersih', 'integritas', `Jaga integritas min. ${intTarget}.`, 'integrity', intTarget, state.stats.integritas, 'Pengawasan', 2),
      mk(`pr_nas_warga_${targetLevel}`, 'Reses & Aspirasi Konstituen', 'kesejahteraan', `Raih kepuasan publik min. ${approvalTarget}%.`, 'approval', approvalTarget, state.publicApproval, 'Aspirasi Dapil', 2),
    ];
  }

  return [
    mk(`pr_pres_food_${targetLevel}`, 'Swasembada Pangan & Hilirisasi', 'ekonomi', `Tingkatkan indeks ekonomi ke min. ${econTarget}.`, 'economy', econTarget, state.modalEkonomi, 'APBN / PSN', 2),
    mk(`pr_pres_edu_${targetLevel}`, 'Wajib Belajar & Beasiswa 3T', 'pendidikan', 'Alokasikan anggaran pendidikan min. 25%.', 'education_budget', 25, state.budget.pendidikan, 'APBN Pendidikan', 2),
    mk(`pr_pres_kes_${targetLevel}`, 'RS Merata & Kesehatan Semesta', 'kesehatan', 'Alokasikan anggaran kesehatan min. 22%.', 'health_budget', 22, state.budget.kesehatan, 'APBN Kes.', 2),
    mk(`pr_pres_infra_${targetLevel}`, 'Tol Trans & Pelabuhan Hub PSN', 'infrastruktur', 'Alokasikan anggaran infrastruktur min. 28%.', 'infra_budget', 28, state.budget.infrastruktur, 'APBN / KPBU', 2),
    mk(`pr_pres_clean_${targetLevel}`, 'Sapu Bersih Korupsi Nasional', 'integritas', `Jaga integritas pribadi min. ${intTarget}.`, 'integrity', intTarget, state.stats.integritas, 'Instruksi Presiden', 2),
    mk(`pr_pres_bansos_${targetLevel}`, 'Makan Bergizi & Bansos Nasional', 'kesejahteraan', `Raih kepuasan publik min. ${approvalTarget}%.`, 'approval', approvalTarget, state.publicApproval, 'APBN Bansos', 2),
  ];
}

export function computeCareerEnding(state: GameState): CareerEndingResult {
  const net = computeNetWorthBreakdown(state);
  const achCount = state.worldMeta?.achievementsUnlocked?.length ?? 0;
  const lvl = state.career.politicalLevel;
  const isFormerPres = Boolean(state.career.formerPresident) || (state.career.presidentialTermsServed ?? 0) >= 1;
  const brokenPromises = (state.worldMeta?.campaignPromises ?? []).filter((p) => p.status === 'gagal').length;
  const keptPromises = (state.worldMeta?.campaignPromises ?? []).filter((p) => p.status === 'selesai').length;
  const hasFamily = Boolean(state.family.spouse) && state.family.children.length > 0;

  if (state.status === 'imprisoned' || state.ottCount >= 2) {
    return {
      id: 'tercoreng_hukum',
      title: 'Karier Terhenti di Meja Hukum',
      subtitle: 'Catatan OTT membayangi warisan politik',
      summary: `Dengan ${state.ottCount} perkara hukum dan integritas akhir ${state.stats.integritas}, perjalanan ini menjadi pengingat keras pentingnya akuntabilitas publik meski kekayaan mencapai Rp ${net.netWorth} jt.`,
      tone: 'rose',
    };
  }

  if ((lvl === 9 || isFormerPres) && state.stats.integritas >= 70 && state.ottCount === 0 && keptPromises >= brokenPromises) {
    return {
      id: 'negarawan_agung',
      title: 'Negarawan Agung Republik',
      subtitle: 'Pemimpin puncak yang bersih dan dikenang sepanjang masa',
      summary: `Menjabat sebagai Presiden RI dengan integritas ${state.stats.integritas}, ${state.electionWins} kemenangan pemilu, ${keptPromises} janji terpenuhi, serta ${achCount} pencapaian menjadikan nama Dinasti ${state.dynastyName} dihormati lintas generasi.`,
      tone: 'gold',
    };
  }

  if ((lvl === 9 || isFormerPres) && (state.stats.integritas < 70 || brokenPromises > keptPromises)) {
    return {
      id: 'pemimpin_kontroversial',
      title: 'Pemimpin Nasional Penuh Dinamika',
      subtitle: 'Berhasil mencapai puncak, meninggalkan perdebatan sejarah',
      summary: `Berhasil menduduki kursi tertinggi negara (${state.electionWins} kemenangan pemilu), namun kombinasi integritas (${state.stats.integritas}) dan ${brokenPromises} janji yang belum tuntas membuat penilaian publik terbelah.`,
      tone: 'amber',
    };
  }

  if (lvl >= 4 && lvl <= 8 && state.stats.integritas >= 65 && state.publicApproval >= 60) {
    return {
      id: 'pelayan_rakyat',
      title: 'Tokoh Pengabdian Teladan',
      subtitle: 'Membawa dampak nyata bagi masyarakat dan institusi',
      summary: `Berkiprah hingga jenjang ${state.career.ministerialTitle || state.career.politicalTitle} dengan kepuasan publik ${state.publicApproval}%, integritas ${state.stats.integritas}, dan ${achCount} pencapaian.`,
      tone: 'emerald',
    };
  }

  if (net.netWorth >= 1000 && state.businesses.length + state.properties.length >= 2) {
    return {
      id: 'konglomerat_mandiri',
      title: 'Taipan & Pilar Ekonomi',
      subtitle: 'Membangun fondasi kekayaan kuat bagi keluarga',
      summary: `Menutup perjalanan dengan kekayaan bersih Rp ${net.netWorth} jt (termasuk investasi Rp ${net.investmentValue} jt), ${state.businesses.length} unit usaha, dan ${achCount} pencapaian.`,
      tone: 'gold',
    };
  }

  if (hasFamily && state.stats.integritas >= 60) {
    return {
      id: 'pilar_keluarga',
      title: 'Pilar Keluarga Nusantara',
      subtitle: 'Warisan terbesar berada di rumah dan generasi penerus',
      summary: `Hidup penuh keseimbangan bersama pasangan dan ${state.family.children.length} anak, meninggalkan integritas ${state.stats.integritas} serta kekayaan bersih Rp ${net.netWorth} jt.`,
      tone: 'blue',
    };
  }

  return {
    id: 'warga_berpengalaman',
    title: 'Perjalanan Warga Negara',
    subtitle: 'Setiap pilihan membentuk cerita unik',
    summary: `Menutup kisah pada usia ${state.age} tahun di ${state.provinceName} dengan ${state.electionWins} kemenangan pemilu, kekayaan bersih Rp ${net.netWorth} jt, dan ${achCount} pencapaian.`,
    tone: 'blue',
  };
}

export interface CareerLadderStep {
  level: number;
  shortLabel: string;
  title: string;
  requirement: string;
  isAlternative?: boolean;
}

export const POLITICAL_CAREER_LADDER_STEPS: CareerLadderStep[] = [
  { level: 1, shortLabel: 'Kader', title: 'Kader Partai', requirement: 'Usia 17+, Jaringan + Karisma ≥ 40' },
  { level: 2, shortLabel: 'DPC', title: 'Pengurus DPC / Ranting', requirement: 'Loyalitas partai & aktivitas rutin' },
  { level: 3, shortLabel: 'DPRD', title: 'Anggota DPRD', requirement: 'Usia 21+, Rekomendasi & menang Pileg' },
  { level: 4, shortLabel: 'Kepala Daerah', title: 'Bupati / Wali Kota / Gub', requirement: 'Usia 25+ (30+ Gub), menang Pilkada', isAlternative: true },
  { level: 7, shortLabel: 'DPR', title: 'Anggota DPR RI', requirement: 'Usia 21+, Rekomendasi & menang Pileg DPR RI' },
  { level: 8, shortLabel: 'Menteri', title: 'Menteri Kabinet', requirement: 'Penunjukan Presiden / reputasi nasional', isAlternative: true },
  { level: 9, shortLabel: 'Presiden', title: 'Presiden RI', requirement: 'Usia 40+ (atau mantan Kepala Daerah), menang Pilpres (maks. 2 periode)' },
];

export interface NextPoliticalStepInfo {
  targetLevel: number;
  targetTitle: string;
  metRequirements: string[];
  unmetRequirements: string[];
  estimatedCost: number;
  riskSummary: string;
  eligible: boolean;
}

export function getNextPoliticalStep(state: GameState): NextPoliticalStepInfo {
  const lvl = state.career.politicalLevel;
  const met: string[] = [];
  const unmet: string[] = [];

  if (lvl === 0) {
    if (state.age >= 17) met.push('Usia minimal 17 tahun');
    else unmet.push(`Usia minimal 17 tahun (sekarang ${state.age})`);
    const sum = state.stats.jaringan + state.stats.karisma;
    if (sum >= 40) met.push(`Jaringan + Karisma ≥ 40 (${sum})`);
    else unmet.push(`Jaringan + Karisma minimal 40 (sekarang ${sum})`);
    return {
      targetLevel: 1,
      targetTitle: 'Kader Partai',
      metRequirements: met,
      unmetRequirements: unmet,
      estimatedCost: 0,
      riskSummary: 'Rendah — mulai membangun basis dukungan & loyalitas partai.',
      eligible: unmet.length === 0,
    };
  }

  const nextLvl =
    lvl === 1 ? 2 : lvl === 2 ? 3 : lvl === 3 ? 4 : lvl === 4 ? 6 : lvl === 5 ? 7 : lvl === 6 ? 9 : lvl === 7 ? 8 : lvl === 8 ? 9 : 9;
  const ladder = POLITICAL_LADDER[nextLvl];

  if (lvl === 9) {
    const terms = state.career.presidentialTermsServed ?? 1;
    return {
      targetLevel: 9,
      targetTitle: terms >= 2 ? 'Purna Tugas Presiden (2 Periode)' : 'Masa Jabatan Presiden RI',
      metRequirements: ['Telah mencapai puncak karier politik nasional'],
      unmetRequirements: terms >= 2 ? ['Batas konstitusional 2 periode tercapai'] : [],
      estimatedCost: 0,
      riskSummary: 'Fokus menepati janji kampanye, menjaga stabilitas, & menyiapkan kabinet.',
      eligible: false,
    };
  }

  const minAge = nextLvl === 9 ? 40 : nextLvl === 6 ? 30 : nextLvl === 4 ? 25 : nextLvl >= 3 ? 21 : 17;
  const hasRegionalExp = lvl === 4 || lvl === 6;
  if (state.age >= minAge || (nextLvl === 9 && hasRegionalExp)) met.push(`Syarat usia terpenuhi (${state.age} thn)`);
  else unmet.push(`Usia minimal ${minAge} tahun (sekarang ${state.age})`);

  if (state.career.partyId) met.push('Tergabung dalam partai politik');
  else unmet.push('Belum bergabung partai politik');

  if (state.career.mustResignToRun || (state.career.bureaucracyTrack !== null && !state.career.resignedFromRestrictedRole)) {
    unmet.push('Wajib mundur dari ASN/TNI/Polri/BUMN terlebih dahulu');
  } else if (nextLvl >= 3) {
    met.push('Status sipil siap mencalonkan diri');
  }

  if (nextLvl >= 3 && nextLvl !== 8) {
    if (state.career.recommendedForOfficeLevel === nextLvl) {
      met.push('Rekomendasi partai sudah dikantongi');
    } else {
      unmet.push('Perlu rekomendasi partai (atau jalur Independen untuk Pilkada)');
    }
  }

  if (nextLvl === 9 && (state.career.presidentialTermsServed ?? 0) >= 2) {
    unmet.push('Sudah menjabat maksimal 2 periode Presiden');
  }

  const estCost = nextLvl === 9 ? 250 : nextLvl === 7 ? 120 : nextLvl >= 4 ? 80 : nextLvl === 3 ? 40 : 10;
  if (state.cash >= estCost) met.push(`Estimasi dana tersedia (Rp ${estCost} jt)`);
  else unmet.push(`Disarankan kas minimal Rp ${estCost} jt (sekarang Rp ${state.cash} jt)`);

  return {
    targetLevel: nextLvl,
    targetTitle: ladder?.titleId ?? 'Jabatan Berikutnya',
    metRequirements: met,
    unmetRequirements: unmet,
    estimatedCost: estCost,
    riskSummary:
      nextLvl >= 9
        ? 'Tinggi — butuh koalisi, pasangan cawapres, & dana kampanye besar.'
        : nextLvl >= 4
          ? 'Sedang — penalti popularitas jika kalah & sorotan risiko KPK bila pakai dana gelap.'
          : 'Rendah–Sedang — langkah strategis membangun reputasi elektoral.',
    eligible: unmet.length === 0,
  };
}
