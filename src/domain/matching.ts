import { matchingConfig } from './config';

export type MatchVerdict = '通过' | '存疑' | '拒绝';

export interface MatchResult {
  matchedCount: number;
  verdict: MatchVerdict;
}

/** 包含匹配（PRD §11 #3）：描述含特征点子串即命中；单一特征点不重复计数。 */
export function evaluateMatch(description: string, featurePoints: string[]): MatchResult {
  const uniqueFeaturePoints = [...new Set(featurePoints)];
  const matchedCount = uniqueFeaturePoints.filter((fp) => description.includes(fp)).length;
  const verdict: MatchVerdict =
    matchedCount >= matchingConfig.passThreshold
      ? '通过'
      : matchedCount >= matchingConfig.doubtMin
        ? '存疑'
        : '拒绝';
  return { matchedCount, verdict };
}
