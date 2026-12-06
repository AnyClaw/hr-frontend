import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import ManagerShiftsView from '@/views/ManagerShiftsView.vue'
import DashboardView from '@/views/DashboardView.vue'
import ProfileView from '@/views/ProfileView.vue'
import LoginView from '@/views/LoginView.vue'
import CreateShiftView from '@/views/CreateShiftView.vue'
import ShiftDetailView from '@/views/ShiftDetailView.vue'
import ShiftsListView from '@/views/ShiftsListView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/login', name: 'login', component: LoginView },
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView,
      meta: { requiresAuth: true },
    },
    {
      path: '/profile',
      name: 'profile',
      component: ProfileView,
      meta: { requiresAuth: true }
    },
    {
      path: '/my-shifts',
      name: 'manager-shifts',
      component: ManagerShiftsView,
      meta: { requiresAuth: true, role: 'MANAGER' }
    },
    {
      path: '/shifts/create',
      name: 'create-shift',
      component: CreateShiftView,
      meta: { requiresAuth: true, role: 'MANAGER' }
    },
    {
      path: '/shifts/:id',
      name: 'shift-detail',
      component: ShiftDetailView,
      meta: { requiresAuth: true }
    },
    {
      path: '/shifts',
      name: 'shifts-list',
      component: ShiftsListView,
      meta: { requiresAuth: true },
    },
  ],
})

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/login')
  } else if (to.name === 'login' && authStore.isAuthenticated) {
    next('/profile')
  } else if (to.meta.role && authStore.user?.role !== to.meta.role) {
    next('/')
  } else {
    next()
  }
})

export default router
