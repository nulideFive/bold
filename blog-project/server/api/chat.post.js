export default defineEventHandler(async event => {
  const key = useRuntimeConfig(event).deepseekApiKey
  if (!key) throw createError({ statusCode: 503, statusMessage: 'AI assistant is not configured' })
  const body = await readBody(event)
  if (!Array.isArray(body?.messages) || !body.messages.length || body.messages.length > 12 ||
    body.messages.some(message => !['user', 'assistant'].includes(message?.role) || typeof message.content !== 'string' || message.content.length > 12000)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid chat messages' })
  }
  // ponytail: public demo endpoint; require authentication before enabling on a public deployment.
  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model: 'deepseek-chat', messages: body.messages.map(({ role, content }) => ({ role, content })), max_tokens: 2000, temperature: 0.7, stream: body.stream === true })
  })
  if (!response.ok) throw createError({ statusCode: 502, statusMessage: 'AI service is unavailable' })
  if (body.stream === true) {
    setHeader(event, 'Content-Type', 'text/event-stream; charset=utf-8')
    setHeader(event, 'Cache-Control', 'no-cache')
    return sendStream(event, response.body)
  }
  return response.json()
})
