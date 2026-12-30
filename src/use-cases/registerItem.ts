import type { DataSource } from 'typeorm';
import { Item } from '../entities/Item';
import { registerItemSchema, type RegisterItemInput } from '../domain/itemSchema';
import { itemConfig } from '../domain/config';

export type RegisterResult =
  | { ok: true; item: Item }
  | { ok: false; message: string };

/** 登记发布失物（AC-1.1 正常 / AC-1.2 特征点不足被拒）。 */
export async function registerItem(ds: DataSource, input: RegisterItemInput): Promise<RegisterResult> {
  const parsed = registerItemSchema.safeParse(input);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    const isFeaturePoints = first?.path[0] === 'featurePoints';
    const message = isFeaturePoints
      ? `特征点至少 ${itemConfig.minFeaturePoints} 个`
      : (first?.message ?? '输入不合法');
    return { ok: false, message };
  }

  const repo = ds.getRepository(Item);
  const item = repo.create({ ...parsed.data, status: '在册' });
  await repo.save(item);
  return { ok: true, item };
}
