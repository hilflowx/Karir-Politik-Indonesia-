import type { BusinessLegalForm, BusinessTier } from '../types/game';

export interface PrivateDutyItem {
  id: string;
  label: string;
  cost: number; // Rp juta
  perfDelta: number;
  satDelta: number;
  stressDelta: number;
  loyaltyDelta: number;
  healthDelta?: number;
  smartDelta?: number;
  netDelta?: number;
  cashBonusRatio?: number; // fraction of annual salary as lembur/bonus
  shortTag: string;
}

export interface PrivateRankConfig {
  index: number;
  titlePrefix: string;
  label: string;
  salaryMult: number;
  minYears: number;
  minPerf: number;
  minSmart: number;
  minNet: number;
}

export const PRIVATE_CAREER_RANKS: PrivateRankConfig[] = [
  {
    index: 0,
    titlePrefix: '',
    label: 'Staf / Junior',
    salaryMult: 1,
    minYears: 0,
    minPerf: 0,
    minSmart: 0,
    minNet: 0,
  },
  {
    index: 1,
    titlePrefix: 'Senior ',
    label: 'Senior / Specialist',
    salaryMult: 1.35,
    minYears: 2,
    minPerf: 68,
    minSmart: 35,
    minNet: 15,
  },
  {
    index: 2,
    titlePrefix: 'Manager ',
    label: 'Manager / Lead',
    salaryMult: 1.85,
    minYears: 4,
    minPerf: 75,
    minSmart: 48,
    minNet: 32,
  },
  {
    index: 3,
    titlePrefix: 'Direktur ',
    label: 'VP / Direktur',
    salaryMult: 2.6,
    minYears: 7,
    minPerf: 82,
    minSmart: 60,
    minNet: 50,
  },
];

export const PRIVATE_DUTIES: PrivateDutyItem[] = [
  {
    id: 'kejar_target',
    label: 'Kejar Target Proyek',
    cost: 0,
    perfDelta: 5,
    satDelta: -2,
    stressDelta: 8,
    loyaltyDelta: 2,
    shortTag: 'KPI +5 · Stres +8',
  },
  {
    id: 'lembur_produktif',
    label: 'Lembur Produktif',
    cost: 0,
    perfDelta: 3,
    satDelta: -3,
    stressDelta: 10,
    loyaltyDelta: 2,
    healthDelta: -2,
    cashBonusRatio: 0.06,
    shortTag: 'Upah Lembur · KPI +3 · Stres +10',
  },
  {
    id: 'sertifikasi',
    label: 'Sertifikasi & Upskill',
    cost: 3,
    perfDelta: 4,
    satDelta: 2,
    stressDelta: 3,
    loyaltyDelta: 1,
    smartDelta: 2,
    netDelta: 1,
    shortTag: 'Biaya 3 jt · KPI +4 · Cerdas +2',
  },
  {
    id: 'networking_kantor',
    label: 'Lobi & Kolaborasi Tim',
    cost: 1,
    perfDelta: 2,
    satDelta: 3,
    stressDelta: 2,
    loyaltyDelta: 3,
    netDelta: 2,
    shortTag: 'Jaringan +2 · Loyal +3',
  },
];

export const PRIVATE_LEAVE_DUTY: PrivateDutyItem = {
  id: 'cuti_tahunan',
  label: 'Ambil Cuti Tahunan',
  cost: 0,
  perfDelta: -1,
  satDelta: 7,
  stressDelta: -14,
  loyaltyDelta: 0,
  healthDelta: 2,
  shortTag: 'UU: 12 hari/thn · Stres -14',
};

export function getPrivateRankLabel(idx: number): string {
  return PRIVATE_CAREER_RANKS[Math.max(0, Math.min(PRIVATE_CAREER_RANKS.length - 1, idx))].label;
}

export function getPrivateKpiPredicate(perf: number): { label: string; colorClass: string } {
  if (perf >= 85) return { label: 'Istimewa', colorClass: 'text-[#2F7536] dark:text-[#7BE082]' };
  if (perf >= 70) return { label: 'Baik', colorClass: 'text-[#2E5A88] dark:text-[#8EC5F0]' };
  if (perf >= 50) return { label: 'Cukup', colorClass: 'text-[#A66A08] dark:text-[#FFD06B]' };
  return { label: 'Perlu Evaluasi', colorClass: 'text-[#B83224] dark:text-[#FF8A7A]' };
}

