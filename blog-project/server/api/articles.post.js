import { createHash, timingSafeEqual } from 'node:crypto'
import { articleFields, articlePool } from '../utils/article-db.js'

const digest = value => createHash('sha256').update(value).digest()
const validText = (value, max) => typeof value === 'string' && value.length <= max && !value.includes('\u0000')

export default defineEventHandler(async event => {
  const { databaseUrl, blogPublishToken } = useRuntimeConfig(event)
  if (!databaseUrl || !blogPublishToken) {
    throw createError({ statusCode: 503, statusMessage: 'Article publishing is not configured' })
  }

  const authorization = getHeader(event, 'authorization') || ''
  if (!timingSafeEqual(digest(authorization), digest(`Bearer ${blogPublishToken}`))) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid publishing token' })
  }

  const { id, title, content, category, excerpt = '', tags = [] } = (await readBody(event)) || {}
  if (typeof id !== 'string' || !/^p-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id) ||
    !validText(title, 160) || !title.trim() || !validText(content, 200000) || !content.trim() ||
    !validText(category, 48) || !category.trim() || !validText(excerpt, 240) ||
    !Array.isArray(tags) || tags.length > 20 || !tags.every(tag => validText(tag, 48) && tag.trim())) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid article fields' })
  }

  try {
    const db = articlePool(databaseUrl)
    const { rows: [published] } = await db.query(
      `INSERT INTO blog_articles (id, title, content, category, excerpt, tags, read_time)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (id) DO NOTHING RETURNING ${articleFields}`,
      [id, title.trim(), content, category.trim(), excerpt.trim(), [...new Set(tags.map(tag => tag.trim()))], Math.ceil(content.trim().length / 500)]
    )
    if (published) {
      setResponseStatus(event, 201)
      return published
    }
    const { rows: [existing] } = await db.query(`SELECT ${articleFields} FROM blog_articles WHERE id = $1`, [id])
    return existing
  } catch {
    throw createError({ statusCode: 503, statusMessage: 'Article database is unavailable' })
  }
})
