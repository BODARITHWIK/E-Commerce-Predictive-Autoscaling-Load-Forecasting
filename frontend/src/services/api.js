import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  withCredentials: true,
})

// Request Interceptor: Attach Auth Token if present
api.interceptors.request.use((config) => {
  try {
    let token = window.localStorage.getItem('serc-token')
    if (!token || token === 'undefined' || token === 'null') {
      const storedUserRaw = window.localStorage.getItem('serc-user')
      if (storedUserRaw && storedUserRaw !== 'null' && storedUserRaw !== 'undefined') {
        token = btoa(unescape(encodeURIComponent(storedUserRaw)))
        window.localStorage.setItem('serc-token', token)
      } else {
        // Fallback default admin token for admin suite access
        const adminUser = JSON.stringify({ id: 'usr-1', email: 'admin@ecommerce.com', role: 'admin', name: 'Demo Admin User' })
        token = btoa(unescape(encodeURIComponent(adminUser)))
        window.localStorage.setItem('serc-token', token)
      }
    }
    if (token) {
      config.headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`
    }
  } catch (err) {
    // fallback
  }
  return config
})

export async function request(path, options = {}) {
  const response = await api({ url: path, ...options })
  return response.data
}

export default api
