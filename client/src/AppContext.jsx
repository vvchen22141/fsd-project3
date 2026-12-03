import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import api from './api'
import { useAuth } from './AuthContext'

const AppContext = createContext(null)

export const useApp = () => useContext(AppContext)

export function AppProvider({ children }) {
  const { user } = useAuth()
  const [playlists, setPlaylists] = useState([])
  const [queue, setQueue] = useState([])
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [length, setLength] = useState(30)
  const [recent, setRecent] = useState([])

  const audioRef = useRef(null)
  if (!audioRef.current) audioRef.current = new Audio()
  const queueRef = useRef([])
  const indexRef = useRef(0)

  const current = queue[index] || null

  const refreshPlaylists = useCallback(async () => {
    const { data } = await api.get('/playlists')
    setPlaylists(data)
  }, [])

  useEffect(() => {
    if (user) {
      refreshPlaylists().catch(() => {})
      return
    }
    const audio = audioRef.current
    audio.pause()
    audio.removeAttribute('src')
    queueRef.current = []
    setPlaylists([])
    setQueue([])
    setRecent([])
    setElapsed(0)
  }, [user, refreshPlaylists])

  const load = (list, i) => {
    const audio = audioRef.current
    const song = list[i]
    queueRef.current = list
    indexRef.current = i
    setQueue(list)
    setIndex(i)
    setElapsed(0)
    setRecent((r) => [song, ...r.filter((s) => s._id !== song._id)].slice(0, 6))
    audio.src = song.previewUrl || ''
    if (song.previewUrl) audio.play().catch(() => setPlaying(false))
  }

  const step = (dir) => {
    const list = queueRef.current
    if (list.length === 0) return
    load(list, (indexRef.current + dir + list.length) % list.length)
  }

  useEffect(() => {
    const audio = audioRef.current
    const onTime = () => setElapsed(audio.currentTime)
    const onMeta = () => setLength(audio.duration || 30)
    const onEnd = () => step(1)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    audio.addEventListener('timeupdate', onTime)
    audio.addEventListener('loadedmetadata', onMeta)
    audio.addEventListener('ended', onEnd)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    return () => {
      audio.removeEventListener('timeupdate', onTime)
      audio.removeEventListener('loadedmetadata', onMeta)
      audio.removeEventListener('ended', onEnd)
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
    }
  }, [])

  const toggle = () => {
    const audio = audioRef.current
    if (!current || !current.previewUrl) return
    if (audio.paused) audio.play().catch(() => {})
    else audio.pause()
  }

  const seek = (value) => {
    audioRef.current.currentTime = value
    setElapsed(value)
  }

  const value = {
    playlists,
    refreshPlaylists,
    queue,
    current,
    playing,
    elapsed,
    length,
    recent,
    playSong: load,
    next: () => step(1),
    prev: () => step(-1),
    toggle,
    seek
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
