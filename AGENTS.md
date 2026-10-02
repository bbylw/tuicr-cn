# AGENTS.md

## 本地预览：默认使用 portless

本项目的本地预览统一通过 **portless** 暴露为具名 HTTPS 域名，不要使用
`http://localhost:<port>` 之类的裸端口地址，也不要再用 `python -m http.server` 之类的
临时静态服务器。

| 用途 | 命令 | 地址 |
| --- | --- | --- |
| 预览构建产物（`dist/`） | `portless tuicr bunx astro preview` | https://tuicr.localhost |
| 开发服务器（热更新） | `portless tuicr bunx astro dev` | https://tuicr.localhost |

- 应用名固定为 **`tuicr`**，因此对外地址稳定为 `https://tuicr.localhost`。
- 端口是动态分配的，**不要硬编码**；启动后用 `portless list` 读取真实路由与端口。
- 代理未运行时执行 `portless proxy start`；`portless doctor` 可做只读健康检查。
- 停止预览：`portless prune`（或在启动终端按 Ctrl+C）。
- 非交互环境（无 TTY / CI）请先 `portless proxy start`，再启动应用。

### 预览前的准备

- 改动 `public/` 或源码后需先构建：`bun run build`（即 `astro build`），再预览。
- 类型检查：`bunx tsc --noEmit`。

## 项目约定

- 包管理器：**Bun**（用 `bun` / `bunx`，不要用 npm / pnpm / yarn）。
- 构建产物 `dist/`、依赖 `node_modules/`、`.astro/` 已在 `.gitignore` 中忽略。
