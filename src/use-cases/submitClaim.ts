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

/** 提交认领描述并给出三档判定（AC-2.1 / AC-2.2 / AC-2.3）。 */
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
    const applicationRepo = ds.getRepository(ClaimApplication);
    const application = applicationRepo.create({
      itemId: item.id,
      claimant: parsed.data.claimant,
      matchedCount,
      verdict,
      status: '待确认',
    });
    await applicationRepo.save(application);
    item.status = '申请中';
    await itemRepo.save(item);
    return { ok: true, verdict, matchedCount, application, item };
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
