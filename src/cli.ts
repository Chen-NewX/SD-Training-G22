import { createDataSource } from './infra/data-source';
import { registerItem } from './use-cases/registerItem';
import { searchByCategory } from './use-cases/searchItems';
import type { RegisterItemInput } from './domain/itemSchema';

/** 本地工具形态的唯一入口：初始化 DataSource，把动作翻成用例调用（不写业务规则）。
 *  验收测试与本机演示都只打这一个入口。 */
export async function createCli(database = ':memory:') {
  const ds = createDataSource(database);
  await ds.initialize();
  return {
    registerItem: (input: RegisterItemInput) => registerItem(ds, input),
    searchByCategory: (category: string) => searchByCategory(ds, category),
    close: () => ds.destroy(),
  };
}
