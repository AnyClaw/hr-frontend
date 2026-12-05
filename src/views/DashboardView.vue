<template>
  <div class="dashboard-container" v-if="summary">
    <header class="welcome-section">
      <h1>Добро пожаловать,<br />{{ user?.firstName }}!</h1>
      <p class="date">{{ currentDate }}</p>
    </header>

    <div class="stats-grid">
      <template v-if="!authStore.isManager">
        <div class="stat-card">
          <span class="stat-label">Мои смены</span>
          <span class="stat-value">{{ summary.myShiftsCount }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Доступно смен</span>
          <span class="stat-value">{{ summary.availableShiftsCount }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Выполнено часов</span>
          <span class="stat-value">{{ summary.completedHours }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Рейтинг</span>
          <span class="stat-value">{{ summary.rating?.score }}</span>
        </div>
      </template>

      <template v-else>
        <div class="stat-card">
          <span class="stat-label">Создано смен</span>
          <span class="stat-value">{{ summary.createdShiftsCount }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Ожидают подтверждения</span>
          <span class="stat-value text-warning">{{ summary.pendingApprovalsCount }}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Активных сотрудников</span>
          <span class="stat-value">{{ summary.totalEmployeesCount }}</span>
        </div>
      </template>
    </div>

    <div class="bottom-grid">
      <div class="main-column">
        <section class="section-block" v-if="!authStore.isManager">
          <h2>Ближайшие смены</h2>
          <div class="upcoming-grid">
            <div v-for="shift in upcomingShifts" :key="shift.id" class="upcoming-card">
              <div class="card-header">
                <h3>{{ shift.title }}</h3>
                <span class="badge" :style="{ backgroundColor: shift.color + '20', color: shift.color }">
                  {{ shift.type }}
                </span>
              </div>
              <p class="date-time">{{ shift.date }}<br />{{ shift.time }}</p>
              <div class="progress-wrapper">
                <div class="progress-bar-bg">
                  <div class="progress-bar-fill" :style="{
                    width: (shift.bookedCount / shift.requiredPeople) * 100 + '%',
                    backgroundColor: shift.color,
                  }"></div>
                </div>
                <span class="progress-text">{{ shift.bookedCount }}/{{ shift.requiredPeople }} мест</span>
              </div>
            </div>
          </div>
        </section>

        <section class="section-block" v-if="authStore.isManager">
          <h2>Требуют вашего внимания</h2>
          <div class="manager-tasks-list">
            <div v-for="task in managerTasks" :key="task.id" class="task-card">
              <div class="task-info">
                <h4>{{ task.title }}</h4>
                <p>{{ task.description }}</p>
              </div>
              <div class="task-actions">
                <button class="btn-approve">Одобрить</button>
                <button class="btn-reject">Отклонить</button>
              </div>
            </div>
          </div>
        </section>

        <section class="section-block schedule-block" v-if="!authStore.isManager">
          <h2>Мой график</h2>
          <div class="calendar-placeholder">
            <p>Здесь будет календарь (компонент CalendarView)</p>
            <div class="mock-calendar-row">
              <div class="mock-day" style="background: #3b82f6">09:00-13:00</div>
              <div class="mock-day" style="background: #8b5cf6">14:00-18:00</div>
              <div class="mock-day" style="background: #f3f4f6"></div>
              <div class="mock-day" style="background: #3b82f6">09:00-12:00</div>
            </div>
          </div>
        </section>

        <section class="section-block" v-if="authStore.isManager">
          <h2>Мои последние смены</h2>
          <div class="manager-shifts-table">
            <div v-for="shift in managerRecentShifts" :key="shift.id" class="manager-shift-row">
              <span><strong>{{ shift.title }}</strong></span>
              <span>{{ formatShortDate(shift.startDatetime) }}</span>
              <span class="badge">{{ shift.status }}</span>
              <span>{{ shift.bookedCount }}/{{ shift.requiredPeople }} чел.</span>
            </div>
          </div>
        </section>
      </div>

      <aside class="sidebar">
        <div class="section-block">
          <h2>Уведомления</h2>
          <div class="notifications-list">
            <div v-for="notif in notifications" :key="notif.id" class="notification-item">
              <div class="notif-icon" :class="notif.type"></div>
              <div class="notif-content">
                <p>{{ notif.title }}</p>
                <span>{{ notif.timeAgo }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="section-block" v-if="!authStore.isManager">
          <h2>Топ сотрудников</h2>
          <div class="leaderboard-list">
            <div v-for="(emp, index) in topEmployees" :key="emp.id" class="leaderboard-item"
              :class="{ 'is-current': emp.isCurrentUser }">
              <span class="rank">{{ index + 1 }}</span>
              <span class="name">{{ emp.lastName }} {{ emp.firstName }}</span>
              <span class="score">{{ emp.score }} pts</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </div>
  <div v-else class="loading">Загрузка данных...</div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { userApi } from '../api/userApi'
import { useAuthStore } from '../stores/auth'

const authStore = useAuthStore()
const user = computed(() => authStore.user)

const summary = ref(null)
const notifications = ref([])
const topEmployees = ref([])
const upcomingShifts = ref([])
const managerTasks = ref([])
const managerRecentShifts = ref([])

const currentDate = computed(() => {
  return new Date().toLocaleDateString('ru-RU', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
})

const formatShortDate = (isoString) => {
  if (!isoString) return ''
  return new Date(isoString).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
}

onMounted(async () => {
  try {
    if (!authStore.isManager) {
      const [sumRes, notifRes, topRes, shiftsRes] = await Promise.all([
        userApi.getDashboardSummary(),
        userApi.getNotifications(),
        userApi.getTopEmployees(),
        userApi.getUpcomingShifts(),
      ])
      summary.value = sumRes.data
      notifications.value = notifRes.data
      topEmployees.value = topRes.data
      upcomingShifts.value = shiftsRes.data
    } else {
      const [sumRes, notifRes, tasksRes, shiftsRes] = await Promise.all([
        userApi.getManagerDashboardSummary(),
        userApi.getNotifications(),
        userApi.getManagerTasks(),
        userApi.getManagerShifts({ upcoming: true, size: 3 }),
      ])
      summary.value = sumRes.data
      notifications.value = notifRes.data
      managerTasks.value = tasksRes.data
      managerRecentShifts.value = shiftsRes.data.content
    }
  } catch (error) {
    console.error('Ошибка загрузки дашборда', error)
  }
})
</script>

<style scoped>
.dashboard-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.welcome-section h1 {
  font-size: 2rem;
  margin-bottom: 0.5rem;
  color: #111827;
  line-height: 1.2;
}

.date {
  color: #6b7280;
  margin-bottom: 2rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border: 1px solid #f3f4f6;
}

.stat-label {
  color: #6b7280;
  font-size: 0.9rem;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  color: #111827;
}

.text-warning {
  color: #f59e0b;
}

.bottom-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2rem;
}

.section-block {
  margin-bottom: 2rem;
}

.section-block h2 {
  font-size: 1.25rem;
  margin-bottom: 1rem;
  color: #111827;
  font-weight: 600;
}

.upcoming-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.upcoming-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #f3f4f6;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.card-header h3 {
  margin: 0;
  font-size: 1.1rem;
  color: #111827;
}

.badge {
  display: inline-block;
  width: fit-content;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  background-color: #f3f4f6;
  color: #374151;
  border: 1px solid #e5e7eb;
}

.date-time {
  color: #4b5563;
  font-size: 0.9rem;
  margin-bottom: 1.5rem;
  line-height: 1.4;
}

.progress-wrapper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.progress-bar-bg {
  flex: 1;
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
}

.progress-bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.3s ease;
}

.progress-text {
  font-size: 0.75rem;
  color: #6b7280;
  white-space: nowrap;
}

.schedule-block {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border: 1px solid #f3f4f6;
}

.calendar-placeholder {
  border: 2px dashed #e5e7eb;
  padding: 2rem;
  border-radius: 8px;
  text-align: center;
  color: #9ca3af;
}

.mock-calendar-row {
  display: flex;
  gap: 0.5rem;
  margin-top: 1.5rem;
}

.mock-day {
  flex: 1;
  height: 60px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 0.8rem;
  font-weight: 500;
}

.manager-tasks-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.task-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #f59e0b;
}

.task-info h4 {
  margin: 0 0 0.5rem 0;
  color: #111827;
}

.task-info p {
  margin: 0;
  color: #6b7280;
  font-size: 0.9rem;
}

.task-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-approve {
  background: #10b981;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-approve:hover {
  background: #059669;
}

.btn-reject {
  background: #ef4444;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-reject:hover {
  background: #dc2626;
}

.manager-shifts-table {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 1rem 1.5rem;
  border: 1px solid #f3f4f6;
}

.manager-shift-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr;
  gap: 1rem;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid #f3f4f6;
  font-size: 0.9rem;
}

