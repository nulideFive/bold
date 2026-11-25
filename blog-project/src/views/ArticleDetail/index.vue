<template>
  <div class="article-detail">
    <div class="container">
      <a-row :gutter="24">
        <!-- 主要内容区域 -->
        <a-col :xs="24" :lg="18">
          <div class="main-content">
            <!-- 面包屑导航 -->
            <a-breadcrumb class="breadcrumb">
              <a-breadcrumb-item>
                <router-link to="/">首页</router-link>
              </a-breadcrumb-item>
              <a-breadcrumb-item>
                <router-link to="/articles">文章列表</router-link>
              </a-breadcrumb-item>
              <a-breadcrumb-item>{{ article?.title }}</a-breadcrumb-item>
            </a-breadcrumb>

            <!-- 文章加载状态 -->
            <a-spin :spinning="loading" tip="加载中...">
              <div v-if="article" class="article-content">
                <!-- 文章头部信息 -->
                <header class="article-header">
                  <h1 class="article-title">{{ article.title }}</h1>
                  
                  <!-- 文章元信息 -->
                  <div class="article-meta">
                    <a-space wrap>
                      <span class="meta-item">
                        <CalendarOutlined />
                        发布于 {{ formatDate(article.date) }}
                      </span>
                      <span v-if="article.category" class="meta-item">
                        <TagOutlined />
                        {{ article.category }}
                      </span>
                      <span v-if="article.readTime" class="meta-item">
                        <ClockCircleOutlined />
                        约 {{ article.readTime }} 分钟阅读
                      </span>
                      <span class="meta-item">
                        <EyeOutlined />
                        {{ article.views || 0 }} 次阅读
                      </span>
                    </a-space>
                  </div>

                  <!-- 文章标签 -->
                  <div v-if="article.tags?.length" class="article-tags">
                    <a-tag 
                      v-for="tag in article.tags" 
                      :key="tag"
                      color="blue"
                    >
                      {{ tag }}
                    </a-tag>
                  </div>
                </header>

                <!-- 文章封面图片 -->
                <div v-if="article.cover" class="article-cover">
                  <img :src="article.cover" :alt="article.title" />
                </div>

                <!-- 文章正文内容 -->
                <div class="article-body">
                  <!-- Markdown 渲染内容区域 -->
                  <div 
                    class="markdown-content" 
                    v-html="renderedContent"
                  ></div>
                </div>

                <!-- 文章底部操作区 -->
                <footer class="article-footer">
                  <a-divider />
                  
                  <!-- 点赞和分享按钮 -->
                  <div class="article-actions">
                    <a-space size="large">
                      <a-button 
                        type="text" 
                        :icon="h(LikeOutlined)"
                        @click="toggleLike"
                      >
                        {{ article.liked ? '已赞' : '点赞' }} ({{ article.likes || 0 }})
                      </a-button>
                      
                      <a-button 
                        type="text" 
                        :icon="h(ShareAltOutlined)"
                        @click="shareArticle"
                      >
                        分享
                      </a-button>
                      
                      <a-button 
                        type="text" 
                        :icon="h(HeartOutlined)"
                        @click="toggleFavorite"
                      >
                        {{ article.favorited ? '已收藏' : '收藏' }}
                      </a-button>
                    </a-space>
                  </div>

                  <!-- 上一篇/下一篇导航 -->
                  <div class="article-nav">
                    <a-row :gutter="16">
                      <a-col :span="12">
                        <a-button 
                          v-if="prevArticle" 
                          block 
                          @click="$router.push(`/article/${prevArticle.id}`)"
                        >
                          <LeftOutlined />
                          上一篇: {{ prevArticle.title }}
                        </a-button>
                      </a-col>
                      <a-col :span="12">
                        <a-button 
                          v-if="nextArticle" 
                          block 
                          @click="$router.push(`/article/${nextArticle.id}`)"
                        >
                          下一篇: {{ nextArticle.title }}
                          <RightOutlined />
                        </a-button>
                      </a-col>
                    </a-row>
                  </div>
                </footer>
              </div>
            </a-spin>

            <!-- 文章不存在的提示 -->
            <a-result
              v-if="!article && !loading"
              status="404"
              title="文章不存在"
              sub-title="抱歉，您访问的文章不存在或已被删除。"
            >
              <template #extra>
                <a-button type="primary" @click="$router.push('/articles')">
                  返回文章列表
                </a-button>
              </template>
            </a-result>
          </div>
        </a-col>

        <!-- 侧边栏 -->
        <a-col :xs="24" :lg="6">
          <div class="sidebar">
            <!-- 文章目录 -->
            <a-card title="文章目录" class="toc-card">
              <div class="table-of-contents">
                <div 
                  v-for="heading in tableOfContents" 
                  :key="heading.id"
                  :class="['toc-item', `toc-level-${heading.level}`]"
                  @click="scrollToHeading(heading.id)"
                >
                  {{ heading.text }}
                </div>
              </div>
            </a-card>

            <!-- 相关文章推荐 -->
            <a-card title="相关文章" class="related-articles">
              <a-list
                :data-source="relatedArticles"
                size="small"
              >
                <template #renderItem="{ item }">
                  <a-list-item>
                    <a-list-item-meta>
                      <template #title>
                        <a @click="$router.push(`/article/${item.id}`)">
                          {{ item.title }}
                        </a>
                      </template>
                      <template #description>
                        {{ formatDate(item.date) }}
                      </template>
                    </a-list-item-meta>
                  </a-list-item>
                </template>
              </a-list>
            </a-card>
          </div>
        </a-col>
      </a-row>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, watch, h, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { useArticleStore } from '@/stores/article'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import MarkdownIt from 'markdown-it'
