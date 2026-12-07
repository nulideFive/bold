# Nuxt 部署

## 本地 SQLite

不需要 Docker 或单独安装数据库服务。在项目根目录操作，使用 Node.js 22.22.3+ 或 24.15.0+（以 package.json engines 为准）。首次使用时，将 `.env.example` 复制为 `.env`，设置随机发布口令。已有 `.env` 时保留原配置。

```sh
npm ci
npm run migrate:db
npm run dev
```

打开 http://127.0.0.1:5173。文章保存在 `data/blog.sqlite` 的 `blog_articles` 表中；标签以 JSON 数组保存。首次迁移导入 6 篇内置文章，重复执行不会覆盖已有数据。编辑器发布时填写 `.env` 中的 `NUXT_BLOG_PUBLISH_TOKEN`。

迁移已有文章 JSON 时可运行 `npm run migrate:db -- /path/to/articles.json`，格式为文章对象数组，字段与内置文章一致。相同 ID 保留数据库中的版本；导入失败会回滚整批数据。

`NUXT_DATABASE_PATH` 默认是 `data/blog.sqlite`，相对服务启动目录，也可指定绝对路径。数据库文件与 `.env` 都不会提交 Git。备份或搬家时先停止 Node 服务，再复制数据库文件和 `.env`，恢复后从项目根目录启动。图片和字体仍是项目文件；草稿、旧浏览器文章与聊天记录仍在原浏览器的 localStorage，不随数据库复制。

## Node 服务

```sh
npm ci
npm run migrate:db
npm test
npm run build
npm start
```

生产服务使用 `NUXT_DATABASE_PATH`、`NUXT_BLOG_PUBLISH_TOKEN` 和可选的 `NUXT_DEEPSEEK_API_KEY`。直接运行构建产物时通过系统环境变量注入；从项目根目录使用本地 `.env` 可运行 `node --env-file=.env .output/server/index.mjs`。

入口为 `.output/server/index.mjs`，默认端口 3000，可设置 `PORT` 与 `HOST`。必须部署完整 `.output` 目录，旧 Vite 的 `dist` 和 SPA 回退规则不再适用。

## 托管平台

SQLite 版本需要可持久写入的磁盘和 Node 服务，适合本机或有持久磁盘的服务器。仓库保留的 Vercel/Netlify 配置不能提供持久 SQLite 文件；在这些平台上线前需要改用外部持久数据库。

如需 AI 助手，配置服务端变量 `NUXT_DEEPSEEK_API_KEY`；不配置也能部署博客。不要把密钥放到 `runtimeConfig.public`、`VITE_` 变量或源码中。公开启用 AI 接口前接入身份验证与限流。

公开发布需在服务端设置 `NUXT_BLOG_PUBLISH_TOKEN`。站长在编辑器发布时输入口令，缺少服务端口令时只开放文章读取。生产环境通过 HTTPS 使用编辑器。

## 验收

- `/`、`/articles`、`/article/1`、`/about`、`/editor` 可直达和刷新。
- 查看网页源代码即可看到数据库文章正文与页面标题。
- 编辑器预览、保存草稿及本地发布可用。
- 原站点的 localStorage 不会删除；只有继续使用相同协议、主机和端口，才能读取原浏览器中的数据。
- 编辑器发布的文章写入 `blog_articles`；重启 Node 后仍可读取。
