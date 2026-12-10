# ME_workbench

ME_workbench 项目工作区。

## 本地 Demo

默认打开 **Console**：选择已保存合约 → 选择方法 → 运行；结果直接给出 **Save as Test / Run again**。空工作区可点 **Use sample Counter** 一键添加示例合约；首次使用也可点 **Guided check** 查看三步网络引导。原始 operation ID 与 JSON 控制台只保留在 `#/advanced`，不再出现在主界面。[首次使用说明与易用性测试任务](docs/GUIDED_CHECK.md)。

当前支持 ME Hub 查询 `me.status`、`me.block`，EVM 合约只读入口 `me.evm.read`，以及由服务端测试账户签名的合约写入 `me.evm.write`。合约入口支持导入 ABI、生成方法参数表单、解码返回值、保存和重跑测试；写入必须经过确认对话框，私钥只保存在服务端。[合约查询说明](docs/CONTRACT_READ.md)、[签名写入说明与真机记录](docs/EVM_WRITE.md)。

示例合约已部署在 ME EVM 测试网（`0xb673a1c3eb67B699B567BadD7653aEe3a63a468A`），部署、`set(7)`、`set(9)`、`set(11)` 的交易哈希与区块见写入说明。计数器仍为本地模拟器；尚未接入浏览器钱包、余额查询、部署界面或原生 MEC 余额。

[真实 ME 查询操作说明与验证记录](docs/ME_READONLY.md)

界面右上角支持 English、简体中文、Português、Español、Deutsch，选择会保存在本机；代码参数与原始链上响应保持不变。[多语言说明](docs/LANGUAGES.md)

测试页现支持多步骤场景：添加/调整步骤、引用前一步响应、顺序运行、失败后跳过和步骤报告。EVM 场景可直接 **Add contract step**，先在对话框选择合约与方法，再填参数；参数和断言都可引用前一步结果，并支持写入后读取断言。保存时会校验合约方法、参数数量和确认字段。旧单操作测试继续可用。[场景操作说明](docs/SCENARIOS.md)

新增 **Activity 页面**：按时间查看运行历史、步骤结果与交易详情（hash / block / gas），可从列表打开单次运行报告。侧栏操作按 **ME network / Local simulator** 分组，可收起或展开，选择会保存在本机。支持按测试筛选、分页加载和两轮结果对比（默认忽略时间戳、耗时、区块高度/哈希、交易哈希、nonce、gas）。Console / Tests / Activity / Contracts / Settings / Advanced / Run report 使用 hash 路由，刷新和浏览器前进/后退不丢页面。

新增 **Contracts 页面**：保存合约名称、地址、ABI；Console 从已保存合约进入，不再每次粘贴 ABI。运行报告新增**失败摘要**（哪一步、期望/实际、tx、下一步）和 **Executed as 0x…** 签名账户。

Console 已改为合约优先：`/api/contracts/:id/methods` 返回方法元数据，`/call` 与 `/write` 由后端完成 ABI 编码、签名和回执；**Save as Test** 一键保存并自动生成断言（读取取当前值，写入断言 success）。浏览器端不再为已保存合约解析 ABI。原始 JSON 工作台在 `#/advanced`。

新增 **Settings 页面**：网络、签名账户、语言、Sandbox 集中管理。Sandbox 默认关闭，`counter.*` 等本地模拟器 operation 不再出现在 Tests / Console 主路径；需要时在 Settings 打开。空 Console 提供 **Import contract / Use sample Counter / Guided check** 三个入口。

合约写入成功后可一键保存为 **“写入 + 读取”两步场景**：先上链写入，再读取并断言存储值。创建场景不会发交易；每次运行场景都会重新签名一笔真实交易。

写入未确认时显示 **Pending** 卡片与交易哈希，每 4 秒自动查询回执（也可手动 Check confirmation）；确认后自动回写本地运行记录。查询只读链上收据，不会重新广播交易。

现已适配手机：操作选择、查询、保存测试、重跑和报告阅读，支持五种语言。测试列表与详情在手机上分开显示。[手机使用说明与英文测试清单](docs/MOBILE.md)。当前仍为本地预览，尚未提供公网测试链接。

新增 **iOS / Android App 基础工程**：共用现有 React 界面，通过 HTTPS 和访问令牌连接私有工作台服务器，支持原生复制与测试 JSON 分享。运行 `npm run mobile:ios` / `npm run mobile:android` 打开对应工程；完整构建步骤、当前验证范围和待完成事项见 [Native app guide (English)](docs/NATIVE_APPS.md)。目前还未部署公网后端，手机端完整使用流程和上架尚未完成。

测试页支持 JSON 导入导出：校验文件后创建新副本，保留步骤引用与网络绑定；导入不会自动执行。[导入导出说明与示例](docs/IMPORT_EXPORT.md)。

## 本地产品形态

ME Workbench 是本地优先的开发者工具，不需要公网后端：

```sh
npm run build
npm pack
npm install -g ./me-workbench-0.1.0.tgz
ME_EVM_PRIVATE_KEY=0x… me-workbench
```

默认打开 http://127.0.0.1:4317，数据在 `~/.me-workbench`。也支持 `--port`、`--data`、`--host`、`--no-open` 和 Docker。详见 [本地分发说明](docs/DISTRIBUTION.md)。

开发模式：

```sh
npm install
npm run dev
```

打开 http://127.0.0.1:5173。修改代码后界面自动更新。

运行 `npm test` 检查断言与 API；运行 `npm run build` 完成类型检查和前端构建。

[Demo 操作说明与实现范围](docs/DEMO.md)

[第一阶段验证记录](docs/QA.md)：功能测试、浏览器检查和仍未通过的通用设计检查项。

## 项目规划

- [下一阶段开发计划（2026-12-09）](docs/PLAN_2026-12-09.md)：按 12 月 21 日官方截止重排的 P0/P1、验收标准与排期。
- [Today's testing handoff — December 1](docs/TODAY.md): Current progress, independent startup and testing checklist, and proposed development/testing split.
- [产品需求与 MVP](docs/PRD.md)：目标用户、12 月 12 日交付范围、UI 页面、功能验收和技术风险。
- [Product Requirements and MVP (English)](docs/PRD.en.md): Scope, UI pages, feature acceptance criteria, technical validation, and delivery targets for teammates.
- [双人开发规划](docs/ROADMAP.md)：基于现有 Demo 的两人分工、每日交付与里程碑。
- [Two-Person Task Plan (English)](docs/TASKS.md): historical November 30 planning baseline; current status is tracked in README and the plan above.

内部 MVP 目标日期为 2026 年 12 月 12 日（香港时间，UTC+8）；HARBOR 官方提交截止为 **2026 年 12 月 21 日 15:59 UTC**（香港时间 23:59）。已确认按 2 人、每人每天 3–4 小时作为开发排期基线，具体姓名分工待分配。
