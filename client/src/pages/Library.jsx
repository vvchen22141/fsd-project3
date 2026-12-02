import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../api'
import SongTable from '../components/SongTable'

const blank = { title: '', artist: '', album: '', year: '', duration: '', tags: '' }

export default function Library() {
  const [params] = useSearchParams()
  const [songs, setSongs] = useState([])
  const [q, setQ] = useState(params.get('q') || '')
  const [sort, setSort] = useState('title')
  const [dir, setDir] = useState('asc')
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')

  useEffect(() => {
    setQ(params.get('q') || '')
  }, [params])

  const load = () => api.get('/songs', { params: { q, sort, dir } }).then((r) => setSongs(r.data))

  useEffect(() => {
    load()
  }, [q, sort, dir])

  const add = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/songs', { ...form, duration: Number(form.duration) * 60 || 0 })
      setForm(blank)
      load()
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const remove = async (id) => {
    await api.delete(`/songs/${id}`)
    load()
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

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
          empty="No songs match your search."
          renderAction={(s) => (
            <button className="link-btn" onClick={() => remove(s._id)}>Delete</button>
          )}
        />
      </div>

      <form className="panel add-form" onSubmit={add}>
        <h2>Add a song</h2>
        <div className="grid">
          <input placeholder="Title" value={form.title} onChange={set('title')} required />
          <input placeholder="Artist" value={form.artist} onChange={set('artist')} required />
          <input placeholder="Album" value={form.album} onChange={set('album')} />
          <input placeholder="Year" type="number" value={form.year} onChange={set('year')} required />
          <input placeholder="Length in minutes (3.5)" type="number" step="0.01" min="0.1" value={form.duration} onChange={set('duration')} required />
          <input placeholder="Tags, comma separated" value={form.tags} onChange={set('tags')} />
        </div>
        <button className="btn" type="submit">Add song</button>
        {error && <span className="error">{error}</span>}
      </form>
    </div>
  )
}
