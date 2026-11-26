import { readFile } from 'node:fs/promises'
import pg from 'pg'
import { mockArticles } from '../src/mock/articles.js'

try {
  process.loadEnvFile()
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

if (!process.env.NUXT_DATABASE_URL) {
  console.error('Set NUXT_DATABASE_URL before running the database migration.')
  process.exit(1)
}

const client = new pg.Client({ connectionString: process.env.NUXT_DATABASE_URL, connectionTimeoutMillis: 5000 })
try {
  await client.connect()
  await client.query('BEGIN')
  await client.query(await readFile(new URL('../db/001-articles.sql', import.meta.url), 'utf8'))
  for (const article of mockArticles) {
    await client.query(
      `INSERT INTO blog_articles (id, title, content, excerpt, category, tags, cover, published_at, views, likes, comments, read_time)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) ON CONFLICT (id) DO NOTHING`,
      [article.id, article.title, article.content, article.excerpt, article.category, article.tags, article.cover || '',
        article.date, article.views || 0, article.likes || 0, article.comments || 0, article.readTime || 1]
    )
  }
  await client.query('COMMIT')
  console.log('PostgreSQL article schema and initial articles are ready.')
} catch {
  console.error('PostgreSQL migration failed. Check database connectivity and schema permissions.')
  process.exitCode = 1
} finally {
  await client.end()
}
