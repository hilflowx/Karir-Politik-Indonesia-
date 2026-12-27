import { CareerSubTab, PoliticsSubTab, WealthSubTab } from '../components/tabs/economyPoliticsTypes';
import { GameTab, GameState } from '../types/game';
import { BUREAUCRACY_TRACKS, SCHOOL_OPTIONS } from '../data/catalog';
import {
  ensureWorldMeta,
  getParentTuitionSupport,
  getSchoolFundingInfo,
  getWealthSummary,
} from './gameEngine';
import { formatRp } from './format';

export type GoalStatus = 'warning' | 'ready' | 'pending';

export interface YearlyGoal {
  id: string;
  title: string;
  detail: string;
  status: GoalStatus;
  ctaLabel: string;
  targetTab: GameTab;
  careerSub?: CareerSubTab;
  politicsSub?: PoliticsSubTab;
  wealthSub?: WealthSubTab;
  priority: number;
}

export function getYearlyGoals(state: GameState): YearlyGoal[] {
  if (state.status !== 'active') return [];
  const goals: YearlyGoal[] = [];
  const meta = ensureWorldMeta(state);
  const edu = state.education;
  const career = state.career;
  const wealth = getWealthSummary(state);
  const isMinor = state.age < 18;
  const locked = edu.lockedSchools ?? {};

  // 1. Immediate financial/health/academic alerts
  if (state.cash < 0) {
    goals.push({
      id: 'cash_negative',
      title: 'Pulihkan Kas Negatif',
      detail: `Kas ${formatRp(state.cash)} · kurangi beban atau jual aset.`,
      status: 'warning',
      ctaLabel: 'Atur Harta',
      targetTab: 'wealth',
      wealthSub: 'arus_kas',
      priority: 100,
    });
  }

  if (edu.tuitionUnpaid && (edu.currentLevel === 'Universitas' || edu.currentLevel === 'S2' || edu.currentLevel === 'S3')) {
    goals.push({
      id: 'tuition_unpaid',
      title: 'Atasi Cuti Akademik',
      detail: 'UKT belum terbayar · tingkatkan kas/gaji lalu +1 THN.',
      status: 'warning',
      ctaLabel: 'Cek Arus Kas',
      targetTab: 'wealth',
      wealthSub: 'arus_kas',
      priority: 98,
    });
  }

  if (state.stats.kesehatan < 40) {
    goals.push({
      id: 'low_health',
      title: 'Jaga Kesehatan',
      detail: `Sehat ${state.stats.kesehatan}/100 · cek medis atau istirahat.`,
      status: 'warning',
      ctaLabel: 'Aktivitas',
      targetTab: 'stage',
      priority: 95,
    });
  }

  // 2. Education selection / milestones
  const lvl = edu.currentLevel;
  if (lvl === 'PAUD' || lvl === 'SD' || lvl === 'SMP' || lvl === 'SMA' || lvl === 'Universitas') {
    const hasSchool = Boolean(edu.currentSchoolId || locked[lvl]);
    if (!hasSchool) {
      const canParent = lvl === 'Universitas' && getParentTuitionSupport(state).maxAnnualSupport > 0;
      const affordable = SCHOOL_OPTIONS.filter((s) => s.level === lvl).some((s) => {
        if (edu.grade < s.minGrade) return false;
        if (lvl !== 'Universitas') return true;
        return getSchoolFundingInfo(state, s, canParent).studentAnnualCost <= state.cash;
      });
      goals.push({
        id: 'pick_school',
        title: lvl === 'Universitas' ? 'Pilih Kampus atau Tunda S1' : `Pilih Sekolah ${lvl === 'PAUD' ? 'PAUD/TK' : lvl}`,
        detail: affordable
          ? 'Tentukan sekolah jenjang aktif sebelum lanjut tahun.'
          : 'Kas belum cukup · tunda S1 atau kumpulkan biaya dulu.',
        status: affordable ? 'ready' : 'warning',
        ctaLabel: 'Pendidikan',
        targetTab: 'education',
        careerSub: 'pendidikan',
        priority: 92,
      });
    }
  }

  // 3. Childhood guidance (age 0–17)
  if (isMinor) {
    const left = meta.childhood.activitiesLeft;
    if (left > 0) {
      goals.push({
        id: 'child_activities',
        title: 'Manfaatkan Aktivitas Anak',
        detail: `Sisa ${left}/5 aktivitas · nilai saat ini ${edu.grade}.`,
        status: 'pending',
        ctaLabel: 'Panggung',
        targetTab: 'stage',
        priority: 72,
      });
    }
    if (edu.grade < 65 && state.age >= 6) {
      goals.push({
        id: 'child_grade',
        title: 'Tingkatkan Nilai Akademik',
        detail: `Nilai ${edu.grade}/100 · target ≥80 untuk beasiswa S1.`,
        status: 'warning',
        ctaLabel: 'Pendidikan',
        targetTab: 'education',
        careerSub: 'pendidikan',
        priority: 78,
      });
    }
  }

  // 4. Higher education active progress
  if (!isMinor && (lvl === 'Universitas' || lvl === 'S2' || lvl === 'S3')) {
    const enrolled = Boolean(edu.currentSchoolId || locked[lvl]);
    if (enrolled) {
      const maxY = lvl === 'Universitas' ? 4 : lvl === 'S2' ? 2 : 3;
      if (lvl === 'Universitas' && !edu.majorId) {
        goals.push({
          id: 'pick_major',
          title: 'Tetapkan Jurusan Kuliah',
          detail: 'Jurusan menentukan bonus stat & gelar S1.',
          status: 'ready',
          ctaLabel: 'Pilih Jurusan',
          targetTab: 'education',
          careerSub: 'pendidikan',
          priority: 86,
        });
      }
      if (edu.yearsInLevel + 1 >= maxY) {
        goals.push({
          id: 'graduating_soon',
          title: `Siap Lulus ${lvl === 'Universitas' ? 'S1' : lvl}`,
          detail: `Tahun ke-${maxY}/${maxY} · lanjut +1 THN untuk wisuda.`,
          status: 'ready',
          ctaLabel: 'Pendidikan',
          targetTab: 'education',
          careerSub: 'pendidikan',
          priority: 84,
        });
      } else if (wealth.tuition > 0 && state.cash < wealth.tuition && wealth.annualIncome < wealth.annualExpenses) {
        goals.push({
          id: 'save_tuition',
          title: 'Siapkan Biaya Kuliah',
          detail: `UKT ${formatRp(wealth.tuition)}/thn · kas ${formatRp(state.cash)}.`,
          status: 'warning',
          ctaLabel: 'Kerja Sampingan',
          targetTab: 'career',
          careerSub: 'pekerjaan',
          priority: 82,
        });
      }
    }
  }

  // 5. Election / Politics goals
  if (!isMinor && state.activeElection) {
    goals.push({
      id: 'active_election',
      title: 'Tuntaskan Pemilu Aktif',
      detail: `Koalisi ${state.activeElection.coalition.length} partai · lanjutkan kampanye.`,
      status: 'ready',
      ctaLabel: 'Pencalonan',
      targetTab: 'politics',
      politicsSub: 'pencalonan',
      priority: 94,
    });
  } else if (!isMinor && career.partyId && !career.partyActionThisYear) {
    goals.push({
      id: 'party_action',
      title: 'Aktivitas Partai Tahunan',
      detail: `Loyalitas ${career.partyLoyalty}/100 · jatah tahun ini belum dipakai.`,
      status: 'pending',
      ctaLabel: 'Politik',
      targetTab: 'politics',
      politicsSub: 'peta_partai',
      priority: 66,
    });
  }

  // 6. Career & Work goals
  const isInCollege = Boolean((lvl === 'Universitas' || lvl === 'S2' || lvl === 'S3') && (edu.currentSchoolId || locked[lvl]));
  if (!isMinor && career.workPath === 'none' && !career.bureaucracyTrack && state.businesses.length === 0 && !isInCollege) {
    goals.push({
      id: 'start_career',
      title: 'Mulai Karier atau Daftar Hankam',
      detail: 'Pilih kerja swasta, ASN, usaha, atau jalur TNI/Polri.',
      status: 'ready',
      ctaLabel: 'Karier',
      targetTab: 'career',
      careerSub: 'pekerjaan',
      priority: 88,
    });
  } else if (!isMinor && (career.workJobId || career.bureaucracyTrack)) {
    const perf = career.jobPerformance ?? 50;
    const stress = career.workStress ?? 0;
    if (stress >= 68) {
      goals.push({
        id: 'work_stress',
        title: 'Turunkan Stres Kerja',
        detail: `Stres ${stress}/100 · rawan menurunkan kepuasan & sehat.`,
        status: 'warning',
        ctaLabel: 'Keluarga',
        targetTab: 'family',
        priority: 74,
      });
    } else if (perf < 55) {
      const bt = career.bureaucracyTrack;
      const trackSub: CareerSubTab = bt ? BUREAUCRACY_TRACKS[bt]?.group ?? 'asn' : 'pekerjaan';
      goals.push({
        id: 'boost_kpi',
        title: 'Tingkatkan Kinerja (KPI)',
        detail: `KPI ${perf}/100 · selesaikan tugas untuk promosi.`,
        status: 'pending',
        ctaLabel: 'Karier',
        targetTab: 'career',
        careerSub: trackSub,
        priority: 68,
      });
    }
  }

  // 7. Adult cashflow & late-life dynasty guidance
  if (!isMinor && state.cash >= 0 && wealth.annualExpenses > wealth.annualIncome && state.age < 58 && !isInCollege) {
    const deficit = wealth.annualExpenses - wealth.annualIncome;
    goals.push({
      id: 'cash_deficit',
      title: 'Tutup Defisit Tahunan',
      detail: `Defisit ${formatRp(deficit)}/thn · tambah pemasukan atau tekan biaya.`,
      status: 'warning',
      ctaLabel: 'Arus Kas',
      targetTab: 'wealth',
      wealthSub: 'arus_kas',
      priority: 76,
    });
  }

  if (state.age >= 58) {
    goals.push({
      id: 'legacy_prep',
      title: 'Siapkan Estafet Dinasti',
      detail:
        state.family.children.length > 0
          ? `${state.family.children.length} anak siap mewarisi · jaga kesehatan & kas.`
          : 'Jaga kesehatan & pertimbangkan waktu pensiun terbaik.',
      status: 'pending',
      ctaLabel: 'Keluarga',
      targetTab: 'family',
      priority: 70,
    });
  } else if (!isMinor && !state.family.spouse && state.age >= 24 && state.age <= 40) {
    goals.push({
      id: 'family_plan',
      title: 'Bangun Keluarga & Penerus',
      detail: 'Pasangan dan anak memperkuat dukungan & pewaris dinasti.',
      status: 'pending',
      ctaLabel: 'Keluarga',
      targetTab: 'family',
      priority: 45,
    });
  }

  // 8. Deferred university reminder (when working / Hankam without S1)
  if (!isMinor && lvl === 'selesai' && !edu.graduatedUniversity && !locked.Universitas && state.age <= 30) {
    goals.push({
      id: 'reopen_s1',
      title: 'Pertimbangkan Kuliah S1',
      detail: 'Gelar S1 membuka jabatan tinggi, ASN gol. III, & S2.',
      status: 'pending',
      ctaLabel: 'Pendidikan',
      targetTab: 'education',
      careerSub: 'pendidikan',
      priority: 50,
    });
  }

  return goals
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 3);
}
