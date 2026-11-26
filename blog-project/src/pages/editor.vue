<template>
  <div class="editor-container inner-page container">
    <div class="editor-header">
      <div class="container">
        <div class="header-content">
          <div class="editor-heading"><h1>把今天，<span>写下来。</span></h1><p>先记下想法，再慢慢整理成一篇文章。</p></div>
          <div class="header-actions">
            <span class="draft-location">草稿保存在当前浏览器</span>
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
            aria-label="文章标题"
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
                aria-label="文章分类"
                v-model:value="articleForm.category"
                placeholder="选择分类"
                style="width: 100%"
                :options="categoryOptions"
              />
            </a-col>
            <a-col :span="12">
              <a-select
                aria-label="文章标签"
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
            <a-space wrap>
              <a-button size="small" aria-label="插入粗体" title="粗体" @click="insertMarkdown('**', '**')">
                <BoldOutlined />
              </a-button>
              <a-button size="small" aria-label="插入斜体" title="斜体" @click="insertMarkdown('*', '*')">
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
              <a-button size="small" aria-label="插入无序列表" title="无序列表" @click="insertMarkdown('\n- ', '')">
                <UnorderedListOutlined />
              </a-button>
              <a-button size="small" aria-label="插入有序列表" title="有序列表" @click="insertMarkdown('\n1. ', '')">
                <OrderedListOutlined />
              </a-button>
              <a-button size="small" aria-label="插入引用" title="引用" @click="insertMarkdown('\n> ', '')">
                <FontSizeOutlined />
              </a-button>
              <a-dropdown :trigger="['click']">
                <a-button size="small" aria-label="选择代码块语言" title="代码块">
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
              <a-button size="small" aria-label="插入链接" title="链接" @click="insertMarkdown('[链接文字](', ')')">
                <LinkOutlined />
              </a-button>
              <a-button size="small" aria-label="插入图片" title="图片" @click="insertImage">
                <PictureOutlined />
              </a-button>
              <a-button size="small" aria-label="插入表格" title="表格" @click="insertTable">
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
            aria-label="Markdown 正文"
            ref="textareaRef"
            v-model:value="articleForm.content"
            placeholder="请输入文章内容，支持 Markdown 语法..."
            class="content-textarea"
            @input="onContentChange"
          />
          <div class="editor-footnote"><span>支持 Markdown</span><span>{{ articleForm.content.length }} 字符</span></div>
        </div>
      </div>

      <div class="editor-right">
        <div class="preview-header">
          <h2>纸上预览</h2>
          <a-switch v-model:checked="showPreview" aria-label="显示文章预览" />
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
        <div v-if="!showPreview" class="preview-paused"><h3>留一点空间，专心写作。</h3><p>打开右上角的开关，即可继续预览。</p></div>
      </div>
    </div>
    <a-modal v-if="articleStore.databaseEnabled" :open="showPublishDialog" title="确认发布" ok-text="发布" cancel-text="取消"
      :confirm-loading="publishing" :closable="!publishing" :mask-closable="!publishing" :keyboard="!publishing"
      :cancel-button-props="{ disabled: publishing }" @ok="publishToDatabase" @cancel="closePublishDialog">
      <form @submit.prevent="publishToDatabase">
        <label for="publish-token">站长发布口令</label>
        <a-input-password id="publish-token" v-model:value="publishToken" autocomplete="off" :disabled="publishing" />
      </form>
    </a-modal>
  </div>
</template>

