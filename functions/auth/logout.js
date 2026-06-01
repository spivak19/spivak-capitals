import { deleteSession, clearCookieHeader } from '../_lib/session.js'

export async function onRequestPost(context) {
  const { request, env } = context
  await deleteSession(request, env.KV)

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: {
      'Content-Type': 'application/json',
      'Set-Cookie': clearCookieHeader(),
    },
  })
}
