import { defineNuxtPlugin } from '#imports'
import { useArticleStore } from '@/stores/article'

export default defineNuxtPlugin(async nuxtApp => {
  const { persisted, articles } = await $fetch('/api/articles')
  if (persisted) {
    const store = useArticleStore(nuxtApp.$pinia)
    store.databaseEnabled = true
    store.setArticles(articles)
  }
})
