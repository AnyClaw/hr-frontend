<template>
  <div class="shifts-list-page">
    <header class="page-header">
      <div>
        <h1>Доступные смены</h1>
        <p class="subtitle">Найдите смену и забронируйте место</p>
      </div>
      <span v-if="!isLoading" class="total-count">Найдено: {{ totalElements }}</span>
    </header>

    <!-- Фильтры -->
    <div class="filters-bar">
      <input
        type="text"
        placeholder="Поиск по названию или описанию..."
        class="search-input"
        v-model="searchQuery"
        @input="debouncedFetch"
      />

      <div class="date-filters">
        <label class="date-label">
          <span>С:</span>
          <input type="date" v-model="fromDate" @change="handleFilterChange" class="date-input" />
        </label>
        <label class="date-label">
          <span>По:</span>
          <input type="date" v-model="toDate" @change="handleFilterChange" class="date-input" />
        </label>
      </div>

      <div class="checkbox-filters">
        <label class="checkbox-label">
          <input type="checkbox" v-model="onlyAvailable" @change="handleFilterChange" />
          <span>Есть свободные места</span>
        </label>
        <label class="checkbox-label" v-if="!authStore.isManager">
          <input type="checkbox" v-model="onlyEligible" @change="handleFilterChange" />
          <span>Доступно мне</span>
        </label>
      </div>

      <button v-if="hasActiveFilters" class="btn-reset" @click="resetFilters">Сбросить</button>
    </div>

    <!-- Состояния -->
    <div v-if="isLoading" class="loading">Загрузка смен...</div>

    <div v-else-if="errorMessage" class="error-state">
      {{ errorMessage }}
      <button class="btn-retry" @click="fetchShifts">Повторить</button>
    </div>

    <div v-else-if="shifts.length === 0" class="empty-state">
      Смены не найдены. Попробуйте изменить фильтры.
    </div>

    <!-- Карточки -->
    <div v-else class="shifts-grid">
      <article
        v-for="shift in shifts"
        :key="shift.id"
        class="shift-card"
        @click="openShift(shift.id)"
      >
        <div class="card-top">
          <h3>{{ shift.title }}</h3>
          <span :class="['status-badge', displayStatus(shift).toLowerCase()]">
            {{ translateStatus(displayStatus(shift)) }}
          </span>
        </div>

        <p class="card-description">{{ shift.description || 'Описание отсутствует' }}</p>

        <div class="card-meta">
          <div class="meta-row">
            <span class="meta-label">Начало</span>
            <strong>{{ formatDateTime(shift.startDatetime) }}</strong>
          </div>
          <div class="meta-row">
            <span class="meta-label">Окончание</span>
            <strong>{{ formatDateTime(shift.endDatetime) }}</strong>
          </div>
        </div>

        <div class="slots-wrapper">
          <div class="slots-bar-bg">
            <div
              class="slots-bar-fill"
              :style="{ width: occupancyPercent(shift) + '%' }"
            ></div>
          </div>
          <span class="slots-text">
            {{ shift.bookedCount }} / {{ shift.requiredPeople }} занято
            <em v-if="shift.availableSlots > 0">· {{ shift.availableSlots }} свободно</em>
          </span>
        </div>

        <div class="card-footer">
          <span class="organizer">{{ organizerName(shift) }}</span>
          <span class="details-link">Подробнее →</span>
        </div>
      </article>
    </div>

    <!-- Пагинация -->
    <div class="pagination" v-if="totalPages > 1">
      <button :disabled="currentPage === 0" @click="changePage(currentPage - 1)">Назад</button>
      <span>Страница {{ currentPage + 1 }} из {{ totalPages }}</span>
      <button :disabled="currentPage >= totalPages - 1" @click="changePage(currentPage + 1)">
        Вперед
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { shiftApi } from '../api/shiftApi'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const shifts = ref([])
const isLoading = ref(true)
const errorMessage = ref('')

