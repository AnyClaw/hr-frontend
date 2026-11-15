<template>
  <div class="app-wrapper">
    <AppHeader v-if="$route.name !== 'login'" />

    <main class="main-content">
      <router-view />
    </main>

    <AppFooter v-if="$route.name !== 'login'" />
  </div>
</template>

<script setup>
import AppHeader from './components/layout/AppHeader.vue';
import AppFooter from './components/layout/AppFooter.vue';
</script>

<style>
body {
  margin: 0;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: #f3f4f6;
}
.app-wrapper {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
.main-content {
  flex: 1;
  padding: 2rem 0;
}
</style>