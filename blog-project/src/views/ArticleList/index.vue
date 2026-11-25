<template>
  <div class="article-list inner-page container">
    <div class="page-heading"><div><h1>翻翻<span>旧笔记。</span></h1><p>技术、实践与日常，在这里慢慢积累。</p></div><router-link class="quiet-link" to="/editor">写一篇新文章 <ArrowRightOutlined /></router-link></div>
    <div class="archive-layout">
      <aside class="archive-sidebar" aria-label="文章筛选">
        <form class="archive-search" role="search" @submit.prevent="onSearch"><label for="archive-search">找一篇笔记</label><div><input id="archive-search" v-model="searchInput" type="search" placeholder="标题或正文关键词" /><button type="submit" aria-label="搜索文章"><SearchOutlined /></button></div></form>
        <section><h2>分类</h2><div class="category-list"><button :aria-pressed="!selectedCategory" @click="selectCategory('')">全部文章 <span>{{ articleStore.articles.length }}</span></button><button v-for="category in articleStore.categories" :key="category" :aria-pressed="selectedCategory === category" @click="selectCategory(category)">{{ category }} <span>{{ getCategoryCount(category) }}</span></button></div></section>
        <section><h2>标签</h2><div class="archive-tags"><button v-for="tag in articleStore.tags" :key="tag" :aria-pressed="selectedTags.includes(tag)" @click="toggleTag(tag)">{{ tag }}</button></div></section>
      </aside>
      <section class="archive-paper paper-surface" aria-labelledby="archive-title">
        <div class="archive-heading"><h2 id="archive-title">{{ selectedCategory || '全部笔记' }}</h2><span role="status" aria-live="polite">{{ articleStore.filteredArticles.length }} 篇文章</span></div>
        <div v-if="hasActiveFilters" class="active-filters"><span v-if="articleStore.searchKeyword">搜索：{{ articleStore.searchKeyword }}</span><span v-for="tag in selectedTags" :key="tag"># {{ tag }}</span><button @click="clearFilters">清除筛选 <CloseOutlined /></button></div>
        <article v-for="article in pagedArticles" :key="article.id" class="archive-entry">
          <div class="entry-meta"><span>{{ article.category || '随笔' }}</span><time :datetime="article.date">{{ formatDate(article.date) }}</time></div>
          <h3><router-link :to="`/article/${article.id}`">{{ article.title }}</router-link></h3>
          <p>{{ article.excerpt }}</p>
          <div class="entry-bottom"><span v-if="article.readTime">{{ article.readTime }} 分钟阅读</span><span><EyeOutlined /> {{ article.views || 0 }}</span><span><LikeOutlined /> {{ article.likes || 0 }}</span><router-link :to="`/article/${article.id}`">阅读全文 <ArrowRightOutlined /></router-link></div>
        </article>
        <div v-if="!pagedArticles.length" class="archive-empty"><SearchOutlined /><h3>还没找到这篇笔记</h3><p>换个关键词，或清除筛选看看。</p><button class="soft-button" @click="clearFilters">查看全部文章</button></div>
        <nav v-if="pageCount > 1" class="archive-pagination" aria-label="文章分页"><button class="soft-button" :disabled="page === 1" @click="page--">上一页</button><span>{{ page }} / {{ pageCount }}</span><button class="soft-button" :disabled="page === pageCount" @click="page++">下一页</button></nav>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { ArrowRightOutlined, SearchOutlined, CloseOutlined, EyeOutlined, LikeOutlined } from '@ant-design/icons-vue'
import { useArticleStore } from '@/stores/article'
import dayjs from 'dayjs'

const articleStore = useArticleStore()
const searchInput = ref(articleStore.searchKeyword)
const page = ref(1)
const selectedCategory = computed(() => articleStore.selectedCategory)
const selectedTags = computed(() => articleStore.selectedTags)
const hasActiveFilters = computed(() => articleStore.searchKeyword || selectedCategory.value || selectedTags.value.length)
const pageCount = computed(() => Math.ceil(articleStore.filteredArticles.length / 10))
const pagedArticles = computed(() => articleStore.filteredArticles.slice((page.value - 1) * 10, page.value * 10))
const formatDate = date => dayjs(date).format('YYYY.MM.DD')
const getCategoryCount = category => articleStore.articles.filter(article => article.category === category).length
const onSearch = () => articleStore.setSearchKeyword(searchInput.value)
const selectCategory = category => articleStore.setSelectedCategory(category)
const toggleTag = tag => articleStore.setSelectedTags(selectedTags.value.includes(tag) ? selectedTags.value.filter(item => item !== tag) : [...selectedTags.value, tag])
const clearFilters = () => {
  searchInput.value = ''
  articleStore.setSearchKeyword('')
  articleStore.setSelectedCategory('')
  articleStore.setSelectedTags([])
}
watch(() => articleStore.searchKeyword, value => { searchInput.value = value })
watch(() => [articleStore.searchKeyword, selectedCategory.value, selectedTags.value, articleStore.articles], () => { page.value = 1 })
onMounted(async () => {
  try {
    const { mockArticles } = await import('@/mock/articles.js')
    const published = articleStore.loadPublishedArticles()
    articleStore.setArticles([...published, ...mockArticles.filter(article => !published.some(item => item.id === article.id))])
  } catch (error) {
    console.error('Failed to load articles:', error)
    articleStore.initArticles()
  }
})
</script>

