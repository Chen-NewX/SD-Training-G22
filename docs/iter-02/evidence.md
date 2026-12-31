# 迭代 2 · 证据（红 / 绿 / 变异）

> 证据标记格式：`<!-- ev AC-n.m red|green|mutation 时间戳 -->`，由 `node tools/ac-coverage.mjs --iter 2` 核对。

## 本轮接缝

### 验收层接缝（已由签字闸门 A1 约定）

- `src/cli.ts` 的 `createCli(':memory:')`：唯一系统入口，真库；抓登记→认领→人工列表/申请状态整条行为链，漏掉纯内部实现细节。
- `submitClaim`（经 `createCli` 暴露）：抓三档判定、申请落库、物品状态变化，漏掉内部匹配过程。
- `listManualReview` / `listClaims` / `getItem`（经 `createCli` 暴露）：抓保卫处人工列表可见性、库中申请条数、物品持久状态，漏掉内部仓储实现。

### 单元层接缝（本轮新增，待学生确认）

- `src/domain/matching.ts` 的 `evaluateMatch(description, featurePoints)`：抓包含匹配、单一特征点不重复计数、按 `matchingConfig` 阈值分三档；漏掉字符串编码/大小写等未约定边角。
- 单元测试只覆盖这条纯判定规则，不改写验收层 AC 断言。

## 红（先写测试，先看红）

### AC-2.1 命中 3 个特征点判通过 · 红

```text
 ❯ tests/claim.test.ts (1 test | 1 failed) 76ms
   ❯ US-2 提交认领描述并得到匹配判定 (1)
     × AC-2.1 命中 3 个特征点判通过 @ac AC-2.1 74ms

 FAIL  tests/claim.test.ts > US-2 提交认领描述并得到匹配判定 > AC-2.1 命中 3 个特征点判通过 @ac AC-2.1
TypeError: app.submitClaim is not a function
 ❯ tests/claim.test.ts:27:27
     25|     if (!reg.ok) return;
     26|
     27|     const res = await app.submitClaim({
       |                           ^
     28|       itemId: reg.item.id,
     29|       claimant: '失主甲',

 Test Files  1 failed | 2 passed (3)
      Tests  1 failed | 3 passed (4)
```
<!-- ev AC-2.1 red 2026-12-31T10:00 -->

### unit matching.test.ts · 红

```text
 ❯ tests/unit/matching.test.ts (0 test)

 FAIL  tests/unit/matching.test.ts [ tests/unit/matching.test.ts ]
Error: Cannot find module '../../src/domain/matching' imported from /Users/zyx/Desktop/SD-Training-G22/tests/unit/matching.test.ts
 ❯ tests/unit/matching.test.ts:2:1
      1| import { describe, it, expect } from 'vitest';
      2| import { evaluateMatch } from '../../src/domain/matching';
       | ^
      3|
      4| describe('特征点匹配判定', () => {

 Test Files  1 failed (1)
      Tests  no tests
```
<!-- ev unit matching.test.ts red 2026-12-31T10:00 -->

### unit matching.test.ts · 绿

```text
 Test Files  1 passed (1)
      Tests  5 passed (5)
```
<!-- ev unit matching.test.ts green 2026-12-31T10:00 -->

### AC-2.1 命中 3 个特征点判通过 · 绿

```text
 Test Files  4 passed (4)
      Tests  9 passed (9)
```
<!-- ev AC-2.1 green 2026-12-31T10:00 -->

### AC-2.2 命中 1–2 个判存疑 · 红

```text
 ❯ tests/claim.test.ts (2 tests | 1 failed) 60ms
   ❯ US-2 提交认领描述并得到匹配判定 (2)
     × AC-2.2 命中 1–2 个判存疑 @ac AC-2.2 8ms

 FAIL  tests/claim.test.ts > US-2 提交认领描述并得到匹配判定 > AC-2.2 命中 1–2 个判存疑 @ac AC-2.2
Error: 判定「存疑」分支尚未实现
 ❯ submitClaim src/use-cases/submitClaim.ts:52:9
     50|   }
     51|
     52|   throw new Error(`判定「${verdict}」分支尚未实现`);
       |         ^
     53| }
     54|
 ❯ tests/claim.test.ts:47:17

 Test Files  1 failed (1)
      Tests  1 failed | 1 passed (2)
```
<!-- ev AC-2.2 red 2026-12-31T10:00 -->

### AC-2.2 命中 1–2 个判存疑 · 绿

```text
 Test Files  4 passed (4)
      Tests  10 passed (10)
```
<!-- ev AC-2.2 green 2026-12-31T10:00 -->

