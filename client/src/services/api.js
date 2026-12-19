import axios from 'axios'
import { getToken } from '../utils/tokenStorage.js'

/**
 * Centralised Axios instance for every backend request.
 *
 * The base URL comes from VITE_API_URL. When it is not set we fall back to
 * "/api", which the Vite dev server proxies to http://localhost:5000.
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

/**
 * Attach the JWT (when present) to every outgoing request.
 * The token itself is never logged.
 */
api.interceptors.request.use((config) => {
  const token = getToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

export default api
