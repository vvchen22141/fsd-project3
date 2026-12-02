import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from './api'

const AppContext = createContext(null)

export const useApp = () => useContext(AppContext)

export function AppProvider({ children }) {
  const [playlists, setPlaylists] = useState([])
  const [queue, setQueue] = useState([])
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [recent, setRecent] = useState([])

  const current = queue[index] || null

  const refreshPlaylists = useCallback(async () => {
    const { data } = await api.get('/playlists')
    setPlaylists(data)
  }, [])

  useEffect(() => {
    refreshPlaylists().catch(() => {})
  }, [refreshPlaylists])

  const start = (list, i) => {
    setQueue(list)
    setIndex(i)
    setElapsed(0)
    setPlaying(true)
    const song = list[i]
    setRecent((r) => [song, ...r.filter((s) => s._id !== song._id)].slice(0, 6))
  }

  const step = useCallback(
    (dir) => {
      if (queue.length === 0) return
      const next = (index + dir + queue.length) % queue.length
      start(queue, next)
    },
    [queue, index]
  )

  useEffect(() => {
    if (!playing || !current) return
    const timer = setInterval(() => {
      setElapsed((e) => {
        if (e + 1 >= current.duration) {
          step(1)
          return 0
        }
        return e + 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [playing, current, step])

  const value = {
    playlists,
    refreshPlaylists,
    queue,
    current,
    playing,
    elapsed,
    recent,
    playSong: start,
    next: () => step(1),
    prev: () => step(-1),
    toggle: () => current && setPlaying((p) => !p),
    seek: setElapsed
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
