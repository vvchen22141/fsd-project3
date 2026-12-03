import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarRange, Disc3, MessageSquareText, Timer } from 'lucide-react'
import api from '../api'
import { useApp } from '../AppContext'
import { useAuth } from '../AuthContext'
import Cover from '../components/Cover'
import PlayBubble from '../components/PlayBubble'
import SongTable from '../components/SongTable'

const tools = [
  ['/shuffle', 'Shuffle by length', 'Shortest to longest, or mixed by minute', Timer],
  ['/shuffle?by=year', 'Shuffle by year', 'Walk through decades in a new order', CalendarRange],
  ['/roulette', 'Roulette', 'Spin the wheel and keep what it lands on', Disc3],
  ['/prompt', 'Prompt mix', 'Describe a theme and get a playlist', MessageSquareText]
]

export default function Home() {
  const [stats, setStats] = useState(null)
  const [daily, setDaily] = useState([])
  const { playlists, playSong } = useApp()
  const { user } = useAuth()

  useEffect(() => {
    // Guests start from an empty library, so their stats begin at 0 instead of the shared totals
    if (user.isGuest) setStats({ hours: 0, tracks: 0 })
    else api.get('/songs/stats').then((r) => setStats(r.data))
    api.get('/shuffle', { params: { by: 'year', dir: 'mix' } }).then((r) => setDaily(r.data.slice(0, 6)))
  }, [user.isGuest])

  return (
    <div className="home">
      <section className="hero">
        <div>
          <h1>Play your library in a new order</h1>
          <p>Shuffle by length or year, spin a roulette wheel or describe a mood. Today's mix walks through your decades at random.</p>
          {daily.length > 0 && <PlayBubble label="Play today's mix" onClick={() => playSong(daily, 0)} />}
        </div>
        <div className="bubbles" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`bubble bubble-${i + 1}`}>
              <Cover song={daily[i]} size={i === 0 ? 224 : i === 1 ? 96 : 64} />
            </div>
          ))}
        </div>
      </section>

      <section className="tools">
        {tools.map(([to, title, text, Icon]) => (
          <Link to={to} key={title} className="tool">
            <Icon size={20} strokeWidth={1.5} />
            <strong>{title}</strong>
            <span>{text}</span>
          </Link>
        ))}
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Today's mix</h2>
          <Link to="/library">Open library</Link>
        </div>
        <SongTable songs={daily} />
      </section>

      <section className="panel stats">
        <div className="panel-head">
          <h2>Your library</h2>
        </div>
        <dl>
          <div className="stat"><dt>Listening time</dt><dd>{stats ? stats.hours : '–'}<span>hours</span></dd></div>
          <div className="stat"><dt>Tracks</dt><dd>{stats ? stats.tracks : '–'}</dd></div>
          <div className="stat"><dt>Playlists</dt><dd>{playlists.length}</dd></div>
        </dl>
      </section>
    </div>
  )
}
