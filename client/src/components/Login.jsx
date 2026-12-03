import { useState } from 'react'
import { errorMessage } from '../api'
import { useAuth } from '../AuthContext'

export default function Login() {
  const { login, register, guest } = useAuth()
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (action) => {
    setError('')
    setBusy(true)
    try {
      await action()
    } catch (err) {
      setError(errorMessage(err))
      setBusy(false)
    }
  }

  const submit = (e) => {
    e.preventDefault()
    run(() => (mode === 'login' ? login(username, password) : register(username, password)))
  }

  return (
    <div className="login">
      <div className="login-card">
        <span className="logo">Muify</span>

        <div className="login-tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Sign in</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => setMode('register')}>Create account</button>
        </div>

        <form onSubmit={submit} className="login-form">
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" aria-label="Username" autoComplete="username" required />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            aria-label="Password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            required
          />
          {error && <span className="error">{error}</span>}
          <button className="btn" type="submit" disabled={busy}>{mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>

        <hr className="divider" />
        <button className="btn ghost" type="button" disabled={busy} onClick={() => run(guest)}>Continue as guest</button>
        <small className="login-note">Sign in to save your changes</small>
      </div>
    </div>
  )
}
