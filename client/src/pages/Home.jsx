import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api'
import { useApp } from '../AppContext'
import SongTable from '../components/SongTable'

const tools = [
  ['/shuffle', 'Shuffle by length', 'Shortest to longest, or mixed by minute', 'tile-a'],
  ['/shuffle?by=year', 'Shuffle by year', 'Walk through decades in a new order', 'tile-b'],
  ['/roulette', 'Roulette', 'Spin the wheel and keep what it lands on', 'tile-c'],
  ['/prompt', 'Prompt mix', 'Describe a theme and get a playlist', 'tile-d']
]

export default function Home() {
  const [stats, setStats] = useState(null)
  const [daily, setDaily] = useState([])
  const { playlists, playSong } = useApp()

  useEffect(() => {
    api.get('/songs/stats').then((r) => setStats(r.data))
    api.get('/shuffle', { params: { by: 'year', dir: 'mix' } }).then((r) => setDaily(r.data.slice(0, 6)))
  }, [])

  return (
    <div className="home">
      <section className="hero">
        <div>
          <h1>Mix it up</h1>
          <p>Four ways to play your library that a normal shuffle button never offers.</p>
          {daily.length > 0 && (
            <button className="btn" onClick={() => playSong(daily, 0)}>
              Play today's mix
            </button>
          )}
        </div>
        <svg viewBox="0 0 300 160" className="wave" aria-hidden="true">
          <path d="M0 110 C 40 20, 80 20, 110 80 S 180 150, 220 70 S 280 20, 300 60" fill="none" stroke="currentColor" strokeWidth="26" strokeLinecap="round" />
        </svg>
      </section>

      <section className="tiles">
        {tools.map(([to, title, text, cls]) => (
          <Link to={to} key={title} className={`tile ${cls}`}>
            <strong>{title}</strong>
            <span>{text}</span>
          </Link>
        ))}
      </section>

      <section className="panel daily">
        <div className="panel-head">
          <h2>Daily mix</h2>
          <Link to="/library">Explore all</Link>
        </div>
        <SongTable songs={daily} />
      </section>

      <section className="stats">
        <h2>Statistics</h2>
        <div className="stat-row">
          <div className="stat"><strong>{stats ? `${stats.hours} hours` : '-'}</strong><span>Total time</span></div>
          <div className="stat"><strong>{stats ? stats.tracks : '-'}</strong><span>Tracks</span></div>
          <div className="stat"><strong>{playlists.length}</strong><span>Playlists</span></div>
        </div>
      </section>
    </div>
  )
}