import Prism from 'prismjs'
import {
  CalendarOutlined,
  TagOutlined,
  ClockCircleOutlined,
  EyeOutlined,
  LikeOutlined,
  ShareAltOutlined,
  HeartOutlined,
  LeftOutlined,
  RightOutlined
} from '@ant-design/icons-vue'

// Prism.js已在main.js中全局导入

export default {
  name: 'ArticleDetail',
  components: {
    CalendarOutlined,
    TagOutlined,
    ClockCircleOutlined,
    EyeOutlined,
    LikeOutlined,
    ShareAltOutlined,
    HeartOutlined,
    LeftOutlined,
    RightOutlined
  },
  setup() {
    // 获取路由和文章状态管理
    const route = useRoute()
    const articleStore = useArticleStore()
    
    // 响应式数据定义
    const loading = ref(false) // 加载状态
    const article = ref(null) // 当前文章数据
    const tableOfContents = ref([]) // 文章目录
    
    // 初始化 Markdown 解析器
    const md = new MarkdownIt({
      html: true, // 允许 HTML 标签
      linkify: true, // 自动转换 URL 为链接
      typographer: true, // 启用智能引号和其他排版功能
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
            console.warn('Prism highlighting failed:', error)
          }
        }
        
        // 如果没有对应语言支持，返回普通代码块
        return `<pre class="language-text"><code class="language-text">${md.utils.escapeHtml(str)}</code></pre>`
      }
    })
    
    // 计算属性：渲染后的 Markdown 内容
    const renderedContent = computed(() => {
      if (!article.value?.content) return ''
      return md.render(article.value.content)
    })
    
    // 监听文章内容变化，执行语法高亮
    watch(article, () => {
      if (article.value) {
        nextTick(() => {
          try {
            // 使用标准的Prism.js高亮
            Prism.highlightAll()
          } catch (error) {
            console.warn('Prism highlighting failed:', error)
          }
        })
      }
    })
    
    // 计算属性：上一篇文章
    const prevArticle = computed(() => {
      if (!article.value) return null
      const articles = articleStore.articles
      const currentIndex = articles.findIndex(a => a.id === article.value.id)
      return currentIndex > 0 ? articles[currentIndex - 1] : null
    })
    
    // 计算属性：下一篇文章
    const nextArticle = computed(() => {
      if (!article.value) return null
      const articles = articleStore.articles
      const currentIndex = articles.findIndex(a => a.id === article.value.id)
      return currentIndex < articles.length - 1 ? articles[currentIndex + 1] : null
    })
    
    // 计算属性：相关文章推荐（基于标签和分类）
    const relatedArticles = computed(() => {
      if (!article.value) return []
      
      const current = article.value
      const articles = articleStore.articles.filter(a => a.id !== current.id)
      
      // 计算相关度分数
      const scored = articles.map(a => {
        let score = 0
        
        // 同分类加分
        if (a.category === current.category) {
          score += 3
        }
        
        // 共同标签加分
        const commonTags = a.tags?.filter(tag => current.tags?.includes(tag)) || []
        score += commonTags.length * 2
        
        return { ...a, score }
      })
      
      // 按分数排序，取前5篇
      return scored
        .filter(a => a.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 5)
    })
    
    // 格式化日期函数
    const formatDate = (date) => {
      return dayjs(date).format('YYYY年MM月DD日')
    }
    
    // 加载文章数据
    const loadArticle = async (articleId) => {
      loading.value = true
      
      try {
        // 从状态管理中获取文章
        let foundArticle = articleStore.getArticleById(articleId)
        
        if (!foundArticle) {
          // 如果文章不存在，这里可以添加 API 调用逻辑
          // 目前使用示例数据
          foundArticle = await loadSampleArticle(articleId)
        }
        
        article.value = foundArticle
        articleStore.setCurrentArticle(foundArticle)
        
        // 文章加载完成后，解析目录
        if (foundArticle) {
          await nextTick() // 等待 DOM 更新
          extractTableOfContents()
        }
      } catch (error) {
        console.error('加载文章失败:', error)
        message.error('加载文章失败')
      } finally {
        loading.value = false
      }
    }
    
    // 加载示例文章数据（实际项目中应该是 API 调用）
    const loadSampleArticle = async (articleId) => {
      // 模拟 API 延迟
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const sampleContent = `
# Vue 3 Composition API 实践指南

Vue 3 引入了 Composition API，这是一个全新的逻辑复用和代码组织方式。本文将详细介绍如何在实际项目中使用 Composition API。

## 什么是 Composition API

Composition API 是 Vue 3 中新增的一套 API，它提供了一种更灵活的方式来组织组件逻辑。

### 基本语法

\`\`\`javascript
import { ref, reactive, computed, watch } from 'vue'

export default {
  setup() {
    // 响应式数据
    const count = ref(0)
    const state = reactive({
      name: 'Vue 3',
      version: '3.0'
    })
    
    // 计算属性
    const doubleCount = computed(() => count.value * 2)
    
    // 监听器
    watch(count, (newValue, oldValue) => {
      console.log(\`count changed from \${oldValue} to \${newValue}\`)
    })
    
    // 方法
    const increment = () => {
      count.value++
    }
    
    return {
      count,
      state,
      doubleCount,
      increment
    }
  }
}
\`\`\`

## 响应式系统

Vue 3 的响应式系统进行了重构，提供了更好的性能和 TypeScript 支持。

### ref 和 reactive

- \`ref\`: 用于创建基本类型的响应式数据
- \`reactive\`: 用于创建对象类型的响应式数据

\`\`\`javascript
// ref 示例
const count = ref(0)
console.log(count.value) // 访问值需要使用 .value

// reactive 示例
const user = reactive({
  name: 'John',
  age: 30
})
console.log(user.name) // 直接访问属性
\`\`\`

## 生命周期钩子

Composition API 提供了对应的生命周期钩子函数：

\`\`\`javascript
import { onMounted, onUpdated, onUnmounted } from 'vue'

export default {
  setup() {
    onMounted(() => {
      console.log('组件已挂载')
    })
    
    onUpdated(() => {
      console.log('组件已更新')
    })
    
    onUnmounted(() => {
      console.log('组件即将卸载')
    })
  }
}
\`\`\`

## 最佳实践

1. **逻辑复用**: 使用组合式函数来复用逻辑
2. **TypeScript 支持**: Composition API 对 TypeScript 有更好的支持
3. **性能优化**: 合理使用 \`readonly\`、\`shallowRef\` 等 API

## 总结

Composition API 为 Vue 3 带来了更强大的逻辑复用能力和更好的 TypeScript 支持。虽然学习曲线稍陡，但掌握后能大大提升开发效率。
      `
      
      return {
        id: articleId,
        title: 'Vue 3 Composition API 实践指南',
        content: sampleContent.trim(),
        excerpt: '详细介绍 Vue 3 Composition API 的使用方法和最佳实践，包括响应式系统、生命周期钩子和逻辑复用等内容。',
        date: '2024-01-15',
        category: 'Vue.js',
        tags: ['Vue3', 'JavaScript', 'Frontend'],
        readTime: 8,
        views: 1250,
        likes: 42,
        liked: false,
        favorited: false
      }
    }
    
    // 提取文章目录
    const extractTableOfContents = () => {
      const headings = document.querySelectorAll('.markdown-content h1, .markdown-content h2, .markdown-content h3, .markdown-content h4')
      const toc = []
      
      headings.forEach((heading, index) => {
        const id = `heading-${index}`
        heading.id = id // 为标题添加 ID
        
        toc.push({
          id,
          text: heading.textContent,
          level: parseInt(heading.tagName.charAt(1)) // H1->1, H2->2, etc.
        })
      })
      
      tableOfContents.value = toc
    }
    
    // 滚动到指定标题
    const scrollToHeading = (headingId) => {
      const element = document.getElementById(headingId)
      if (element) {
        element.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        })
      }
    }
    
    // 切换点赞状态
    const toggleLike = () => {
      if (!article.value) return
      
      article.value.liked = !article.value.liked
      article.value.likes = article.value.liked 
        ? (article.value.likes || 0) + 1 
        : Math.max((article.value.likes || 0) - 1, 0)
      
      message.success(article.value.liked ? '点赞成功' : '取消点赞')
    }
    
    // 切换收藏状态
    const toggleFavorite = () => {
      if (!article.value) return
      
      article.value.favorited = !article.value.favorited
      message.success(article.value.favorited ? '收藏成功' : '取消收藏')
    }
    
    // 分享文章
    const shareArticle = () => {
      if (navigator.share) {
        // 使用原生分享 API（移动端）
        navigator.share({
          title: article.value.title,
          text: article.value.excerpt,
          url: window.location.href
        })
      } else {
        // 复制链接到剪贴板
        navigator.clipboard.writeText(window.location.href).then(() => {
          message.success('链接已复制到剪贴板')
        })
      }
    }
    
    // 监听路由变化，重新加载文章
    watch(() => route.params.id, (newId) => {
      if (newId) {
        loadArticle(newId)
      }
    }, { immediate: true })
    
    // 组件挂载时初始化
    onMounted(() => {
      // 确保有示例数据
      if (articleStore.articles.length === 0) {
        const sampleArticles = [
          {
            id: '1',
            title: 'Vue 3 Composition API 实践指南',
            excerpt: '详细介绍 Vue 3 Composition API 的使用方法和最佳实践...',
            content: '',
            date: '2024-01-15',
            category: 'Vue.js',
            tags: ['Vue3', 'JavaScript', 'Frontend']
          },
          {
            id: '2',
            title: 'JavaScript ES2023 新特性解析',
            excerpt: '探索 JavaScript ES2023 版本中引入的新功能和语法特性...',
            content: '',
            date: '2024-01-10',
            category: 'JavaScript',
            tags: ['ES2023', 'JavaScript']
          }
        ]
        articleStore.setArticles(sampleArticles)
      }
    })
    
    return {
      h, // 暴露 h 函数给模板使用
      loading,
      article,
      tableOfContents,
      renderedContent,
      prevArticle,
      nextArticle,
      relatedArticles,
      formatDate,
      scrollToHeading,
      toggleLike,
      toggleFavorite,
      shareArticle
    }
  }
}
</script>

