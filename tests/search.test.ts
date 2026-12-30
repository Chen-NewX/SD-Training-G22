import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createCli } from '../src/cli';

let app: Awaited<ReturnType<typeof createCli>>;

beforeEach(async () => {
  app = await createCli(':memory:');
});
afterEach(async () => {
  await app.close();
});

const item = (over: Partial<{ name: string; category: string }> = {}) => ({
  name: over.name ?? '物品',
  category: over.category ?? '电子产品',
  pickupLocation: '食堂',
  pickupTime: '2026-12-30',
  featurePoints: ['黑色', '联想', '角上有贴纸'],
});

describe('US-1 按分类检索在册物品', () => {
  it('AC-1.3 按分类检索在册物品 @ac AC-1.3', async () => {
    await app.registerItem(item({ name: '黑色联想电脑', category: '电子产品' }));
    await app.registerItem(item({ name: '白色充电宝', category: '电子产品' }));
    await app.registerItem(item({ name: '蓝色水杯', category: '生活用品' }));

    const res = await app.searchByCategory('电子产品');
    expect(res).toHaveLength(2);
    expect(res.every((i) => i.category === '电子产品')).toBe(true);
    expect(res.every((i) => i.status === '在册')).toBe(true);
    expect(res.map((i) => i.name).sort()).toEqual(['白色充电宝', '黑色联想电脑']);
  });
});
