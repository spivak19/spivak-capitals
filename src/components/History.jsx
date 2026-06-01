function resultBadge(result) {
  if (!result) return null
  if (result.includes('WIN_T2') || result === 'WIN') return <span className="badge badge-win">T2 Win</span>
  if (result.includes('WIN_T1')) return <span className="badge badge-t1">T1 Win</span>
  if (result === 'LOSS') return <span className="badge badge-loss">Loss</span>
  return <span className="badge badge-open">{result}</span>
}

export default function History({ data }) {
  const tracker = data?.tracker
  const closed = tracker?.position_log?.filter(p => p.status === 'CLOSED') || []
  const stats = tracker?.category_stats

  if (closed.length === 0) {
    return (
      <div>
        <div className="section-header">
          <span className="section-title">Closed Positions</span>
        </div>
        <div className="empty-state">No closed positions yet.</div>
      </div>
    )
  }

  const totalReturn = closed.reduce((sum, p) => sum + (p.return_pct || 0), 0) / closed.length

  return (
    <div>
      {stats && (
        <div className="stats-bar">
          <div className="stat-card">
            <div className="stat-label">Short-Term</div>
            <div className="stat-value">{stats.short_term.wins}W / {stats.short_term.losses}L</div>
            <div className="stat-sub">
              {stats.short_term.avg_return_closed ? `avg +${stats.short_term.avg_return_closed.toFixed(1)}%` : '—'}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Long-Term</div>
            <div className="stat-value">{stats.long_term.wins}W / {stats.long_term.losses}L</div>
            <div className="stat-sub">
              {stats.long_term.avg_return_closed ? `avg +${stats.long_term.avg_return_closed.toFixed(1)}%` : '—'}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">High Risk</div>
            <div className="stat-value">{stats.high_risk_asymmetric.wins}W / {stats.high_risk_asymmetric.losses}L</div>
            <div className="stat-sub">
              {stats.high_risk_asymmetric.avg_return_closed ? `avg +${stats.high_risk_asymmetric.avg_return_closed.toFixed(1)}%` : '—'}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Portfolio Avg</div>
            <div className={`stat-value ${totalReturn >= 0 ? 'green' : 'red'}`}>
              {totalReturn >= 0 ? '+' : ''}{totalReturn.toFixed(1)}%
            </div>
            <div className="stat-sub">{closed.length} closed trades</div>
          </div>
        </div>
      )}

      <div className="section-header">
        <span className="section-title">Closed Positions — {closed.length}</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Ticker</th>
              <th>Entry Est.</th>
              <th>Exit</th>
              <th>Return</th>
              <th>Result</th>
              <th>Scan</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {closed.map(pos => (
              <tr key={pos.rec_id}>
                <td className="bright">{pos.ticker}</td>
                <td className="mono">${pos.entry_price_est?.toLocaleString() || '—'}</td>
                <td className="mono">${pos.exit_price?.toLocaleString() || '—'}</td>
                <td className={pos.return_pct >= 0 ? 'green' : 'red'}>
                  {pos.return_pct >= 0 ? '+' : ''}{pos.return_pct?.toFixed(2)}%
                </td>
                <td>{resultBadge(pos.result)}</td>
                <td className="mono" style={{ color: 'var(--text-dim)', fontSize: '0.72rem' }}>{pos.scan_id}</td>
                <td style={{ color: 'var(--text-dim)', fontSize: '0.72rem', maxWidth: 220 }}>{pos.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {tracker?.all_time_summary?.biggest_miss && (
        <div style={{ marginTop: 20, background: 'var(--amber-dim)', border: '1px solid var(--amber)', borderRadius: 10, padding: '14px 18px' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--amber)', marginBottom: 6 }}>
            Biggest Miss (Systematic Exit)
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {tracker.all_time_summary.biggest_miss}
          </div>
        </div>
      )}
    </div>
  )
}
