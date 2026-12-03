import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useAuth } from '../AuthContext'
import { formatTime } from '../format'
import Cover from '../components/Cover'
import SongTable from '../components/SongTable'

export default function Library() {
  const [params] = useSearchParams()
  const { user } = useAuth()
  const [songs, setSongs] = useState([])
  const [q, setQ] = useState(params.get('q') || '')
  const [sort, setSort] = useState('title')
  const [dir, setDir] = useState('asc')

  const [term, setTerm] = useState('')
  const [tagText, setTagText] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    setQ(params.get('q') || '')
  }, [params])

  const load = () => api.get('/songs', { params: { q, sort, dir } }).then((r) => setSongs(r.data))

  useEffect(() => {
    load()
  }, [q, sort, dir])

  const remove = async (id) => {
    await api.delete(`/songs/${id}`)
    load()
  }

  const runSearch = async (e) => {
    e.preventDefault()
    if (!term.trim()) return
    setMessage('')
    setSearching(true)
    try {
      const { data } = await api.get('/itunes/search', { params: { term } })
      setResults(data)
      if (data.length === 0) setMessage('No songs found. Try a different search')
    } catch (err) {
      setMessage(errorMessage(err))
    } finally {
      setSearching(false)
    }
  }

  const add = async (song) => {
    setMessage('')
    const tags = tagText.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
    try {
      await api.post('/songs', { ...song, tags })
      setResults((list) => list.map((r) => (r.itunesId === song.itunesId ? { ...r, inLibrary: true } : r)))
      load()
    } catch (err) {
      setMessage(errorMessage(err))
    }
  }

  return (
    <div className="page">
      <h1>Library</h1>
      <div className="toolbar">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, artist or album" aria-label="Search songs" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort by">
          <option value="title">Title</option>
          <option value="artist">Artist</option>
          <option value="year">Year</option>
          <option value="duration">Length</option>
        </select>
        <select value={dir} onChange={(e) => setDir(e.target.value)} aria-label="Sort direction">
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>

      <div className="panel">
        <SongTable
          songs={songs}
          empty="No songs match your search"
          renderAction={
            user.isGuest
              ? undefined
              : (s) => (
                  <button className="link-btn" onClick={() => remove(s._id)}>Delete</button>
                )
          }
        />
      </div>

      <section className="panel">
        <h2>Add songs from iTunes</h2>
        <p className="muted" style={{ margin: '4px 0 16px' }}>Search for any song or artist. Added songs play a 30 second preview</p>
        <form className="toolbar" style={{ marginBottom: 16 }} onSubmit={runSearch}>
          <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Song or artist" aria-label="Search iTunes" />
          <input value={tagText} onChange={(e) => setTagText(e.target.value)} placeholder="Tags for prompt mixes, e.g. horror, dark" aria-label="Tags for added songs" />
          <button className="btn" type="submit" disabled={searching}>{searching ? 'Searching' : 'Search'}</button>
        </form>
        {message && <p className="error">{message}</p>}
        <ul className="results">
          {results.map((song) => (
            <li key={song.itunesId}>
              <Cover song={song} size={44} />
              <span className="result-text">
                <strong>{song.title}</strong>
                <small>{song.artist} · {song.album} · {song.year} · {formatTime(song.duration)}</small>
              </span>
              <button className="btn ghost small" disabled={song.inLibrary} onClick={() => add(song)}>
                {song.inLibrary ? 'Added' : 'Add'}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
