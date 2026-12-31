# retro.md · 迭代 1 复盘

> 放 `docs/iter-01/retro.md`，每轮一份，只写三行。以下三条已经组内确认。

---

## 第 1 轮（2026-12-30）

- **卡在哪 / 怎么解**：验收测试要连真库（SQLite `:memory:`），但按课程规矩又不能 import `src/infra/**`——一开始没法既走真实入口又拿到 DataSource。解法：把 DataSource 的初始化收进唯一入口 `createCli(':memory:')`（`src/cli.ts:8`），测试只 import 这一个入口，用例与检索都从它调用；`src/infra/data-source.ts:5` 保持唯一组装处。（证据：`src/cli.ts:8`、`tests/register.test.ts:2`）
- **代价**：AC-1.3 只验了「按分类过滤 status=在册」，PRD 原文要求的「排除已认领/已过期」没法验（确认流在迭代 4、过期流在迭代 5，本轮造不出那两种状态行）；不砍就得把确认流提前到迭代 1，半天里做不完。（依据：`docs/iter-01/gate.md` A1 AC-1.3 注、B 区）
- **下轮候选**：无砍项（14 条已全排 5 轮）；**补**：迭代 5 端到端回归时补一条「检索排除已认领/已过期」的回归验证。（记入 `docs/整体迭代计划.md` §3 说明）
