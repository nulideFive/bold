import { articleFields, articlePool } from '../utils/article-db.js'

export default defineEventHandler(async event => {
  const { databaseUrl } = useRuntimeConfig(event)
  if (!databaseUrl) return { persisted: false, articles: [] }

  try {
    const { rows } = await articlePool(databaseUrl).query(
      `SELECT ${articleFields} FROM blog_articles ORDER BY published_at DESC, id DESC`
    )
    return { persisted: true, articles: rows.map(article => ({ ...article, date: article.date.toISOString() })) }
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'Article database is unavailable' })
  }
})
