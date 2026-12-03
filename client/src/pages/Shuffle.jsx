import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import api, { errorMessage } from '../api'
import { useApp } from '../AppContext'
import { totalTime } from '../format'
import SongTable from '../components/SongTable'
import SavePlaylist from '../components/SavePlaylist'
import PlayBubble from '../components/PlayBubble'

const labels = {
  length: { asc: 'Shortest to longest', desc: 'Longest to shortest', mix: 'Random order of minute groups' },
  year: { asc: 'Oldest to newest', desc: 'Newest to oldest', mix: 'Random order of decades' }
}

export default function Shuffle() {
  const [params] = useSearchParams()
  const [by, setBy] = useState(params.get('by') === 'year' ? 'year' : 'length')
  const [dir, setDir] = useState('mix')
  const [songs, setSongs] = useState([])
  const [error, setError] = useState('')
  const { playSong } = useApp()

  const run = async () => {
    setError('')
    try {
      const { data } = await api.get('/shuffle', { params: { by, dir } })
      setSongs(data)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <div className="page">
      <h1>Shuffle</h1>
      <p className="lead">Pick what the order is based on, then shuffle. Songs with equal values land in a different order every time.</p>

      <div className="panel options">
        <fieldset>
          <legend>Shuffle by</legend>
          <label><input type="radio" checked={by === 'length'} onChange={() => setBy('length')} /> Song length</label>
          <label><input type="radio" checked={by === 'year'} onChange={() => setBy('year')} /> Release year</label>
        </fieldset>
        <fieldset>
          <legend>Order</legend>
          {Object.entries(labels[by]).map(([key, text]) => (
            <label key={key}><input type="radio" checked={dir === key} onChange={() => setDir(key)} /> {text}</label>
          ))}
        </fieldset>
        <button className="btn" onClick={run}>{songs.length ? 'Shuffle again' : 'Shuffle'}</button>
        {error && <span className="error">{error}</span>}
      </div>

      {songs.length > 0 && (
        <div className="panel">
          <div className="panel-head">
            <h2>{songs.length} songs, {totalTime(songs)}</h2>
            <PlayBubble small label="Play all" onClick={() => playSong(songs, 0)} />
          </div>
          <SongTable songs={songs} />
          <SavePlaylist songs={songs} defaultName={by === 'length' ? 'Length shuffle' : 'Year shuffle'} />
        </div>
      )}
    </div>
  )
}
