<template>
  <div class="create-shift-page">
    <div class="form-container">
      <div class="page-header">
        <h1>Создание новой смены</h1>
        <p class="subtitle">Заполните информацию, чтобы опубликовать смену для студентов</p>
      </div>

      <form @submit.prevent="handleSubmit" class="shift-form" novalidate>
        <!-- Основная информация -->
        <div class="form-section">
          <h2>Основная информация</h2>

          <div class="form-group">
            <label for="title">Название смены *</label>
            <input
              type="text"
              id="title"
              v-model="form.title"
              maxlength="200"
              placeholder="Например: Дежурство в деканате"
              :class="{ 'input-error': errors.title }"
            />
            <span v-if="errors.title" class="error-text">{{ errors.title }}</span>
          </div>

          <div class="form-group">
            <label for="description">Описание</label>
            <textarea
              id="description"
              v-model="form.description"
              rows="3"
              maxlength="2000"
              placeholder="Кратко опишите, что предстоит делать..."
              :class="{ 'input-error': errors.description }"
            ></textarea>
            <span v-if="errors.description" class="error-text">{{ errors.description }}</span>
          </div>
        </div>

        <!-- Время и количество -->
        <div class="form-section">
          <h2>Время и участники</h2>

          <div class="row">
            <div class="form-group">
              <label for="startDatetime">Дата и время начала *</label>
              <input
                type="datetime-local"
                id="startDatetime"
                v-model="form.startDatetime"
                :class="{ 'input-error': timeError }"
              />
            </div>

            <div class="form-group">
              <label for="endDatetime">Дата и время окончания *</label>
              <input
                type="datetime-local"
                id="endDatetime"
                v-model="form.endDatetime"
                :class="{ 'input-error': timeError }"
              />
            </div>
          </div>
          <span v-if="timeError" class="error-text block-error">{{ timeError }}</span>

          <div class="form-group">
            <label for="requiredPeople">Требуется человек *</label>
            <input
              type="number"
              id="requiredPeople"
              v-model.number="form.requiredPeople"
              min="1"
              max="100"
              step="1"
              :class="{ 'input-error': errors.requiredPeople }"
            />
            <span v-if="errors.requiredPeople" class="error-text">
              {{ errors.requiredPeople }}
            </span>
          </div>
        </div>

        <!-- Тикеты -->
        <div class="form-section">
          <div class="tickets-header">
            <h2>Задачи (Тикеты)</h2>
            <button
              type="button"
              class="btn-add-ticket"
              @click="addTicket"
              :disabled="form.tickets.length >= MAX_TICKETS"
            >
              + Добавить задачу
            </button>
          </div>

          <div v-if="form.tickets.length === 0" class="empty-tickets">
            Задач пока нет. Добавьте хотя бы одну.
          </div>
          <span v-if="errors.tickets" class="error-text block-error">{{ errors.tickets }}</span>

          <div v-for="(ticket, index) in form.tickets" :key="index" class="ticket-item">
            <div class="ticket-inputs">
              <input
                type="text"
                v-model="ticket.title"
                maxlength="200"
                placeholder="Название задачи (например: Разобрать почту)"
                :class="{ 'input-error': ticketErrors[index]?.title }"
              />
              <span v-if="ticketErrors[index]?.title" class="error-text">
                {{ ticketErrors[index].title }}
              </span>

              <input
                type="text"
                v-model="ticket.description"
                maxlength="2000"
                placeholder="Детали (опционально)"
                :class="{ 'input-error': ticketErrors[index]?.description }"
              />
              <span v-if="ticketErrors[index]?.description" class="error-text">
                {{ ticketErrors[index].description }}
              </span>
            </div>
            <button type="button" class="btn-remove-ticket" @click="removeTicket(index)">✕</button>
          </div>
        </div>

        <!-- Ошибка сервера -->
        <div v-if="serverError" class="server-error">
          {{ serverError }}
        </div>

        <!-- Кнопки -->
        <div class="form-actions">
          <button
            type="button"
            class="btn-secondary"
            @click="$router.back()"
            :disabled="isSubmitting"
          >
            Отмена
          </button>
          <button type="submit" class="btn-primary" :disabled="isSubmitting">
            {{ isSubmitting ? 'Создание...' : 'Создать смену' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { shiftApi } from '../api/shiftApi';

const router = useRouter();

const isSubmitting = ref(false);
const serverError = ref('');
const errors = ref({});

const MAX_TITLE = 200;
const MAX_DESCRIPTION = 2000;
const MAX_TICKETS = 50;
const MAX_PEOPLE = 100;

const form = reactive({
  title: '',
  description: '',
  startDatetime: '',
  endDatetime: '',
  requiredPeople: 1,
  tickets: [{ title: '', description: '' }]
});

const ticketErrors = computed(() => {
  const result = {};
  for (const [key, message] of Object.entries(errors.value)) {
    const match = /^tickets\[(\d+)\]\.(\w+)$/.exec(key);
    if (match) {
      const [, index, field] = match;
      result[index] ??= {};
      result[index][field] = message;
    }
  }
  return result;
});

const timeError = computed(
  () => errors.value.time || errors.value.startDatetime || errors.value.endDatetime
);

const addTicket = () => {
  if (form.tickets.length >= MAX_TICKETS) return;
  form.tickets.push({ title: '', description: '' });
};

const removeTicket = (index) => {
  form.tickets.splice(index, 1);
};

const validateForm = () => {
  errors.value = {};
  serverError.value = '';
  let isValid = true;

  const title = form.title.trim();
  if (!title) {
    errors.value.title = 'Название обязательно';
    isValid = false;
  } else if (title.length > MAX_TITLE) {
    errors.value.title = `Не более ${MAX_TITLE} символов`;
    isValid = false;
  }

  if (form.description && form.description.length > MAX_DESCRIPTION) {
    errors.value.description = `Не более ${MAX_DESCRIPTION} символов`;
    isValid = false;
  }

  const start = form.startDatetime ? new Date(form.startDatetime) : null;
  const end = form.endDatetime ? new Date(form.endDatetime) : null;

  if (!start || !end || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    errors.value.time = 'Укажите корректные время начала и окончания';
    isValid = false;
  } else if (end <= start) {
    errors.value.time = 'Время окончания должно быть позже времени начала';
    isValid = false;
  } else if (start.getTime() < Date.now()) {
    errors.value.time = 'Нельзя создать смену в прошлом';
    isValid = false;
  }

  const people = form.requiredPeople;
  if (!Number.isInteger(people) || people < 1 || people > MAX_PEOPLE) {
    errors.value.requiredPeople = `Укажите целое число от 1 до ${MAX_PEOPLE}`;
    isValid = false;
  }

  if (form.tickets.length === 0) {
    errors.value.tickets = 'Добавьте хотя бы одну задачу';
    isValid = false;
  } else {
    form.tickets.forEach((ticket, index) => {
      const ticketTitle = ticket.title.trim();
      if (!ticketTitle) {
        errors.value[`tickets[${index}].title`] = 'Название задачи обязательно';
        isValid = false;
      } else if (ticketTitle.length > MAX_TITLE) {
        errors.value[`tickets[${index}].title`] = `Не более ${MAX_TITLE} символов`;
        isValid = false;
      }

      if (ticket.description && ticket.description.length > MAX_DESCRIPTION) {
        errors.value[`tickets[${index}].description`] = `Не более ${MAX_DESCRIPTION} символов`;
        isValid = false;
      }
    });
  }

  return isValid;
};

const buildPayload = () => ({
  title: form.title.trim(),
  description: form.description.trim() || null,
  startDatetime: new Date(form.startDatetime).toISOString(),
  endDatetime: new Date(form.endDatetime).toISOString(),
  requiredPeople: form.requiredPeople,
  tickets: form.tickets.map((ticket) => ({
    title: ticket.title.trim(),
    description: ticket.description.trim() || null
  }))
});

const handleApiError = (error) => {
  const response = error.response;

  if (!response) {
    serverError.value = 'Сервер недоступен. Проверьте соединение.';
    return;
  }

  const data = response.data ?? {};

  if (response.status === 400 && data.details) {
    errors.value = data.details;
    serverError.value = data.message || 'Проверьте правильность заполнения полей';
    return;
  }

  if (response.status === 401) {
    serverError.value = 'Сессия истекла. Войдите заново.';
    return;
  }

  if (response.status === 403) {
    serverError.value = data.message || 'Создавать смены может только начальник';
    return;
  }

  serverError.value = data.message || 'Не удалось создать смену. Попробуйте позже.';
};

const handleSubmit = async () => {
  if (isSubmitting.value) return;
  if (!validateForm()) return;

  isSubmitting.value = true;
  serverError.value = '';

  try {
    const { data } = await shiftApi.createShift(buildPayload());
    await router.replace({ name: 'shift-detail', params: { id: data.id } });
  } catch (error) {
    handleApiError(error);
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
.create-shift-page {
  padding: 2rem;
  background-color: #f3f4f6;
  min-height: calc(100vh - 64px);
}
.form-container {
  max-width: 800px;
  margin: 0 auto;
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border: 1px solid #e5e7eb;
}
.page-header {
  margin-bottom: 2rem;
  border-bottom: 1px solid #e5e7eb;
  padding-bottom: 1rem;
}
.page-header h1 {
  margin: 0 0 0.5rem 0;
  color: #111827;
}
.subtitle {
  color: #6b7280;
  margin: 0;
  font-size: 0.95rem;
}
.form-section {
  margin-bottom: 2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px dashed #e5e7eb;
}
.form-section h2 {
  font-size: 1.1rem;
  color: #374151;
  margin-top: 0;
  margin-bottom: 1rem;
}
.form-group {
  margin-bottom: 1.25rem;
}
label {
  display: block;
  margin-bottom: 0.5rem;
  color: #4b5563;
  font-weight: 500;
  font-size: 0.9rem;
}
input,
textarea,
select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #d1d5db;
  border-radius: 6px;
  font-size: 1rem;
  font-family: inherit;
  box-sizing: border-box;
}
input:focus,
textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
}
.row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

/* Тикеты */
.tickets-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}
.tickets-header h2 {
  margin: 0;
}
.btn-add-ticket {
  background: #eff6ff;
  color: #3b82f6;
  border: 1px solid #bfdbfe;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
}
.btn-add-ticket:hover:not(:disabled) {
  background: #dbeafe;
}
.btn-add-ticket:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.empty-tickets {
  color: #9ca3af;
  font-style: italic;
  font-size: 0.9rem;
}
.ticket-item {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
  align-items: flex-start;
}
.ticket-inputs {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.btn-remove-ticket {
  background: #fee2e2;
  color: #ef4444;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 4px;
}
.btn-remove-ticket:hover {
  background: #fecaca;
}

/* Ошибки */
.input-error {
  border-color: #ef4444 !important;
}
.error-text {
  color: #ef4444;
  font-size: 0.8rem;
  margin-top: 0.25rem;
  display: block;
}
.block-error {
  margin-top: -0.5rem;
  margin-bottom: 1rem;
}
.server-error {
  background: #fee2e2;
  color: #b91c1c;
  padding: 1rem;
  border-radius: 6px;
  margin-bottom: 1.5rem;
  text-align: center;
}

/* Кнопки действий */
.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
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
}
.btn-primary:hover:not(:disabled) {
  background: #2563eb;
}
.btn-primary:disabled {
  background: #9ca3af;
  cursor: not-allowed;
}
.btn-secondary {
  background: white;
  color: #374151;
  border: 1px solid #d1d5db;
  padding: 0.75rem 1.5rem;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
}
.btn-secondary:hover:not(:disabled) {
  background: #f9fafb;
}
.btn-secondary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 600px) {
  .row {
    grid-template-columns: 1fr;
  }
}
</style>