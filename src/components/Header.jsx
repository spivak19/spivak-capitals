const TABS = [
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'history', label: 'History' },
  { id: 'analysts', label: 'Analysts' },
  { id: 'scans', label: 'Scans' },
]

export default function Header({ user, activeTab, setActiveTab, onLogout }) {
  const handleLogout = async () => {
    await fetch('/auth/logout', { method: 'POST' })
    onLogout()
  }

  return (
    <header className="header">
      <div className="header-brand">
        <div className="header-dot" />
        <span>Apex Capital</span>
      </div>
      <nav className="header-nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`nav-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>
      <div className="header-right">
        {user?.picture && (
          <div className="header-user">
            <img src={user.picture} alt="" className="user-avatar" />
            <span className="user-name">{user.name?.split(' ')[0]}</span>
          </div>
        )}
        <button className="logout-btn" onClick={handleLogout}>Sign out</button>
      </div>
    </header>
  )
}
