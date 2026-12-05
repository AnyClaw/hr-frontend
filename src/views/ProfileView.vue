<template>
  <div class="profile-container" v-if="user">
    <section class="card">
      <h2>Профиль</h2>
      <div class="info-grid">
        <p><strong>ФИО:</strong> {{ user.lastName }} {{ user.firstName }} {{ user.middleName }}</p>
        <p><strong>Email:</strong> {{ user.email }}</p>
        <p><strong>Телефон:</strong> {{ user.phone }}</p>
        <p v-if="user.birthdate"><strong>Дата рождения:</strong> {{ user.birthdate }}</p>
      </div>
    </section>

    <section class="card" v-if="user.studentProfile">
      <h2>Университет</h2>
      <div class="info-grid">
        <p><strong>Институт:</strong> {{ user.studentProfile.institute }}</p>
        <p><strong>Группа:</strong> {{ user.studentProfile.groupName }}</p>
        <p><strong>Курс:</strong> {{ user.studentProfile.course }}</p>
      </div>
    </section>

    <template v-if="user.role === 'STUDENT'">
      <section class="card">
        <h2>Рейтинг</h2>
        <div v-if="rating">
          <p>
            Ваше место: <strong>#{{ rating.rank }}</strong>
          </p>
          <p>
            Баллы: <strong>{{ rating.score }}</strong>
          </p>
        </div>
        <p v-else class="placeholder">Данные о рейтинге пока недоступны...</p>
      </section>

      <section class="card">
        <h2>Мой график (Черновик)</h2>
        <div v-if="schedule.length > 0" class="shift-list">
          <div v-for="shift in schedule" :key="shift.shiftId" class="shift-item">
            <span>{{ formatDateTime(shift.startDatetime) }} — {{ formatDateTime(shift.endDatetime) }}</span>
            <span>{{ shift.shiftTitle }}</span>
            <span class="badge">{{ shift.shiftStatus }}</span>
          </div>
        </div>
        <p v-else class="placeholder">Смен пока нет. (Здесь будет календарь)</p>
      </section>

      <button class="btn-primary">Скачать табель Т-13</button>
    </template>

    <template v-if="user.role === 'MANAGER'">
      <section class="card">
        <h2>История моих смен</h2>
        <div v-if="managerArchiveShifts.length > 0" class="shift-list">
          <div v-for="shift in managerArchiveShifts" :key="shift.id" class="shift-item">
            <div style="display: flex; flex-direction: column; gap: 4px">
              <strong>{{ shift.title }}</strong>
              <span style="font-size: 0.85rem; color: #6b7280;">
            Завершена: {{ formatDateTime(shift.endDatetime) }}
          </span>
            </div>
            <div style="display: flex; gap: 15px; align-items: center">
          <span style="font-size: 0.85rem; color: #6b7280">
            Отработало: {{ shift.bookedCount }} чел.
          </span>
              <span class="badge" style="background: #e5e7eb; color: #374151;">Завершена</span>
            </div>
          </div>
        </div>
        <p v-else class="placeholder">Вы еще не провели ни одной смены.</p>
        <button class="btn-secondary mt-10">Посмотреть все смены</button>
      </section>
    </template>
  </div>
  <div v-else class="loading">Загрузка профиля...</div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { userApi } from '../api/userApi'

const user = ref(null)
const schedule = ref([])
const rating = ref(null)
const managerArchiveShifts = ref([])

onMounted(async () => {
  try {
    const profileRes = await userApi.getMyProfile()
    user.value = profileRes.data

    if (user.value.role === 'STUDENT') {
      const bookingsRes = await userApi.getMyBookings().catch(() => ({ data: { content: [] } }))
      schedule.value = bookingsRes.data.content

      const ratingRes = await userApi.getMyRating().catch(() => ({ data: null }))
      rating.value = ratingRes.data
    } else if (user.value.role === 'MANAGER') {
      const shiftsRes = await userApi.getManagerShifts({ status: 'COMPLETED', size: 5 });
      managerArchiveShifts.value = shiftsRes.data.content;
    }
  } catch (error) {
    console.error('Ошибка загрузки профиля:', error)
  }
})

const formatDateTime = (isoString) => {
  if (!isoString) return ''
  const date = new Date(isoString)
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<style scoped>
.profile-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.card {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
}
h2 {
  margin-top: 0;
  color: #1f2937;
  font-size: 1.25rem;
  border-bottom: 2px solid #f3f4f6;
  padding-bottom: 0.5rem;
  margin-bottom: 1rem;
}
.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}
.placeholder {
  color: #9ca3af;
  font-style: italic;
}
.shift-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.shift-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background: #f9fafb;
  border-radius: 4px;
  font-size: 0.9rem;
}
.badge {
  background: #e0e7ff;
  color: #4338ca;
  padding: 0.25rem 0.5rem;
  border-radius: 9999px;
  font-size: 0.75rem;
  font-weight: bold;
}
.btn-primary {
  padding: 0.75rem;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}
.btn-secondary {
  padding: 0.75rem;
  background-color: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}
.mt-10 {
  margin-top: 1rem;
}
.loading {
  text-align: center;
  padding: 3rem;
  font-size: 1.2rem;
  color: #6b7280;
}
</style>
