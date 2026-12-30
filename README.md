# SD-Training-G22

软件开发项目实训 · 第 22 组（2 人）

- 仓库：Chen-NewX/SD-Training-G22
- 成员：陈新科（Chen-NewX）/ 张亿轩（zyxyxx12）
- 选题：**校园失物招领系统**（多角色：失主 / 拾到者 / 保卫处）
- 技术栈：TypeScript + TypeORM（better-sqlite3）+ pnpm

## 选题一句话

拾到东西的人登记发布失物（必填 3–5 个特征点），失主按分类检索并提交认领描述，系统按特征点命中数给出「通过 / 存疑 / 拒绝」判定，保卫处确认后物品标「已认领」，超时未处理与满 30 天自动回到在册或过期下架。

## 运行

```bash
pnpm install
pnpm verify
```
