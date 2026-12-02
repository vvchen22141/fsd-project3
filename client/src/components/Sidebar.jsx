import { NavLink } from 'react-router-dom'
import { useApp } from '../AppContext'
import Cover from './Cover'

const links = [
  ['/', 'Home'],
  ['/library', 'Library'],
  ['/shuffle', 'Shuffle'],
  ['/roulette', 'Roulette'],
  ['/prompt', 'Prompt mix']
]

export default function Sidebar() {
  const { playlists, recent, playSong } = useApp()

  return (
    <aside className="sidebar">
      <nav>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'navlink active' : 'navlink')}>
            {label}
          </NavLink>
        ))}
      </nav>

      <h3>
        <NavLink to="/playlists">My playlists</NavLink>
      </h3>
      <div className="side-box">
        {playlists.length === 0 && <p className="muted">No playlists yet</p>}
        {playlists.slice(0, 6).map((p) => (
          <NavLink key={p._id} to={`/playlists/${p._id}`} className="side-item">
            {p.name}
          </NavLink>
        ))}
      </div>

      <h3>Recent plays</h3>
      <ul className="recent">
        {recent.length === 0 && <li className="muted">Play a song to see it here</li>}
        {recent.map((s) => (
          <li key={s._id}>
            <button className="recent-btn" onClick={() => playSong(recent, recent.indexOf(s))}>
              <Cover song={s} size={36} />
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
