import { useEffect, useRef, useState } from 'react'
import api, { errorMessage } from '../api'
import { useApp } from '../AppContext'
import SongTable from '../components/SongTable'
import SavePlaylist from '../components/SavePlaylist'
import PlayBubble from '../components/PlayBubble'

const SIZE = 300
const C = SIZE / 2
// sky, deep water, leaf and pine, alternating light and dark so neighbours read apart
const COLORS = ['#5fd0ee', '#14506a', '#86d16a', '#1f5a3c', '#a6e4f7', '#0f3d55', '#b5e39a', '#2a6b4a']
const INK = ['#062230', '#eaf2f8', '#0d2a12', '#eaf2f8', '#062230', '#eaf2f8', '#0d2a12', '#eaf2f8']

function point(angle, r) {
  const rad = (angle * Math.PI) / 180
  return [C + r * Math.sin(rad), C - r * Math.cos(rad)]
}

export default function Roulette() {
  const [wheel, setWheel] = useState([])
  const [picks, setPicks] = useState([])
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [winner, setWinner] = useState(null)
  const [error, setError] = useState('')
  const pending = useRef(null)
  const { playSong } = useApp()

  const loadWheel = async (exclude) => {
    const { data } = await api.get('/roulette/wheel', { params: { size: 8, exclude: exclude.map((s) => s._id).join(',') } })
    setWheel(data)
  }

  useEffect(() => {
    loadWheel([]).catch((err) => setError(errorMessage(err)))
  }, [])

  const step = 360 / Math.max(wheel.length, 1)

  const spin = async () => {
    if (spinning || wheel.length < 2) return
    setSpinning(true)
    setWinner(null)
    setError('')
    try {
      const { data } = await api.post('/roulette/spin', { ids: wheel.map((s) => s._id) })
      pending.current = wheel[data.index]
      const center = data.index * step + step / 2
      const base = Math.ceil(rotation / 360) * 360 + 360 * 5
      setRotation(base - center)
    } catch (err) {
      setError(errorMessage(err))
      setSpinning(false)
    }
  }

  const landed = async () => {
    const song = pending.current
    if (!song) return
    pending.current = null
    const next = [...picks, song]
    setPicks(next)
    setWinner(song)
    setSpinning(false)
    try {
      await loadWheel(next)
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  const removePick = (id) => setPicks(picks.filter((s) => s._id !== id))

  return (
    <div className="page">
      <h1>Roulette</h1>
      <p className="lead">Spin the wheel. Whatever it lands on goes into your playlist, and the wheel refills with songs you have not picked.</p>

      <div className="roulette">
        <div className="wheel-box">
          <div className="wheel-wrap">
          <div className="pointer" aria-hidden="true" />
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="wheel"
            style={{ transform: `rotate(${rotation}deg)` }}
            onTransitionEnd={landed}
          >
            {wheel.map((song, i) => {
              const a0 = i * step
              const a1 = (i + 1) * step
              const [x0, y0] = point(a0, C - 4)
              const [x1, y1] = point(a1, C - 4)
              const center = a0 + step / 2
              const label = song.title.length > 15 ? `${song.title.slice(0, 14)}…` : song.title
              return (
                <g key={song._id}>
                  <path d={`M ${C} ${C} L ${x0} ${y0} A ${C - 4} ${C - 4} 0 0 1 ${x1} ${y1} Z`} fill={COLORS[i % COLORS.length]} stroke="#0b1118" strokeWidth="2" />
                  <text
                    transform={`rotate(${center - 90} ${C} ${C})`}
                    x={C + C - 18}
                    y={C}
                    textAnchor="end"
                    dominantBaseline="middle"
                    fill={INK[i % INK.length]}
                    fontSize="12"
                    fontWeight="500"
                    fontFamily="'Source Sans 3', system-ui, sans-serif"
                  >
                    {label}
                  </text>
                </g>
              )
            })}
          </svg>
          <div className="wheel-gloss" aria-hidden="true" />
          <div className="wheel-hub" aria-hidden="true" />
          </div>
          <button className="btn spin" onClick={spin} disabled={spinning || wheel.length < 2}>
            {spinning ? 'Spinning' : 'Spin'}
          </button>
          {wheel.length < 2 && !spinning && <p className="muted">Not enough songs left for the wheel. Add more in the Library</p>}
          {error && <p className="error">{error}</p>}
        </div>

        <div className="panel picks">
          <div className="panel-head">
            <h2>Your picks<span className="count">{picks.length}</span></h2>
            {picks.length > 0 && <PlayBubble small label="Play picks" onClick={() => playSong(picks, 0)} />}
          </div>
          {winner && <p className="winner">Landed on <strong>{winner.title}</strong> by {winner.artist}</p>}
          <SongTable
            songs={picks}
            empty="Spin to add your first song"
            renderAction={(s) => <button className="link-btn" onClick={() => removePick(s._id)}>Remove</button>}
          />
          <SavePlaylist songs={picks} defaultName="Roulette picks" />
        </div>
      </div>
    </div>
  )
}
