import { createRouter, createWebHistory } from 'vue-router'
import Login from './components/Login.vue'
import SignUp from './components/SignUp.vue'
import Dashboard from './components/Dashboard.vue'
import SalesTracker from './components/SalesTracker.vue'
import ExpenseTracker from './components/ExpenseTracker.vue'
import InventoryMonitor from './components/InventoryMonitor.vue'
import Reports from './components/Reports.vue'
import UserManagement from './components/UserManagement.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: Login },
  { path: '/signup', component: SignUp },
  { path: '/dashboard', component: Dashboard, meta: { requiresAuth: true } },
  { path: '/sales', component: SalesTracker, meta: { requiresAuth: true } },
  { path: '/expenses', component: ExpenseTracker, meta: { requiresAuth: true } },
  { path: '/inventory', component: InventoryMonitor, meta: { requiresAuth: true } },
  { path: '/reports', component: Reports, meta: { requiresAuth: true } },
  { path: '/users', component: UserManagement, meta: { requiresAuth: true, adminOnly: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const raw = localStorage.getItem('user')
  let parsed = null
  try {
    parsed = raw ? JSON.parse(raw) : null
  } catch (e) {
    // invalid JSON stored; clear it
    localStorage.removeItem('user')
    parsed = null
  }

  const isAuthenticated = !!parsed
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
    return
  }
  if (to.meta.adminOnly) {
    if (!isAuthenticated || parsed.role !== 'Admin') {
      next('/dashboard')
      return
    }
  }
  next()
})

export default router
  