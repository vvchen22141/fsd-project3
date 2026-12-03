import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './AuthContext'
import Login from './components/Login.jsx'
import Header from './components/Header.jsx'
import Sidebar from './components/Sidebar.jsx'
import Player from './components/Player.jsx'
import Home from './pages/Home.jsx'
import Library from './pages/Library.jsx'
import Shuffle from './pages/Shuffle.jsx'
import Roulette from './pages/Roulette.jsx'
import PromptMix from './pages/PromptMix.jsx'
import Playlists from './pages/Playlists.jsx'
import PlaylistDetail from './pages/PlaylistDetail.jsx'

export default function App() {
  const { user, ready } = useAuth()

  if (!ready) return null
  if (!user) return <Login />

  return (
    <div className="shell">
      <Header />
      <Sidebar />
      <main className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/library" element={<Library />} />
          <Route path="/shuffle" element={<Shuffle />} />
          <Route path="/roulette" element={<Roulette />} />
          <Route path="/prompt" element={<PromptMix />} />
          <Route path="/playlists" element={<Playlists />} />
          <Route path="/playlists/:id" element={<PlaylistDetail />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Player />
    </div>
  )
}
