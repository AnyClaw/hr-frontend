<template>
  <header class="app-header">
    <div class="header-container">
      <div class="logo">
        <router-link to="/">HR Platform</router-link>
      </div>

      <nav class="navigation" v-if="authStore.isAuthenticated">
        <router-link to="/" class="nav-link">Главная</router-link>
        <router-link to="/shifts" class="nav-link">Все смены</router-link>
        <router-link to="/profile" class="nav-link">Мой профиль</router-link>

        <template v-if="authStore.isManager">
          <router-link to="/shifts/create" class="nav-link">Создать смену</router-link>
          <router-link to="/my-shifts" class="nav-link">Мои смены</router-link>
        </template>
      </nav>

      <div class="user-actions" v-if="authStore.isAuthenticated">
        <div class="user-info">
          <span class="user-name">{{ authStore.user?.firstName }} {{ authStore.user?.lastName }}</span>
          <span class="user-role">{{ authStore.user?.role === 'MANAGER' ? 'Начальник' : 'Студент' }}</span>
        </div>
        <button @click="handleLogout" class="logout-btn" title="Выйти">
          Выйти
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.js';

const authStore = useAuthStore();
const router = useRouter();

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<style scoped>
.app-header {
  background-color: #ffffff;
  border-bottom: 1px solid #e5e7eb;
  position: sticky;
  top: 0;
  z-index: 50;
}
.header-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
  height: 64px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.logo a {
  font-size: 1.25rem;
  font-weight: bold;
  color: #3b82f6;
  text-decoration: none;
}
.navigation {
  display: flex;
  gap: 1.5rem;
}
.nav-link {
  text-decoration: none;
  color: #4b5563;
  font-weight: 500;
  transition: color 0.2s;
}
.nav-link:hover, .router-link-active {
  color: #3b82f6;
}
.user-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.user-name {
  font-weight: 500;
  color: #1f2937;
  font-size: 0.9rem;
}
.user-role {
  font-size: 0.75rem;
  color: #6b7280;
}
.logout-btn {
  padding: 0.5rem 1rem;
  background-color: #f3f4f6;
  color: #374151;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: background-color 0.2s;
}
.logout-btn:hover {
  background-color: #e5e7eb;
  color: #b91c1c;
}
</style>