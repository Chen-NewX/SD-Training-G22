import { z } from 'zod';
import { itemConfig } from './config';

/** 登记发布的输入校验（Zod 只声明入口接受的字段与约束，不复制实体全部字段）。 */
export const registerItemSchema = z.object({
  name: z.string().min(1),
  category: z.string().min(1),
  pickupLocation: z.string().min(1),
  pickupTime: z.string().min(1),
  featurePoints: z
    .array(z.string().min(1))
    .min(itemConfig.minFeaturePoints)
    .max(itemConfig.maxFeaturePoints),
});

export type RegisterItemInput = z.input<typeof registerItemSchema>;