<style lang="less" scoped>
/* 面包屑导航样式 */
.breadcrumb {
  margin-bottom: 24px;
}

/* 文章头部样式 */
.article-header {
  margin-bottom: 32px;
  
  .article-title {
    font-size: 2.5rem;
    font-weight: 700;
    color: #333;
    margin-bottom: 16px;
    line-height: 1.2;
  }
  
  .article-meta {
    margin-bottom: 16px;
    
    .meta-item {
      color: #666;
      font-size: 14px;
      
      .anticon {
        margin-right: 4px;
      }
    }
  }
  
  .article-tags {
    .ant-tag {
      margin-bottom: 4px;
    }
  }
}

/* 文章封面图片样式 */
.article-cover {
  margin-bottom: 32px;
  text-align: center;
  
  img {
    max-width: 100%;
    height: auto;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  }
}

/* 文章正文内容样式 */
.article-body {
  margin-bottom: 48px;
}

/* 文章底部操作区样式 */
.article-footer {
  .article-actions {
    text-align: center;
    margin-bottom: 32px;
  }
  
  .article-nav {
    .ant-btn {
      height: auto;
      white-space: normal;
      text-align: left;
      padding: 12px 16px;
      
      &:last-child {
        text-align: right;
      }
    }
  }
}

/* 侧边栏样式 */
.sidebar {
  .ant-card {
    margin-bottom: 16px;
    
    .ant-card-head-title {
      font-weight: 600;
    }
  }
  
  /* 目录样式 */
  .table-of-contents {
    .toc-item {
      padding: 4px 0;
      cursor: pointer;
      color: #666;
      transition: color 0.3s ease;
      
      &:hover {
        color: #1677ff;
      }
      
      /* 不同级别标题的缩进 */
      &.toc-level-1 {
        font-weight: 600;
        color: #333;
      }
      
      &.toc-level-2 {
        padding-left: 16px;
      }
      
      &.toc-level-3 {
        padding-left: 32px;
        font-size: 13px;
      }
      
      &.toc-level-4 {
        padding-left: 48px;
        font-size: 12px;
      }
    }
  }
  
  /* 相关文章样式 */
  .related-articles {
    .ant-list-item-meta-title {
      a {
        color: #333;
        text-decoration: none;
        
        &:hover {
          color: #1677ff;
        }
      }
    }
    
    .ant-list-item-meta-description {
      color: #666;
      font-size: 12px;
    }
  }
}

/* 响应式设计 */
@media (max-width: 992px) {
  .sidebar {
    margin-top: 32px;
  }
  
  .article-header {
    .article-title {
      font-size: 2rem;
    }
  }
}

@media (max-width: 576px) {
  .article-header {
    .article-title {
      font-size: 1.5rem;
    }
    
    .article-meta {
      .ant-space {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  }
  
  .article-nav {
    .ant-row {
      flex-direction: column;
      
      .ant-col {
        width: 100%;
        margin-bottom: 8px;
      }
    }
  }
}
</style>

<!-- Markdown 内容的全局样式 -->
<style lang="less">
/* Markdown 渲染内容样式 */
.markdown-content {
  line-height: 1.8;
  color: #333;
  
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
      background: #fff;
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
  
  /* Vue代码块样式 - 只保留Vue特有的标识，让Prism默认主题处理颜色 */
  pre.language-vue {
    border-left: 4px solid #42b883 !important; /* Vue绿色标识 */
  }
}
</style>