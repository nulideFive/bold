import Antd, { extractStyle } from 'ant-design-vue'
import { defineNuxtPlugin, useHead } from '#imports'

export default defineNuxtPlugin(nuxtApp => {
  nuxtApp.vueApp.use(Antd)
  if (import.meta.server) {
    nuxtApp.hook('app:rendered', () => {
      const cache = nuxtApp.vueApp.config.globalProperties.__ANTDV_CSSINJS_CACHE__
      if (cache) useHead({ style: [{ key: 'antd', innerHTML: extractStyle(cache, true), tagPosition: 'head' }] })
    })
  }
})
