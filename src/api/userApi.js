import apiClient from './axios';

const USE_MOCKS = true;
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const userApi = {

  async getMyProfile() {
    return await apiClient.get('/users/me');
  },

  async getMyBookings() {
    if (USE_MOCKS) {
      return new Promise(resolve => setTimeout(() => {
        resolve({
          data: {
            content: [
              {
                id: 1,
                shiftId: 10,
                shiftTitle: "Дежурство в деканате",
                shiftDescription: "Помощь с документами",
                startDatetime: "2026-11-10T10:00:00Z",
                endDatetime: "2026-11-10T14:00:00Z",
                status: "BOOKED",
                shiftStatus: "AVAILABLE",
                bookedAt: "2026-11-01T12:00:00Z",
                startedAt: null,
                finishedAt: null,
                canCancel: true,
                canStart: false,
                canComplete: false
              }
            ],
            totalElements: 1,
            totalPages: 1,
            currentPage: 0
          }
        });
      }, 500));
    }

    return await apiClient.get('/users/me/bookings?upcoming=true');
  },

  async getManagerShifts(params = {}) {
    return await apiClient.get('/users/me/shifts', { params });
  },

  async getMyRating() {
    if (USE_MOCKS) {
      return { data: { score: 0, rank: 999 } };
    }
    return await apiClient.get('/users/me/rating');
  },

  async getDashboardSummary() {
    if (USE_MOCKS) {
      await delay(300);
      return { data: {
          myShiftsCount: 3,
          availableShiftsCount: 12,
          completedHours: 48,
          rating: { score: 850, rank: 2 }
        }};
    }
    return await apiClient.get('/dashboard/summary');
  },

  async getNotifications() {
    if (USE_MOCKS) {
      await delay(200);
      return { data: [
          { id: 1, type: 'NEW_SHIFT', title: 'Новая смена доступна в библиотеке', timeAgo: '5 мин назад' },
          { id: 2, type: 'EXCHANGE', title: 'Запрос на обмен сменой от Петрова А.', timeAgo: '1 ч назад' },
          { id: 3, type: 'APPROVED', title: 'Смена в деканате подтверждена', timeAgo: '3 ч назад' }
        ]};
    }
    return await apiClient.get('/users/me/notifications?limit=5');
  },

  async getTopEmployees() {
    if (USE_MOCKS) {
      await delay(250);
      return { data: [
          { id: 1, firstName: 'Смирнов', lastName: 'А.', score: 1250 },
          { id: 2, firstName: 'Иванов', lastName: 'И.', score: 850, isCurrentUser: true },
          { id: 3, firstName: 'Кузнецов', lastName: 'В.', score: 720 },
          { id: 4, firstName: 'Волкова', lastName: 'Е.', score: 680 },
          { id: 5, firstName: 'Соколов', lastName: 'Д.', score: 540 }
        ]};
    }
    return await apiClient.get('/ratings/top?limit=5');
  },

  async getUpcomingShifts() {
    if (USE_MOCKS) {
      await delay(400);
      return { data: [
          { id: 1, title: 'Библиотека МИИТ', type: 'SCANNER', date: '3 ноя', time: '09:00 - 13:00', bookedCount: 3, requiredPeople: 5, color: '#8b5cf6' },
          { id: 2, title: 'Деканат', type: 'FULL_TIME', date: '4 ноя', time: '14:00 - 18:00', bookedCount: 1, requiredPeople: 5, color: '#3b82f6' },
          { id: 3, title: 'Приемная комиссия', type: 'ONE_TIME', date: '5 ноя', time: '10:00 - 15:00', bookedCount: 4, requiredPeople: 5, color: '#10b981' }
        ]};
    }
    return await apiClient.get('/shifts?upcoming=true&limit=3');
  },

  async getManagerDashboardSummary() {
    if (USE_MOCKS) {
      await delay(300);
      return { data: {
          createdShiftsCount: 15,
          pendingApprovalsCount: 3,
          totalEmployeesCount: 42
        }};
    }
    return await apiClient.get('/dashboard/manager-summary');
  },

  async getManagerTasks() {
    if (USE_MOCKS) {
      await delay(250);
      return { data: [
          { id: 101, title: 'Запрос на отмену смены', description: 'Иванов И. просит отменить смену в деканате (болеет).' },
          { id: 102, title: 'Запрос на обмен смены', description: 'Петров А. хочет обменяться сменами с Сидоровым.' },
          { id: 103, title: 'Подтверждение завершения', description: 'Смена "Библиотека МИИТ" завершена студентами, требуется проверка.' }
        ]};
    }
    return await apiClient.get('/manager/tasks');
  },

  async getManagerRecentShifts() {
    if (USE_MOCKS) {
      await delay(350);
      return { data: [
          { id: 1, title: 'Библиотека МИИТ', date: '3 ноя', status: 'Заполнена', booked: 5, required: 5 },
          { id: 2, title: 'Деканат', date: '4 ноя', status: 'В работе', booked: 3, required: 5 },
          { id: 3, title: 'Приемная комиссия', date: '10 ноя', status: 'Доступна', booked: 1, required: 2 }
        ]};
    }
    return await apiClient.get('/manager/recent-shifts');
  }
};