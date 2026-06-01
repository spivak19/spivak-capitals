import { useState, useRef } from 'react'

export default function Scans({ data, onUpload }) {
  const [scanId, setScanId] = useState('')
  const [files, setFiles] = useState({ scan: null, tracker: null, leaderboard: null })
  const [status, setStatus] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [selectedScan, setSelectedScan] = useState(null)

  const scanRef = useRef()
  const trackerRef = useRef()
  const leaderboardRef = useRef()

  const scanIndex = data?.scanIndex || []
  const currentScan = data?.scan

  const readFile = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = e => {
      try { resolve(JSON.parse(e.target.result)) }
      catch { reject(new Error('Invalid JSON')) }
    }
    reader.onerror = reject
    reader.readAsText(file)
  })

  const handleFileChange = (type, e) => {
    const file = e.target.files[0]
    if (file) setFiles(prev => ({ ...prev, [type]: file }))
  }

  const handleUpload = async () => {
    setUploading(true)
    setStatus(null)

    try {
      const uploads = []

      if (files.scan) {
        if (!scanId.trim()) throw new Error('Scan ID required when uploading scan data')
        const scanData = await readFile(files.scan)
        uploads.push(fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'scan', scanId: scanId.trim().toUpperCase(), data: scanData }),
        }))
      }

      if (files.tracker) {
        if (!scanId.trim()) throw new Error('Scan ID required when uploading tracker data')
        const trackerData = await readFile(files.tracker)
        uploads.push(fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'tracker', scanId: scanId.trim().toUpperCase(), data: trackerData }),
        }))
      }

      if (files.leaderboard) {
        const lbData = await readFile(files.leaderboard)
        uploads.push(fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'leaderboard', data: lbData }),
        }))
      }

      if (uploads.length === 0) throw new Error('Select at least one file to upload')

      const results = await Promise.all(uploads)
      const failed = results.filter(r => !r.ok)
      if (failed.length > 0) throw new Error('Upload failed — check console')

      setStatus({ type: 'success', msg: `Uploaded ${uploads.length} file(s) successfully.` })
      setFiles({ scan: null, tracker: null, leaderboard: null })
      setScanId('')
      if (scanRef.current) scanRef.current.value = ''
      if (trackerRef.current) trackerRef.current.value = ''
      if (leaderboardRef.current) leaderboardRef.current.value = ''
      onUpload()
    } catch (e) {
      setStatus({ type: 'error', msg: e.message })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="scans-layout">
      <div>
        <div className="section-header">
          <span className="section-title">Scan History — {scanIndex.length} scans</span>
        </div>

        {scanIndex.length === 0 ? (
          <div className="empty-state">No scans uploaded yet.</div>
        ) : (
          <div className="scan-list">
            {[...scanIndex].reverse().map(id => {
              const isCurrent = id === currentScan?.scan_id
              return (
                <div
                  key={id}
                  className={`scan-item ${selectedScan === id ? 'active' : ''}`}
                  onClick={() => setSelectedScan(selectedScan === id ? null : id)}
                >
                  <div className="scan-item-header">
                    <span className="scan-id">{id}</span>
                    {isCurrent && (
                      <span className="badge badge-new">Current</span>
                    )}
                  </div>
                  {isCurrent && currentScan && (
                    <div className="scan-meta">
                      {currentScan.scan_date} · {currentScan.macro_context?.market_regime}
                    </div>
                  )}

                  {selectedScan === id && isCurrent && currentScan && (
                    <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {currentScan.macro_context?.key_events?.length > 0 && (
                        <div>
                          <div style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-dim)', marginBottom: 6 }}>Key Events</div>
                          {currentScan.macro_context.key_events.map((e, i) => (
                            <div key={i} style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', paddingLeft: 8, borderLeft: '2px solid var(--border)', marginBottom: 4 }}>{e}</div>
                          ))}
                        </div>
                      )}
                      {currentScan.cio_rulings?.length > 0 && (
                        <div>
                          <div style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-dim)', marginBottom: 6 }}>CIO Rulings</div>
                          {currentScan.cio_rulings.map((r, i) => (
                            <div key={i} style={{ fontSize: '0.78rem', color: 'var(--green-text)', paddingLeft: 8, borderLeft: '2px solid var(--green)', marginBottom: 4 }}>{r.ruling}</div>
                          ))}
                        </div>
                      )}
                      {currentScan.stocks_to_avoid?.length > 0 && (
                        <div>
                          <div style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-dim)', marginBottom: 6 }}>Stocks to Avoid</div>
                          {currentScan.stocks_to_avoid.map((s, i) => (
                            <div key={i} style={{ fontSize: '0.78rem', color: 'var(--red)', paddingLeft: 8, borderLeft: '2px solid var(--red-dim)', marginBottom: 4 }}>
                              <strong>{s.ticker}</strong> — {s.reason}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="upload-panel">
        <h3>Upload Scan Data</h3>

        <div className="upload-group">
          <label className="upload-label">Scan ID (e.g. SCAN_003)</label>
          <input
            type="text"
            className="scan-id-input"
            placeholder="SCAN_003"
            value={scanId}
            onChange={e => setScanId(e.target.value)}
          />
        </div>

        {[
          { key: 'scan', label: 'Scan JSON', ref: scanRef },
          { key: 'tracker', label: 'Tracker JSON', ref: trackerRef },
          { key: 'leaderboard', label: 'Leaderboard JSON (no ID needed)', ref: leaderboardRef },
        ].map(({ key, label, ref }) => (
          <div key={key} className="upload-group">
            <label className="upload-label">{label}</label>
            <input
              ref={ref}
              type="file"
              accept=".json"
              className="upload-input"
              id={`file-${key}`}
              onChange={e => handleFileChange(key, e)}
            />
            <label
              htmlFor={`file-${key}`}
              className={`upload-area ${files[key] ? 'loaded' : ''}`}
            >
              {files[key] ? `✓ ${files[key].name}` : 'Click to select file'}
            </label>
          </div>
        ))}

        <button
          className="upload-btn"
          onClick={handleUpload}
          disabled={uploading || (!files.scan && !files.tracker && !files.leaderboard)}
        >
          {uploading ? 'Uploading…' : 'Upload to KV'}
        </button>

        {status && (
          <div className={`upload-status ${status.type}`}>{status.msg}</div>
        )}
      </div>
    </div>
  )
}
