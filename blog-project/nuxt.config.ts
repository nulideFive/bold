export default defineNuxtConfig({
  compatibilityDate: '2026-11-26',
  srcDir: 'src/',
  modules: ['@pinia/nuxt'],
  components: false,
  devtools: { enabled: false },
  css: [
    'ant-design-vue/dist/reset.css',
    'prismjs/themes/prism-tomorrow.css',
    '~/assets/styles/global.less'
  ],
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      title: '匠匠的个人博客',
      meta: [{ name: 'description', content: '匠匠的个人博客，记录所学，分享所想。' }]
    }
  },
  runtimeConfig: { deepseekApiKey: '', databaseUrl: '', blogPublishToken: '' },
  vite: { ssr: { noExternal: ['ant-design-vue', '@ant-design/icons-vue'] } }
})