export interface BusinessTenderItem {
  id: string;
  label: string;
  minLegal: BusinessLegalForm;
  minTier?: BusinessTier[];
  reqCompliance: number;
  fee: number; // biaya jaminan / proposal (Rp juta)
  rewardMin: number;
  rewardMax: number;
  winBasePct: number;
  auditRiskDelta: number;
  shortNote: string;
}

export const BUSINESS_TENDERS: BusinessTenderItem[] = [
  {
    id: 'pengadaan_umkm',
    label: 'Pengadaan Lokal UMKM',
    minLegal: 'umkm',
    reqCompliance: 50,
    fee: 2,
    rewardMin: 12,
    rewardMax: 28,
    winBasePct: 62,
    auditRiskDelta: 0,
    shortNote: 'Paket pengadaan barang/jasa lokal skala kecil.',
  },
  {
    id: 'tender_swasta',
    label: 'Kontrak Vendor Swasta',
    minLegal: 'pt_perorangan',
    reqCompliance: 60,
    fee: 8,
    rewardMin: 35,
    rewardMax: 85,
    winBasePct: 52,
    auditRiskDelta: 1,
    shortNote: 'Butuh NIB OSS / PT Perorangan atau lebih tinggi.',
  },
  {
    id: 'tender_lpse',
    label: 'Tender LPSE / e-Katalog',
    minLegal: 'cv',
    reqCompliance: 72,
    fee: 18,
    rewardMin: 90,
    rewardMax: 240,
    winBasePct: 44,
    auditRiskDelta: 4,
    shortNote: 'Pengadaan pemerintah; diawasi audit BPK & pajak.',
  },
  {
    id: 'proyek_strategis',
    label: 'Proyek Nasional (PT)',
    minLegal: 'pt',
    reqCompliance: 80,
    fee: 45,
    rewardMin: 240,
    rewardMax: 620,
    winBasePct: 36,
    auditRiskDelta: 7,
    shortNote: 'Wajib PT resmi; margin tinggi dengan pengawasan ketat.',
  },
];

export const LEGAL_FORM_ORDER: BusinessLegalForm[] = [
  'umkm',
  'pt_perorangan',
  'cv',
  'pt',
  'holding',
];

export interface BusinessTaxSummary {
  regimeLabel: string;
  rateLabel: string;
  estimatedTax: number; // Rp juta/thn
  netProfitAfterTax: number;
  note: string;
}

/**
 * Simplified Indonesian business tax reference:
 * - PP 55/2022: PPh Final UMKM 0,5% (omzet <= Rp 4,8 M/thn, estimasi omzet ~3x laba)
 * - UU HPP: PPh Badan 22% (diskon 50% -> 11% untuk bagian kecil)
 */
export function getBusinessTaxSummary(
  annualProfit: number,
  legalForm: BusinessLegalForm,
): BusinessTaxSummary {
  const estRevenue = annualProfit * 3;
  if (
    (legalForm === 'umkm' || legalForm === 'pt_perorangan') &&
    estRevenue <= 4800
  ) {
    const tax = Math.max(0, Math.round(estRevenue * 0.005 * 10) / 10);
    return {
      regimeLabel: 'PPh Final UMKM (PP 55/2022)',
      rateLabel: '0,5% omzet',
      estimatedTax: tax,
      netProfitAfterTax: Math.max(0, Math.round((annualProfit - tax) * 10) / 10),
      note: 'Tarif khusus UMKM selama omzet ≤ Rp 4,8 M/thn.',
    };
  }
  const effectiveRate = legalForm === 'holding' ? 0.22 : 0.11;
  const tax = Math.max(0, Math.round(annualProfit * effectiveRate));
  return {
    regimeLabel: legalForm === 'holding' ? 'PPh Badan Grup' : 'PPh Badan (UU HPP)',
    rateLabel: legalForm === 'holding' ? '22% laba' : '11% fasilitas',
    estimatedTax: tax,
    netProfitAfterTax: Math.max(0, annualProfit - tax),
    note:
      legalForm === 'holding'
        ? 'Tarif badan penuh untuk struktur holding.'
        : 'Fasilitas diskon 50% tarif badan bagi omzet menengah.',
  };
}
