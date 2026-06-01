const PREFIX = 'session:'
const TTL = 60 * 60 * 24 * 7 // 7 days

export async function createSession(kv, userData) {
  const token = crypto.randomUUID()
  await kv.put(`${PREFIX}${token}`, JSON.stringify(userData), { expirationTtl: TTL })
  return token
}

export async function getSession(request, kv) {
  const cookie = request.headers.get('Cookie') || ''
  const match = cookie.match(/(?:^|;\s*)apex_session=([^;]+)/)
  if (!match) return null
  const data = await kv.get(`${PREFIX}${match[1]}`, 'json')
  return data
}

export async function deleteSession(request, kv) {
  const cookie = request.headers.get('Cookie') || ''
  const match = cookie.match(/(?:^|;\s*)apex_session=([^;]+)/)
  if (!match) return
  await kv.delete(`${PREFIX}${match[1]}`)
}

export function setCookieHeader(token) {
  return `apex_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${TTL}`
}

export function clearCookieHeader() {
  return `apex_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`
}
