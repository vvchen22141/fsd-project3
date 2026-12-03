import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('muify_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const isAuthRoute = err.config?.url?.startsWith('/auth/')
    if (err.response?.status === 401 && !isAuthRoute && localStorage.getItem('muify_token')) {
      localStorage.removeItem('muify_token')
      window.location.reload()
    }
    return Promise.reject(err)
  }
)

export const errorMessage = (err) => err.response?.data?.error || err.message

export default api
