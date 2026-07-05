import api from './api'

export const getAllDoctors = (params) => api.get('/doctors', { params })
export const getDoctorById = (id) => api.get(`/doctors/${id}`)
export const getAvailableSlots = (doctorId, date) =>
  api.get('/appointments/slots', { params: { doctorId, date } })