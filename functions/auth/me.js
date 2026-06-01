import { getSession } from '../_lib/session.js'

export async function onRequestGet(context) {
  const { request, env } = context
  const session = await getSession(request, env.KV)

  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  return Response.json(session)
}
