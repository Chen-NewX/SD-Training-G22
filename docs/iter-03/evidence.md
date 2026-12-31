# 迭代 3 · 证据（红 / 绿 / 变异）

> 证据标记格式：`<!-- ev AC-n.m red|green|mutation 时间戳 -->`，由 `node tools/ac-coverage.mjs --iter 3` 核对。

## 红（先写测试，先看红）

先写 `tests/claim-guard.test.ts`（AC-2.4 并发先到先得、AC-2.5 重复提交被拒），不写守卫实现；
`pnpm test` 报 2 failed | 11 passed：两条新测试都断言"第二次提交应被拒"，而当前 `submitClaim` 直接落了第二单
（`AssertionError: expected true to be false`）——红来自业务规则尚未实现，迭代 2 的 11 条仍绿（未被碰坏）。

<!-- ev AC-2.4 red 2026-12-31T10:34 -->
<!-- ev AC-2.5 red 2026-12-31T10:34 -->

## 绿（实现后跑过一次）

在 `src/use-cases/submitClaim.ts` 的「通过」分支加守卫（串行队列 `withClaimLock` + 事务内「查占位 → 落申请 → 改物品状态」）：
- 同一失主在本物品上有未结束申请（待确认/待人工）→ 拒，提示「你已提交过认领，正在处理中」（AC-2.5）
- 该物品已有「待确认」申请 → 拒，提示「该物品已有认领在处理中」（AC-2.4）
- 先查同人、再查物品占位；两笔并发提交在单连接 SQLite 上经串行队列排开，库里只留 1 条

`pnpm verify`：**5 test files / 13 passed**（迭代 1、2 的 11 条全绿 + 本轮 2 条）。

<!-- ev AC-2.4 green 2026-12-31T10:34 -->
<!-- ev AC-2.5 green 2026-12-31T10:35 -->

## 变异（反向验证，A3）

1. 删掉「该物品已有待确认申请 → 拒」守卫 → `pnpm test` 变红：`AC-2.4 并发认领先到先得` 失败（库里会多出第二单）；还原后 13 passed。
2. 删掉「同一失主重复提交 → 拒」守卫 → 变红：`AC-2.5 重复提交被拒` 失败；还原后 13 passed。
3. 回归：`src/domain/config.ts` 的 `passThreshold` 3→2 → 变红 3 条：`AC-2.2 命中 1–2 个判存疑` + unit `matching.test.ts` 两条（说明本轮没碰坏迭代 2 判定）；还原后 13 passed。

<!-- ev AC-2.4 mutation 2026-12-31T10:35 -->
<!-- ev AC-2.5 mutation 2026-12-31T10:35 -->

> 说明：W3 提示的 `tests/unit/matching.test.ts` 是迭代 2 新增的单元测试，它的红/绿标记在 `docs/iter-02/evidence.md`（`ev unit matching.test.ts red/green`），本轮不重复记。
