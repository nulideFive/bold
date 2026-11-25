# 个人博客项目

基于 Vue3 + Ant Design Vue 构建的现代化个人博客系统。

## 功能特性

- ✨ **现代化框架**: 使用 Vue3 + Composition API
- 🎨 **优雅UI**: 集成 Ant Design Vue 组件库
- 📝 **Markdown支持**: 支持 Markdown 文章编写和渲染
- 🌈 **主题切换**: 支持亮色/暗色主题切换
- 📱 **响应式设计**: 完美适配移动端和桌面端
- 🔍 **搜索功能**: 支持文章标题和内容搜索
- 🏷️ **分类标签**: 文章分类和标签管理
- 💫 **代码高亮**: 使用 Prism.js 进行代码语法高亮

## 技术栈

- **前端框架**: Vue 3
- **路由管理**: Vue Router 4
- **状态管理**: Pinia
- **UI组件库**: Ant Design Vue 4.x
- **构建工具**: Vite
- **样式处理**: Less
- **Markdown解析**: markdown-it
- **代码高亮**: Prism.js
- **日期处理**: dayjs

## 项目结构

```
src/
├── components/        # 公共组件
│   ├── Header/       # 头部导航组件
│   └── Footer/       # 底部组件
├── views/            # 页面组件
│   ├── Home/         # 首页
│   ├── ArticleList/  # 文章列表页
│   ├── ArticleDetail/# 文章详情页
│   └── About/        # 关于页面
├── router/           # 路由配置
├── stores/           # Pinia状态管理
│   ├── article.js    # 文章状态
│   └── theme.js      # 主题状态
├── utils/            # 工具函数
├── assets/           # 静态资源
│   ├── styles/       # 样式文件
│   ├── images/       # 图片资源
│   └── icons/        # SVG图标
└── data/             # 数据文件
    └── articles/     # Markdown文章
```

## 快速开始

### 环境要求

- Node.js >= 16
- npm >= 8

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 主要功能

### 1. 文章管理
- 支持 Markdown 格式文章
- 自动提取文章元数据（标题、日期、分类、标签）
- 文章列表分页显示
- 文章详情页面展示

### 2. 搜索和筛选
- 全文搜索功能
- 按分类筛选
- 按标签筛选
- 搜索结果高亮

### 3. 主题系统
- 亮色/暗色主题切换
- 主题色彩自定义
- 响应式设计适配

### 4. 用户体验
- 文章目录导航
- 阅读进度指示
- 相关文章推荐
- 社交分享功能

## 开发指南

### 添加新文章

1. 在 `src/data/articles/` 目录下创建 Markdown 文件
2. 在文件头部添加元数据：

```markdown
---
title: 文章标题
date: 2024-01-01
category: 分类名称
tags: [标签1, 标签2]
---

文章内容...
```

### 自定义主题

在 `src/assets/styles/global.less` 中修改 CSS 变量：

```less
:root {
  --primary-color: #1890ff;
  --text-color: #333;
  --background-color: #fff;
}
```

### 添加新组件

1. 在 `src/components/` 目录下创建组件文件夹
2. 创建 `index.vue` 文件
3. 在需要的地方引入并使用

## 部署

### Vercel 部署

1. 将代码推送到 GitHub
2. 在 Vercel 中导入项目
3. 设置构建命令为 `npm run build`
4. 设置输出目录为 `dist`

### Netlify 部署

1. 将代码推送到 GitHub
2. 在 Netlify 中连接 GitHub 仓库
3. 设置构建命令为 `npm run build`
4. 设置发布目录为 `dist`

## 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 许可证

MIT License

## 联系方式

如有问题或建议，请通过以下方式联系：

- 邮箱: developer@example.com
- GitHub: https://github.com/yourusername

---

⭐ 如果这个项目对你有帮助，请给个 Star！