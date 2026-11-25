import { defineNuxtPlugin } from '#imports'
import { useArticleStore } from '@/stores/article'

export default defineNuxtPlugin(nuxtApp => {
  nuxtApp.hook('app:mounted', () => useArticleStore(nuxtApp.$pinia).initArticles())
})
