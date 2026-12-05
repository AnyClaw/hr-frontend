<template>
  <footer class="app-footer">
    <div class="footer-container">
      <p>&copy; {{ currentYear }} HR Platform. Учебный проект.</p>
      <div class="footer-links">
        <a href="#" target="_blank">Техподдержка</a>
        <a href="http://localhost:8080/swagger-ui.html" target="_blank">Документация</a>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from 'vue';

const currentYear = computed(() => new Date().getFullYear());
</script>

<style scoped>
.app-footer {
  background-color: #f9fafb;
  border-top: 1px solid #e5e7eb;
  padding: 1.5rem 0;
  margin-top: auto;
}
.footer-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #6b7280;
  font-size: 0.875rem;
}
.footer-links {
  display: flex;
  gap: 1rem;
}
.footer-links a {
  color: #6b7280;
  text-decoration: none;
}
.footer-links a:hover {
  color: #3b82f6;
  text-decoration: underline;
}

@media (max-width: 600px) {
  .footer-container {
    flex-direction: column;
    gap: 0.5rem;
    text-align: center;
  }
}
</style>