### AC-2.3 命中 0 个判拒绝 · 红

```text
 ❯ tests/claim.test.ts (3 tests | 1 failed) 75ms
   ❯ US-2 提交认领描述并得到匹配判定 (3)
     × AC-2.3 命中 0 个判拒绝 @ac AC-2.3 8ms

 FAIL  tests/claim.test.ts > US-2 提交认领描述并得到匹配判定 > AC-2.3 命中 0 个判拒绝 @ac AC-2.3
Error: 判定「拒绝」分支尚未实现
 ❯ submitClaim src/use-cases/submitClaim.ts:65:9
     63|   }
     64|
     65|   throw new Error(`判定「${verdict}」分支尚未实现`);
       |         ^
     66| }
     67|
 ❯ tests/claim.test.ts:73:17

 Test Files  1 failed (1)
      Tests  1 failed | 2 passed (3)
```
<!-- ev AC-2.3 red 2026-12-31T10:00 -->

### AC-2.3 命中 0 个判拒绝 · 绿（含全部测试与 verify）

```text
$ tsc --noEmit
$ tsc --noEmit --noUnusedLocals --noUnusedParameters

 Test Files  4 passed (4)
      Tests  11 passed (11)
```
<!-- ev AC-2.3 green 2026-12-31T10:00 -->

## 变异（反向验证，A3）

### 变异 1：`src/domain/config.ts` 的 `passThreshold` 从 `3` 改成 `2`

预期 AC-2.2 变红（命中 2 个会被判通过而不是存疑）；实跑结果：

```text
 ❯ tests/unit/matching.test.ts (5 tests | 2 failed) 27ms
   ❯ 特征点匹配判定 (5)
     × 包含匹配：描述含"深黑色"仍命中特征点"黑色" 20ms
     × 单一特征点不重复计数：重复登记的特征点只算一次 2ms
 ❯ tests/claim.test.ts (3 tests | 1 failed) 73ms
   ❯ US-2 提交认领描述并得到匹配判定 (3)
     × AC-2.2 命中 1–2 个判存疑 @ac AC-2.2 14ms

 FAIL  tests/claim.test.ts > US-2 提交认领描述并得到匹配判定 > AC-2.2 命中 1–2 个判存疑 @ac AC-2.2
AssertionError: expected '通过' to be '存疑' // Object.is equality

Expected: "存疑"
Received: "通过"

 ❯ tests/claim.test.ts:54:25
     52|       description: '黑色联想电脑',
     53|     });
     54|     expect(res.verdict).toBe('存疑');
       |                         ^
     55|
     56|     const claims = await app.listClaims();

 Test Files  2 failed | 2 passed (4)
      Tests  3 failed | 8 passed (11)
```
<!-- ev AC-2.2 mutation 2026-12-31T10:00 -->

### 变异 2：`src/domain/matching.ts` 的包含匹配 `description.includes(fp)` 改成 `description === fp`

预期 AC-2.2 变红（"黑色联想电脑"不再命中"黑色"）；实跑结果 AC-2.1、AC-2.2 均变红：

```text
 ❯ tests/unit/matching.test.ts (5 tests | 4 failed) 68ms
   ❯ 特征点匹配判定 (5)
     × 命中 3 个特征点判通过 60ms
     × 包含匹配：描述含"深黑色"仍命中特征点"黑色" 1ms
     × 命中 1 个特征点仍判存疑（存疑下限） 2ms
     × 单一特征点不重复计数：重复登记的特征点只算一次 1ms
 ❯ tests/claim.test.ts (3 tests | 2 failed) 69ms
   ❯ US-2 提交认领描述并得到匹配判定 (3)
     × AC-2.1 命中 3 个特征点判通过 @ac AC-2.1 52ms
     × AC-2.2 命中 1–2 个判存疑 @ac AC-2.2 6ms

 FAIL  tests/claim.test.ts > US-2 提交认领描述并得到匹配判定 > AC-2.2 命中 1–2 个判存疑 @ac AC-2.2
AssertionError: expected '拒绝' to be '存疑' // Object.is equality

Expected: "存疑"
Received: "拒绝"

 Test Files  2 failed | 2 passed (4)
      Tests  6 failed | 5 passed (11)
```
<!-- ev AC-2.2 mutation 2026-12-31T10:01 -->

恢复 `passThreshold = 3` 与 `description.includes(fp)` 后重跑 `pnpm verify`：

```text
 Test Files  4 passed (4)
      Tests  11 passed (11)
```
