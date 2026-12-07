import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { articleDb, articleFields, articleRow, closeArticleDb, importArticles } from '../server/utils/article-db.js'

test('SQLite preserves articles, Unicode tags and dates after reopening and copying', async () => {
  const folder = mkdtempSync(join(tmpdir(), 'bold-sqlite-'))
  const path = join(folder, 'data', 'blog.sqlite')
  const note = { id: 'note', title: '我的笔记', content: '# 正文', excerpt: '', category: '随笔',
    tags: ['中文', 'SQLite'], date: '2026-12-05T10:30:00+08:00', views: 12, likes: 2, comments: 1, readTime: 3 }
  try {
    let db = articleDb(path)
    importArticles(db, [note])
    importArticles(db, [{ ...note, title: 'Must not overwrite existing data' }])
    closeArticleDb()
    const { copyFileSync } = await import('node:fs')
    const copy = join(folder, 'copied.sqlite')
    copyFileSync(path, copy)
    db = articleDb(copy)
    const saved = articleRow(db.prepare(`SELECT ${articleFields} FROM blog_articles WHERE id = ?`).get(note.id))
    assert.equal(saved.title, note.title)
    assert.equal(saved.content, note.content)
    assert.deepEqual(saved.tags, note.tags)
    assert.equal(saved.date, '2026-12-05T02:30:00.000Z')
    assert.equal(saved.views, 12)
    assert.equal(db.prepare('SELECT count(*) AS count FROM blog_articles').get().count, 1)
    assert.throws(() => importArticles(db, [{ ...note, id: 'new' }, { ...note, id: 'invalid', date: 'invalid date' }]))
    assert.equal(db.prepare('SELECT count(*) AS count FROM blog_articles').get().count, 1, 'failed batch rolls back all rows')
  } finally {
    closeArticleDb()
    rmSync(folder, { recursive: true, force: true })
  }
})
