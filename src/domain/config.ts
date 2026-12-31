/** 边界值进配置（PRD §4.3）：特征点 3–5 个，暂定值，试用后校准。 */
export const itemConfig = {
  minFeaturePoints: 3,
  maxFeaturePoints: 5,
} as const;

/** 认领匹配阈值（PRD §4.3）：命中 ≥3 通过 / 1–2 存疑 / 0 拒绝，暂定值。 */
export const matchingConfig = {
  passThreshold: 3,
  doubtMin: 1,
} as const;
