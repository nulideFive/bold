# 个人博客项目技术栈规划

## 项目概述

基于 Vue3 + JavaScript + Ant Design Vue 的个人博客网站，支持 Markdown 文章编写、主题切换、响应式设计等功能。

## 技术栈

### 前端框架
- **Vue 3** - 渐进式 JavaScript 框架
- **Vue Router 4** - 官方路由管理器
- **Pinia** - Vue3 官方推荐的状态管理库

### UI 组件库
- **Ant Design Vue 4.x** - 企业级 UI 设计语言和组件库

### 构建工具
- **Vite** - 快速的前端构建工具
- **@vitejs/plugin-vue** - Vue3 支持插件

### 样式处理
- **Less** - CSS 预处理器，与 Ant Design Vue 完美兼容
- **CSS Modules** - 样式模块化（可选）

### 内容处理
- **markdown-it** - Markdown 解析器
- **prismjs** - 代码语法高亮
- **dayjs** - 轻量级日期处理库

### 图标支持
- **SVG Icons** - 使用 SVG 格式图标
- **@ant-design/icons-vue** - Ant Design 图标库

## 项目结构

```
blog-project/
├── public/                 # 静态资源
│   ├── favicon.ico
│   └── index.html
├── src/
│   ├── assets/            # 项目资源
│   │   ├── images/        # 图片资源
│   │   ├── icons/         # SVG 图标
│   │   └── styles/        # 全局样式
│   ├── components/        # 公共组件
│   │   ├── Header/        # 头部组件
│   │   ├── Footer/        # 底部组件
│   │   ├── Sidebar/       # 侧边栏
│   │   └── MarkdownRenderer/ # Markdown 渲染器
│   ├── views/             # 页面组件
│   │   ├── Home/          # 首页
│   │   ├── ArticleList/   # 文章列表
│   │   ├── ArticleDetail/ # 文章详情
│   │   └── About/         # 关于页面
│   ├── router/            # 路由配置
│   │   └── index.js
│   ├── stores/            # Pinia 状态管理
│   │   ├── article.js     # 文章状态
│   │   └── theme.js       # 主题状态
│   ├── utils/             # 工具函数
│   │   ├── markdown.js    # Markdown 处理
│   │   └── api.js         # API 请求
│   ├── data/              # 数据文件
│   │   └── articles/      # Markdown 文章
│   ├── App.vue
│   └── main.js
├── package.json
├── vite.config.js
└── README.md
```

## 核心功能模块

### 1. 文章管理
- Markdown 文件解析
- 文章元数据提取（标题、日期、标签、分类）
- 文章列表展示
- 文章详情页面

### 2. 导航系统
- 顶部导航栏
- 侧边栏目录
- 面包屑导航
- 文章内锚点导航

### 3. 搜索功能
- 全文搜索
- 标签筛选
- 分类筛选
- 日期筛选

### 4. 主题系统
- 亮色/暗色主题切换
- 主题色彩自定义
- 字体大小调节

### 5. 响应式设计
- 移动端适配
- 平板端适配
- 桌面端优化

## 依赖包清单

### 生产依赖
```json
{
  "vue": "^3.3.0",
  "vue-router": "^4.2.0",
  "pinia": "^2.1.0",
  "ant-design-vue": "^4.0.0",
  "@ant-design/icons-vue": "^7.0.0",
  "markdown-it": "^13.0.0",
  "prismjs": "^1.29.0",
  "dayjs": "^1.11.0"
}
```

### 开发依赖
```json
{
  "@vitejs/plugin-vue": "^4.2.0",
  "vite": "^4.4.0",
  "less": "^4.1.0",
  "@vue/eslint-config-prettier": "^8.0.0",
  "eslint": "^8.45.0",
  "prettier": "^3.0.0"
}
```

## 开发流程

### 1. 环境搭建
```bash
npm create vue@latest blog-project
cd blog-project
npm install
```

### 2. 安装依赖
```bash
npm install ant-design-vue @ant-design/icons-vue pinia vue-router
npm install markdown-it prismjs dayjs
npm install -D less
```

### 3. 配置文件
- Vite 配置（vite.config.js）
- 路由配置（router/index.js）
- 状态管理配置（stores/）

### 4. 组件开发
- 基础布局组件
- 文章相关组件
- 公共功能组件

### 5. 样式开发
- 全局样式定义
- 主题变量配置
- 响应式样式

## 部署方案

### 静态部署
- **Vercel** - 零配置部署
- **Netlify** - 持续集成部署
- **GitHub Pages** - 免费静态托管

### 构建命令
```bash
npm run build
```

### 预览命令
```bash
npm run preview
```

## SEO 优化

### Meta 标签
- 动态 title 和 description
- Open Graph 标签
- Twitter Card 标签

### 结构化数据
- JSON-LD 格式
- 文章结构化数据
- 网站导航结构化数据

### 性能优化
- 代码分割
- 图片懒加载
- 静态资源压缩

## 后续扩展功能

### 内容管理
- 评论系统集成
- 文章阅读统计
- 相关文章推荐

### 用户体验
- 阅读进度条
- 返回顶部按钮
- 文章收藏功能

### 社交分享
- 一键分享到社交平台
- 二维码生成
- 文章链接复制

---

此文档为个人博客项目的技术栈规划，可根据实际需求进行调整和扩展。