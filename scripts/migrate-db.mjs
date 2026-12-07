import { readFile } from 'node:fs/promises'
import { articleDb, closeArticleDb, importArticles } from '../server/utils/article-db.js'
import { mockArticles } from '../src/mock/articles.js'

try {
  process.loadEnvFile()
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}

try {
  const source = process.argv[2]
  const articles = source ? JSON.parse(await readFile(source, 'utf8')) : mockArticles
  if (!Array.isArray(articles)) throw new Error('Article import must be a JSON array')
  const db = articleDb(process.env.NUXT_DATABASE_PATH || 'data/blog.sqlite')
  importArticles(db, articles)
  const { count } = db.prepare('SELECT count(*) AS count FROM blog_articles').get()
  console.log(`SQLite ready: ${count} articles in ${process.env.NUXT_DATABASE_PATH || 'data/blog.sqlite'}. Existing articles are preserved.`)
} catch (error) {
  console.error('SQLite migration failed:', error.message)
  process.exitCode = 1
} finally {
  closeArticleDb()
}
