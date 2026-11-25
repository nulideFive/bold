<template>
  <div class="editor-container">
    <div class="editor-header">
      <div class="container">
        <div class="header-content">
          <h2>写文章</h2>
          <div class="header-actions">
            <a-button @click="saveDraft">保存草稿</a-button>
            <a-button type="primary" @click="publishArticle">发布文章</a-button>
          </div>
        </div>
      </div>
    </div>

    <div class="editor-content">
      <div class="editor-left">
        <!-- 文章标题 -->
        <div class="title-input">
          <a-input
            v-model:value="articleForm.title"
            placeholder="请输入文章标题..."
            size="large"
            class="title-field"
          />
        </div>

        <!-- 文章分类和标签 -->
        <div class="meta-inputs">
          <a-row :gutter="16">
            <a-col :span="12">
              <a-select
                v-model:value="articleForm.category"
                placeholder="选择分类"
                style="width: 100%"
                :options="categoryOptions"
              />
            </a-col>
            <a-col :span="12">
              <a-select
                v-model:value="articleForm.tags"
                mode="tags"
                placeholder="添加标签"
                style="width: 100%"
                :max-tag-count="5"
              />
            </a-col>
          </a-row>
        </div>

        <!-- Markdown 编辑器 -->
        <div class="markdown-editor">
          <div class="editor-toolbar">
            <a-space>
              <a-button size="small" @click="insertMarkdown('**', '**')">
                <BoldOutlined />
              </a-button>
              <a-button size="small" @click="insertMarkdown('*', '*')">
                <ItalicOutlined />
              </a-button>
              <a-button size="small" @click="insertMarkdown('\n# ', '')">
                H1
              </a-button>
              <a-button size="small" @click="insertMarkdown('\n## ', '')">
                H2
              </a-button>
              <a-button size="small" @click="insertMarkdown('\n### ', '')">
                H3
              </a-button>
              <a-button size="small" @click="insertMarkdown('\n- ', '')">
                <UnorderedListOutlined />
              </a-button>
              <a-button size="small" @click="insertMarkdown('\n1. ', '')">
                <OrderedListOutlined />
              </a-button>
              <a-button size="small" @click="insertMarkdown('\n> ', '')">
                <FontSizeOutlined />
              </a-button>
              <a-dropdown :trigger="['click']">
                <a-button size="small">
                  <CodeOutlined />
                  <DownOutlined />
                </a-button>
                <template #overlay>
                  <a-menu @click="insertCodeBlock">
                    <a-menu-item key="javascript">JavaScript</a-menu-item>
                    <a-menu-item key="typescript">TypeScript</a-menu-item>
                    <a-menu-item key="vue">Vue</a-menu-item>
                    <a-menu-item key="html">HTML</a-menu-item>
                    <a-menu-item key="css">CSS</a-menu-item>
                    <a-menu-item key="scss">SCSS</a-menu-item>
                    <a-menu-item key="less">Less</a-menu-item>
                    <a-menu-item key="json">JSON</a-menu-item>
                    <a-menu-item key="bash">Bash</a-menu-item>
                    <a-menu-item key="shell">Shell</a-menu-item>
                    <a-menu-item key="python">Python</a-menu-item>
                    <a-menu-item key="java">Java</a-menu-item>
                    <a-menu-item key="php">PHP</a-menu-item>
                    <a-menu-item key="sql">SQL</a-menu-item>
                    <a-menu-item key="markdown">Markdown</a-menu-item>
                    <a-menu-item key="yaml">YAML</a-menu-item>
                    <a-menu-item key="xml">XML</a-menu-item>
                    <a-menu-item key="text">纯文本</a-menu-item>
                  </a-menu>
                </template>
              </a-dropdown>
              <a-button size="small" @click="insertMarkdown('[链接文字](', ')')">
                <LinkOutlined />
              </a-button>
              <a-button size="small" @click="insertImage">
                <PictureOutlined />
              </a-button>
              <a-button size="small" @click="insertTable">
                <TableOutlined />
              </a-button>
              <a-divider type="vertical" />
              <a-button size="small" @click="insertMarkdown('\n---\n', '')">
                分割线
              </a-button>
              <a-button size="small" type="primary" @click="testCodeBlock">
                测试代码块
              </a-button>
            </a-space>
          </div>
          
          <a-textarea
            ref="textareaRef"
            v-model:value="articleForm.content"
            placeholder="请输入文章内容，支持 Markdown 语法..."
            class="content-textarea"
            :auto-size="{ minRows: 20 }"
            @input="onContentChange"
          />
        </div>
      </div>

      <div class="editor-right">
        <div class="preview-header">
          <h3>预览</h3>
          <a-switch v-model:checked="showPreview" />
        </div>
        
        <div v-show="showPreview" class="preview-content">
          <div class="preview-title">
            {{ articleForm.title || '文章标题' }}
          </div>
          
          <div class="preview-meta">
            <a-space>
              <span v-if="articleForm.category">
                <TagOutlined />
                {{ articleForm.category }}
              </span>
              <span v-if="articleForm.tags?.length">
                <TagsOutlined />
                {{ articleForm.tags.join(', ') }}
              </span>
              <span>
                <CalendarOutlined />
                {{ currentDate }}
              </span>
            </a-space>
          </div>
          
          <div 
            class="preview-markdown" 
            v-html="renderedContent"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import MarkdownIt from 'markdown-it'
