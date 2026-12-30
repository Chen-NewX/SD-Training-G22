import type { DataSource } from 'typeorm';
import { Item } from '../entities/Item';

/** 按分类检索在册物品（AC-1.3）：不含已认领/已过期。 */
export async function searchByCategory(ds: DataSource, category: string): Promise<Item[]> {
  return ds.getRepository(Item).find({
    where: { category, status: '在册' },
    order: { id: 'ASC' },
  });
}
