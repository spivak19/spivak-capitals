export async function onRequestPost(context) {
  const { request, env } = context

  let body
  try {
    body = await request.json()
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { type, data, scanId } = body

  if (!['scan', 'tracker', 'leaderboard'].includes(type)) {
    return Response.json({ error: 'type must be scan, tracker, or leaderboard' }, { status: 400 })
  }

  if (type === 'leaderboard') {
    await env.KV.put('leaderboard:latest', JSON.stringify(data))
    return Response.json({ ok: true })
  }

  if (!scanId || typeof scanId !== 'string') {
    return Response.json({ error: 'scanId required for scan and tracker uploads' }, { status: 400 })
  }

  const key = `${type}:${scanId}`
  await env.KV.put(key, JSON.stringify(data))

  if (type === 'scan') {
    const index = (await env.KV.get('scan_index', 'json')) || []
    if (!index.includes(scanId)) {
      index.push(scanId)
      await env.KV.put('scan_index', JSON.stringify(index))
    }
    await env.KV.put('current_scan', scanId)
  }

  return Response.json({ ok: true })
}
