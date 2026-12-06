<template>
  <div class="manager-shifts-page">
    <header class="page-header">
      <div>
        <h1>Все мои смены</h1>
        <p class="subtitle">Управление созданными вами сменами</p>
      </div>
      <button class="btn-primary" @click="$router.push('/shifts/create')">
        + Создать смену
      </button>
    </header>

    <!-- Фильтры -->
    <div class="filters-bar">
      <input
        type="text"
        placeholder="Поиск по названию..."
        class="search-input"
        v-model="searchQuery"
        @input="debouncedFetch"
      />

      <!-- Фильтр по датам -->
      <div class="date-filters">
        <label class="date-label">
          <span>Дата начала смены:</span>
          <input type="date" v-model="fromDate" @change="handleFilterChange" class="date-input" />
        </label>
        <label class="date-label">
          <span>Дата завершения смены:</span>
          <input type="date" v-model="toDate" @change="handleFilterChange" class="date-input" />
        </label>
      </div>

      <select v-model="statusFilter" class="status-select" @change="handleFilterChange">
        <option value="">Все статусы</option>
        <option value="AVAILABLE">Доступна</option>
        <option value="FILLED">Заполнена</option>
        <option value="IN_WORK">В работе</option>
        <option value="COMPLETED">Завершена</option>
      </select>
    </div>

    <!-- Таблица / Список смен (без изменений) -->
    <div v-if="isLoading" class="loading">Загрузка смен...</div>
    <div v-else-if="shifts.length === 0" class="empty-state">
      Смены не найдены. Попробуйте изменить фильтры или создайте новую смену.
    </div>
    <div v-else class="shifts-table-container">
      <table class="shifts-table">
        <thead>
        <tr>
          <th>Название</th>
          <th>Дата и время</th>
          <th>Статус</th>
          <th>Сотрудники</th>
          <th>Действия</th>
        </tr>
        </thead>
        <tbody>
        <tr v-for="shift in shifts" :key="shift.id">
          <td>
            <strong>{{ shift.title }}</strong>
            <div v-if="shift.description" class="desc-preview">{{ shift.description }}</div>
          </td>
          <td>{{ formatDateTime(shift.startDatetime) }}</td>
          <td>
              <span :class="['status-badge', shift.status.toLowerCase()]">
                {{ translateStatus(shift.status) }}
              </span>
          </td>
          <td>
            {{ shift.bookedCount }} / {{ shift.requiredPeople }}
            <span class="slots-left">({{ shift.availableSlots }} свободно)</span>
          </td>
          <td>
            <button class="btn-icon" title="Редактировать" @click="editShift(shift.id)">✏️</button>
            <button class="btn-icon" title="Просмотр" @click="$router.push(`/shifts/${shift.id}`)">👁️</button>
          </td>
        </tr>
        </tbody>
      </table>
    </div>

    <!-- Пагинация (без изменений) -->
    <div class="pagination" v-if="totalPages > 1">
      <button :disabled="currentPage === 0" @click="changePage(currentPage - 1)">Назад</button>
      <span>Страница {{ currentPage + 1 }} из {{ totalPages }}</span>
      <button :disabled="currentPage >= totalPages - 1" @click="changePage(currentPage + 1)">Вперед</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { userApi } from '../api/userApi';

const router = useRouter();

const shifts = ref([]);
const isLoading = ref(true);
const searchQuery = ref('');
const statusFilter = ref('');
const fromDate = ref('');
const toDate = ref('');

const currentPage = ref(0);
const totalPages = ref(1);
const pageSize = 10;

// Вспомогательная функция для конвертации даты в ISO 8601 (с временем 00:00:00)
const toIsoString = (dateString, isEndOfDay = false) => {
  if (!dateString) return undefined;
  const date = new Date(dateString);
  if (isEndOfDay) {
    date.setHours(23, 59, 59, 999); // Если "По", то включаем весь день
  } else {
    date.setHours(0, 0, 0, 0);
  }
  return date.toISOString();
};