.manager-shift-row:last-child {
  border-bottom: none;
}

.manager-shift-row span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.manager-shift-row span:nth-child(2) {
  color: #6b7280;
}

.manager-shift-row span:nth-child(3) {
  display: flex;
  justify-content: flex-start;
}

.manager-shift-row span:nth-child(4) {
  text-align: right;
  font-weight: 500;
}

.notifications-list,
.leaderboard-list {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 1rem 1.5rem;
  border: 1px solid #f3f4f6;
}

.notification-item {
  display: flex;
  gap: 1rem;
  padding: 1rem 0;
  border-bottom: 1px solid #f3f4f6;
}

.notification-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.notification-item:first-child {
  padding-top: 0;
}

.notif-icon {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-top: 6px;
  flex-shrink: 0;
}

.notif-icon.NEW_SHIFT {
  background: #3b82f6;
}

.notif-icon.EXCHANGE {
  background: #8b5cf6;
}

.notif-icon.APPROVED {
  background: #10b981;
}

.notif-content p {
  margin: 0 0 0.25rem 0;
  font-size: 0.9rem;
  color: #374151;
  line-height: 1.4;
}

.notif-content span {
  font-size: 0.75rem;
  color: #9ca3af;
}

.leaderboard-item {
  display: flex;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid #f3f4f6;
  font-size: 0.9rem;
}

.leaderboard-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.leaderboard-item:first-child {
  padding-top: 0;
}

.leaderboard-item.is-current {
  background: #eff6ff;
  margin: 0 -1.5rem;
  padding: 0.75rem 1.5rem;
  border-left: 3px solid #3b82f6;
}

.rank {
  width: 24px;
  font-weight: bold;
  color: #6b7280;
  flex-shrink: 0;
}

.name {
  flex: 1;
  color: #374151;
  font-weight: 500;
}

.score {
  font-weight: bold;
  color: #3b82f6;
}

.loading {
  text-align: center;
  padding: 5rem;
  font-size: 1.2rem;
  color: #6b7280;
}

@media (max-width: 1024px) {
  .bottom-grid {
    grid-template-columns: 1fr;
  }
  .upcoming-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .upcoming-grid {
    grid-template-columns: 1fr;
  }
  .task-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .manager-shift-row {
    grid-template-columns: 1fr;
    gap: 0.25rem;
  }
  .manager-shift-row span:nth-child(4) {
    text-align: left;
  }
}
</style>
