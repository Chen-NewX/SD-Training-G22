import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createCli } from '../src/cli';

let app: Awaited<ReturnType<typeof createCli>>;

beforeEach(async () => {
  app = await createCli(':memory:');
});
afterEach(async () => {
  await app.close();
});

const baseItem = {
  name: '黑色联想电脑',
  category: '电子产品',
  pickupLocation: '图书馆 3 楼',
  pickupTime: '2026-12-30',
  featurePoints: ['黑色', '联想', '角上有贴纸'],
};

describe('US-2 提交认领描述并得到匹配判定', () => {
  it('AC-2.1 命中 3 个特征点判通过 @ac AC-2.1', async () => {
    const reg = await app.registerItem(baseItem);
    expect(reg.ok).toBe(true);
    if (!reg.ok) return;

    const res = await app.submitClaim({
      itemId: reg.item.id,
      claimant: '失主甲',
      description: '黑色联想电脑，角上有贴纸',
    });
    expect(res.verdict).toBe('通过');
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.application.status).toBe('待确认');
    expect((await app.getItem(reg.item.id))?.status).toBe('申请中');

    const claims = await app.listClaims();
    expect(claims).toHaveLength(1);
    expect(claims[0].itemId).toBe(reg.item.id);
    expect(claims[0].verdict).toBe('通过');
  });

  it('AC-2.2 命中 1–2 个判存疑 @ac AC-2.2', async () => {
    const reg = await app.registerItem(baseItem);
    expect(reg.ok).toBe(true);
    if (!reg.ok) return;

    const res = await app.submitClaim({
      itemId: reg.item.id,
      claimant: '失主乙',
      description: '黑色联想电脑',
    });
    expect(res.verdict).toBe('存疑');

    const claims = await app.listClaims();
    expect(claims).toHaveLength(1);
    expect(claims[0].itemId).toBe(reg.item.id);

    const manualList = await app.listManualReview();
    expect(manualList).toHaveLength(1);
    expect(manualList[0].itemId).toBe(reg.item.id);
    expect(manualList[0].verdict).toBe('存疑');

    expect((await app.getItem(reg.item.id))?.status).not.toBe('已认领');
    expect((await app.getItem(reg.item.id))?.status).toBe('在册');
    expect(await app.searchByCategory('电子产品')).toHaveLength(1);
  });

  it('AC-2.3 命中 0 个判拒绝 @ac AC-2.3', async () => {
    const reg = await app.registerItem(baseItem);
    expect(reg.ok).toBe(true);
    if (!reg.ok) return;

    const res = await app.submitClaim({
      itemId: reg.item.id,
      claimant: '失主丙',
      description: '白色手机，屏幕有裂痕',
    });
    expect(res.verdict).toBe('拒绝');
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.message.trim().length).toBeGreaterThan(0);

    const pending = (await app.listClaims()).filter(
      (c) => c.itemId === reg.item.id && c.status === '待确认',
    );
    expect(pending).toHaveLength(0);
  });
});
