import { LogIn, LogOut } from 'lucide-react'
import { useAuth } from '../AuthContext'

export default function Header() {
  const { user, logout } = useAuth()

  return (
    <header className="header">
      <span className="logo">Muify</span>
      <div className="user-box">
        <div className="avatar" aria-hidden="true">{user.isGuest ? 'G' : user.username[0].toUpperCase()}</div>
        <div>
          <span className="user-name">{user.isGuest ? 'Guest' : user.username}</span>
          <small>{user.isGuest ? 'Playlists are lost when you sign in' : 'Signed in'}</small>
        </div>
        {/* Guests have no account to sign out of: leaving the guest session takes them to the sign in screen */}
        {user.isGuest ? (
          <button className="btn small" onClick={logout}>
            <LogIn size={16} strokeWidth={1.5} />
            Sign in
          </button>
        ) : (
          <button className="btn ghost small" onClick={logout}>
            <LogOut size={16} strokeWidth={1.5} />
            Sign out
          </button>
        )}
      </div>
    </header>
  )
}
