# ME Workbench 产品化方向（v1）

日期：2026-12-09
状态：待团队确认；确认后按 M1 → M2 → M3 执行。

> 2026-12-09 进度：Contracts 对象/页面、Console 已保存合约入口、失败摘要、签名账户可见已完成；本地 CLI/tarball/Docker 交付已接通。Sandbox 降级、空状态模板和可选只读公网 demo 仍待做。
>
> 2026-12-09 17:10：Console 已改为合约优先；operation ID、ABI 粘贴、区块高度移入 `#/advanced`。ABI 方法元数据、编码、签名与一键保存测试已交给后端（methods/call/write/save-test）。空工作区可一键加载示例 Counter；网络、签名账户、语言和 Sandbox 收进 Settings，Sandbox 默认关闭。
>
> 交付形态：本地优先。`me-workbench` 单进程同源托管 API + 页面，数据在 `~/.me-workbench`；公网只做试用/分享，不是产品必需。

---

## 1. 一句话定位

**ME Workbench 是面向 ME Network 开发者的合约测试工作台：把一次合约调用变成可重复、可对比、可分享的链上回归测试。**

不是“ME 网络调试器”，不是“演示计数器”，也不是“测试标签页 + 一堆 JSON”。

## 2. 用户与任务

- 用户：正在 ME 上集成合约的开发者 / 2–5 人小团队。
- 现状：能发交易，但每次改动靠手工点、手工记、手工对比。
- 任务：**改完合约或参数后，用 30 秒确认行为没有回归，并留下可复查的记录。**

## 3. 核心闭环

```
添加合约 → 调用/探测 → 保存断言 → 重跑 → 查看报告/对比 → 分享
```

这条闭环必须像产品一样顺滑，而不是像工程 demo 一样需要解释。

## 4. 信息架构

| 页面 | 作用 | 主要内容 |
| --- | --- | --- |
| **Console** | 日常入口 | 选择已保存合约 → 方法/参数 → 执行 → 结果 → Save as Test |
| **Contracts** | 产品的地基 | 合约名称、地址、网络、ABI；新增/编辑/删除；Open in Console |
| **Tests** | 资产 | 测试/场景列表、编辑器、运行、导入导出 |
| **Runs** | 证据 | 运行历史、筛选、报告、两轮对比、交易详情 |
| **Settings** | 可信度 | 工作区名称、网络、签名地址（只读）、访问令牌、Sandbox 开关 |

Sandbox（本地计数器）不再是一级导航，也不与 ME 操作并列；它放在 Settings 的 “Sandbox” 开关后面，或独立的 `/sandbox` 开发页。

## 5. 当前“demo 感”清单（要处理）

1. 侧栏把 `Local simulator` 和真实 ME 操作并列成一级分组。
2. 顶部 `Preview`、侧栏 `Phase 01`、`v0.1`、`Local workspace / Personal project`。
3. 默认首页是 “Your first check / 无需钱包” 的引导，而不是产品工作区。
4. 首次启动自动塞入 “Counter returns…” / “Demo environment…” 两个示例测试。
5. E2E 生成的运行记录混进 Activity，看起来像假数据。
6. 合约 ABI 每次重新粘贴，没有“已保存合约”这个对象。
7. 长段解释性文案（EVM 只读、服务端签名、Testnet only…）占据主界面。
8. Footer 暴露 `Execution log`、`ME EVM adapter`、`Local storage`。
9. Tests 把报告藏在详情里；Activity 更像日志而不是 Runs。
10. 没有空状态/模板，首屏直接被示例数据填满。

## 6. 数据模型新增

```ts
interface SavedContract {
  id: string;
  name: string;
  address: string;
  networkId: 'me-evm-400';
  abi: unknown[];
  createdAt: string;
  updatedAt: string;
}
```

- `WorkspaceState.contracts: SavedContract[]`，旧数据读取时回退为空数组。
- 测试/场景保存 `contractId`（可选），报告可以反查合约。
- API：`GET/POST/PUT/DELETE /api/contracts`，与 tests/runs 同级。
- Console 从已保存合约选择；ABI 管理从 Console 移到 Contracts。

## 7. 里程碑

### M1（2 天）产品地基

- Contracts 数据模型 + API + 页面（新增/编辑/删除/Open in Console）。
- Console 选择合约，不再默认粘贴 ABI；保留 “Paste ABI once” 的高级入口。
- 移除一级 `Local simulator` 分组，Sandbox 收进 Settings。
- 移除 `Preview`、`Phase 01`、`v0.1`、`Local workspace / Personal project`。
- 首启空状态：没有合约 → “Add your first contract”；没有测试 → 模板（Network health / Counter read / Write + read）。
- 不再自动种入示例测试；旧示例保留为可选模板。
- 清理本地 `.data` 的 E2E 运行记录（演示前单独处理）。

**验收**：全新工作区 → 添加 Counter 合约 → Console 读 `get()` → Save as Test → Tests 运行 → Runs 看到报告 → 刷新全部保留；首屏没有任何示例测试或 “Preview” 标签。

### M2（2 天）可信度与工作区

- Settings：工作区名称、网络信息、签名地址（只读）、Sandbox 开关、访问令牌说明。
- Nav 重命名：Workbench → Console，Activity → Runs；报告成为 Runs 的一等页面。
- 文案收缩：主界面只保留动作所需的短提示；长解释移到 Quick guide / docs。
- Footer 改成产品状态：网络、连接状态、当前工作区；日志收进可展开面板。
- 移动端 IA：操作选择改为分组底部弹层；Contracts/Tests/Runs 三页在 390px 可用。

### M3（2 天）交付

- 公网 HTTPS 体验入口（或明确的本地运行说明）。
- Android/iOS 真机走查：Capacitor 壳、token 连接、写入确认、pending 轮询。
- 英文产品说明 + 3–5 分钟 Demo 视频。

## 8. 暂不做

- Rollapp 全生命周期、EVM/WASM 双环境、浏览器内 IDE、AI 错误解释、多链、团队权限、定时任务。
- 浏览器钱包：本轮继续服务端测试账户签名，产品上明确“Workspace signer”，不假装是用户钱包。

## 9. 判断标准

每加一个界面元素，问三个问题：

1. 它属于用户的哪个任务？
2. 没有它，用户能不能完成核心闭环？
3. 它看起来像产品，还是像工程调试面板？

回答不了第 1 条，就不该出现在一级界面。