<script>
import { ref, computed, nextTick, onMounted } from 'vue'
import { useRouter, useHead, useState } from '#imports'
import { useArticleStore } from '@/stores/article'
import { message } from 'ant-design-vue'
import MarkdownIt from 'markdown-it'
import Prism from '@/utils/prism'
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
    useHead({ title: '写文章 · 匠匠的博客' })
    const router = useRouter()
    const articleStore = useArticleStore()
    const publishToken = ref('')
    const showPublishDialog = ref(false)
    const publishing = ref(false)
    let lastPublish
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
    const currentDate = useState('editor-current-date', () => dayjs().format('YYYY年MM月DD日'))
    
    // 初始化 Markdown 解析器
    const md = new MarkdownIt({
      html: false,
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
        if (import.meta.client) nextTick(() => {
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
    const finishPublishing = async () => {
      message.success('文章发布成功')
      await router.push('/articles')
    }

    const closePublishDialog = () => {
      showPublishDialog.value = false
      publishToken.value = ''
    }

    const publishToDatabase = async () => {
      if (publishing.value) return
      if (!publishToken.value) {
        message.warning('请输入站长发布口令')
        return
      }
      publishing.value = true
      try {
        const { title, content, category, excerpt, tags } = articleForm.value
        const body = { title, content, category, excerpt, tags }
        const signature = JSON.stringify(body)
        if (lastPublish?.signature !== signature) {
          lastPublish = { signature, id: `p-${crypto.randomUUID()}` }
        }
        const published = await $fetch('/api/articles', {
          method: 'POST',
          body: { id: lastPublish.id, ...body },
          headers: { Authorization: `Bearer ${publishToken.value}` }
        })
        articleStore.addArticle(published)
        closePublishDialog()
      } catch (error) {
        if (error?.statusCode === 401) message.error('发布口令不正确')
        else if (error?.statusCode === 400) message.error('请检查标题、正文、分类和标签的长度')
        else message.error('暂时无法发布，请稍后重试')
        return
      } finally {
        publishing.value = false
      }
      await finishPublishing()
    }

    const publishArticle = async () => {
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
      
      if (articleStore.databaseEnabled) {
        showPublishDialog.value = true
        return
      }

      const newArticle = {
        id: Date.now().toString(),
        ...articleForm.value,
        date: new Date().toISOString(),
        views: 0,
        likes: 0,
        comments: 0,
        readTime: Math.ceil(articleForm.value.content.length / 500) // 简单估算阅读时间
      }
      
      try {
        const existingArticles = articleStore.loadPublishedArticles()
        existingArticles.unshift(newArticle)
        localStorage.setItem('publishedArticles', JSON.stringify(existingArticles))
        articleStore.initArticles()
      } catch {
        message.error('无法写入当前浏览器的存储')
        return
      }
      await finishPublishing()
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
      publishArticle,
      articleStore,
      publishToken,
      showPublishDialog,
      publishing,
      publishToDatabase,
      closePublishDialog
    }
  }
}
</script>

<style lang="less" scoped>
.editor-container { display: flex; flex-direction: column; max-width: 1280px; height: calc(100dvh - 184px); min-height: 520px; padding-top: 24px; padding-bottom: 24px; }
.editor-header { flex-shrink: 0; margin-bottom: 24px; }
.editor-header > .container { padding: 0; max-width: none; }
.header-content { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; }
.editor-heading h1 { color: var(--text-color); font-size: clamp(32px, 3.5vw, 48px); font-weight: 700; line-height: 1.4; letter-spacing: -.035em; }
.editor-heading h1 span { color: #7a8db9; }
.editor-heading p { margin-top: 14px; font-size: 14px; color: #64738d; line-height: 1.9; }
.header-actions { display: flex; gap: 10px; }
.draft-location { align-self: center; color: #68758d; font-size: 11px; }
.header-actions :deep(.ant-btn) { height: 42px; border-radius: 8px; padding-inline: 18px; border-color: #cad5e8; color: #52678f; background: #ffffffb8; box-shadow: none; }
.header-actions :deep(.ant-btn-primary) { background: #6176a6; border-color: #6176a6; color: #fff; }
.editor-content { display: grid; flex: 1; min-height: 0; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: stretch; gap: 28px; }
.editor-left, .editor-right { display: flex; flex-direction: column; min-width: 0; min-height: 0; background: #fff; border-radius: 16px; box-shadow: var(--paper-shadow); padding: 24px; }
.editor-left > .title-input, .editor-left > .meta-inputs, .editor-toolbar, .editor-footnote, .preview-header { flex-shrink: 0; }
.markdown-editor { display: flex; flex-direction: column; flex: 1; min-height: 0; }
.editor-right { background: #ffffffb8; }
.title-input { margin-bottom: 16px; }
.title-field { width: 100%; border: 0; border-radius: 0; padding: 4px 0 14px; color: var(--text-color); font-size: 26px; font-weight: 600; line-height: 1.5; box-shadow: none; }
.title-field:focus { box-shadow: none; }
.meta-inputs { padding-bottom: 16px; border-bottom: 1px solid #e4e8f1; margin-bottom: 16px; }
.meta-inputs :deep(.ant-select-selector) { background: #f7f9fe; border-color: #e0e6f1; border-radius: 8px; color: #52678f; min-height: 36px; }
.editor-toolbar { padding-bottom: 12px; margin-bottom: 12px; border-bottom: 1px solid #edf0f6; }
.editor-toolbar :deep(.ant-space) { gap: 6px !important; }
.editor-toolbar :deep(.ant-btn) { min-width: 32px; min-height: 32px; height: auto; padding: 4px 7px; border: 0; border-radius: 6px; background: #f2f5fb; color: #53688e; box-shadow: none; }
.editor-toolbar :deep(.ant-btn-primary) { background: #e9eef9; color: #4c638d; }
.content-textarea { flex: 1; width: 100%; min-height: 0; overflow-y: auto; padding: 0; border: 0; border-radius: 0; box-shadow: none; color: #38465f; font: 14px/1.9 'SFMono-Regular', Consolas, monospace; resize: none; }
.content-textarea:focus { box-shadow: none; }
.editor-footnote { display: flex; justify-content: space-between; gap: 12px; padding-top: 12px; margin-top: 12px; border-top: 1px solid #edf0f6; color: #68758d; font-size: 11px; }
.preview-header { display: flex; justify-content: space-between; align-items: center; gap: 20px; padding-bottom: 24px; border-bottom: 1px solid #dde4f0; }
.preview-header h2 { font-size: 14px; font-weight: 500; color: #566c94; }
.preview-header :deep(.ant-switch-checked) { background: #6176a6; }
.preview-content { flex: 1; min-height: 0; overflow: auto; padding-top: 28px; padding-right: 8px; overflow-wrap: anywhere; }
.content-textarea, .preview-content { scrollbar-width: thin; scrollbar-color: #bdc9df transparent; scrollbar-gutter: stable; }
.content-textarea:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 4px; }
.preview-title { font-size: 27px; font-weight: 600; line-height: 1.5; color: var(--text-color); margin-bottom: 20px; }
.preview-meta { font-size: 11px; color: #68758d; padding-bottom: 24px; border-bottom: 1px solid #e4e8f1; margin-bottom: 24px; }
.preview-meta :deep(.ant-space) { flex-wrap: wrap; }
.preview-markdown { line-height: 1.9; }
.preview-markdown :deep(.empty-content), .preview-paused { padding: 72px 0; color: #68758d; text-align: center; }
.preview-paused h3 { font-size: 18px; font-weight: 500; margin-bottom: 12px; }
.preview-paused p { font-size: 13px; }
@media (hover: hover) and (pointer: fine) {
  .editor-toolbar :deep(.ant-btn:hover) { background: #e4ebf9; color: #3f547e; }
  .header-actions :deep(.ant-btn-primary:hover) { background: #50658e; }
}
@media (max-width: 1000px) {
  .editor-container { height: auto; min-height: 0; }
  .editor-content { grid-template-columns: 1fr; height: auto; }
  .editor-left, .editor-right { height: 480px; }
}
@media (max-width: 700px) {
  .header-content { align-items: flex-start; flex-direction: column; gap: 24px; }
  .editor-header { margin-bottom: 24px; }
  .header-actions { flex-wrap: wrap; }
  .draft-location { flex-basis: 100%; }
  .editor-left, .editor-right { padding: 22px; }
  .title-field { font-size: 23px; }
  .preview-title { font-size: 24px; }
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
