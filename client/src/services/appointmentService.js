import api from './api'

export const bookAppointment = (data) => api.post('/appointments', data)
export const getMyAppointments = () => api.get('/appointments/my')
export const updateStatus = (id, status) =>
  api.put(`/appointments/${id}/status`, { status })
export const cancelAppointment = (id) => api.put(`/appointments/${id}/cancel`)