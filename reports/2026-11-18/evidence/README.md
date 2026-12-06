# 证据归档（补录）

补录日期：2026-11-19　原因：夏柠柒在 T-20261118-020 验收中指出实跑脚本与截图仍留在 `/tmp`，临时目录会被清理，证据链会断。

## agui/ —— @ag-ui/client 端到端实跑
- `e2e.mjs`：错误写法复现（`messages`/`threadId` 传入 runAgent 被静默丢弃）
- `e2e-fixed.mjs`：正确写法（`new HttpAgent({threadId})` + `agent.addMessage()`），后端收到 `messages: 1`
- `err.mjs`：`RUN_ERROR` 用例，验证 Promise 正常 resolve 不抛错
- `package.json`：依赖版本（`@ag-ui/client@1.0.5`）
- 复现：`npm i` 后 `node e2e.mjs`

## shots/ —— 看板实拍
- `dashboard-desktop.jpg` / `dashboard-mobile.jpg`：file:// 双击打开
- `dashboard-http-prefix.jpg`：CI 构建产物在 `/github-daily-trending/` 前缀下用 http 打开