<style lang="less" scoped>
.article-list { width: 100%; }
.archive-layout { display: grid; grid-template-columns: minmax(0, 200px) minmax(0, 1fr); gap: 40px; align-items: start; }
.archive-sidebar { min-width: 0; padding: 8px 0; }
.archive-sidebar section { margin-top: 32px; }
.archive-sidebar h2, .archive-search label { display: block; margin-bottom: 14px; font-size: 14px; font-weight: 600; color: var(--text-color); }
.archive-search > div { display: flex; border-bottom: 1px solid #c4cee2; }
.archive-search input { min-width: 0; width: 100%; padding: 12px 0; border: 0; background: transparent; font: inherit; font-size: 13px; color: var(--text-color); }
.archive-search button { flex-shrink: 0; width: 44px; border: 0; background: transparent; color: var(--primary-color); cursor: pointer; }
.category-list { display: grid; gap: 4px; }
.category-list button { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; min-width: 0; padding: 11px 12px; border: 0; border-radius: 8px; background: transparent; font: inherit; font-size: 13px; color: #62718e; cursor: pointer; text-align: left; overflow-wrap: anywhere; }
.category-list button[aria-pressed="true"] { color: #3e557e; background: #ffffffb8; }
.category-list button span { flex-shrink: 0; color: #687896; font-variant-numeric: tabular-nums; }
.archive-tags { display: flex; flex-wrap: wrap; gap: 8px; }
.archive-tags button { max-width: 100%; min-height: 36px; border: 1px solid #d0d9e9; padding: 6px 10px; border-radius: 6px; background: transparent; color: #5e7095; font: inherit; font-size: 12px; cursor: pointer; overflow-wrap: anywhere; }
.archive-tags button[aria-pressed="true"] { color: #fff; border-color: #6176a6; background: #6176a6; }
.archive-paper { padding: 32px 40px; }
.archive-heading { display: flex; justify-content: space-between; gap: 16px; align-items: center; padding-bottom: 24px; }
.archive-heading h2 { font-size: 20px; font-weight: 600; }
.archive-heading > span { flex-shrink: 0; font-size: 12px; color: #68758d; }
.active-filters { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding-bottom: 20px; font-size: 12px; color: #5e7196; overflow-wrap: anywhere; }
.active-filters button { border: 0; background: transparent; color: #5e7196; cursor: pointer; padding: 6px 0; }
.archive-entry { padding: 28px 0; border-top: 1px solid #e4e8f1; }
.entry-meta { display: flex; justify-content: space-between; gap: 16px; color: #67758e; font-size: 11px; }
.entry-meta > span { min-width: 0; overflow-wrap: anywhere; color: #5e739f; }
.entry-meta time { flex-shrink: 0; font-variant-numeric: tabular-nums; }
.archive-entry h3 { margin: 12px 0; font-size: 21px; font-weight: 600; line-height: 1.6; letter-spacing: -.025em; overflow-wrap: anywhere; }
.archive-entry h3 a { color: var(--text-color); }
.archive-entry h3 a:hover { color: var(--primary-color); }
.archive-entry > p { font-size: 14px; line-height: 1.9; color: #67738a; max-width: 70ch; overflow-wrap: anywhere; }
.entry-bottom { display: flex; align-items: center; flex-wrap: wrap; gap: 16px; margin-top: 20px; font-size: 11px; color: #68758d; }
.entry-bottom a { margin-left: auto; color: #526991; }
.archive-empty { padding: 64px 0; text-align: center; border-top: 1px solid #e4e8f1; }
.archive-empty > .anticon { font-size: 28px; color: #8296bd; }
.archive-empty h3 { margin: 20px 0 8px; font-size: 20px; }
.archive-empty p { color: #68758d; margin-bottom: 24px; }
.archive-pagination { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding-top: 24px; font-size: 12px; border-top: 1px solid #e4e8f1; }
@media (max-width: 960px) {
  .archive-layout { grid-template-columns: 1fr; gap: 24px; }
  .archive-sidebar { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px; }
  .archive-sidebar section { margin: 0; }
  .archive-sidebar section:last-child { grid-column: 1 / -1; }
  .category-list { display: flex; flex-wrap: wrap; gap: 4px; }
  .category-list button { gap: 12px; }
}
@media (max-width: 520px) {
  .archive-paper { padding: 24px 20px; }
  .archive-sidebar { grid-template-columns: 1fr; }
  .archive-entry h3 { font-size: 19px; }
  .entry-bottom { gap: 12px; }
  .entry-bottom a { flex-basis: 100%; margin-left: 0; padding-top: 4px; }
}
</style>
