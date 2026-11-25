<template>
  <div class="home container">
    <section class="notebook" aria-labelledby="intro-title">
      <div class="intro">
        <p class="eyebrow">我的一方小天地</p>
        <h1 id="intro-title">写文章<br><span>留想法</span></h1>
        <p class="intro-description">把日常与热爱<br>整理成喜欢的样子。</p>
        <router-link class="write-link" to="/editor">写下此刻 <span aria-hidden="true">↗</span></router-link>
      </div>

      <div class="notebook-book">
        <div class="paper-stack">
        <span v-for="(article, index) in visibleLayers" :key="article.id" class="paper-layer" :style="{ '--layer': index + 1 }" aria-hidden="true"></span>
        <Transition name="note-swap" :css="!instantSwitch" @before-enter="prepareNote" @before-leave="retireNote">
        <article v-if="featuredArticle" :key="featuredArticle.id" class="featured-note">
          <button type="button" class="note-surface" :disabled="!remainingNotes.length" :aria-label="remainingNotes.length ? `下一篇：${remainingNotes[0].title}` : '已经是最后一篇笔记'" @click="selectNote(pageIndex + 1, $event)"></button>
          <p class="note-caption">我的笔记 · {{ featuredArticle.category || '日常笔记' }}</p>
          <h2><router-link :to="`/article/${featuredArticle.id}`">{{ featuredArticle.title }}</router-link></h2>
          <div class="note-cover">
            <img :src="featuredArticle.cover || landscape" :alt="featuredArticle.cover ? featuredArticle.title : '薄雾中的山峦与湖畔木屋'" width="1400" height="933" fetchpriority="high" />
            <span>{{ remainingNotes.length ? '点击纸面，翻到下一篇' : '已经翻到最后一篇' }} <ArrowRightOutlined v-if="remainingNotes.length" aria-hidden="true" /></span>
          </div>
          <p class="note-excerpt">{{ featuredArticle.excerpt }}</p>
          <div class="note-footer"><span class="category-pill">{{ featuredArticle.category || '随笔' }}</span><span v-for="tag in featuredArticle.tags?.slice(0, 2)" :key="tag"># {{ tag }}</span></div>
          <div class="note-reading"><time :datetime="featuredArticle.date">{{ formatDate(featuredArticle.date) }}</time><router-link :to="`/article/${featuredArticle.id}`">阅读全文 <ArrowRightOutlined aria-hidden="true" /></router-link></div>
        </article>
        <article v-else key="empty" class="featured-note empty-note"><p class="note-caption">日常笔记</p><h2>第一篇，写给今天。</h2><router-link to="/editor">开始写文章 ↗</router-link></article>
        </Transition>
        </div>
        <nav v-if="latestArticles.length > 1" class="note-controls" aria-label="切换笔记">
          <button type="button" class="note-step" :disabled="pageIndex === 0" @click="selectNote(pageIndex - 1, $event)"><ArrowLeftOutlined aria-hidden="true" /> 上一篇</button>
          <div class="note-position">
            <span class="page-number" role="status" aria-live="polite" aria-atomic="true">{{ String(pageIndex + 1).padStart(2, '0') }} <span>/ {{ String(latestArticles.length).padStart(2, '0') }}</span></span>
            <div class="note-markers">
              <button v-for="(article, index) in latestArticles" :key="article.id" type="button" :aria-label="`第 ${index + 1} 篇：${article.title}`" :aria-current="pageIndex === index ? 'true' : undefined" @click="selectNote(index, $event)"><span></span></button>
            </div>
          </div>
          <button type="button" class="note-step" :disabled="pageIndex >= latestArticles.length - 1" @click="selectNote(pageIndex + 1, $event)">下一篇 <ArrowRightOutlined aria-hidden="true" /></button>
        </nav>
      </div>

      <aside class="organize" aria-label="归类与整理">
        <p class="note-caption">归类与整理</p>
        <details><summary>分类 <span aria-hidden="true">↗</span></summary><div class="organize-links"><button v-for="category in articleStore.categories" :key="category" @click="browseCategory(category)">{{ category }}</button></div></details>
        <details><summary>标签 <span aria-hidden="true">↗</span></summary><div class="organize-links"><button v-for="tag in articleStore.tags" :key="tag" @click="browseTag(tag)"># {{ tag }}</button></div></details>
        <router-link class="archive-link" to="/articles">翻翻全部文章 <span aria-hidden="true">→</span></router-link>
      </aside>
    </section>

    <section class="latest-articles" aria-labelledby="articles-title">
      <div class="section-heading"><div><p class="eyebrow">慢慢记录，常常回看</p><h2 id="articles-title">最近更新<span>{{ articleStore.articles.length }} 篇笔记</span></h2></div><router-link class="text-link" to="/articles">全部文章 <span aria-hidden="true">→</span></router-link></div>
      <div class="article-rows">
        <article v-for="article in latestArticles" :key="article.id" class="article-row">
          <div class="article-meta"><span>{{ article.category || '随笔' }}</span><time :datetime="article.date">{{ formatDate(article.date) }}</time></div>
          <h3><router-link :to="`/article/${article.id}`">{{ article.title }}</router-link></h3>
          <p>{{ article.excerpt }}</p>
          <div class="article-bottom"><span v-if="article.readTime">约 {{ article.readTime }} 分钟阅读</span><router-link :to="`/article/${article.id}`" :aria-label="`阅读：${article.title}`">读下去 <span aria-hidden="true">↗</span></router-link></div>
        </article>
      </div>
      <p v-if="!latestArticles.length" class="empty-note">还没有文章，<router-link to="/editor">写下第一篇笔记</router-link>。</p>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons-vue'
import { useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'
import dayjs from 'dayjs'
// Landscape photograph served locally; source: images.unsplash.com/photo-1470770841072-f978cf4d019e.
import landscape from '@/assets/images/notes-landscape.jpg'

const articleStore = useArticleStore()
const router = useRouter()
const latestArticles = computed(() => articleStore.articles.slice(0, 6))
const pageIndex = ref(0)
const noteDirection = ref(1)
const instantSwitch = ref(false)
const featuredArticle = computed(() => latestArticles.value[pageIndex.value])
const remainingNotes = computed(() => latestArticles.value.slice(pageIndex.value + 1))
const visibleLayers = computed(() => remainingNotes.value.slice(0, 2))
const selectNote = (index, event) => {
  if (index === pageIndex.value || index < 0 || index >= latestArticles.value.length) return
  noteDirection.value = index > pageIndex.value ? 1 : -1
  instantSwitch.value = event?.detail === 0
  pageIndex.value = index
}
const prepareNote = element => {
  element.style.setProperty('--note-direction', noteDirection.value)
  element.removeAttribute('aria-hidden')
  element.inert = false
}
const retireNote = element => {
  element.style.setProperty('--note-direction', noteDirection.value)
  element.setAttribute('aria-hidden', 'true')
  element.inert = true
}
watch(() => latestArticles.value.length, count => {
  pageIndex.value = Math.min(pageIndex.value, Math.max(0, count - 1))
})
const formatDate = date => dayjs(date).format('YYYY.MM.DD')
const browseCategory = category => {
  articleStore.setSearchKeyword('')
  articleStore.setSelectedTags([])
  articleStore.setSelectedCategory(category)
  router.push('/articles')
}
const browseTag = tag => {
  articleStore.setSearchKeyword('')
  articleStore.setSelectedCategory('')
  articleStore.setSelectedTags([tag])
  router.push('/articles')
}

onMounted(async () => {
  try {
    const { mockArticles } = await import('@/mock/articles.js')
    articleStore.setArticles(mockArticles)
  } catch (error) {
    console.error('Failed to load articles:', error)
    articleStore.initArticles()
  }
})
</script>

<style lang="less" scoped>
.home { max-width: 1280px; }
.notebook { display: grid; grid-template-columns: .78fr 1.9fr .55fr; align-items: center; gap: 48px; padding: 84px 0 108px; }
.eyebrow, .note-caption { color: var(--text-secondary); font-size: 12px; letter-spacing: .1em; }
h1 { font-size: clamp(48px, 5.3vw, 76px); font-weight: 800; line-height: 1.35; letter-spacing: -.065em; margin: 20px 0 30px; white-space: nowrap; }
h1 span { color: #7a8db9; }
.intro-description { font-size: 17px; color: #6d7483; line-height: 1.9; }
.write-link { display: inline-flex; gap: 36px; align-items: center; margin-top: 28px; font-size: 13px; color: var(--text-color); border-bottom: 1px solid #bfc8dc; padding-bottom: 8px; }
.notebook-book { min-width: 0; }
.paper-stack { display: grid; position: relative; min-width: 0; isolation: isolate; transform: rotate(-4deg); }
.paper-layer { position: absolute; inset: 0; border: 1px solid #dce3f0; border-radius: 16px; background: #f9fbff; z-index: calc(0 - var(--layer)); transform: translate(calc(var(--layer) * 4px), calc(var(--layer) * 6px)) rotate(calc(var(--layer) * .35deg)); pointer-events: none; }
.featured-note { grid-area: 1 / 1; min-width: 0; position: relative; min-height: 400px; padding: 30px; background: #fff; border-radius: 16px; box-shadow: 0 24px 58px -26px #69759952; transform-origin: 50% 75%; }
.note-surface { position: absolute; inset: 0; z-index: 1; width: 100%; border: 0; border-radius: inherit; background: transparent; cursor: pointer; }
.note-surface:disabled { cursor: default; }
.note-surface:focus-visible { outline: 2px solid #6176a6; outline-offset: 5px; }
.featured-note h2 a, .note-reading a { position: relative; z-index: 2; }
.featured-note h2 { min-height: 3em; font-size: clamp(22px, 2vw, 29px); line-height: 1.5; font-weight: 700; margin: 14px 0 18px; letter-spacing: -.035em; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.note-swap-enter-active { z-index: 2; transition: transform 240ms cubic-bezier(.23, 1, .32, 1), opacity 200ms cubic-bezier(.23, 1, .32, 1); }
.note-swap-leave-active { pointer-events: none; transition: transform 160ms cubic-bezier(.23, 1, .32, 1), opacity 140ms ease-out; }
.note-swap-enter-from { opacity: 0; transform: translateX(calc(var(--note-direction) * 28px)) translateY(4px) rotate(calc(var(--note-direction) * 1deg)) scale(.985); }
.note-swap-leave-to { opacity: 0; transform: translateX(calc(var(--note-direction) * -18px)) scale(.985); }
.note-controls { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 38px 0 0; }
.note-step { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 12px; border: 1px solid #d4dcee; border-radius: 24px; background: #ffffff70; color: #51658e; font: inherit; font-size: 12px; cursor: pointer; transition: transform 120ms cubic-bezier(.23, 1, .32, 1), background-color 120ms ease; }
.note-step:active:not(:disabled) { transform: scale(.97); }
.note-step:disabled { color: #7c88a0; background: transparent; border-color: transparent; cursor: default; }
.note-step:focus-visible, .note-markers button:focus-visible { outline: 2px solid #6176a6; outline-offset: 3px; }
.note-position { display: flex; flex-direction: column; align-items: center; }
.page-number { color: #52658d; font-size: 12px; font-variant-numeric: tabular-nums; }
.page-number > span { color: #6c7992; }
.note-markers { display: flex; }
.note-markers button { display: grid; place-items: center; width: 22px; height: 26px; border: 0; padding: 0; background: transparent; cursor: pointer; }
.note-markers button span { width: 12px; height: 3px; border-radius: 2px; background: #c6cfe2; transition: background-color 120ms ease, transform 160ms cubic-bezier(.23, 1, .32, 1); }
.note-markers button[aria-current] span { background: #6176a6; transform: scaleX(1.25); }
@media (hover: hover) and (pointer: fine) {
  .note-step:hover:not(:disabled) { background: #fff; }
  .note-markers button:hover span { background: #899abe; }
}
.featured-note h2 a { color: var(--text-color); }
.note-cover { display: block; position: relative; border-radius: 10px; overflow: hidden; aspect-ratio: 2.8; background: #dce6ef; }
.note-cover img { width: 100%; height: 100%; object-fit: cover; object-position: center 46%; filter: saturate(.6); transition: transform .3s ease; }
@media (hover: hover) and (pointer: fine) { .featured-note:has(.note-surface:not(:disabled):hover) .note-cover img { transform: scale(1.03); } }
.note-cover > span { position: absolute; bottom: 12px; right: 14px; color: #fff; font-size: 11px; padding: 4px 9px; border-radius: 4px; background: #17283999; }
.note-excerpt { min-height: 3.8em; margin: 20px 0; color: #737985; font-size: 14px; line-height: 1.9; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.note-footer { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; color: #7d8291; font-size: 11px; }
.category-pill { padding: 4px 10px; background: #f0f3fb; color: #6276a2; border-radius: 20px; }
.note-reading { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-top: 18px; font-size: 11px; color: #68768e; }
.note-reading a { display: inline-flex; gap: 6px; align-items: center; color: #52658d; }
.organize { align-self: center; min-width: 0; }
.organize > .note-caption { margin-bottom: 18px; white-space: nowrap; }
.organize details { margin-bottom: 14px; }
.organize summary { list-style: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 18px; font-size: 23px; font-weight: 700; padding: 14px 18px; background: #ffffffb8; border: 1px solid #fff; border-radius: 16px; color: #4e5c81; }
.organize summary::-webkit-details-marker { display: none; }
.organize summary span { font-size: 15px; font-weight: 400; }
.organize details[open] summary { background: #fff; }
.organize-links { display: flex; flex-wrap: wrap; gap: 6px; padding: 12px 2px; }
.organize-links button { border: 1px solid #d7deed; border-radius: 6px; padding: 4px 7px; font: inherit; font-size: 11px; color: #596a90; background: #ffffffa6; cursor: pointer; overflow-wrap: anywhere; }
.organize-links button:hover { background: #fff; border-color: #8094c2; }
.archive-link { display: flex; justify-content: space-between; gap: 8px; color: #737f99; font-size: 11px; margin-top: 26px; }
.latest-articles { padding-bottom: 72px; }
.section-heading { display: flex; justify-content: space-between; align-items: end; gap: 24px; margin-bottom: 24px; }
.section-heading h2 { font-size: 25px; font-weight: 600; margin-top: 8px; letter-spacing: -.03em; }
.section-heading h2 span { font-size: 12px; color: var(--text-secondary); margin-left: 16px; font-weight: 400; }
.text-link { color: var(--text-secondary); font-size: 13px; white-space: nowrap; }
.text-link span { margin-left: 12px; }
.article-rows { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px; }
.article-row { padding: 28px; border: 1px solid #ffffff; background: #ffffffb8; border-radius: 16px; }
.article-meta { display: flex; justify-content: space-between; gap: 16px; color: #8c93a2; font-size: 11px; }
.article-meta > span { color: #7688b0; }
.article-row h3 { font-size: 20px; line-height: 1.6; font-weight: 600; margin: 14px 0 10px; letter-spacing: -.025em; overflow-wrap: anywhere; }
.article-row h3 a { color: var(--text-color); }
.article-row h3 a:hover, .featured-note h2 a:hover { color: var(--primary-color); }
.article-row > p { font-size: 13px; line-height: 1.9; color: var(--text-secondary); margin: 0; }
.article-bottom { display: flex; justify-content: space-between; gap: 12px; font-size: 11px; color: #8b93a3; margin-top: 24px; }
.article-bottom a { margin-left: auto; color: #64779f; }
.empty-note { padding: 40px 30px; }
@media (max-width: 1080px) {
  .notebook { grid-template-columns: .7fr 1.7fr; gap: 36px; padding: 64px 0 60px; }
  .organize { grid-column: 1 / -1; display: flex; align-items: start; gap: 16px; }
  .organize > .note-caption { padding-top: 18px; }
  .organize details { width: 180px; }
  .organize summary { font-size: 18px; }
  .archive-link { margin-left: auto; margin-top: 20px; }
}
@media (max-width: 700px) {
  .notebook { grid-template-columns: 1fr; gap: 40px; padding: 36px 4px 40px; }
  .intro { position: relative; }
  .intro .eyebrow { margin-bottom: 12px; }
  h1 { font-size: 44px; margin: 0 0 14px; line-height: 1.25; }
  h1 br { display: none; }
  h1 span { margin-left: 12px; }
  .intro-description { font-size: 14px; }
  .intro-description br { display: none; }
  .write-link { margin-top: 18px; }
  .paper-stack { transform: rotate(-2deg); margin: 0 6px 8px 0; }
  .featured-note { padding: 22px; }
  .note-step { gap: 6px; padding: 0 10px; }
  .note-markers button { width: 18px; }
  .featured-note h2 { font-size: 24px; }
  .note-cover { aspect-ratio: 2.5; }
  .organize { grid-column: auto; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .organize > .note-caption { padding: 0; margin: 0; grid-column: 1 / -1; }
  .organize details { width: auto; margin: 0; }
  .archive-link { grid-column: 1 / -1; margin: 0; }
  .article-rows { grid-template-columns: 1fr; gap: 14px; }
  .article-row { padding: 24px; }
  .latest-articles { padding-bottom: 40px; }
  .section-heading h2 { font-size: 22px; }
}
@media (max-width: 380px) {
  h1 { font-size: 36px; }
  .note-controls { flex-wrap: wrap; gap: 4px 12px; }
  .note-position { order: -1; flex-basis: 100%; }
  .note-markers button { width: 24px; }
}
@media (prefers-reduced-motion: reduce) {
  .note-cover img { transition: none; }
  .note-swap-enter-active, .note-swap-leave-active { transition: opacity 100ms ease-out; }
  .note-swap-enter-from, .note-swap-leave-to { transform: none; }
  .note-step, .note-markers button span { transition: background-color 100ms ease; }
  .note-step:active:not(:disabled), .note-markers button[aria-current] span { transform: none; }
}
</style>
