<template>
  <div class="header-container">
    <div class="container header-content">
      <router-link class="logo" to="/" aria-label="个人博客首页">
        <span class="logo-mark"><ReadOutlined aria-hidden="true" /></span>
        <span class="logo-copy">个人博客<span class="logo-caption">Notes & thoughts</span></span>
      </router-link>
      <nav class="nav-menu" aria-label="主导航">
        <router-link to="/" :aria-current="route.path === '/' ? 'page' : undefined">首页</router-link>
        <router-link to="/articles" :class="{ 'router-link-active': route.path.startsWith('/article/') }" :aria-current="route.path.startsWith('/article') ? 'page' : undefined">文章</router-link>
        <router-link to="/editor" :aria-current="route.path === '/editor' ? 'page' : undefined">写文章</router-link>
        <router-link to="/about" :aria-current="route.path === '/about' ? 'page' : undefined">关于</router-link>
      </nav>
      <form class="search-form" role="search" @submit.prevent="onSearch">
        <input id="header-search" v-model="searchValue" type="search" aria-label="搜索文章" placeholder="搜索文章" />
        <button type="submit" aria-label="提交搜索"><SearchOutlined aria-hidden="true" /></button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ReadOutlined, SearchOutlined } from '@ant-design/icons-vue'
import { useRoute, useRouter } from 'vue-router'
import { useArticleStore } from '@/stores/article'

const route = useRoute()
const router = useRouter()
const articleStore = useArticleStore()
const searchValue = ref('')
const onSearch = () => {
  articleStore.setSearchKeyword(searchValue.value)
  if (route.path !== '/articles') router.push('/articles')
}
</script>

<style lang="less" scoped>
.header-container { background: #f6f8fc; border-bottom: 1px solid #dce2ef; }
.header-content { max-width: 1280px; min-height: 96px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 32px; padding-top: 16px; padding-bottom: 16px; }
.logo { display: inline-flex; align-items: center; justify-self: start; gap: 12px; color: #1d273b; white-space: nowrap; border-radius: 8px; }
.logo-mark { display: grid; place-items: center; flex-shrink: 0; width: 40px; height: 40px; border-radius: 12px; background: #e5ebf7; color: #52658d; font-size: 22px; }
.logo-copy { font-size: 21px; font-weight: 600; line-height: 1.4; letter-spacing: -.025em; }
.logo-caption { display: block; color: #59677f; font-size: 11px; font-weight: 400; letter-spacing: .04em; margin-top: 2px; }
.nav-menu { display: flex; gap: 4px; align-items: center; font-size: 14px; }
.nav-menu a { display: grid; place-items: center; min-height: 44px; padding: 0 18px; border-radius: 8px; color: #59677f; white-space: nowrap; transition: background-color 150ms ease, color 150ms ease; }
.nav-menu a[aria-current='page'] { color: #40577f; background: #e5ebf7; font-weight: 600; }
.search-form { display: flex; justify-self: end; width: min(100%, 220px); min-width: 0; border: 1px solid #d1d9e7; border-radius: 10px; background: #fff; transition: border-color 150ms ease; }
.search-form:focus-within { border-color: #6176a6; }
.search-form input { min-width: 0; width: 100%; border: 0; border-radius: 10px 0 0 10px; background: transparent; padding: 10px 0 10px 14px; color: #1d273b; caret-color: #52658d; font: inherit; font-size: 14px; }
.search-form input::placeholder { color: #59677f; }
.search-form button { display: grid; place-items: center; flex-shrink: 0; width: 44px; min-height: 44px; border: 0; border-radius: 8px; background: transparent; color: #52658d; cursor: pointer; font-size: 18px; transition: background-color 150ms ease; }
.logo:focus-visible, .nav-menu a:focus-visible, .search-form input:focus-visible, .search-form button:focus-visible { outline: 2px solid #6176a6; outline-offset: 3px; }
@media (hover: hover) and (pointer: fine) {
  .logo:hover { color: #40577f; }
  .nav-menu a:hover, .search-form button:hover { color: #40577f; background: #edf1f8; }
}
@media (max-width: 960px) {
  .header-content { gap: 20px; }
  .nav-menu a { padding: 0 12px; }
}
@media (max-width: 760px) {
  .header-content { grid-template-columns: auto minmax(0, 1fr); gap: 16px; padding: 20px 16px 12px; }
  .logo { gap: 10px; }
  .logo-mark { width: 36px; height: 36px; font-size: 20px; }
  .logo-copy { font-size: 20px; }
  .logo-caption { font-size: 10px; }
  .search-form { grid-column: 2; grid-row: 1; max-width: 220px; }
  .search-form input { padding-left: 10px; font-size: 16px; }
  .nav-menu { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .nav-menu a { padding: 0 8px; }
}
@media (prefers-reduced-motion: reduce) {
  .nav-menu a, .search-form, .search-form button { transition: none; }
}
</style>
