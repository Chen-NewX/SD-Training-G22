# AGENTS.md — SD-Training-G22

> Pi 在该项目下自动加载。只写 Pi 自己读文档查不到的约定。

## 项目一句话

软件开发项目实训 · 第 22 组（2 人）选题项目，选题经 `/topic` 收敛后回填。

## 命令

- 安装依赖：`pnpm install`
- 运行测试：`pnpm test`
- 构建 / 启动：`pnpm build`
- 代码检查（lint / typecheck）：`pnpm verify`

## 约定

- 包管理器：只允许使用 pnpm
- 测试框架：Node 内置 test runner（+ better-sqlite3 `:memory:` 真库），新测试放在 `tests/unit/` 或 `tests/`
- 分支与提交：每轮开 `iter-NN` 分支，走 PR 合并到 `main`；禁止直接 push `main`；合并用 Merge commit，不 squash、不 `--force`
- 禁止事项：不要提交 `.env`、`*.key`、`node_modules/`；不要在代码里写 API_KEY；未签字前不许写 `src/` 业务实现

## 文档位置

- 选题 / 需求 / 迭代计划：`docs/需求文档.md`、`docs/整体迭代计划.md`
- 每轮判据 / 证据 / 验收 / 互验 / 复盘：`docs/iter-NN/`
- 盘问记录：`docs/grill/`
- coding 轨迹：`docs/trace/`

## 环境

- Node 版本：≥ 22.19
- 需要的环境变量（只写名字，不写值）：`API_KEY`、`API_BASE_URL`（仅 CI 使用，不入仓库）
