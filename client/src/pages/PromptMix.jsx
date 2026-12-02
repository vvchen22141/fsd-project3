import { useState } from 'react'
import api, { errorMessage } from '../api'
import { useApp } from '../AppContext'
import { totalTime } from '../format'
import SongTable from '../components/SongTable'
import SavePlaylist from '../components/SavePlaylist'

const examples = ['murder mystery dinner', 'late night study session', 'beach road trip', 'pre-game workout', 'rainy breakup']

export default function PromptMix() {
  const [prompt, setPrompt] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { playSong } = useApp()

  const generate = async (text) => {
    const value = text ?? prompt
    setError('')
    setLoading(true)
    try {
      const { data } = await api.post('/generate', { prompt: value, limit: 8 })
      setResult({ ...data, prompt: value })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const submit = (e) => {
    e.preventDefault()
    generate()
  }

  const useExample = (text) => {
    setPrompt(text)
    generate(text)
  }

  return (
    <div className="page">
      <h1>Prompt mix</h1>
      <p className="lead">Describe an occasion or a mood. The mix is built from the tags that match your words.</p>

      <form className="panel prompt-form" onSubmit={submit}>
        <input value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder='Try "murder mystery" or "gym"' aria-label="Playlist prompt" />
        <button className="btn" type="submit" disabled={loading || !prompt.trim()}>{loading ? 'Building' : 'Generate'}</button>
        <div className="chips">
          {examples.map((ex) => (
            <button type="button" key={ex} className="chip" onClick={() => useExample(ex)}>{ex}</button>
          ))}
        </div>
        {error && <span className="error">{error}</span>}
      </form>

      {result && (
        <div className="panel">
          <div className="panel-head">
            <div>
              <h2>{result.songs.length} songs, {totalTime(result.songs)}</h2>
              <p className="muted">
                {result.fallback
                  ? 'No theme matched, so this is a random pick. Try words like horror, party or study.'
                  : `Matched tags: ${result.tags.join(', ')}`}
              </p>
            </div>
            <div className="btn-row">
              <button className="btn ghost" onClick={() => generate(result.prompt)}>Regenerate</button>
              <button className="btn ghost" onClick={() => playSong(result.songs, 0)}>Play all</button>
            </div>
          </div>
          <SongTable songs={result.songs} />
          <SavePlaylist songs={result.songs} defaultName={result.prompt} />
        </div>
      )}
    </div>
  )
}
