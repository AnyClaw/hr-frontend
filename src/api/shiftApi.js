import apiClient from './axios'

const USE_MOCKS = true
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export const shiftApi = {
  async createShift(shiftData) {
    console.log('Отправка на бэкенд:', shiftData)
    return await apiClient.post('/shifts', shiftData)
  },

  async getShiftById(id) {
    return await apiClient.get(`/shifts/${id}`)
  },
}
