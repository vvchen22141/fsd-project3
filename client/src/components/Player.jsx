import { useApp } from '../AppContext'
import { formatTime } from '../format'
import Cover from './Cover'

export default function Player() {
  const { current, playing, elapsed, length, toggle, next, prev, seek } = useApp()
  const noPreview = current && !current.previewUrl

  return (
    <footer className="player">
      <div className="now">
        {current ? <Cover song={current} size={56} /> : <div className="cover empty" style={{ width: 56, height: 56 }} />}
        <div>
          <strong>{current ? current.title : 'Nothing playing'}</strong>
          <small>{noPreview ? 'No preview available' : current ? current.artist : 'Pick a song to start'}</small>
        </div>
      </div>
      <div className="controls">
        <button onClick={prev} aria-label="Previous song" disabled={!current}>Prev</button>
        <button className="play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} disabled={!current || noPreview}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button onClick={next} aria-label="Next song" disabled={!current}>Next</button>
      </div>
      <div className="progress">
        <span>{formatTime(elapsed)}</span>
        <input
          type="range"
          min="0"
          max={length || 1}
          step="0.1"
          value={elapsed}
          onChange={(e) => seek(Number(e.target.value))}
          disabled={!current || noPreview}
          aria-label="Song progress"
        />
        <span>{formatTime(length)}</span>
        <small className="preview-note">30 second preview</small>
      </div>
    </footer>
  )
}
