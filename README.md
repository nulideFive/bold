# 博客

基于 Nuxt 4、Vue 3、Pinia 和 Ant Design Vue。首页、归档、文章详情与关于页支持服务端渲染；编辑器保留 Markdown 预览、草稿和本地发布。

## 运行

需要 Node.js 22.22.3+ 或 24.15.0+（以 package.json engines 为准）。

```sh
npm ci
npm run migrate:db
npm run dev
```

开发地址为 http://127.0.0.1:5173。保持这个地址可继续读取原 Vite 站点在同源 localStorage 中的草稿、已发布文章与聊天记录。

```sh
npm test
npm run build
npm start
```

生产服务默认监听 3000，可用 PORT 修改。`npm run preview` 也可预览生产构建。

## 结构

- `nuxt.config.ts`：框架、全局样式与服务端配置
- `src/app.vue`：公共外壳
- `src/pages/`：文件路由；`article/[id].vue` 为文章详情
- `src/stores/article.js`：服务端初始文章与客户端本地文章合并
- `src/plugins/`：UI 样式与客户端初始化
- `server/api/chat.post.js`：AI 助手服务端代理

文章保存在项目内的 SQLite 文件 `data/blog.sqlite`，不需要 Docker 或数据库服务。首次运行 `npm run migrate:db` 会创建表并导入内置文章，重复运行不会覆盖已有文章。`src/mock/articles.js` 只作为初始导入数据，网页读取数据库。

## AI 助手

在本地 `.env` 或部署平台配置 `NUXT_DEEPSEEK_API_KEY`，不要使用 `VITE_` 前缀暴露密钥。密钥只由服务端读取；未配置时接口返回 503，其他页面仍可正常使用。公开部署启用此付费接口前应接入身份验证和请求限流。

将 `.env.example` 复制为 `.env`，设置 `NUXT_BLOG_PUBLISH_TOKEN`，然后在编辑器的发布对话框里输入相同口令。可通过 `NUXT_DATABASE_PATH` 修改数据库路径（相对项目启动目录）。数据库和 `.env` 不提交 Git；搬家时停止服务，复制数据库文件和本地配置即可。草稿、历史浏览器文章和聊天记录仍保存在浏览器 localStorage 中，不随数据库文件转移。

部署见 [DEPLOYMENT.md](DEPLOYMENT.md)。
