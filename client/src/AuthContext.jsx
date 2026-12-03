import { createContext, useContext, useEffect, useState } from 'react'
import api from './api'

const AuthContext = createContext(null)

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!localStorage.getItem('muify_token')) {
      setReady(true)
      return
    }
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem('muify_token'))
      .finally(() => setReady(true))
  }, [])

  const finish = ({ data }) => {
    localStorage.setItem('muify_token', data.token)
    setUser(data.user)
  }

  const login = async (username, password) => finish(await api.post('/auth/login', { username, password }))
  const register = async (username, password) => finish(await api.post('/auth/register', { username, password }))
  const guest = async () => finish(await api.post('/auth/guest'))

  const logout = () => {
    localStorage.removeItem('muify_token')
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, ready, login, register, guest, logout }}>{children}</AuthContext.Provider>
}
