# 博客项目部署指南

## 🚀 快速部署到 Vercel（推荐）

### 步骤1: 安全配置
1. **立即更换API密钥**：去DeepSeek官网重新生成新的API key
2. 删除`.env`文件中的敏感信息，或将其加入`.gitignore`

### 步骤2: 准备代码
```bash
# 确保项目可以正常构建
npm install
npm run build

# 测试构建结果
npm run preview
```

### 步骤3: 部署到Vercel
```bash
# 安装Vercel CLI
npm i -g vercel

# 登录Vercel
vercel login

# 部署项目
vercel

# 跟随命令行提示完成配置
```

### 步骤4: 配置环境变量
1. 访问 [vercel.com](https://vercel.com)
2. 进入你的项目设置
3. 在Environment Variables中添加：
   ```
   VITE_DEEPSEEK_API_KEY=你的新API密钥
   VITE_APP_TITLE=个人博客
   VITE_APP_DESCRIPTION=基于Vue3构建的现代化个人博客系统
   ```
4. 重新部署项目

## 🌐 其他部署方案

### Netlify
1. 访问 [netlify.com](https://netlify.com)
2. 拖拽`dist`文件夹到部署页面
3. 在Site settings > Environment variables中配置API密钥

### GitHub Pages
1. 推送代码到GitHub
2. 在仓库设置中启用Pages
3. 配置GitHub Actions自动构建

## 🔒 安全注意事项

1. **永远不要**将API密钥提交到Git仓库
2. 使用环境变量管理敏感配置
3. 定期更换API密钥
4. 设置API密钥的使用限制

## 📝 需要的文件

项目中已包含：
- `vercel.json` - Vercel部署配置
- `.env.production` - 生产环境配置
- `package.json` - 依赖和构建脚本

## 🎯 部署后验证

部署完成后，访问你的网站URL，检查：
- [ ] 页面正常加载
- [ ] AI助手功能正常
- [ ] 响应式设计在移动端正常
- [ ] 所有路由正常工作

## 📞 获取帮助

如果遇到问题：
1. 检查构建日志
2. 确认环境变量配置正确
3. 验证API密钥有效性