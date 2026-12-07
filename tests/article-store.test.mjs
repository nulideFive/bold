import test from 'node:test'
import assert from 'node:assert/strict'
import { createPinia } from 'pinia'
import { useArticleStore } from '../src/stores/article.js'
import { mockArticles } from '../src/mock/articles.js'

test('SSR uses database results and isolates each request', () => {
  const first = useArticleStore(createPinia())
  const second = useArticleStore(createPinia())
  assert.equal(first.articles.length, 0)
  first.setArticles(structuredClone(mockArticles))
  second.setArticles(structuredClone(mockArticles))
  assert.equal(first.articles.length, 6)
  assert.ok(first.getArticleById('1').content.includes('Composition API'))
  first.articles[0].title = 'request-local title'
  assert.notEqual(second.articles[0].title, first.articles[0].title)
  const order = first.articles.map(article => article.id)
  first.filteredArticles
  assert.deepEqual(first.articles.map(article => article.id), order)
  assert.deepEqual(first.loadPublishedArticles(), [])
})

test('browser articles merge without duplicates and preserve stored content', () => {
  const published = { id: 'local-note', title: '本地笔记', content: '# 本地内容', date: '2026-11-26', tags: ['local'] }
  let value = JSON.stringify([published])
  globalThis.window = {}
  globalThis.localStorage = { getItem: () => value }
  try {
    const store = useArticleStore(createPinia())
    store.setArticles(structuredClone(mockArticles))
    store.initArticles()
    store.initArticles()
    assert.equal(store.articles.length, 7)
    assert.equal(store.getArticleById('local-note').content, '# 本地内容')
    store.setSearchKeyword('本地内容')
    assert.equal(store.filteredArticles.length, 1)
    value = 'invalid JSON'
    assert.deepEqual(store.loadPublishedArticles(), [])
    assert.equal(store.articles.length, 7)
  } finally {
    delete globalThis.window
    delete globalThis.localStorage
  }
})
