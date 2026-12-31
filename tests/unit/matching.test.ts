import { describe, it, expect } from 'vitest';
import { evaluateMatch } from '../../src/domain/matching';

describe('特征点匹配判定', () => {
  it('命中 3 个特征点判通过', () => {
    const res = evaluateMatch('黑色联想电脑，角上有贴纸', ['黑色', '联想', '角上有贴纸']);
    expect(res).toEqual({ matchedCount: 3, verdict: '通过' });
  });

  it('包含匹配：描述含"深黑色"仍命中特征点"黑色"', () => {
    const res = evaluateMatch('深黑色联想电脑', ['黑色', '联想', '角上有贴纸']);
    expect(res).toEqual({ matchedCount: 2, verdict: '存疑' });
  });

  it('命中 1 个特征点仍判存疑（存疑下限）', () => {
    const res = evaluateMatch('一台联想电脑', ['黑色', '联想', '角上有贴纸']);
    expect(res).toEqual({ matchedCount: 1, verdict: '存疑' });
  });

  it('命中 0 个特征点判拒绝', () => {
    const res = evaluateMatch('白色手机，屏幕有裂痕', ['黑色', '联想', '角上有贴纸']);
    expect(res).toEqual({ matchedCount: 0, verdict: '拒绝' });
  });

  it('单一特征点不重复计数：重复登记的特征点只算一次', () => {
    const res = evaluateMatch('黑色联想', ['黑色', '黑色', '联想']);
    expect(res).toEqual({ matchedCount: 2, verdict: '存疑' });
  });
});