const searchQuery = ref('')
const fromDate = ref('')
const toDate = ref('')
const onlyAvailable = ref(false)
const onlyEligible = ref(false)

const currentPage = ref(0)
const totalPages = ref(1)
const totalElements = ref(0)
const pageSize = 9

const hasActiveFilters = computed(
  () =>
    !!searchQuery.value ||
    !!fromDate.value ||
    !!toDate.value ||
    onlyAvailable.value ||
    onlyEligible.value,
)

// Дата из input[type=date] приходит как YYYY-MM-DD без времени.
// Дополняем границами суток в локальной таймзоне и переводим в UTC instant.
const toIsoString = (dateString, isEndOfDay = false) => {
  if (!dateString) return undefined
  const date = new Date(`${dateString}T00:00:00`)
  if (Number.isNaN(date.getTime())) return undefined
  date.setHours(isEndOfDay ? 23 : 0, isEndOfDay ? 59 : 0, isEndOfDay ? 59 : 0, isEndOfDay ? 999 : 0)
  return date.toISOString()
}

const fetchShifts = async () => {
  isLoading.value = true
  errorMessage.value = ''

  try {
    const response = await shiftApi.getShifts({
      page: currentPage.value,
      size: pageSize,
      search: searchQuery.value.trim() || undefined,
      from: toIsoString(fromDate.value, false),
      to: toIsoString(toDate.value, true),
      onlyAvailable: onlyAvailable.value || undefined,
      onlyEligible: onlyEligible.value || undefined,
    })

    shifts.value = response.data.content ?? []
    totalPages.value = response.data.page?.totalPages ?? 1
    totalElements.value = response.data.page?.totalElements ?? shifts.value.length
  } catch (error) {
    console.error('Ошибка загрузки смен:', error)
    shifts.value = []
    totalPages.value = 1
    totalElements.value = 0
    errorMessage.value =
      error.response?.data?.message || 'Не удалось загрузить список смен. Попробуйте ещё раз.'
  } finally {
    isLoading.value = false
  }
}

onMounted(fetchShifts)

let debounceTimer
const debouncedFetch = () => {
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    currentPage.value = 0
    fetchShifts()
  }, 300)
}

const handleFilterChange = () => {
  currentPage.value = 0
  fetchShifts()
}

const resetFilters = () => {
  searchQuery.value = ''
  fromDate.value = ''
  toDate.value = ''
  onlyAvailable.value = false
  onlyEligible.value = false
  currentPage.value = 0
  fetchShifts()
}

const changePage = (newPage) => {
  currentPage.value = newPage
  fetchShifts()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const openShift = (id) => router.push({ name: 'shift-detail', params: { id } })

// Заполненность — производное от bookedCount, отдельного статуса FILLED в БД нет.
const displayStatus = (shift) => {
  if (shift.status === 'AVAILABLE' && shift.availableSlots === 0) return 'FILLED'
  return shift.status
}

const occupancyPercent = (shift) => {
  if (!shift.requiredPeople) return 0
  return Math.min(100, Math.round((shift.bookedCount / shift.requiredPeople) * 100))
}

const organizerName = (shift) => {
  const author = shift.createdBy
  if (!author) return 'Организатор не указан'
  return `${author.lastName} ${author.firstName}`
}

const formatDateTime = (isoString) => {
  if (!isoString) return ''
  return new Date(isoString).toLocaleString('ru-RU', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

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
</script>

<style scoped>
.shifts-list-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2rem;
}
.page-header h1 {
  margin: 0 0 0.5rem 0;
  color: #111827;
}
.subtitle {
  color: #6b7280;
  margin: 0;
}
.total-count {
  color: #6b7280;
  font-size: 0.9rem;
  white-space: nowrap;
}

/* Фильтры */
.filters-bar {
  display: flex;
  gap: 1rem;
  align-items: center;
  flex-wrap: wrap;
  background: white;
  padding: 1.25rem;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  margin-bottom: 2rem;
}
.search-input {
  flex: 1;
  min-width: 220px;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  font-family: inherit;
}
.date-filters {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}
.date-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #4b5563;
  font-size: 0.9rem;
}
.date-input {
  padding: 0.65rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 0.95rem;
  color: #374151;
  background-color: white;
  font-family: inherit;
}
.checkbox-filters {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}
.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  color: #4b5563;
  font-size: 0.9rem;
  cursor: pointer;
}
.checkbox-label input {
  width: 16px;
  height: 16px;
  cursor: pointer;
}
.btn-reset {
  background: none;
  border: none;
  color: #3b82f6;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 0.25rem 0.5rem;
}
.btn-reset:hover {
  text-decoration: underline;
}

