# retro.md · 迭代 2 复盘

> 放 `docs/iter-02/retro.md`，每轮一份，只写三行。以下三条待组内确认。

---

## 第 2 轮（2026-12-31）

- **卡在哪 / 怎么解**：匹配判定要同时压在纯领域规则和落库用例上，一开始把命中计数、三档阈值写在用例里，验收测试既验判定又验状态，耦合在一起。解法：抽出纯函数 `evaluateMatch(description, featurePoints)`（`src/domain/matching.ts`），包含匹配 + 特征点去重，阈值进 `config.matchingConfig`；用例 `submitClaim`（`src/use-cases/submitClaim.ts`）只负责调判定结果并落申请、改物品状态。单元测试打纯函数，验收测试只经 `createCli` 入口打行为链。（证据：`src/domain/matching.ts`、`tests/unit/matching.test.ts`、`tests/claim.test.ts:22`）
- **代价**：AC-2.2 只验了「存疑转人工可见、物品仍在册」，两人同时认领同一物品、同一失主重复提交本轮都不拦——并发先到先得与重复守卫（AC-2.4、AC-2.5）按闸门 A2 延后到迭代 3；拒绝分支也只验待确认申请条数为 0，未做重复提交拦截。环境侧原接智谱免费模型不返回标准工具调用、驱动不了 Pi，临时改接 DeepSeek `deepseek-flash` 并合并证书链后才跑通本轮 ATDD。（依据：`docs/iter-02/gate.md` A2）
- **下轮候选**：迭代 3 优先补 AC-2.4（并发先到先得）、AC-2.5（重复提交守卫），给 `claim_applications` 加相应唯一约束或重复校验；DeepSeek 按量计费，下轮开工前先看余额。
