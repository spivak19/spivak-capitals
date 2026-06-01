export default function Leaderboard({ data }) {
  const lb = data?.leaderboard
  const summary = lb?.all_time_summary

  if (!lb) {
    return (
      <div>
        <div className="section-header">
          <span className="section-title">Analyst Leaderboard</span>
        </div>
        <div className="empty-state">No leaderboard data yet.</div>
      </div>
    )
  }

  return (
    <div>
      {summary && (
        <div className="stats-bar">
          <div className="stat-card">
            <div className="stat-label">Overall Win Rate</div>
            <div className="stat-value green">{summary.overall_win_rate}</div>
            <div className="stat-sub">{summary.total_wins}W / {summary.total_losses}L</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Avg Closed Return</div>
            <div className="stat-value green">{summary.avg_closed_return}</div>
            <div className="stat-sub">{summary.total_closed_positions} positions</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Best Trade</div>
            <div className="stat-value green">{summary.best_closed_trade}</div>
            <div className="stat-sub">All time</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Scans Completed</div>
            <div className="stat-value">{summary.scans_completed}</div>
            <div className="stat-sub">Since inception</div>
          </div>
        </div>
      )}

      <div className="section-header">
        <span className="section-title">Rankings — {lb.as_of_scan}</span>
        <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{lb.as_of_date}</span>
      </div>

      <div className="leaderboard-list">
        {lb.rankings.map((analyst, i) => (
          <div key={i} className={`lb-card ${analyst.title === 'CO-TOP ANALYST' || analyst.rank === 1 ? 'top-analyst' : ''}`}>
            <div className="lb-rank">#{analyst.rank}</div>

            <div>
              {analyst.title && (
                <div className="lb-title">{analyst.title}</div>
              )}
              <div className="lb-name">{analyst.analyst}</div>
              {analyst.notable && (
                <div className="lb-notable">{analyst.notable}</div>
              )}
              {analyst.breakdown && (
                <div className="lb-breakdown" style={{ marginTop: 6 }}>{analyst.breakdown}</div>
              )}
              {analyst.role && (
                <div className="lb-breakdown" style={{ marginTop: 6, color: 'var(--text-dim)' }}>
                  {analyst.role}
                  {analyst.vetoes_issued ? ` · ${analyst.vetoes_issued} veto(es) — ${analyst.vetoes_outcome}` : ''}
                </div>
              )}
              <div className="lb-stats" style={{ marginTop: 10 }}>
                {analyst.closed_wins !== undefined && (
                  <span className="lb-stat">Wins: <span>{analyst.closed_wins}</span></span>
                )}
                {analyst.t1_hits !== undefined && (
                  <span className="lb-stat">T1 Hits: <span>{analyst.t1_hits}</span></span>
                )}
                {analyst.losses !== undefined && (
                  <span className="lb-stat">Losses: <span>{analyst.losses}</span></span>
                )}
                {analyst.avg_return_on_closed != null && (
                  <span className="lb-stat">Avg Return: <span>+{analyst.avg_return_on_closed.toFixed(1)}%</span></span>
                )}
                {analyst.conviction_bonuses > 0 && (
                  <span className="lb-stat">Conviction Bonuses: <span>+{analyst.conviction_bonuses}</span></span>
                )}
              </div>
            </div>

            <div className="lb-score-block">
              <div className="lb-score">{analyst.score}</div>
              <div className="lb-score-label">pts</div>
            </div>
          </div>
        ))}
      </div>

      {summary?.biggest_miss && (
        <div style={{ marginTop: 20, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '14px 18px' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-dim)', marginBottom: 6 }}>
            Systematic Exit Note
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            {summary.biggest_miss}
          </div>
        </div>
      )}
    </div>
  )
}
