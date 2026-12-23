import type { RankInfo } from './types';

export const RANK_TABLE: RankInfo[] = [
  { grade: 'S+', title: '名人', minScore: 4200 },
  { grade: 'S', title: '達人', minScore: 3400 },
  { grade: 'A+', title: '熟練', minScore: 2700 },
  { grade: 'A', title: '快調', minScore: 2100 },
  { grade: 'B', title: '安定', minScore: 1500 },
  { grade: 'C', title: '成長中', minScore: 900 },
  { grade: 'D', title: 'ウォームアップ', minScore: 0 },
];

export function getComboMultiplier(combo: number): number {
  if (combo >= 50) return 2.0;
  if (combo >= 30) return 1.75;
  if (combo >= 20) return 1.5;
  if (combo >= 10) return 1.25;
  return 1.0;
}

export function computeAccuracy(correctKeys: number, missKeys: number): number {
  const total = correctKeys + missKeys;
  if (total === 0) return 100;
  return Math.round((correctKeys / total) * 1000) / 10;
}

export function computeKpm(correctKeys: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0.25 || correctKeys === 0) return 0;
  return Math.round((correctKeys / elapsedSeconds) * 60);
}

export function computeWpm(kpm: number): number {
  return Math.round(kpm / 5);
}

export function computeRank(score: number, kpm: number, accuracy: number, isTimeAttack: boolean): RankInfo {
  // Normalize score for sprint/endless modes using speed + accuracy composite
  const effectiveScore = isTimeAttack
    ? score
    : Math.round(kpm * 10 * Math.pow(Math.max(accuracy, 40) / 100, 1.5));

  for (const tier of RANK_TABLE) {
    if (effectiveScore >= tier.minScore) {
      return tier;
    }
  }
  return RANK_TABLE[RANK_TABLE.length - 1];
}
