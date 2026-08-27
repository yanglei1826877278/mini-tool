# Mini Tool

一个基于 React、TypeScript、Vite 和 TanStack Router 的浏览器端小工具集合。

当前包含“斜着看生成器”：输入横向文字、纵向文字和底部说明后，可实时生成一张 1200 × 1200 PNG 图片。图片处理全部在浏览器本地完成，不会上传输入内容或生成结果。

## 功能

- 实时预览斜着看文字效果
- 分别设置横向文字、纵向文字和底部说明
- 将当前配置保存在 URL 中并复制分享链接
- 下载生成的 PNG 图片
- 响应式页面与前端路由
- Docker、Nginx 和 Cloudflare Workers 部署支持

## 技术栈

- React 19
- TypeScript 6
- Vite 8
- TanStack Router
- Tailwind CSS 4
- Vitest、Testing Library 和 Playwright

## 本地开发

环境要求：

- Node.js 22.12 以上、23 以下；项目使用 22.23.1
- pnpm 9.15.0

```bash
git clone https://github.com/yanglei1826877278/mini-tool.git
cd mini-tool
pnpm install --frozen-lockfile
pnpm dev
```

开发服务器启动后，按照终端输出的地址访问项目。

## 可用命令

```bash
pnpm dev          # 启动开发服务器
pnpm typecheck    # TypeScript 类型检查
pnpm lint         # ESLint 检查
pnpm test         # 运行单元测试
pnpm test:e2e     # 运行 Playwright 端到端测试
pnpm build        # 构建生产文件到 dist
pnpm preview      # 本地预览生产构建
```

首次运行端到端测试前需要安装 Chromium：

```bash
pnpm exec playwright install chromium
pnpm test:e2e
```

## Docker 部署

项目使用多阶段镜像：Node.js 负责构建，Nginx 负责托管生产静态文件。

```bash
docker build -t mini-tool:latest .
docker run -d \
  --name mini-tool \
  --restart unless-stopped \
  -p 8080:80 \
  mini-tool:latest
```

启动后访问 `http://localhost:8080`。`/healthz` 是容器健康检查端点，Nginx 已为 TanStack Router 配置 SPA fallback。

服务器更新项目：

```bash
cd /path/to/mini-tool
git pull --ff-only
docker build -t mini-tool:latest .
docker rm -f mini-tool
docker run -d \
  --name mini-tool \
  --restart unless-stopped \
  -p 8080:80 \
  mini-tool:latest
```

## Cloudflare Workers 部署

项目也支持通过 Workers Static Assets 部署。首次使用前先完成 Wrangler 登录：

```bash
pnpm exec wrangler login
pnpm cf:dry-run
pnpm cf:deploy
```

`pnpm cf:deploy` 会构建项目并发布到 Cloudflare，请确认已登录正确的 Cloudflare 账户。

## 项目结构

```text
src/
├── components/      通用组件
├── data/            工具列表与元数据
├── lib/xzk/         斜着看图片生成逻辑
├── routes/          TanStack Router 页面路由
└── styles.css       全局样式
tests/e2e/            Playwright 端到端测试
Dockerfile            Docker 多阶段构建配置
nginx.conf            Nginx 静态站点配置
wrangler.jsonc        Cloudflare Workers 配置
```
