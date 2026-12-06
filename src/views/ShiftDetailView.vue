<template>
  <div class="shift-detail-page" v-if="!isLoading && shift">
    <button class="back-btn" @click="goToList">← Назад к списку</button>

    <div class="detail-layout">
      <!-- Основная информация -->
      <div class="main-column">
        <div class="detail-card header-card">
          <div class="header-top">
            <h1>{{ shift.title }}</h1>
            <span :class="['status-badge', shift.status.toLowerCase()]">
              {{ translateStatus(shift.status) }}
            </span>
          </div>
          <p class="description">{{ shift.description || 'Описание отсутствует' }}</p>

          <div class="info-grid">
            <div class="info-item">
              <span class="label">Дата и время</span>
              <strong
                >{{ formatDateTime(shift.startDatetime) }} —
                {{ formatDateTime(shift.endDatetime) }}</strong
              >
            </div>
            <div class="info-item">
              <span class="label">Мест занято</span>
              <strong>{{ shift.bookedCount }} из {{ shift.requiredPeople }}</strong>
            </div>
          </div>
        </div>

        <!-- Тикеты -->
        <div class="detail-card">
          <div class="card-header">
            <h2>Задачи на смену</h2>
            <span class="progress-badge">{{ shift.totalProgressPercent }}% выполнено</span>
          </div>
          <ul class="ticket-list">
            <li v-for="ticket in shift.tickets" :key="ticket.id" class="ticket-item">
              <div class="ticket-info">
                <span class="ticket-title">{{ ticket.title }}</span>
                <span class="ticket-desc">{{ ticket.description }}</span>
              </div>
              <span :class="['ticket-status', ticket.status.toLowerCase()]">
                {{ translateTicketStatus(ticket.status) }}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <!-- Сайдбар -->
      <aside class="sidebar">
        <!-- Блок автора -->
        <div class="detail-card author-card">
          <h3>Организатор</h3>
          <div class="author-info">
            <div class="avatar">
              {{ shift.createdBy.firstName[0] }}{{ shift.createdBy.lastName[0] }}
            </div>
            <div>
              <div class="author-name">
                {{ shift.createdBy.firstName }} {{ shift.createdBy.lastName }}
              </div>
              <router-link :to="`/users/${shift.createdBy.id}`" class="profile-link"
                >Перейти в профиль →</router-link
              >
            </div>
          </div>
        </div>

        <!-- Список записавшихся -->
        <div class="detail-card">
          <h3>Записавшиеся ({{ shift.bookedCount }})</h3>
          <div v-if="shift.bookings.length > 0" class="bookings-list">
            <div v-for="booking in shift.bookings" :key="booking.id" class="booking-item">
              <span class="booking-name">{{ booking.userName }}</span>
              <span :class="['booking-status', booking.status.toLowerCase()]">
                {{ translateBookingStatus(booking.status) }}
              </span>
            </div>
          </div>
          <p v-else class="empty-text">Пока никто не записался</p>
        </div>

        <!-- Кнопки действий -->
        <div class="action-card">
          <!-- Для Студента -->
          <button
            v-if="shift.canBook && authStore.user?.role === 'STUDENT'"
            class="btn-primary w-full"
            @click="handleBook"
          >
            Забронировать смену
          </button>

          <button
            v-if="!shift.canBook && authStore.user?.role === 'STUDENT'"
            class="btn-disabled w-full"
            disabled
          >
            Нет доступных мест
          </button>

          <!-- Для Начальника -->
          <template v-if="authStore.user?.role === 'MANAGER'">
            <button class="btn-secondary w-full" @click="handleEdit">Редактировать смену</button>
            <button class="btn-danger w-full mt-10" @click="handleCancel">Отменить смену</button>
          </template>
        </div>
      </aside>
    </div>
  </div>

  <!-- Загрузка -->
  <div v-else-if="isLoading" class="loading">Загрузка информации о смене...</div>
  <div v-else class="error-state">Смена не найдена</div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { shiftApi } from '../api/shiftApi'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const shift = ref(null)
const isLoading = ref(true)

const goToList = () => {
  const isManager = authStore.user?.role === 'MANAGER'
  router.push(isManager ? '/my-shifts' : '/shifts')
}

onMounted(async () => {
  try {
    const id = route.params.id
    const response = await shiftApi.getShiftById(id)
    shift.value = response.data
  } catch (error) {
    console.error('Ошибка загрузки смены:', error)
  } finally {
    isLoading.value = false
  }
})

