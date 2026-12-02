import { useApp } from '../AppContext'
import { formatTime } from '../format'
import Cover from './Cover'

export default function Player() {
  const { current, playing, elapsed, toggle, next, prev, seek } = useApp()
  const duration = current ? current.duration : 0

  return (
    <footer className="player">
      <div className="now">
        {current ? <Cover song={current} size={56} /> : <div className="cover empty" style={{ width: 56, height: 56 }} />}
        <div>
          <strong>{current ? current.title : 'Nothing playing'}</strong>
          <small>{current ? current.artist : 'Pick a song to start'}</small>
        </div>
      </div>
      <div className="controls">
        <button onClick={prev} aria-label="Previous song" disabled={!current}>Prev</button>
        <button className="play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} disabled={!current}>
          {playing ? 'Pause' : 'Play'}
        </button>
        <button onClick={next} aria-label="Next song" disabled={!current}>Next</button>
      </div>
      <div className="progress">
        <span>{formatTime(elapsed)}</span>
        <input
          type="range"
          min="0"
          max={duration || 1}
          value={elapsed}
          onChange={(e) => seek(Number(e.target.value))}
          disabled={!current}
          aria-label="Song progress"
        />
        <span>{formatTime(duration)}</span>
      </div>
    </footer>
  )
}
