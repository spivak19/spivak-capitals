export async function onRequestGet(context) {
  const { env } = context

  const [scanIndex, currentScanId] = await Promise.all([
    env.KV.get('scan_index', 'json'),
    env.KV.get('current_scan', 'text'),
  ])

  if (!currentScanId) {
    return Response.json({ scan: null, tracker: null, leaderboard: null, scanIndex: scanIndex || [] })
  }

  const [scan, tracker, leaderboard] = await Promise.all([
    env.KV.get(`scan:${currentScanId}`, 'json'),
    env.KV.get(`tracker:${currentScanId}`, 'json'),
    env.KV.get('leaderboard:latest', 'json'),
  ])

  return Response.json({ scan, tracker, leaderboard, scanIndex: scanIndex || [] })
}
