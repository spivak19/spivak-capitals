function categoryBadge(scanId, recId) {
  if (!recId) return null
  const id = recId.toLowerCase()
  if (id.startsWith('st_')) return <span className="badge badge-st">ST</span>
  if (id.startsWith('lt_')) return <span className="badge badge-lt">LT</span>
  if (id.startsWith('hr_')) return <span className="badge badge-hr">HR</span>
  return null
}

function statusBadge(status) {
  switch (status) {
    case 'T1_HIT': return <span className="badge badge-t1">T1 Hit</span>
    case 'OPEN': return <span className="badge badge-open">Open</span>
    case 'NEW': return <span className="badge badge-new">New</span>
    case 'VETOED_WATCHLIST': return <span className="badge badge-vetoed">Watchlist</span>
    default: return <span className="badge badge-open">{status}</span>
  }
}

function returnClass(pct) {
  if (pct === null || pct === undefined) return 'neutral'
  return pct >= 0 ? 'positive' : 'negative'
}

function formatReturn(pct) {
  if (pct === null || pct === undefined) return '—'
  return `${pct >= 0 ? '+' : ''}${pct.toFixed(1)}%`
}

function PositionCard({ pos }) {
  const targets = pos.target_updated || pos.target || '—'
  const stop = pos.stop_updated || pos.stop || '—'

  return (
    <div className="pos-card">
      <div className="pos-card-top">
        <div>
          <div className="pos-ticker">{pos.ticker}</div>
          <div className="pos-company">{pos.company || pos.ticker}</div>
        </div>
        <div className="pos-badges">
          {statusBadge(pos.status)}
          {categoryBadge(pos.scan_id, pos.rec_id)}
        </div>
      </div>

      <div className={`pos-return ${returnClass(pos.return_pct)}`}>
        {formatReturn(pos.return_pct)}
        {pos.current_price && (
          <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-dim)', marginLeft: 8 }}>
            @ ${pos.current_price.toLocaleString()}
          </span>
        )}
      </div>

      <div className="pos-details">
        <div className="pos-row">
          <span className="pos-row-label">Entry</span>
          <span className="pos-row-value">{pos.entry_range}</span>
        </div>
        <div className="pos-row">
          <span className="pos-row-label">Targets</span>
          <span className="pos-row-value">{targets}</span>
        </div>
        <div className="pos-row">
          <span className="pos-row-label">Stop</span>
          <span className="pos-row-value">${stop}</span>
        </div>
        {pos.entry_price_est && (
          <div className="pos-row">
            <span className="pos-row-label">Est. Entry</span>
            <span className="pos-row-value">${pos.entry_price_est}</span>
          </div>
        )}
      </div>

      {pos.notes && (
        <div className="pos-notes">{pos.notes}</div>
      )}
    </div>
  )
}

export default function Portfolio({ data }) {
  const tracker = data?.tracker
  const scan = data?.scan

  const openPositions = tracker?.position_log?.filter(p =>
    p.status !== 'CLOSED' && p.status !== 'VETOED_WATCHLIST'
  ) || []

  const watchlist = tracker?.position_log?.filter(p =>
    p.status === 'VETOED_WATCHLIST'
  ) || []

  const stats = tracker?.overall_stats
  const t1Running = tracker?.overall_stats?.t1_hits_still_running ?? 0

  return (
    <div>
      {stats && (
        <div className="stats-bar">
          <div className="stat-card">
            <div className="stat-label">Open Positions</div>
            <div className="stat-value">{openPositions.length}</div>
            <div className="stat-sub">{t1Running} past T1</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Win Rate</div>
            <div className="stat-value green">{stats.win_rate_pct ?? 0}%</div>
            <div className="stat-sub">{stats.wins}W / {stats.losses}L closed</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg Return (Closed)</div>
            <div className="stat-value green">{stats.avg_return_pct_closed ? `+${stats.avg_return_pct_closed.toFixed(1)}%` : '—'}</div>
            <div className="stat-sub">{stats.closed_positions} closed trades</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Best Trade</div>
            <div className="stat-value green">
              {stats.best_trade ? `+${stats.best_trade.return_pct.toFixed(1)}%` : '—'}
            </div>
            <div className="stat-sub">{stats.best_trade?.ticker}</div>
          </div>
        </div>
      )}

      <div className="section-header">
        <span className="section-title">Open Positions — {openPositions.length}</span>
        {scan?.scan_id && (
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', fontFamily: 'var(--mono)' }}>
            {scan.scan_id} · {scan.scan_date}
          </span>
        )}
      </div>

      {openPositions.length === 0 ? (
        <div className="empty-state">No open positions.</div>
      ) : (
        <div className="positions-grid">
          {openPositions.map(pos => (
            <PositionCard key={pos.rec_id} pos={pos} />
          ))}
        </div>
      )}

      {watchlist.length > 0 && (
        <>
          <div className="section-header" style={{ marginTop: 32 }}>
            <span className="section-title">Watchlist / Vetoed</span>
          </div>
          <div className="positions-grid">
            {watchlist.map(pos => (
              <PositionCard key={pos.rec_id} pos={pos} />
            ))}
          </div>
        </>
      )}

      {scan?.watchlist?.length > 0 && (
        <>
          <div className="section-header" style={{ marginTop: 32 }}>
            <span className="section-title">Committee Watchlist</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th>Company</th>
                  <th>Entry Trigger</th>
                </tr>
              </thead>
              <tbody>
                {scan.watchlist.map(w => (
                  <tr key={w.ticker}>
                    <td className="mono bright">{w.ticker}</td>
                    <td>{w.company}</td>
                    <td style={{ color: 'var(--text-dim)', fontSize: '0.78rem' }}>{w.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
