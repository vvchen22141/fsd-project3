import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })

export const errorMessage = (err) => err.response?.data?.error || err.message

export default api
