import pg from 'pg'

let pool

export function articlePool(connectionString) {
  pool ??= new pg.Pool({ connectionString, max: 3, connectionTimeoutMillis: 5000, statement_timeout: 5000 })
  return pool
}

export const articleFields = `id, title, content, excerpt, category, tags, cover,
  published_at AS date, views, likes, comments, read_time AS "readTime"`
