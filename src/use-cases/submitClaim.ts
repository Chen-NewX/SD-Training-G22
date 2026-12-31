import type { DataSource } from 'typeorm';
import { Item } from '../entities/Item';
import { ClaimApplication } from '../entities/ClaimApplication';
import { submitClaimSchema, type SubmitClaimInput } from '../domain/claimSchema';
import { evaluateMatch, type MatchVerdict } from '../domain/matching';

export type SubmitClaimResult =
  | {
      ok: true;
      verdict: MatchVerdict;
      matchedCount: number;
      application: ClaimApplication;
      item: Item;
    }
  | { ok: false; verdict: MatchVerdict; matchedCount: number; message: string };

/** 单连接 SQLite（better-sqlite3）不能并发开事务：用一条串行队列把「查占位 + 落申请 + 改状态」
 *  排成先后执行，保证 AC-2.4 两笔同时提交时恰好一单成功、库里只留 1 条待确认申请。 */
let claimQueue: Promise<unknown> = Promise.resolve();
function withClaimLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = claimQueue.then(fn, fn);
  claimQueue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

/** 提交认领描述并给出三档判定（AC-2.1 / AC-2.2 / AC-2.3）；占位守卫（AC-2.4 / AC-2.5）。 */
export async function submitClaim(ds: DataSource, input: SubmitClaimInput): Promise<SubmitClaimResult> {
  const parsed = submitClaimSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      verdict: '拒绝',
      matchedCount: 0,
      message: parsed.error.issues[0]?.message ?? '输入不合法',
    };
  }

  const itemRepo = ds.getRepository(Item);
  const item = await itemRepo.findOneBy({ id: parsed.data.itemId });
  if (!item) {
    return { ok: false, verdict: '拒绝', matchedCount: 0, message: '物品不存在' };
  }

  const { matchedCount, verdict } = evaluateMatch(parsed.data.description, item.featurePoints);

  if (verdict === '通过') {
    // AC-2.5 重复提交被拒 / AC-2.4 并发先到先得：在同一个事务里「查占位 + 落申请 + 改物品状态」，
    // 保证两笔同时提交时只有一笔成功、库里只留 1 条待确认申请。
    return withClaimLock(() => ds.transaction(async (em) => {
      const appRepo = em.getRepository(ClaimApplication);
      const itemInTx = await em.getRepository(Item).findOneBy({ id: item.id });

      const mine = await appRepo.find({ where: { itemId: item.id, claimant: parsed.data.claimant } });
      const active = mine.filter((c) => c.status === '待确认' || c.status === '待人工');
      if (active.length > 0) {
        return { ok: false as const, verdict, matchedCount, message: '你已提交过认领，正在处理中' };
      }

      const pending = await appRepo.find({ where: { itemId: item.id, status: '待确认' } });
      if (pending.length > 0) {
        return { ok: false as const, verdict, matchedCount, message: '该物品已有认领在处理中' };
      }

      const application = appRepo.create({
        itemId: item.id,
        claimant: parsed.data.claimant,
        matchedCount,
        verdict,
        status: '待确认',
      });
      await appRepo.save(application);
      if (itemInTx) {
        itemInTx.status = '申请中';
        await em.getRepository(Item).save(itemInTx);
      }
      return { ok: true as const, verdict, matchedCount, application, item: itemInTx ?? item };
    }));
  }

  if (verdict === '存疑') {
    const applicationRepo = ds.getRepository(ClaimApplication);
    const application = applicationRepo.create({
      itemId: item.id,
      claimant: parsed.data.claimant,
      matchedCount,
      verdict,
      status: '待人工',
    });
    await applicationRepo.save(application);
    return { ok: true, verdict, matchedCount, application, item };
  }

  return {
    ok: false,
    verdict,
    matchedCount,
    message: '认领描述与物品特征不匹配，申请被拒绝',
  };
}
