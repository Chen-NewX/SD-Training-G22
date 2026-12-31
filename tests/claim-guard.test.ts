import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createCli } from '../src/cli';

let app: Awaited<ReturnType<typeof createCli>>;

const item = {
  name: '黑色联想电脑',
  category: '电子产品',
  pickupLocation: '图书馆 3 楼',
  pickupTime: '2026-12-30',
  featurePoints: ['黑色', '联想', '角上有贴纸'],
};
const fullMatch = '黑色联想电脑，角上有贴纸';

const newItem = async () => {
  const res = await app.registerItem(item);
  if (!res.ok) throw new Error('登记失败');
  return res.item;
};

beforeEach(async () => {
  app = await createCli(':memory:');
});
afterEach(async () => {
  await app.close();
});

describe('US-2 认领占位守卫（并发/重复）', () => {
  it('AC-2.4 并发认领先到先得 @ac AC-2.4', async () => {
    // 先到：李四全命中 → 待确认申请 + 物品申请中
    const x = await newItem();
    const first = await app.submitClaim({ itemId: x.id, claimant: '李四', description: fullMatch });
    expect(first.ok).toBe(true);
    expect((await app.listClaims()).length).toBe(1);

    // 后到：另一失主王五全命中 → 被拒，库中申请数不变，物品状态不变
    const second = await app.submitClaim({ itemId: x.id, claimant: '王五', description: fullMatch });
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.message).toBe('该物品已有认领在处理中');
    expect((await app.listClaims()).length).toBe(1);
    expect((await app.getItem(x.id))?.status).toBe('申请中');

    // 并发：另一件物品上两人同时提交（全命中）→ 恰好一单成功，库里只有 1 条
    const y = await newItem();
    const [a, b] = await Promise.all([
      app.submitClaim({ itemId: y.id, claimant: '李四', description: fullMatch }),
      app.submitClaim({ itemId: y.id, claimant: '王五', description: fullMatch }),
    ]);
    const okCount = [a, b].filter((r) => r.ok).length;
    expect(okCount).toBe(1);
    const yClaims = (await app.listClaims()).filter((c) => c.itemId === y.id);
    expect(yClaims).toHaveLength(1);
  });

  it('AC-2.5 重复提交被拒 @ac AC-2.5', async () => {
    const x = await newItem();
    const first = await app.submitClaim({ itemId: x.id, claimant: '李四', description: fullMatch });
    expect(first.ok).toBe(true);
    expect((await app.listClaims()).length).toBe(1);

    // 同一失主对同一物品再次提交（仍全命中）→ 被拒，库无新增
    const again = await app.submitClaim({ itemId: x.id, claimant: '李四', description: fullMatch });
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.message).toBe('你已提交过认领，正在处理中');
    expect((await app.listClaims()).length).toBe(1);
    expect((await app.getItem(x.id))?.status).toBe('申请中');
  });
});
