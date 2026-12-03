import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useApp } from '../AppContext'
import { totalTime } from '../format'
import SongTable from '../components/SongTable'
import PlayBubble from '../components/PlayBubble'

export default function PlaylistDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { playSong, refreshPlaylists } = useApp()
  const [playlist, setPlaylist] = useState(null)
  const [name, setName] = useState('')
  const [editing, setEditing] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get(`/playlists/${id}`)
      .then((r) => {
        setPlaylist(r.data)
        setName(r.data.name)
      })
      .catch((err) => setError(errorMessage(err)))
  }, [id])

  const rename = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.put(`/playlists/${id}`, { name })
      setPlaylist(data)
      setEditing(false)
      refreshPlaylists()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const removeSong = async (songId) => {
    const { data } = await api.delete(`/playlists/${id}/songs/${songId}`)
    setPlaylist(data)
    refreshPlaylists()
  }

  const removePlaylist = async () => {
    await api.delete(`/playlists/${id}`)
    await refreshPlaylists()
    navigate('/playlists')
  }

  if (error && !playlist) return <div className="page"><p className="error">{error}</p><Link to="/playlists">Back to playlists</Link></div>
  if (!playlist) return <div className="page"><p className="muted">Loading</p></div>

  return (
    <div className="page">
      {editing ? (
        <form className="save-row" onSubmit={rename}>
          <input value={name} onChange={(e) => setName(e.target.value)} aria-label="Playlist name" />
          <button className="btn" type="submit">Save name</button>
          <button className="btn ghost" type="button" onClick={() => setEditing(false)}>Cancel</button>
        </form>
      ) : (
        <h1>{playlist.name}</h1>
      )}
      <p className="lead num">{playlist.songs.length} songs, {totalTime(playlist.songs)}</p>
      <div className="btn-row">
        {playlist.songs.length > 0 && <PlayBubble label="Play" onClick={() => playSong(playlist.songs, 0)} />}
        <button className="btn ghost" onClick={() => setEditing(true)}>Rename</button>
        <button className="btn ghost" onClick={removePlaylist}>Delete playlist</button>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="panel">
        <SongTable
          songs={playlist.songs}
          empty="This playlist is empty"
          renderAction={(s) => <button className="link-btn" onClick={() => removeSong(s._id)}>Remove</button>}
        />
      </div>
    </div>
  )
}
