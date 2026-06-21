import axios from 'axios'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE ?? '/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
})

// Attach JWT on every request if present
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('vtc_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// On 401, clear the stored token and redirect to appropriate login if not already on a login page
client.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      const url = err.config?.url || ''
      // If the request was for login/auth endpoints, do not automatically intercept/redirect
      const isAuthLoginRequest = url.includes('/auth/login') || url.includes('/auth/student-login') || url.includes('/auth/verify-otp')
      
      if (!isAuthLoginRequest) {
        localStorage.removeItem('vtc_token')
        localStorage.removeItem('vtc_user')
        
        const path = window.location.pathname.replace(/\/$/, '')
        // Do not redirect if we are already on a login page to allow form validation errors to show
        if (path !== '/student/login' && path !== '/staff/login' && path !== '/login') {
          if (path.startsWith('/student')) {
            window.location.href = '/student/login'
          } else {
            window.location.href = '/login'
          }
        }
      }
    }
    return Promise.reject(err)
  },
)

export default client
