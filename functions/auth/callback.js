import { createSession, setCookieHeader } from '../_lib/session.js'

export async function onRequestGet(context) {
  const { request, env } = context
  const url = new URL(request.url)

  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  const error = url.searchParams.get('error')

  if (error || !code || !state) {
    return Response.redirect(`${url.origin}/?auth_error=denied`, 302)
  }

  // Verify state to prevent CSRF
  const stateKey = `oauth_state:${state}`
  const stateValid = await env.KV.get(stateKey)
  if (!stateValid) {
    return Response.redirect(`${url.origin}/?auth_error=invalid_state`, 302)
  }
  await env.KV.delete(stateKey)

  // Exchange code for tokens
  const redirectUri = `${url.origin}/auth/callback`
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  })

  if (!tokenRes.ok) {
    return Response.redirect(`${url.origin}/?auth_error=token_exchange`, 302)
  }

  const { access_token } = await tokenRes.json()

  // Get user info
  const userRes = await fetch('https://www.googleapis.com/oauth2/v1/userinfo', {
    headers: { Authorization: `Bearer ${access_token}` },
  })

  if (!userRes.ok) {
    return Response.redirect(`${url.origin}/?auth_error=userinfo`, 302)
  }

  const userInfo = await userRes.json()

  // Enforce allowlist — only the configured email may sign in
  if (userInfo.email !== env.ALLOWED_EMAIL) {
    return new Response('Access denied.', { status: 403 })
  }

  const session = await createSession(env.KV, {
    email: userInfo.email,
    name: userInfo.name,
    picture: userInfo.picture,
  })

  return new Response(null, {
    status: 302,
    headers: {
      Location: '/',
      'Set-Cookie': setCookieHeader(session),
    },
  })
}
