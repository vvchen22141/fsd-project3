import { Link } from 'react-router-dom'
import api from '../api'
import { useApp } from '../AppContext'
import { totalTime } from '../format'

export default function Playlists() {
  const { playlists, refreshPlaylists } = useApp()

  const remove = async (id) => {
    await api.delete(`/playlists/${id}`)
    refreshPlaylists()
  }

  return (
    <div className="page">
      <h1>My playlists</h1>
      {playlists.length === 0 ? (
        <p className="lead">
          You have not saved anything yet. Try <Link to="/roulette">Roulette</Link>, <Link to="/shuffle">Shuffle</Link> or <Link to="/prompt">Prompt mix</Link>.
        </p>
      ) : (
        <div className="card-grid">
          {playlists.map((p) => (
            <div className="panel pl-card" key={p._id}>
              <Link to={`/playlists/${p._id}`}>
                <h2>{p.name}</h2>
                <p className="muted">{p.songs.length} songs, {totalTime(p.songs)}</p>
              </Link>
              <button className="link-btn" onClick={() => remove(p._id)}>Delete</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
