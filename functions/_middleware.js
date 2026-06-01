import { getSession } from './_lib/session.js'

export async function onRequest(context) {
  const { request, next, env } = context
  const url = new URL(request.url)

  // Auth routes are always public
  if (url.pathname.startsWith('/auth/')) {
    return next()
  }

  // API routes require a valid session
  if (url.pathname.startsWith('/api/')) {
    const session = await getSession(request, env.KV)
    if (!session) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      })
    }
    context.data.user = session
  }

  return next()
}
