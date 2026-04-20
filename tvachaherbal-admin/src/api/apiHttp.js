import axios from 'axios'

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://192.168.29.205:4001'
const API_BASE = `${BACKEND_URL.replace(/\/$/, '')}/api`

const axiosInstance = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
})

axiosInstance.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('tvacha-admin-token')
    if (token) config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

axiosInstance.interceptors.response.use(
  (res) => res,
  (err) => {
    if (typeof window === 'undefined') return Promise.reject(err)
    const status = err.response?.status
    const data = err.response?.data
    if (status === 401) {
      localStorage.removeItem('tvacha-admin-token')
      window.location.href = '/login'
      return Promise.reject(new Error('Session expired'))
    }
    if (status === 404) {
      return Promise.reject(new Error(data?.message || 'Not found'))
    }
    if (status === 504 || err.code === 'ECONNABORTED') {
      return Promise.reject(new Error('Backend timeout. Check REACT_APP_BACKEND_URL and that the server is running.'))
    }
    const msg = data?.message || data?.error || err.message || 'Request failed'
    return Promise.reject(new Error(msg))
  }
)

const path = (endpoint) => (endpoint.startsWith('/') ? endpoint : `/${endpoint}`)
const api = {
  get: (p) => axiosInstance.get(path(p)).then((r) => r.data),
  post: (p, body) => axiosInstance.post(path(p), body).then((r) => r.data),
  put: (p, body) => axiosInstance.put(path(p), body).then((r) => r.data),
  delete: (p) => axiosInstance.delete(path(p)).then((r) => r.data),
}

export async function uploadImage(formData) {
  const res = await axiosInstance.post('/upload/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000,
  })
  const data = res.data || {}
  const imageUrl = data.url ?? data.data?.url ?? data.imageUrl
  if (!imageUrl) throw new Error('No image URL in response')
  return { url: imageUrl }
}

export const getOrders = (page = 1, limit = 20) =>
  api.get(`/admin/orders?page=${page}&limit=${limit}`)
export const getHeroPosters = () => api.get('/admin/hero-posters')
export const getProducts = (limit = 100) => api.get(`/products?limit=${limit}`)

export default api
export { api }
