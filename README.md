# 工具箱

一个基于 Vite、React、TypeScript 与 TanStack Router 的本地优先小工具站。首个工具是“斜着看生成器”，图片生成完全在浏览器中完成。

## 本地开发

需要 Node.js 22.12+（项目使用 22.23.1）和 pnpm 9.15.0。

```powershell
cd I:\Project\github-project\xiezhekan-generator
pnpm install
pnpm dev
```

## 质量检查

```powershell
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

首次运行浏览器端测试前，按需安装 Chromium（会下载浏览器文件）：

```powershell
pnpm exec playwright install chromium
pnpm test:e2e
```

## Cloudflare Workers

静态构建产物通过 Workers Static Assets 部署：

```powershell
pnpm cf:dry-run
pnpm deploy
```

`pnpm deploy` 会连接 Cloudflare 并产生真实部署，请先完成 Wrangler 登录。

## Docker

```powershell
docker build -t xiezhekan-toolbox .
docker run --rm -p 8080:80 xiezhekan-toolbox
```

打开 `http://localhost:8080`。容器提供 `/healthz` 健康检查端点，并对前端路由启用 SPA fallback。
