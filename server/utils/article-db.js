import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

let database
let openedPath

export const articleFields = `id, title, content, excerpt, category, tags, cover,
  published_at AS date, views, likes, comments, read_time AS "readTime"`

export function closeArticleDb() {
  database?.close()
  database = undefined
  openedPath = undefined
}

export function articleDb(databasePath = 'data/blog.sqlite') {
  const path = resolve(databasePath)
  if (!database || openedPath !== path) {
    closeArticleDb()
    mkdirSync(dirname(path), { recursive: true })
    const db = new DatabaseSync(path)
    try {
      db.exec(`
        PRAGMA busy_timeout = 5000;
        CREATE TABLE IF NOT EXISTS blog_articles (
          id TEXT PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          content TEXT NOT NULL,
          excerpt TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL,
          tags TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(tags) AND json_type(tags) = 'array'),
          cover TEXT NOT NULL DEFAULT '',
          published_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
          views INTEGER NOT NULL DEFAULT 0,
          likes INTEGER NOT NULL DEFAULT 0,
          comments INTEGER NOT NULL DEFAULT 0,
          read_time INTEGER NOT NULL
        )
      `)
      database = db
      openedPath = path
    } catch (error) {
      db.close()
      throw error
    }
  }
  return database
}

export function articleRow(row) {
  if (!row) return row
  return { ...row, tags: JSON.parse(row.tags), date: new Date(row.date).toISOString() }
}

export function importArticles(db, articles) {
  const insert = db.prepare(`
    INSERT INTO blog_articles
      (id, title, content, excerpt, category, tags, cover, published_at, views, likes, comments, read_time)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING
  `)
  db.exec('BEGIN IMMEDIATE')
  try {
    for (const article of articles) {
      insert.run(article.id, article.title, article.content, article.excerpt || '', article.category || '',
        JSON.stringify(article.tags || []), article.cover || '', new Date(article.date).toISOString(),
        article.views || 0, article.likes || 0, article.comments || 0, article.readTime || 1)
    }
    db.exec('COMMIT')
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}
