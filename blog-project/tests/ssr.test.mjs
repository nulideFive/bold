import test from 'node:test'
import assert from 'node:assert/strict'

const base = process.env.TEST_BASE_URL

test('Nuxt serves complete routes, SSR styles and syntax-highlighted articles', { skip: !base }, async () => {
  for (const [path, text] of [['/', '写文章'], ['/articles', '全部笔记'], ['/article/1', 'Composition API'], ['/editor', 'Markdown 正文'], ['/about', '你好，我是匠匠。']]) {
    const response = await fetch(base + path)
    assert.equal(response.status, 200, path)
    const html = await response.text()
    const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '')
    assert.ok(body.includes(text), `${path} is rendered without JavaScript`)
    assert.ok(html.includes('__NUXT'), path)
    assert.ok(html.includes('.ant-layout'), `${path} includes SSR component styles`)
    assert.ok(!html.includes('/src/main.js'))
    const asset = html.match(/(?:src|href)="([^"\s]+\.(?:js|css))"/)
    if (asset) assert.equal((await fetch(new URL(asset[1], base))).status, 200)
    if (path === '/article/1') {
      assert.ok(body.includes('language-html'))
      assert.ok(body.includes('token tag'))
    }
    if (path === '/about') assert.ok(!body.includes('topic-copy'))
  }
  const unknown = await (await fetch(base + '/article/missing-note')).text()
  assert.ok(unknown.includes('文章不存在'))
})

test('unconfigured AI returns a controlled error without contacting upstream', { skip: !base }, async () => {
  const response = await fetch(base + '/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: [{ role: 'user', content: 'test' }] }) })
  assert.equal(response.status, 503)
})
