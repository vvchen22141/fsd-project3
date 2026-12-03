import { NavLink } from 'react-router-dom'
import { Disc3, House, Library, MessageSquareText, Shuffle } from 'lucide-react'
import { useApp } from '../AppContext'
import Cover from './Cover'

const links = [
  ['/', 'Home', House],
  ['/library', 'Library', Library],
  ['/shuffle', 'Shuffle', Shuffle],
  ['/roulette', 'Roulette', Disc3],
  ['/prompt', 'Prompt mix', MessageSquareText]
]

export default function Sidebar() {
  const { playlists, recent, playSong } = useApp()

  return (
    <aside className="sidebar">
      <nav>
        {links.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'navlink active' : 'navlink')}>
            <Icon size={18} strokeWidth={1.5} />
            {label}
          </NavLink>
        ))}
      </nav>

      <h3>
        <NavLink to="/playlists">My playlists</NavLink>
      </h3>
      <div className="side-list">
        {playlists.length === 0 && <p className="muted side-empty">No playlists yet</p>}
        {playlists.slice(0, 6).map((p) => (
          <NavLink key={p._id} to={`/playlists/${p._id}`} className="side-item">
            {p.name}
          </NavLink>
        ))}
      </div>

      <h3>Recent plays</h3>
      <ul className="recent">
        {recent.length === 0 && <li className="muted side-empty">Play a song to see it here</li>}
        {recent.map((s) => (
          <li key={s._id}>
            <button className="recent-btn" onClick={() => playSong(recent, recent.indexOf(s))}>
              <Cover song={s} size={32} />
              <span>
                <strong>{s.title}</strong>
                <small>{s.artist}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}
