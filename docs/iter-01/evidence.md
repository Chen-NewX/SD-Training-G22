# 迭代 1 · 证据（红 / 绿 / 变异）

> 证据标记格式：`<!-- ev AC-n.m red|green|mutation 时间戳 -->`，由 `node tools/ac-coverage.mjs --iter 1` 核对。

## 红（先写测试，先看红）

先写 `tests/register.test.ts`（AC-1.1、AC-1.2）与 `tests/search.test.ts`（AC-1.3），只写测试、不写实现；
`pnpm test` 报 `Cannot find module '../src/cli'` —— 两条测试文件全红，红来自业务入口尚未实现。

<!-- ev AC-1.1 red 2026-12-30T20:09 -->
<!-- ev AC-1.2 red 2026-12-30T20:09 -->
<!-- ev AC-1.3 red 2026-12-30T20:09 -->

## 绿（实现后跑过一次）

实现 `src/domain/config.ts`（边界值进配置）、`src/domain/itemSchema.ts`（Zod 校验）、
`src/use-cases/registerItem.ts`、`src/use-cases/searchItems.ts`、`src/cli.ts`（入口装配）后，
`pnpm test` 3 passed（AC-1.1、AC-1.2、AC-1.3 全绿），`pnpm verify` 通过。

<!-- ev AC-1.1 green 2026-12-30T20:10 -->
<!-- ev AC-1.2 green 2026-12-30T20:10 -->
<!-- ev AC-1.3 green 2026-12-30T20:10 -->

## 变异（反向验证，A3）

- 变异 1：把 `src/domain/config.ts` 的 `minFeaturePoints` 从 `3` 改成 `1` → `pnpm test` 变红：`AC-1.2 特征点不足不能发布` 失败（2 个特征点被接受）。改回 `3` 后 3 passed。
- 变异 2（说明，未实跑）：检索条件去掉 `status = '在册'` 时 AC-1.3 仍会绿（本轮 AC-1.3 造不出非在册行，见 gate A1 注 / B 区），完整排除验证延后到迭代 3 回归。

<!-- ev AC-1.2 mutation 2026-12-30T20:10 -->
