import axios from 'axios'

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
// Root of the server (without /api) so we can resolve uploaded image paths.
export const SERVER_ORIGIN = API_BASE.replace(/\/api\/?$/, '')

const api = axios.create({ baseURL: API_BASE })

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('trackback_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('trackback_token')
      localStorage.removeItem('trackback_user')
    }
    return Promise.reject(err)
  }
)

export function imageUrl(path) {
  if (!path) return null
  return `${SERVER_ORIGIN}${path}`
}

export default api
