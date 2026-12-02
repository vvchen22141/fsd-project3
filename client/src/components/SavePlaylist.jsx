import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useApp } from '../AppContext'

export default function SavePlaylist({ songs, defaultName = '' }) {
  const [name, setName] = useState(defaultName)
  const [message, setMessage] = useState('')
  const { refreshPlaylists } = useApp()
  const navigate = useNavigate()

  if (songs.length === 0) return null

  const save = async (e) => {
    e.preventDefault()
    try {
      const { data } = await api.post('/playlists', { name, songIds: songs.map((s) => s._id) })
      await refreshPlaylists()
      navigate(`/playlists/${data._id}`)
    } catch (err) {
      setMessage(errorMessage(err))
    }
  }

  return (
    <form className="save-row" onSubmit={save}>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Playlist name" aria-label="Playlist name" />
      <button className="btn" type="submit">Save playlist</button>
      {message && <span className="error">{message}</span>}
    </form>
  )
}