/* Карточки */
.shifts-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
}
.shift-card {
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  cursor: pointer;
  transition:
    transform 0.15s,
    box-shadow 0.15s;
  display: flex;
  flex-direction: column;
}
.shift-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
}
.card-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}
.card-top h3 {
  margin: 0;
  font-size: 1.1rem;
  color: #111827;
  line-height: 1.3;
}
.card-description {
  color: #6b7280;
  font-size: 0.9rem;
  line-height: 1.5;
  margin: 0 0 1.25rem 0;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.card-meta {
  background: #f9fafb;
  border-radius: 8px;
  padding: 0.75rem 1rem;
  margin-bottom: 1rem;
}
.meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.85rem;
  padding: 0.2rem 0;
}
.meta-label {
  color: #6b7280;
}
.meta-row strong {
  color: #111827;
}
.slots-wrapper {
  margin-bottom: 1rem;
}
.slots-bar-bg {
  height: 6px;
  background: #e5e7eb;
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 0.4rem;
}
.slots-bar-fill {
  height: 100%;
  background: #3b82f6;
  border-radius: 3px;
  transition: width 0.3s ease;
}
.slots-text {
  font-size: 0.8rem;
  color: #6b7280;
}
.slots-text em {
  font-style: normal;
  color: #059669;
  font-weight: 500;
}
.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
  padding-top: 0.75rem;
  border-top: 1px solid #f3f4f6;
  font-size: 0.85rem;
}
.organizer {
  color: #6b7280;
}
.details-link {
  color: #3b82f6;
  font-weight: 500;
}

/* Бейджи статусов */
.status-badge {
  padding: 0.25rem 0.7rem;
  border-radius: 9999px;
  font-size: 0.72rem;
  font-weight: bold;
  white-space: nowrap;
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
.status-badge.cancelled {
  background: #fee2e2;
  color: #b91c1c;
}

/* Состояния */
.loading,
.empty-state,
.error-state {
  text-align: center;
  padding: 4rem;
  color: #6b7280;
  background: white;
  border-radius: 12px;
  border: 1px dashed #d1d5db;
}
.error-state {
  color: #b91c1c;
  border-color: #fecaca;
  background: #fef2f2;
}
.btn-retry {
  display: block;
  margin: 1rem auto 0;
  padding: 0.5rem 1.25rem;
  background: white;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  cursor: pointer;
  color: #374151;
}

/* Пагинация */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 2rem;
}
.pagination button {
  padding: 0.5rem 1rem;
  border: 1px solid #d1d5db;
  background: white;
  border-radius: 6px;
  cursor: pointer;
}
.pagination button:disabled {
  background: #f3f4f6;
  color: #9ca3af;
  cursor: not-allowed;
}
.pagination span {
  color: #374151;
  font-size: 0.9rem;
}

@media (max-width: 1024px) {
  .shifts-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
@media (max-width: 768px) {
  .shifts-grid {
    grid-template-columns: 1fr;
  }
  .filters-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .date-filters {
    flex-direction: column;
    align-items: stretch;
  }
  .page-header {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style>