import Prism from 'prismjs'
import dayjs from 'dayjs'
import {
  BoldOutlined,
  ItalicOutlined,
  UnorderedListOutlined,
  OrderedListOutlined,
  FontSizeOutlined,
  CodeOutlined,
  DownOutlined,
  LinkOutlined,
  PictureOutlined,
  TableOutlined,
  TagOutlined,
  TagsOutlined,
  CalendarOutlined
} from '@ant-design/icons-vue'

// Prism.js 已在 main.js 中全局导入

export default {
  name: 'Editor',
  components: {
    BoldOutlined,
    ItalicOutlined,
    UnorderedListOutlined,
    OrderedListOutlined,
    FontSizeOutlined,
    CodeOutlined,
    DownOutlined,
    LinkOutlined,
    PictureOutlined,
    TableOutlined,
    TagOutlined,
    TagsOutlined,
    CalendarOutlined
  },
  setup() {
    const router = useRouter()
    const textareaRef = ref(null)
    const showPreview = ref(true)
    
    // 文章表单数据
    const articleForm = ref({
      title: '',
      category: '',
      tags: [],
      content: '',
      cover: '',
      excerpt: ''
    })
    
    // 分类选项
    const categoryOptions = ref([
      { label: 'Vue.js', value: 'Vue.js' },
      { label: 'React', value: 'React' },
      { label: 'JavaScript', value: 'JavaScript' },
      { label: 'TypeScript', value: 'TypeScript' },
      { label: 'Node.js', value: 'Node.js' },
      { label: 'CSS', value: 'CSS' },
      { label: '工具', value: '工具' },
      { label: '随笔', value: '随笔' }
    ])
    
    // 当前日期
    const currentDate = computed(() => {
      return dayjs().format('YYYY年MM月DD日')
    })
    
    // 初始化 Markdown 解析器
    const md = new MarkdownIt({
      html: true,
      linkify: true,
      typographer: true,
      highlight: function (str, lang) {
        // 代码高亮处理函数
        let actualLang = lang
        
        // Vue文件特殊处理 - 使用HTML语法高亮
        if (lang === 'vue') {
          try {
            const highlightedCode = Prism.highlight(str, Prism.languages.markup, 'markup')
            return `<pre class="language-html"><code class="language-html">${highlightedCode}</code></pre>`
          } catch (error) {
            console.warn('Vue highlighting failed:', error)
            return `<pre class="language-vue"><code class="language-vue">${md.utils.escapeHtml(str)}</code></pre>`
          }
        }
        
        if (actualLang && Prism.languages[actualLang]) {
          try {
            const highlightedCode = Prism.highlight(str, Prism.languages[actualLang], actualLang)
            return `<pre class="language-${lang}"><code class="language-${lang}">${highlightedCode}</code></pre>`
          } catch (error) {
            console.warn('Prism highlighting failed in editor:', error)
          }
        }
        
        // 如果没有对应语言支持，返回普通代码块
        return `<pre class="language-text"><code class="language-text">${md.utils.escapeHtml(str)}</code></pre>`
      }
    })
    
    // 渲染后的 Markdown 内容
    const renderedContent = computed(() => {
      if (!articleForm.value.content) return '<p class="empty-content">开始写作吧...</p>'
      try {
        const htmlContent = md.render(articleForm.value.content)
        
        // 确保DOM更新后执行语法高亮
        nextTick(() => {
          try {
            // 使用标准的Prism.js高亮
            Prism.highlightAll()
          } catch (error) {
            console.warn('Prism highlighting failed in editor preview:', error)
          }
        })
        
        return htmlContent
      } catch (error) {
        return '<p class="error-content">Markdown 解析错误</p>'
      }
    })
    
    // 插入 Markdown 语法
    const insertMarkdown = (before, after = '') => {
      // 简化方法：直接在内容末尾添加
      const currentContent = articleForm.value.content
      const newContent = currentContent + '\n' + before + after
      
      articleForm.value.content = newContent
      
      // 触发内容变化处理
      onContentChange()
      
      // 尝试聚焦到textarea（如果可以找到的话）
      nextTick(() => {
        try {
          // 多种方式尝试找到 textarea
          let textarea = null
          
          // 方法1：通过ref直接查找
          if (textareaRef.value) {
            if (textareaRef.value.tagName === 'TEXTAREA') {
              textarea = textareaRef.value
            } else if (textareaRef.value.$el) {
              textarea = textareaRef.value.$el.querySelector('textarea')
            } else if (textareaRef.value.querySelector) {
              textarea = textareaRef.value.querySelector('textarea')
            }
          }
          
          // 方法2：通过DOM查找
          if (!textarea) {
            textarea = document.querySelector('.content-textarea textarea')
          }
          
          // 方法3：查找任何textarea
          if (!textarea) {
            textarea = document.querySelector('textarea')
          }
          
          if (textarea) {
            textarea.focus()
            // 将光标移到最后
            const length = textarea.value.length
            textarea.setSelectionRange(length, length)
            textarea.scrollTop = textarea.scrollHeight
          }
        } catch (error) {
          console.log('无法聚焦textarea，但内容已插入')
        }
      })
    }
    
    // 插入代码块
    const insertCodeBlock = ({ key }) => {
      console.log('插入代码块，语言:', key) // 调试用
      const language = key === 'text' ? '' : key
      const codeTemplate = getCodeTemplate(language)
      const codeBlock = `\`\`\`${language}\n${codeTemplate}\n\`\`\``
      insertMarkdown(codeBlock)
    }
    
    // 获取代码模板
    const getCodeTemplate = (language) => {
      if (language === 'javascript') {
        return `// JavaScript 代码示例
function example() {
  console.log('Hello, World!');
}

example();`
      }
      
      if (language === 'typescript') {
        return `// TypeScript 代码示例
interface Example {
  name: string;
  value: number;
}

const example: Example = {
  name: 'Hello',
  value: 42
};

console.log(example);`
      }
      
      if (language === 'vue') {
        return `<template>
  <div>
    <h1>{{ title }}</h1>
    <button @click="handleClick">点击我</button>
  </div>
</template>

<script>
import { ref } from 'vue'

export default {
  setup() {
    const title = ref('Hello Vue 3!')
    
    const handleClick = () => {
      console.log('按钮被点击了')
    }
    
    return { title, handleClick }
  }
}
<\/script>`
      }
      
      if (language === 'html') {
        return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>页面标题</title>
</head>
<body>
  <h1>Hello, World!</h1>
</body>
</html>`
      }
      
      if (language === 'css') {
        return `/* CSS 样式示例 */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.button {
  background-color: #007bff;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}`
      }
      
      if (language === 'php') {
        return `<?php
// PHP 代码示例
function helloWorld() {
    echo "Hello, World!";
}

helloWorld();
?>`
      }
      
      if (language === 'python') {
        return `# Python 代码示例
def hello_world():
    print("Hello, World!")

if __name__ == "__main__":
    hello_world()`
      }
      
      if (language === 'json') {
        return `{
  "name": "example",
  "version": "1.0.0",
  "description": "示例配置文件",
  "dependencies": {
    "vue": "^3.0.0"
  }
}`
      }
      
      if (language === 'bash') {
        return `#!/bin/bash
# Bash 脚本示例
echo "Hello, World!"
npm install
npm run build`
      }
      
      return '// 在这里输入代码'
    }
    
    // 插入图片
    const insertImage = () => {
      insertMarkdown('![图片描述](图片链接)')
    }
    
    // 插入表格
    const insertTable = () => {
      const tableTemplate = `| 列1 | 列2 | 列3 |
|-----|-----|-----|
| 数据1 | 数据2 | 数据3 |
| 数据4 | 数据5 | 数据6 |`
      insertMarkdown(tableTemplate)
    }
    
    // 测试代码块插入功能
    const testCodeBlock = () => {
      insertCodeBlock({ key: 'vue' })
    }
    
    // 内容变化处理
    const onContentChange = () => {
      // 自动生成摘要
      if (articleForm.value.content) {
        const plainText = articleForm.value.content
          .replace(/#+\s/g, '') // 移除标题标记
          .replace(/\*\*(.*?)\*\*/g, '$1') // 移除粗体标记
          .replace(/\*(.*?)\*/g, '$1') // 移除斜体标记
          .replace(/`(.*?)`/g, '$1') // 移除行内代码标记
          .replace(/\[(.*?)\]\(.*?\)/g, '$1') // 移除链接，保留文字
          .replace(/!\[.*?\]\(.*?\)/g, '') // 移除图片
          .replace(/```[\s\S]*?```/g, '') // 移除代码块
          .replace(/>\s/g, '') // 移除引用标记
          .trim()
        
        articleForm.value.excerpt = plainText.substring(0, 200) + (plainText.length > 200 ? '...' : '')
      }
    }
    
    // 保存草稿
    const saveDraft = () => {
      if (!articleForm.value.title.trim()) {
        message.warning('请输入文章标题')
        return
      }
      
      // 保存到 localStorage
      const draftKey = `draft_${Date.now()}`
      const draftData = {
        ...articleForm.value,
        updatedAt: new Date().toISOString()
      }
      
      localStorage.setItem(draftKey, JSON.stringify(draftData))
      message.success('草稿已保存')
    }
    
    // 发布文章
    const publishArticle = () => {
      // 验证表单
      if (!articleForm.value.title.trim()) {
        message.warning('请输入文章标题')
        return
      }
      
      if (!articleForm.value.content.trim()) {
        message.warning('请输入文章内容')
        return
      }
      
      if (!articleForm.value.category) {
        message.warning('请选择文章分类')
        return
      }
      
      // 模拟发布
      const newArticle = {
        id: Date.now().toString(),
        ...articleForm.value,
        date: new Date().toISOString(),
        views: 0,
        likes: 0,
        comments: 0,
        readTime: Math.ceil(articleForm.value.content.length / 500) // 简单估算阅读时间
      }
      
      // 获取现有文章
      const existingArticles = JSON.parse(localStorage.getItem('publishedArticles') || '[]')
      existingArticles.unshift(newArticle)
      localStorage.setItem('publishedArticles', JSON.stringify(existingArticles))
      
      message.success('文章发布成功！')
      
      // 跳转到文章列表或详情页
      setTimeout(() => {
        router.push('/articles')
      }, 1000)
    }
    
    onMounted(() => {
      // 检查是否有草稿需要恢复
      const urlParams = new URLSearchParams(window.location.search)
      const draftId = urlParams.get('draft')
      
      if (draftId) {
        const draftData = localStorage.getItem(draftId)
        if (draftData) {
          const draft = JSON.parse(draftData)
          articleForm.value = { ...draft }
        }
      }
      
      // 确保 textarea 引用正确
      nextTick(() => {
        console.log('textareaRef:', textareaRef.value)
      })
    })
    
    return {
      textareaRef,
      showPreview,
      articleForm,
      categoryOptions,
      currentDate,
      renderedContent,
      insertMarkdown,
      insertCodeBlock,
      insertImage,
      insertTable,
      testCodeBlock,
      onContentChange,
      saveDraft,
      publishArticle
    }
  }
}
</script>

<style lang="less" scoped>
.editor-container {
  min-height: 100vh;
  background: #f8f9fa;
}

.editor-header {
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
  padding: 16px 0;
  position: sticky;
  top: 72px;
  z-index: 100;
  
  .container {
    max-width: 1400px;
    margin: 0 auto;
    padding: 0 24px;
  }
  
  .header-content {
    display: flex;
    align-items: center;
    justify-content: space-between;
    
    h2 {
      margin: 0;
      color: #333;
      font-size: 20px;
      font-weight: 600;
    }
    
    .header-actions {
      display: flex;
      gap: 12px;
    }
  }
}

.editor-content {
  display: flex;
  max-width: 1400px;
  margin: 0 auto;
  min-height: calc(100vh - 72px - 65px);
}

.editor-left {
  flex: 1;
  padding: 24px;
  background: #fff;
  border-right: 1px solid #e5e7eb;
  
  .title-input {
    margin-bottom: 16px;
    
    .title-field {
      font-size: 24px;
      font-weight: 600;
      border: none;
      box-shadow: none;
      
      :deep(.ant-input) {
        font-size: 24px;
        font-weight: 600;
        border: none;
        box-shadow: none;
        padding: 12px 0;
        
        &:focus {
          border: none;
          box-shadow: none;
        }
      }
    }
  }
  
  .meta-inputs {
    margin-bottom: 24px;
    padding-bottom: 16px;
    border-bottom: 1px solid #f0f0f0;
  }
  
  .markdown-editor {
    .editor-toolbar {
      margin-bottom: 16px;
      padding: 12px 16px;
      background: #fafafa;
      border: 1px solid #e8e8e8;
      border-radius: 6px;
      
      .ant-btn {
        border: none;
        box-shadow: none;
        
        &:hover {
          background: #e6f7ff;
          color: #1677ff;
        }
      }
      
      .ant-dropdown-trigger {
        .ant-btn {
          display: flex;
          align-items: center;
          gap: 4px;
        }
      }
      
      .ant-divider-vertical {
        background: #d9d9d9;
        margin: 0 8px;
      }
    }
    
    .content-textarea {
      border: none;
      box-shadow: none;
      font-size: 14px;
      line-height: 1.6;
      
      :deep(.ant-input) {
        border: none;
        box-shadow: none;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        
        &:focus {
          border: none;
          box-shadow: none;
        }
      }
    }
  }
}

.editor-right {
  flex: 1;
  padding: 24px;
  background: #fff;
  
  .preview-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24px;
    
    h3 {
      margin: 0;
      color: #333;
      font-size: 18px;
      font-weight: 600;
    }
  }
  
  .preview-content {
    .preview-title {
      font-size: 24px;
      font-weight: 700;
      color: #333;
      margin-bottom: 16px;
      line-height: 1.2;
    }
    
    .preview-meta {
      margin-bottom: 24px;
      color: #666;
      font-size: 14px;
      
      .anticon {
        margin-right: 4px;
      }
    }
    
    .preview-markdown {
      line-height: 1.8;
      color: #333;
      
      .empty-content {
        color: #999;
        font-style: italic;
        text-align: center;
        padding: 40px 0;
      }
      
      .error-content {
        color: #ff4d4f;
        text-align: center;
        padding: 40px 0;
      }
    }
  }
}

@media (max-width: 1200px) {
  .editor-content {
    flex-direction: column;
  }
  
  .editor-left {
    border-right: none;
    border-bottom: 1px solid #e5e7eb;
  }
  
  .editor-right {
    .preview-header {
      h3 {
        font-size: 16px;
      }
    }
  }
}

@media (max-width: 768px) {
  .editor-header {
    .header-content {
      h2 {
        font-size: 18px;
      }
      
      .header-actions {
        gap: 8px;
        
        .ant-btn {
          padding: 4px 8px;
          font-size: 12px;
        }
      }
    }
  }
  
  .editor-left,
  .editor-right {
    padding: 16px;
  }
  
  .title-input {
    .title-field {
      font-size: 20px;
      
      :deep(.ant-input) {
        font-size: 20px;
      }
    }
  }
}
</style>

<!-- 预览区域的 Markdown 样式 -->
<style lang="less">
.preview-markdown {
  /* 标题样式 */
  h1, h2, h3, h4, h5, h6 {
    margin: 32px 0 16px 0;
    font-weight: 600;
    color: #333;
    
    &:first-child {
      margin-top: 0;
    }
  }
  
  h1 {
    font-size: 2rem;
    border-bottom: 2px solid #d9d9d9;
    padding-bottom: 8px;
  }
  
  h2 {
    font-size: 1.5rem;
    border-bottom: 1px solid #d9d9d9;
    padding-bottom: 4px;
  }
  
  h3 {
    font-size: 1.25rem;
  }
  
  h4 {
    font-size: 1.1rem;
  }
  
  /* 段落样式 */
  p {
    margin: 16px 0;
    color: #333;
  }
  
  /* 列表样式 */
  ul, ol {
    margin: 16px 0;
    padding-left: 32px;
    
    li {
      margin: 8px 0;
      color: #333;
    }
  }
  
  /* 链接样式 */
  a {
    color: #1677ff;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
  
  /* 行内代码样式 */
  code {
    background: rgba(175, 184, 193, 0.2);
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
    font-size: 0.9em;
    color: #333;
  }
  
  /* 代码块样式 */
  pre {
    background: #2d3748;
    border-radius: 8px;
    padding: 16px;
    margin: 24px 0;
    overflow-x: auto;
    
    code {
      background: none;
      padding: 0;
      border-radius: 0;
      color: #e2e8f0;
      font-size: 14px;
      line-height: 1.6;
    }
  }
  
  /* 引用块样式 */
  blockquote {
    margin: 24px 0;
    padding: 16px 20px;
    background: rgba(66, 185, 131, 0.1);
    border-left: 4px solid #42b983;
    border-radius: 0 4px 4px 0;
    
    p {
      margin: 0;
      color: #333;
    }
  }
  
  /* 表格样式 */
  table {
    width: 100%;
    border-collapse: collapse;
    margin: 24px 0;
    
    th, td {
      border: 1px solid #d9d9d9;
      padding: 12px;
      text-align: left;
    }
    
    th {
      background: #f5f5f5;
      font-weight: 600;
      color: #333;
    }
    
    td {
      color: #333;
    }
  }
  
  /* 分割线样式 */
  hr {
    border: none;
    border-top: 1px solid #d9d9d9;
    margin: 32px 0;
  }
  
  /* 图片样式 */
  img {
    max-width: 100%;
    height: auto;
    border-radius: 8px;
    margin: 16px 0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
  
  /* 行内代码样式 */
  code {
    background: rgba(175, 184, 193, 0.2);
    padding: 2px 6px;
    border-radius: 4px;
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
    font-size: 0.9em;
    color: #333;
  }
  
  /* 代码块样式 */
  pre {
    background: #2d3748;
    border-radius: 8px;
    padding: 16px;
    margin: 24px 0;
    overflow-x: auto;
    
    code {
      background: none;
      padding: 0;
      border-radius: 0;
      color: #e2e8f0;
      font-size: 14px;
      line-height: 1.6;
    }
  }
  
  
  /* Vue代码块样式 - 只保留Vue特有的标识，让Prism默认主题处理颜色 */
  pre.language-vue {
    border-left: 4px solid #42b883 !important; /* Vue绿色标识 */
  }
}
</style>