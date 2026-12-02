import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const targets = { home: '/', library: '/library', shuffle: '/shuffle', roulette: '/roulette', prompt: '/prompt', mix: '/prompt', playlists: '/playlists' }

export default function Header() {
  const [text, setText] = useState('')
  const navigate = useNavigate()

  const submit = (e) => {
    e.preventDefault()
    const key = text.trim().toLowerCase()
    if (targets[key]) navigate(targets[key])
    else navigate(`/library?q=${encodeURIComponent(text.trim())}`)
    setText('')
  }

  return (
    <header className="header">
      <span className="logo">Muify</span>
      <form onSubmit={submit} className="navigate">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Navigate or search songs" aria-label="Navigate or search songs" />
      </form>
    </header>
  )
}