const fetchShifts = async () => {
  isLoading.value = true;
  try {
    const response = await userApi.getManagerShifts({
      page: currentPage.value,
      size: pageSize,
      search: searchQuery.value || undefined,
      status: statusFilter.value || undefined,
      from: toIsoString(fromDate.value, false), // Начало дня
      to: toIsoString(toDate.value, true)       // Конец дня
    });

    shifts.value = response.data.content;
    totalPages.value = response.data.page.totalPages;
  } catch (error) {
    console.error('Ошибка загрузки смен:', error);
    shifts.value = [
      { id: 1, title: 'Библиотека МИИТ', description: 'Сканирование книг', startDatetime: '2026-11-03T09:00:00Z', endDatetime: '2026-11-03T13:00:00Z', status: 'FILLED', requiredPeople: 5, bookedCount: 5, availableSlots: 0 },
      { id: 2, title: 'Деканат', description: 'Помощь секретарю', startDatetime: '2026-11-04T14:00:00Z', endDatetime: '2026-11-04T18:00:00Z', status: 'IN_WORK', requiredPeople: 5, bookedCount: 3, availableSlots: 2 },
    ];
    totalPages.value = 1;
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  fetchShifts();
});

let debounceTimer;
const debouncedFetch = () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => {
    currentPage.value = 0;
    fetchShifts();
  }, 300);
};

const handleFilterChange = () => {
  currentPage.value = 0;
  fetchShifts();
};

const formatDateTime = (isoString) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  return date.toLocaleString('ru-RU', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

const translateStatus = (status) => {
  const map = {
    'AVAILABLE': 'Доступна',
    'FILLED': 'Заполнена',
    'IN_WORK': 'В работе',
    'COMPLETED': 'Завершена',
    'CANCELLED': 'Отменена'
  };
  return map[status] || status;
};

const editShift = (id) => {
  router.push(`/shifts/${id}/edit`);
};

const changePage = (newPage) => {
  currentPage.value = newPage;
  fetchShifts();
};
</script>

<style scoped>
.manager-shifts-page {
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
.btn-primary {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s;
}
.btn-primary:hover {
  background: #2563eb;
}
.filters-bar {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}
.search-input {
  flex: 1;
  max-width: 400px;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
}
.status-select {
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 1rem;
  background-color: white;
}

/* Таблица */
.shifts-table-container {
  background: white;
  border-radius: 12px;
  border: 1px solid #e5e7eb;
  overflow-x: auto; /* Для мобилок */
}
.shifts-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}
.shifts-table th {
  background: #f9fafb;
  padding: 1rem;
  color: #6b7280;
  font-weight: 600;
  font-size: 0.85rem;
  text-transform: uppercase;
  border-bottom: 1px solid #e5e7eb;
}
.shifts-table td {
  padding: 1rem;
  border-bottom: 1px solid #f3f4f6;
  color: #374151;
  vertical-align: top;
}
.shifts-table tr:last-child td {
  border-bottom: none;
}
.desc-preview {
  font-size: 0.85rem;
  color: #9ca3af;
  margin-top: 0.25rem;
  max-width: 300px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.slots-left {
  font-size: 0.85rem;
  color: #6b7280;
}

/* Бейджи статусов */
.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.75rem;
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

/* Кнопки действий */
.btn-icon {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  padding: 0.25rem;
  opacity: 0.7;
  transition: opacity 0.2s;
}
.btn-icon:hover {
  opacity: 1;
}

.loading,
.empty-state {
  text-align: center;
  padding: 4rem;
  color: #6b7280;
  background: white;
  border-radius: 12px;
  border: 1px dashed #d1d5db;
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

.date-filters {
  display: flex;
  gap: 1rem;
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
}

/* Чтобы на мобилках все переносилось красиво */
@media (max-width: 768px) {
  .filters-bar {
    flex-direction: column;
    align-items: stretch;
  }
  .date-filters {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
