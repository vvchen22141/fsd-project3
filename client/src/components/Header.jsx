import { useAuth } from '../AuthContext'

export default function Header() {
  const { user, logout } = useAuth()

  return (
    <header className="header">
      <span className="logo">Muify</span>
      <div className="user-box">
        <div className="avatar" aria-hidden="true">{user.username[0].toUpperCase()}</div>
        <div>
          <span className="user-name">{user.isGuest ? 'Guest' : user.username}</span>
          <small>{user.isGuest ? 'Playlists are lost after sign out' : 'Signed in'}</small>
        </div>
        <button className="btn ghost" onClick={logout}>Sign out</button>
      </div>
    </header>
  )
}