// Форматирование даты
const formatDateTime = (isoString) => {
  if (!isoString) return ''
  return new Date(isoString).toLocaleString('ru-RU', {
    day: '2-digit',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Перевод статусов
const translateStatus = (status) => {
  const map = {
    AVAILABLE: 'Доступна',
    FILLED: 'Заполнена',
    IN_WORK: 'В работе',
    COMPLETED: 'Завершена',
    CANCELLED: 'Отменена',
  }
  return map[status] || status
}

const translateTicketStatus = (status) => {
  const map = { ACTIVE: 'Активен', IN_WORK: 'В работе', COMPLETED: 'Выполнен', CANCELLED: 'Отменен' }
  return map[status] || status
}

const translateBookingStatus = (status) => {
  const map = {
    BOOKED: 'Забронировано',
    IN_PROGRESS: 'В работе',
    PENDING_APPROVAL: 'На проверке',
    COMPLETED: 'Завершено',
  }
  return map[status] || status
}

// Действия (пока заглушки)
const handleBook = () => {
  alert('Запрос на бронирование отправлен! (Заглушка)')
  // После реального запроса: shift.value.canBook = false; shift.value.bookedCount++; shift.value.availableSlots--;
}

const handleEdit = () => alert('Переход на страницу редактирования (Заглушка)')
const handleCancel = () => alert('Отмена смены (Заглушка)')
</script>

<style scoped>
.shift-detail-page {
  max-width: 1100px;
  margin: 0 auto;
  padding: 2rem;
}
.back-btn {
  background: none;
  border: none;
  color: #6b7280;
  cursor: pointer;
  margin-bottom: 1.5rem;
  font-size: 1rem;
  padding: 0;
}
.back-btn:hover {
  color: #3b82f6;
}

.detail-layout {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
  align-items: start;
}
@media (max-width: 900px) {
  .detail-layout {
    grid-template-columns: 1fr;
  }
}

/* Карточки */
.detail-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
  margin-bottom: 1.5rem;
}
.header-card {
  padding: 2rem;
}
.header-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}
.header-top h1 {
  margin: 0;
  color: #111827;
  font-size: 1.8rem;
}
.description {
  color: #4b5563;
  line-height: 1.6;
  margin-bottom: 2rem;
  font-size: 1rem;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  background: #f9fafb;
  padding: 1.5rem;
  border-radius: 8px;
}
.info-item .label {
  display: block;
  color: #6b7280;
  font-size: 0.85rem;
  margin-bottom: 0.25rem;
}
.info-item strong {
  color: #111827;
  font-size: 1.05rem;
}

/* Статусы */
.status-badge {
  padding: 0.4rem 0.8rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: bold;
}
.status-badge.available {
  background: #d1fae5;
  color: #065f46;
}
.status-badge.filled {
  background: #fef3c7;
  color: #92400e;
}
.status-badge.in_work {
  background: #dbeafe;
  color: #1e40af;
}
.status-badge.completed {
  background: #f3f4f6;
  color: #4b5563;
}

/* Тикеты */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}
.card-header h2 {
  margin: 0;
  font-size: 1.2rem;
  color: #111827;
}
.progress-badge {
  background: #eff6ff;
  color: #2563eb;
  padding: 0.25rem 0.75rem;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: bold;
}
.ticket-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}
.ticket-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f9fafb;
  border-radius: 8px;
  border: 1px solid #f3f4f6;
}
.ticket-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.ticket-title {
  font-weight: 500;
  color: #111827;
}
.ticket-desc {
  font-size: 0.85rem;
  color: #6b7280;
}
.ticket-status {
  font-size: 0.75rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-weight: 500;
}
.ticket-status.active {
  background: #dbeafe;
  color: #1e40af;
}
.ticket-status.completed {
  background: #d1fae5;
  color: #065f46;
}

/* Сайдбар */
.author-card h3,
.detail-card h3 {
  margin-top: 0;
  font-size: 1.1rem;
  color: #111827;
  margin-bottom: 1rem;
}
.author-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.avatar {
  width: 48px;
  height: 48px;
  background: #e0e7ff;
  color: #4338ca;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.2rem;
}
.author-name {
  font-weight: 500;
  color: #111827;
}
.profile-link {
  font-size: 0.85rem;
  color: #3b82f6;
  text-decoration: none;
}
.profile-link:hover {
  text-decoration: underline;
}

/* Записи */
.bookings-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.booking-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.5rem 0;
  border-bottom: 1px solid #f3f4f6;
}
.booking-item:last-child {
  border-bottom: none;
}
.booking-name {
  font-size: 0.9rem;
  color: #374151;
}
.booking-status {
  font-size: 0.75rem;
  color: #6b7280;
}
.empty-text {
  color: #9ca3af;
  font-size: 0.9rem;
  font-style: italic;
  margin: 0;
}

/* Кнопки */
.action-card {
  display: flex;
  flex-direction: column;
}
.btn-primary {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s;
}
.btn-primary:hover {
  background: #2563eb;
}
.btn-secondary {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  font-weight: 500;
}
.btn-secondary:hover {
  background: #f9fafb;
}
.btn-danger {
  background: #fee2e2;
  color: #b91c1c;
  border: 1px solid #fecaca;
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 1rem;
  cursor: pointer;
  font-weight: 500;
}
.btn-danger:hover {
  background: #fecaca;
}
.btn-disabled {
  background: #e5e7eb;
  color: #9ca3af;
  border: none;
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 1rem;
  cursor: not-allowed;
}
.w-full {
  width: 100%;
}
.mt-10 {
  margin-top: 0.75rem;
}

.loading,
.error-state {
  text-align: center;
  padding: 5rem;
  font-size: 1.2rem;
  color: #6b7280;
}
</style>
