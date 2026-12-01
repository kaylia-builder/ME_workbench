# ME_workbench

ME_workbench 项目工作区。

## 本地 Demo

当前已接入真实 ME 测试网只读查询：`me.status` 和 `me.block`，支持执行、保存测试、重新请求节点并断言。计数器操作仍为明确标记的本地模拟器；尚未接入钱包、签名、交易或余额查询。

[真实 ME 查询操作说明与验证记录](docs/ME_READONLY.md)

界面右上角支持 English、简体中文、Português、Español、Deutsch，选择会保存在本机；代码参数与原始链上响应保持不变。[多语言说明](docs/LANGUAGES.md)

测试页现支持多步骤场景：添加/调整步骤、引用前一步响应、顺序运行、失败后跳过和步骤报告。旧单操作测试继续可用。[场景操作说明](docs/SCENARIOS.md)

```sh
npm install
npm run dev
```

打开 http://127.0.0.1:5173。修改代码后界面自动更新。

运行 `npm test` 检查断言与 API；运行 `npm run build` 完成类型检查和前端构建。

[Demo 操作说明与实现范围](docs/DEMO.md)

[第一阶段验证记录](docs/QA.md)：功能测试、浏览器检查和仍未通过的通用设计检查项。

## 项目规划

- [Today's testing handoff — December 1](docs/TODAY.md): Current progress, independent startup and testing checklist, and proposed development/testing split.
- [产品需求与 MVP](docs/PRD.md)：目标用户、12 月 12 日交付范围、UI 页面、功能验收和技术风险。
- [Product Requirements and MVP (English)](docs/PRD.en.md): Scope, UI pages, feature acceptance criteria, technical validation, and delivery targets for teammates.
- [双人开发规划](docs/ROADMAP.md)：基于现有 Demo 的两人分工、每日交付与里程碑。
- [Two-Person Task Plan (English)](docs/TASKS.md): 24 small tasks with owners, estimates, dependencies, deadlines, and acceptance criteria. Update task status here.

MVP 目标日期为 2026 年 12 月 12 日（香港时间，UTC+8）。已确认按 2 人、每人每天 3–4 小时作为开发排期基线，具体姓名分工待分配。
