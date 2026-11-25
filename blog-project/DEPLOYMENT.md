# Nuxt 部署

## Node 服务

```sh
npm ci
npm test
npm run build
npm start
```

入口为 `.output/server/index.mjs`，默认端口 3000，可设置 `PORT` 与 `HOST`。必须部署完整 `.output` 目录，旧 Vite 的 `dist` 和 SPA 回退规则不再适用。

## Vercel / Netlify

项目根目录设为 `blog-project`，使用仓库内的 `vercel.json` 或 `netlify.toml`。Nuxt/Nitro 自动选择对应部署适配器。Node 版本需满足 `package.json` 的 engines。

如需 AI 助手，配置服务端变量 `NUXT_DEEPSEEK_API_KEY`；不配置也能部署博客。不要把密钥放到 `runtimeConfig.public`、`VITE_` 变量或源码中。公开启用 AI 接口前接入身份验证与限流。

## 验收

- `/`、`/articles`、`/article/1`、`/about`、`/editor` 可直达和刷新。
- 查看网页源代码即可看到内置文章正文与页面标题。
- 编辑器预览、保存草稿及本地发布可用。
- 原站点的 localStorage 不会删除；只有继续使用相同协议、主机和端口，才能读取原浏览器中的数据。
- 本地发布仍只保存在用户浏览器，不是服务端持久化。
