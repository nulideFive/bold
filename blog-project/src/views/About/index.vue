<template>
  <div class="about inner-page container">
    <article class="about-letter" aria-labelledby="about-title">
      <header class="letter-heading">
        <h1 id="about-title">关于这里</h1>
        <p>写代码时遇到的问题，和终于想明白的那些事。</p>
      </header>

      <div class="letter-body">
        <p>这里是一份前端开发笔记。内容从 Vue、JavaScript、CSS 的用法，到工程化实践：把概念拆开，用代码试一遍，再留下过程和结论。</p>
        <p>把学过的东西，留在能找到的地方。下一次遇到同样的问题，不必再从头开始。</p>

        <h2>怎么翻阅</h2>
        <p>可以在<router-link to="/articles">文章归档</router-link>里按分类和标签查找，也可以直接搜索正文。首页放着最近更新的笔记，点击纸面就能翻到下一篇。</p>

        <section class="letter-topics" aria-labelledby="topics-title">
          <h2 id="topics-title">从这些笔记开始</h2>
          <nav aria-label="按主题阅读">
            <router-link v-for="article in topicArticles" :key="article.id" :to="`/article/${article.id}`">
              <span>{{ article.title }}</span><ArrowRightOutlined aria-hidden="true" />
            </router-link>
          </nav>
        </section>
      </div>

      <footer class="letter-footer">
        <span>还有没写完的想法。</span>
        <router-link to="/editor">接着写 <EditOutlined aria-hidden="true" /></router-link>
      </footer>
    </article>
  </div>
</template>

<script setup>
import { ArrowRightOutlined, EditOutlined } from '@ant-design/icons-vue'
import { computed, onMounted } from 'vue'
import { useArticleStore } from '@/stores/article'

const articleStore = useArticleStore()
const topicArticles = computed(() => articleStore.articles.slice(0, 3))
onMounted(async () => {
  if (!articleStore.articles.length) {
    const { mockArticles } = await import('@/mock/articles')
    articleStore.setArticles(mockArticles)
  }
})
</script>

<style lang="less" scoped>
.about { max-width: 880px; width: 100%; }
.about-letter { padding: 56px 64px 32px; border-radius: 16px; background: #fff; box-shadow: var(--paper-shadow); }
.letter-heading { padding-bottom: 32px; border-bottom: 1px solid var(--border-color); }
.letter-heading h1 { margin: 0 0 16px; color: var(--text-color); font: 600 32px/1.5 'NotoSansSC', sans-serif; letter-spacing: -.025em; }
.letter-heading p { margin: 0; font-size: 14px; line-height: 1.9; color: #64738d; }
.letter-body { padding: 32px 0 40px; color: #465570; font-size: 15px; line-height: 2; overflow-wrap: anywhere; }
.letter-body p { margin: 0 0 20px; }
.letter-body h2 { margin: 36px 0 16px; color: var(--text-color); font-size: 18px; line-height: 1.6; font-weight: 600; }
.letter-body p a { color: #4c608c; text-decoration: underline; text-underline-offset: 4px; }
.letter-topics nav { display: grid; }
.letter-topics a { display: flex; justify-content: space-between; align-items: center; gap: 24px; padding: 16px 0; border-bottom: 1px solid #e4e8f1; color: #52678f; font-size: 14px; line-height: 1.8; }
.letter-topics a > .anticon { flex-shrink: 0; }
.letter-footer { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; padding-top: 24px; border-top: 1px solid var(--border-color); font-size: 13px; color: #64738d; }
.letter-footer a { display: inline-flex; align-items: center; gap: 16px; min-height: 44px; color: #52678f; }
@media (hover: hover) and (pointer: fine) { .about-letter a:hover { color: #344a74; } }
@media (max-width: 700px) {
  .about-letter { padding: 32px 24px 20px; }
  .letter-heading h1 { font-size: 28px; }
  .letter-body { padding: 24px 0; }
  .letter-heading { padding-bottom: 24px; }
}
</style>
