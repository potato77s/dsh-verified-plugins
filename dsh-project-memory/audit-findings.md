# Audit Findings: dsh-project-memory

**Scanned:** 11 TypeScript files

## Network (0 findings)

*No findings*

## Filesystem (0 findings)

*No findings*

## Shell (0 findings)

*No findings*

## Credentials (8 findings)

- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:59` — `// 只等真正用到的两项：`inputTriggers` 是注册入口，`sessions` 用来消费触发 token。`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\locales.ts:101` — `'settings.llmQueryExpansion.hint': '让模型先改写几条变体查询再检索，命中更准，但会消耗 token。',`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\locales.ts:203` — `'settings.llmQueryExpansion.hint': 'Ask the model for a few query variants before search: better recall, spends tokens.'`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\slash.ts:61` — `/** 会话服务（`sessions`）：把 sessionId 换回会话 scope，用于消费触发 token。 */`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\slash.ts:98` — `* 把触发 token 从草稿里删掉（span 做 CAS：草稿被改过就拒绝，什么都不动）。`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\slash.ts:106` — `return scope.bail(scope, 'slash/input-consume-token', {`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\slash.ts:110` — `console.warn('[dsh-project-memory] slash token consume failed:', err)`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\slash.ts:116` — `* 一次菜单点击：消费掉触发 token 后**直接打开面板的对应页** —— 这三行是「打开某个视图」不是`

## Browser (0 findings)

*No findings*

## CN/WeChat Findings

### wechat (0)

*No findings*

### cn_apis (0)

*No findings*

### cn_chars (340)

- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:4` — `* dsh web (rc.1) 的 client 插件契约为 cordis client plugin：`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:5` — `*   export const inject = [<client 服务名>...]`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:8` — `* 本插件**不用顶层 `inject` 声明必需服务**（见 services.ts）：它是装配期门控，缺一项宿主`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:9` — `* 就根本不调用 apply()，表现是"插件出问题、界面上却静默消失"。服务改由 `service()` 现场探测，`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:10` — `* 缺了照常挂载、面板上显示原因、日志里打一条点名缺失项的告警。`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:12` — `* 面板注册进 `shell.overlay`（Frame 级浮动层，additive 列表槽）：`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:13` — `* 该槽由 ui-layout 的 AppFrame 声明渲染（scope root，独立于滚动容器），`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:14` — `* 默认 click-through，条目自身需开启 pointer-events。`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:16` — `* 只依赖宿主 seed 提供的模块（react / dsh-client-ui-primitives），`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:17` — `* 数据经 remote.commands.execute 执行 /tasks 命令获取 JSON 快照。`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:19` — `* 另有一个可选增强：自建的 `/` 菜单源（slash.ts），把三条命令收进一个带图标和`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:20` — `* 小节标题的「工作流」组。它**整体是可选的**——宿主没有 slash 触发器服务时静默跳过。`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:36` — `* 顶层 `inject` **留空**（必需服务的软依赖清单在 services.ts 的 `REQUIRED_SERVICES`）。`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:38` — `* 这不是省略，而是契约选择：cordis 的顶层 inject 是装配期门控，缺一项就根本不调用`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:39` — `* `apply()` —— 整个 client 半边静默消失。留空后 apply() 一定会被调用，服务缺失由`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:40` — `* `missingServices()` 在运行时说清楚（面板上显示 + 日志告警）。`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:45` — `* 注册自建的 `/` 菜单源（见 slash.ts）。`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:47` — `* 整段都是**可选增强**：宿主没有 `inputTriggers` 服务、或该服务换了契约时，绝不能因此`
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:48` — `* 让整个 client 插件挂掉——那会连任务面板一起消失。`inputTriggers` 因此不进任何 `inject``
- `Q:\DEVIN\dsh-plugin-ops\verified\dsh-project-memory\src\client\client.ts:49` — `* 声明，而是走嵌套 `ctx.inject` + 两层 try/catch（顶层 inject 未满足时 cordis 根本不会`
- ... and 320 more

