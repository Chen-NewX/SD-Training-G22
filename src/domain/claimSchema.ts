import { z } from 'zod';

/** 提交认领描述的输入校验（入口字段与约束）。 */
export const submitClaimSchema = z.object({
  itemId: z.number().int().positive(),
  claimant: z.string().min(1),
  description: z.string().min(1),
});

export type SubmitClaimInput = z.input<typeof submitClaimSchema>;
