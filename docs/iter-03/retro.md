# retro.md · 迭代 3 复盘

> 放 `docs/iter-03/retro.md`，每轮一份，只写三行。本文件为**草稿**，措辞与判断由学生确认/改写。

---

## 第 3 轮（2026-12-31）

- **卡在哪 / 怎么解**：单连接 SQLite（better-sqlite3）上 `Promise.all` 两笔并发提交时，两笔都去 `ds.transaction(...)` 造成 `SqliteError: cannot start a transaction within a transaction`；解法：在 `src/use-cases/submitClaim.ts` 用一条串行队列 `withClaimLock` 把「查占位 → 落申请 → 改物品状态」排成先后，再放进一个事务，配合「先查同人、再查物品待确认」两条守卫。证据：`src/use-cases/submitClaim.ts`、`tests/claim-guard.test.ts:45`。
- **代价**：本轮不做确认流（AC-3.1–3.4，迭代 4）与超时/过期（AC-3.5/3.6，迭代 5），所以「占位」目前只会被新的合法提交挡住，不会被时间或保卫处释放；不砍就得把状态机与时间注入一起塞进半天 5。
- **下轮候选**：无新砍项；提示迭代 4 的确认入口要注意「待人工/存疑」的申请不能被直接确认（PRD 只允许确认判定「通过」的待确认申请，见 AC-3.1、AC-3.3 的 Given 口径）。
