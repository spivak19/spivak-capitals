import { useState, useEffect } from 'react'
import Header from './Header'
import Portfolio from './Portfolio'
import History from './History'
import Leaderboard from './Leaderboard'
import Scans from './Scans'

export default function Dashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('portfolio')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchData = () => {
    setLoading(true)
    setError(null)
    fetch('/api/data')
      .then(r => r.json())
      .then(d => {
        setData(d)
        setLoading(false)
      })
      .catch(e => {
        setError(e.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    fetchData()
  }, [])

  return (
    <div className="app">
      <Header user={user} activeTab={activeTab} setActiveTab={setActiveTab} onLogout={onLogout} />
      <main className="main-content">
        {loading && (
          <div className="fullscreen-center" style={{ minHeight: '60vh' }}>
            <div className="spinner" />
          </div>
        )}
        {error && <div className="error-banner">Failed to load data: {error}</div>}
        {data && !loading && (
          <>
            {activeTab === 'portfolio' && <Portfolio data={data} />}
            {activeTab === 'history' && <History data={data} />}
            {activeTab === 'analysts' && <Leaderboard data={data} />}
            {activeTab === 'scans' && <Scans data={data} onUpload={fetchData} />}
          </>
        )}
        {!data && !loading && !error && (
          <div className="empty-state">
            No scan data found. Upload your first scan in the Scans tab.
          </div>
        )}
      </main>
    </div>
  )
}
