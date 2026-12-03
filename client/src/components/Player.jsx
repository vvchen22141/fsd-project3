import { SkipBack, SkipForward } from 'lucide-react'
import { useApp } from '../AppContext'
import { formatTime } from '../format'
import Cover from './Cover'
import PlayBubble from './PlayBubble'

export default function Player() {
  const { current, playing, elapsed, length, toggle, next, prev, seek } = useApp()
  const noPreview = current && !current.previewUrl
  const percent = length ? Math.min(100, (elapsed / length) * 100) : 0

  return (
    <footer className="player">
      <div className="now">
        <Cover song={current} size={48} />
        <div>
          <strong>{current ? current.title : 'Nothing playing'}</strong>
          <small>{noPreview ? 'No preview available' : current ? current.artist : 'Pick a song to start'}</small>
        </div>
      </div>
      <div className="controls">
        <button className="icon-btn" onClick={prev} aria-label="Previous song" disabled={!current}>
          <SkipBack size={18} strokeWidth={1.5} />
        </button>
        <PlayBubble playing={playing} onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} disabled={!current || noPreview} />
        <button className="icon-btn" onClick={next} aria-label="Next song" disabled={!current}>
          <SkipForward size={18} strokeWidth={1.5} />
        </button>
      </div>
      <div className="progress">
        <span>{formatTime(elapsed)}</span>
        <input
          type="range"
          min="0"
          max={length || 1}
          step="0.1"
          value={elapsed}
          style={{ '--p': `${percent}%` }}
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
