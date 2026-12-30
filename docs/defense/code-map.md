# code-map · 第 22 组（校园失物招领系统）

> 答辩「指认代码」用：本组实际的目录、分层、实体类与入口在哪。逐轮增量，每轮补一次。

## 目录骨架（半天 2 开工前搭好，全课只做一次）

```text
<项目根>/
├─ package.json              # 四个脚本：check / lint / test / verify
├─ tsconfig.json             # experimentalDecorators: true
├─ vitest.config.ts
├─ .gitignore                # node_modules、dist、*.db*
├─ src/
│  ├─ entities/              # 带装饰器的实体类（表结构唯一真源）
│  ├─ domain/                # Zod 输入 schema + 纯规则、配置（不碰 IO）
│  ├─ use-cases/             # 用例入口：一个业务动作一个函数
│  ├─ infra/                 # DataSource 组装（唯一碰 DB 连接的地方）
│  └─ cli.ts                 # 本地工具形态入口：createCli(database) → 用例函数
├─ tests/
│  ├─ register.test.ts       # 验收测试 AC-1.1 / AC-1.2
│  ├─ search.test.ts         # 验收测试 AC-1.3
│  └─ unit/                  # 单元测试（本轮暂无）
└─ docs/                     # grill / iter-NN / trace / defense
```

## 形态

**本地工具（CLI / 脚本）**（PRD §8 形态层、§11 #5 已定）：不引 Fastify；
验收测试只 import `src/cli.ts` 的 `createCli(':memory:')` 入口，Given 走真实入口造。

## 逐轮增量的实体类（Code First）

| 迭代 | 实体类 | 字段 | 被哪条 AC 逼出来 | 表（`synchronize()` 自动生成） |
|---|---|---|---|---|
| 1 | `src/entities/Item.ts` | `id` / `name` / `category` / `pickupLocation` / `pickupTime` / `featurePoints`(simple-json) / `status`(默认「在册」) | AC-1.1、AC-1.2、AC-1.3 | `items` |

- 唯一 `DataSource` 组装处：`src/infra/data-source.ts` 的 `createDataSource(database)`（`synchronize: true`、`dropSchema: false`；测试用 `:memory:` 真库）。
- 本轮**不建** `Application`（认领申请）实体、不铺确认/超时/过期流程——它们是迭代 2 / 3 的已签字 AC 才逼出来的。

## 用例与入口对照

| 业务动作 | 用例文件 | 领域校验 / 配置 | 入口（`src/cli.ts`） |
|---|---|---|---|
| 登记发布失物 | `src/use-cases/registerItem.ts` | `src/domain/itemSchema.ts`（Zod）、`src/domain/config.ts`（minFeaturePoints 3 / max 5） | `registerItem(input)` |
| 按分类检索在册物品 | `src/use-cases/searchItems.ts` | ——（`status='在册'` 过滤） | `searchByCategory(category)` |
