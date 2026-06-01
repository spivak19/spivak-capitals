export async function onRequestGet(context) {
  const { request, env } = context
  const url = new URL(request.url)

  const state = crypto.randomUUID()
  // Store state in KV for 10 minutes to prevent CSRF
  await env.KV.put(`oauth_state:${state}`, '1', { expirationTtl: 600 })

  const redirectUri = `${url.origin}/auth/callback`
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
  })

  return Response.redirect(
    `https://accounts.google.com/o/oauth2/v2/auth?${params}`,
    302
  )
}
