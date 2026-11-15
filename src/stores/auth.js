import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useAuthStore = defineStore('auth', () => {
  const accessToken = ref(localStorage.getItem('accessToken') || null);
  const user = ref(JSON.parse(localStorage.getItem('user')) || null);

  const isAuthenticated = computed(() => !!accessToken.value);
  const isManager = computed(() => user.value?.role === 'MANAGER');

  function setAuthData(data) {
    accessToken.value = data.tokens.accessToken;
    user.value = data.user;

    localStorage.setItem('accessToken', data.tokens.accessToken);
    localStorage.setItem('refreshToken', data.tokens.refreshToken);
    localStorage.setItem('user', JSON.stringify(data.user));
  }

  function logout() {
    accessToken.value = null;
    user.value = null;
    localStorage.clear();
  }

  function updateTokens(newAccessToken, newRefreshToken) {
    accessToken.value = newAccessToken;
    localStorage.setItem('accessToken', newAccessToken);

    if (newRefreshToken) {
      localStorage.setItem('refreshToken', newRefreshToken);
    }
  }

  return { 
    accessToken, user, isAuthenticated, isManager, 
    setAuthData, logout, updateTokens
  };
});