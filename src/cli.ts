import { createDataSource } from './infra/data-source';
import { registerItem } from './use-cases/registerItem';
import { searchByCategory } from './use-cases/searchItems';
import { submitClaim } from './use-cases/submitClaim';
import { Item } from './entities/Item';
import { ClaimApplication } from './entities/ClaimApplication';
import type { RegisterItemInput } from './domain/itemSchema';
import type { SubmitClaimInput } from './domain/claimSchema';

/** 本地工具形态的唯一入口：初始化 DataSource，把动作翻成用例调用（不写业务规则）。
 *  验收测试与本机演示都只打这一个入口。 */
export async function createCli(database = ':memory:') {
  const ds = createDataSource(database);
  await ds.initialize();
  return {
    registerItem: (input: RegisterItemInput) => registerItem(ds, input),
    searchByCategory: (category: string) => searchByCategory(ds, category),
    submitClaim: (input: SubmitClaimInput) => submitClaim(ds, input),
    getItem: (id: number) => ds.getRepository(Item).findOneBy({ id }),
    listClaims: () => ds.getRepository(ClaimApplication).find({ order: { id: 'ASC' } }),
    listManualReview: () =>
      ds.getRepository(ClaimApplication).find({ where: { verdict: '存疑' }, order: { id: 'ASC' } }),
    close: () => ds.destroy(),
  };
}
