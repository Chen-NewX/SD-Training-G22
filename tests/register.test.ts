import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createCli } from '../src/cli';

let app: Awaited<ReturnType<typeof createCli>>;

beforeEach(async () => {
  app = await createCli(':memory:');
});
afterEach(async () => {
  await app.close();
});

const baseInput = {
  name: '黑色联想电脑',
  category: '电子产品',
  pickupLocation: '图书馆 3 楼',
  pickupTime: '2026-12-30',
  featurePoints: ['黑色', '联想', '角上有贴纸'],
};

describe('US-1 登记发布失物', () => {
  it('AC-1.1 拾到者登记物品成功 @ac AC-1.1', async () => {
    const res = await app.registerItem(baseInput);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.item.status).toBe('在册');
    expect(res.item.name).toBe('黑色联想电脑');
    expect(res.item.category).toBe('电子产品');
    expect(res.item.pickupLocation).toBe('图书馆 3 楼');
    expect(res.item.featurePoints).toEqual(['黑色', '联想', '角上有贴纸']);

    // items 表新增 1 行，且按分类能检索到
    const found = await app.searchByCategory('电子产品');
    expect(found).toHaveLength(1);
    expect(found[0].name).toBe('黑色联想电脑');
  });

  it('AC-1.2 特征点不足不能发布 @ac AC-1.2', async () => {
    const res = await app.registerItem({ ...baseInput, featurePoints: ['黑色', '联想'] });
    expect(res.ok).toBe(false);
    if (res.ok) return;
    expect(res.message).toBe('特征点至少 3 个');
    // 库无新增
    expect(await app.searchByCategory('电子产品')).toHaveLength(0);
  });
});
