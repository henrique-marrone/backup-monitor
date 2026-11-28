import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 130000,
})

export const getBackups = () => api.get('/backups')

export const getDashboard = () => api.get('/dashboard')

export const createBackup = (data) => api.post('/backups', data)

export const updateBackup = (id, data) =>
  api.put(`/backups/${id}`, data)

export const deleteBackup = (id) =>
  api.delete(`/backups/${id}`)

export const monitorBackups = (mode) =>
  api.post('/monitor', { mode })

export const seedBackups = () => api.post('/seed')

export const checkHealth = () => api.get('/health')

export default api