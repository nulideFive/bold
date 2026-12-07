import { articleDb, articleFields, articleRow } from '../utils/article-db.js'

export default defineEventHandler(async event => {
  const { databasePath } = useRuntimeConfig(event)

  try {
    const rows = articleDb(databasePath).prepare(
      `SELECT ${articleFields} FROM blog_articles ORDER BY published_at DESC, id DESC`
    ).all()
    return { persisted: true, articles: rows.map(articleRow) }
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'Article database is unavailable' })
  }
})
