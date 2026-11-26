# Nuxt 部署

## Node 服务

```sh
npm ci
npm test
npm run build
npm start
```

首次配置 PostgreSQL 时，在部署环境设置 `NUXT_DATABASE_URL`，本地临时迁移可在同一变量下运行 `npm run migrate:db`。脚本创建 `blog_articles` 表并导入 6 篇内置文章，重复执行不会覆盖已有文章。

入口为 `.output/server/index.mjs`，默认端口 3000，可设置 `PORT` 与 `HOST`。必须部署完整 `.output` 目录，旧 Vite 的 `dist` 和 SPA 回退规则不再适用。

## Vercel / Netlify

项目根目录设为 `blog-project`，使用仓库内的 `vercel.json` 或 `netlify.toml`。Nuxt/Nitro 自动选择对应部署适配器。Node 版本需满足 `package.json` 的 engines。

如需 AI 助手，配置服务端变量 `NUXT_DEEPSEEK_API_KEY`；不配置也能部署博客。不要把密钥放到 `runtimeConfig.public`、`VITE_` 变量或源码中。公开启用 AI 接口前接入身份验证与限流。

公开发布需在服务端设置 `NUXT_BLOG_PUBLISH_TOKEN`。站长在编辑器发布时输入口令，缺少服务端口令时只开放文章读取。生产环境通过 HTTPS 使用编辑器。

## 验收

- `/`、`/articles`、`/article/1`、`/about`、`/editor` 可直达和刷新。
- 查看网页源代码即可看到内置文章正文与页面标题。
- 编辑器预览、保存草稿及本地发布可用。
- 原站点的 localStorage 不会删除；只有继续使用相同协议、主机和端口，才能读取原浏览器中的数据。
- 配置 PostgreSQL 后，编辑器发布的文章写入 `blog_articles`，可在不同设备读取。
