import { Stats } from '../types/game';

export type MissionKind = 'audit' | 'dilemma' | 'quiz' | 'speed' | 'alloc';

export interface AuditChallenge {
  kind: 'audit';
  id: string;
  docCode: string;
  title: string;
  unit: string;
  fields: { label: string; value: string }[];
  isValid: boolean;
  explanation: string;
}

export interface DilemmaOption {
  id: string;
  label: string;
  tag: string;
  baseSuccess: number; // %
  statKey: keyof Stats;
  perfOk: number;
  repOk: number;
  satOk: number;
  stress: number;
  integritas?: number;
  ott?: number;
  cashOk?: number;
}

export interface DilemmaChallenge {
  kind: 'dilemma';
  id: string;
  title: string;
  brief: string;
  options: [DilemmaOption, DilemmaOption, DilemmaOption];
}

export interface QuizChallenge {
  kind: 'quiz';
  id: string;
  title: string;
  prompt: string;
  choices: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanation: string;
  statKey?: keyof Stats;
  cashBonus?: number;
}

export interface SpeedOrder {
  prompt: string;
  choices: [string, string, string];
  correctIndex: 0 | 1 | 2;
}

export interface SpeedChallenge {
  kind: 'speed';
  id: string;
  title: string;
  seconds: number;
  orders: [SpeedOrder, SpeedOrder, SpeedOrder];
  cashBonus?: number;
}

export interface AllocBand {
  label: string;
  min: number;
  max: number;
  initial: number;
}

export interface AllocChallenge {
  kind: 'alloc';
  id: string;
  title: string;
  brief: string;
  bands: [AllocBand, AllocBand, AllocBand];
  explanation: string;
  cashBonus?: number;
}

export type MissionChallenge =
  | AuditChallenge
  | DilemmaChallenge
  | QuizChallenge
  | SpeedChallenge
  | AllocChallenge;

export interface ProfessionMissionSpec {
  id: string;
  mechanicLabel: string;
  kpiLabel: string;
  bonusStat?: keyof Stats;
  challenges: MissionChallenge[];
}

export function pickChallenge(
  spec: ProfessionMissionSpec,
  year: number,
  seed = 0,
): MissionChallenge {
  const list = spec.challenges;
  const idx = Math.abs(year + seed) % list.length;
  return list[idx];
}
