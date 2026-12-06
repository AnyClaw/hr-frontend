import apiClient from './axios'

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

// Заглушка только для списка смен: эндпоинт GET /api/shifts ещё не реализован.
// createShift и getShiftById работают с реальным API.
const MOCK_SHIFTS_LIST = true

const mockShifts = [
  {
    id: 1,
    title: 'Дежурство в деканате',
    description: 'Помощь секретарю с документами и ответы на звонки.',
    startDatetime: '2026-12-08T06:00:00Z',
    endDatetime: '2026-12-08T15:00:00Z',
    requiredPeople: 2,
    status: 'AVAILABLE',
    bookedCount: 1,
    availableSlots: 1,
    createdBy: { id: 5, firstName: 'Алексей', lastName: 'Смирнов' },
  },
  {
    id: 2,
    title: 'Библиотека МИИТ',
    description: 'Сканирование книг и расстановка по стеллажам.',
    startDatetime: '2026-12-09T09:00:00Z',
    endDatetime: '2026-12-09T13:00:00Z',
    requiredPeople: 5,
    status: 'AVAILABLE',
    bookedCount: 5,
    availableSlots: 0,
    createdBy: { id: 6, firstName: 'Ольга', lastName: 'Кузнецова' },
  },
  {
    id: 3,
    title: 'Приёмная комиссия',
    description: 'Приём документов от абитуриентов, консультирование.',
    startDatetime: '2026-12-10T07:00:00Z',
    endDatetime: '2026-12-10T12:00:00Z',
    requiredPeople: 3,
    status: 'AVAILABLE',
    bookedCount: 0,
    availableSlots: 3,
    createdBy: { id: 5, firstName: 'Алексей', lastName: 'Смирнов' },
  },
  {
    id: 4,
    title: 'Инвентаризация в лаборатории',
    description: 'Пересчёт оборудования и сверка со списком.',
    startDatetime: '2026-12-11T10:00:00Z',
    endDatetime: '2026-12-11T16:00:00Z',
    requiredPeople: 2,
    status: 'AVAILABLE',
    bookedCount: 1,
    availableSlots: 1,
    createdBy: { id: 7, firstName: 'Дмитрий', lastName: 'Волков' },
  },
  {
    id: 5,
    title: 'Подготовка аудитории к конференции',
    description: 'Расстановка стульев, проверка проектора и звука.',
    startDatetime: '2026-12-12T08:00:00Z',
    endDatetime: '2026-12-12T11:00:00Z',
    requiredPeople: 4,
    status: 'IN_WORK',
    bookedCount: 4,
    availableSlots: 0,
    createdBy: { id: 6, firstName: 'Ольга', lastName: 'Кузнецова' },
  },
  {
    id: 6,
    title: 'Архив кафедры',
    description: 'Оцифровка ведомостей за прошлые семестры.',
    startDatetime: '2026-12-15T09:00:00Z',
    endDatetime: '2026-12-15T14:00:00Z',
    requiredPeople: 2,
    status: 'AVAILABLE',
    bookedCount: 0,
    availableSlots: 2,
    createdBy: { id: 7, firstName: 'Дмитрий', lastName: 'Волков' },
  },
  {
    id: 7,
    title: 'День открытых дверей',
    description: 'Встреча гостей, навигация по корпусу.',
    startDatetime: '2026-12-16T07:00:00Z',
    endDatetime: '2026-12-16T15:00:00Z',
    requiredPeople: 6,
    status: 'AVAILABLE',
    bookedCount: 2,
    availableSlots: 4,
    createdBy: { id: 5, firstName: 'Алексей', lastName: 'Смирнов' },
  },
  {
    id: 8,
    title: 'Разбор почтового ящика кафедры',
    description: null,
    startDatetime: '2026-12-17T11:00:00Z',
    endDatetime: '2026-12-17T14:00:00Z',
    requiredPeople: 1,
    status: 'AVAILABLE',
    bookedCount: 0,
    availableSlots: 1,
    createdBy: { id: 6, firstName: 'Ольга', lastName: 'Кузнецова' },
  },
  {
    id: 9,
    title: 'Помощь в компьютерном классе',
    description: 'Обновление ПО на рабочих станциях.',
    startDatetime: '2026-12-18T09:00:00Z',
    endDatetime: '2026-12-18T17:00:00Z',
    requiredPeople: 3,
    status: 'AVAILABLE',
    bookedCount: 3,
    availableSlots: 0,
    createdBy: { id: 7, firstName: 'Дмитрий', lastName: 'Волков' },
  },
  {
    id: 10,
    title: 'Оформление стенда достижений',
    description: 'Печать и размещение материалов олимпиад.',
    startDatetime: '2026-12-19T10:00:00Z',
    endDatetime: '2026-12-19T13:00:00Z',
    requiredPeople: 2,
    status: 'AVAILABLE',
    bookedCount: 1,
    availableSlots: 1,
    createdBy: { id: 5, firstName: 'Алексей', lastName: 'Смирнов' },
  },
]

export const shiftApi = {
  async createShift(shiftData) {
    console.log('Отправка на бэкенд:', shiftData)
    return await apiClient.post('/shifts', shiftData)
  },

  async getShiftById(id) {
    return await apiClient.get(`/shifts/${id}`)
  },

  async getShifts(params = {}) {
    if (MOCK_SHIFTS_LIST) {
      await delay(500)

      const { page = 0, size = 9, search, from, to, onlyAvailable } = params
      let filtered = [...mockShifts]

      if (search) {
        const q = search.toLowerCase()
        filtered = filtered.filter(
          (s) =>
            s.title.toLowerCase().includes(q) || (s.description ?? '').toLowerCase().includes(q),
        )
      }
      if (from) filtered = filtered.filter((s) => new Date(s.startDatetime) >= new Date(from))
      if (to) filtered = filtered.filter((s) => new Date(s.startDatetime) <= new Date(to))
      if (onlyAvailable) filtered = filtered.filter((s) => s.availableSlots > 0)

      filtered.sort((a, b) => new Date(a.startDatetime) - new Date(b.startDatetime))

      const start = page * size
      const content = filtered.slice(start, start + size)
      const totalPages = Math.max(1, Math.ceil(filtered.length / size))

      // Форма ответа Spring Data 4 (PagedModel) — как у /users/me/shifts
      return {
        data: {
          content,
          page: {
            size,
            number: page,
            totalElements: filtered.length,
            totalPages,
          },
        },
      }
    }

    return await apiClient.get('/shifts', { params })
  },
}