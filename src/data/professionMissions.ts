import { GOV_MISSIONS } from './govMissions';
import { GENERAL_JOB_MISSIONS, OFFICE_JOB_MISSIONS, SIDE_JOB_MISSIONS } from './jobMissions';
import { ProfessionMissionSpec } from './professionTypes';

export type { ProfessionMissionSpec } from './professionTypes';

const LEGACY_GOV_MAP: Record<string, string> = {
  tni_polri: 'tni_ad_akmil',
  tni_akmil: 'tni_ad_akmil',
  tni_bintara: 'tni_ad_bintara',
  yudikatif: 'mahkamah_agung',
  lembaga: 'kpk',
  bumn: 'bumn_bank',
};

export function getGovMissionSpec(trackId: string): ProfessionMissionSpec | null {
  return GOV_MISSIONS[trackId] ?? GOV_MISSIONS[LEGACY_GOV_MAP[trackId]] ?? null;
}

export function getJobMissionSpec(jobId: string): ProfessionMissionSpec | null {
  return GENERAL_JOB_MISSIONS[jobId] ?? OFFICE_JOB_MISSIONS[jobId] ?? null;
}

export function getSideJobMissionSpec(sideJobId: string): ProfessionMissionSpec | null {
  return SIDE_JOB_MISSIONS[sideJobId] ?? null;
}
