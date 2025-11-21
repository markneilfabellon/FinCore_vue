<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from './stores/userStore'
import { useDataStore } from './stores/dataStore'

const router = useRouter()

const userStore = useUserStore()
const dataStore = useDataStore()
const sidebarOpen = ref(false)

onMounted(() => {
  const savedUser = localStorage.getItem('user')
  if (savedUser) {
    try {
      userStore.user = JSON.parse(savedUser)
      // fetch data only when user is present
      dataStore.fetchSales()
      dataStore.fetchExpenses()
      dataStore.fetchInventory()
      dataStore.fetchNotifications()
      // check server availability and attempt to sync overrides
      dataStore.checkServer()
      // periodically refresh server status
      pollId = setInterval(() => dataStore.checkServer(), 10000)
    } catch (e) {
      // invalid saved user, remove it
      console.warn('Invalid user in localStorage, clearing it')
      localStorage.removeItem('user')
    }
  }
})

let pollId = null

onBeforeUnmount(() => {
  if (pollId) clearInterval(pollId)
})

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value
}

const logout = () => {
  userStore.logout()
  // Redirect to login page after logout
  router.push('/login')
}
</script>

<template>
  <div id="app">
    <header v-if="userStore.user" class="header">
      <button @click="toggleSidebar" class="sidebar-toggle">☰</button>
      <h1>FinCore - Financial Management</h1>
      <div class="user-info">
        <span>Welcome, {{ userStore.user.username }} ({{ userStore.user.role }})</span>
        <button @click="logout" class="logout-btn">Logout</button>
      </div>
    </header>

    <div v-if="userStore.user" class="main-content">
      <nav :class="{ 'sidebar': true, 'sidebar-open': sidebarOpen }">
        <router-link to="/dashboard" @click="sidebarOpen = false">Dashboard</router-link>
        <router-link to="/sales" @click="sidebarOpen = false">Sales Tracker</router-link>
        <router-link to="/expenses" @click="sidebarOpen = false">Expense Tracker</router-link>
        <router-link to="/inventory" @click="sidebarOpen = false">Inventory Monitor</router-link>
        <router-link to="/reports" @click="sidebarOpen = false">Reports</router-link>
        <router-link v-if="userStore.user.role === 'Admin'" to="/users" @click="sidebarOpen = false">User Management</router-link>
      </nav>

      <main class="content">
        <router-view />
      </main>
    </div>

    <div v-else>
      <router-view />
    </div>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: Arial, sans-serif;
  line-height: 1.6;
  color: #333;
}

#app {
  min-height: 100vh;
}

.header {
  background-color: #2c3e50;
  color: white;
  padding: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sidebar-toggle {
  background: none;
  border: none;
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.server-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  color: #ecf0f1;
}
.server-indicator .dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}
.server-indicator .dot.online {
  background: #27ae60;
}
.server-indicator .dot.offline {
  background: #f39c12;
}

.logout-btn {
  background-color: #e74c3c;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}

.main-content {
  display: flex;
  min-height: calc(100vh - 80px);
}

.sidebar {
  width: 250px;
  background-color: #34495e;
  color: white;
  padding: 1rem;
  transition: transform 0.3s ease;
  transform: translateX(-100%);
}

.sidebar-open {
  transform: translateX(0);
}

.sidebar a {
  display: block;
  color: white;
  text-decoration: none;
  padding: 0.5rem 0;
  border-bottom: 1px solid #7f8c8d;
}

.sidebar a:hover,
.sidebar a.router-link-active {
  background-color: #2c3e50;
  padding-left: 0.5rem;
}

.content {
  flex: 1;
  padding: 2rem;
  background-color: #ecf0f1;
}

@media (min-width: 768px) {
  .sidebar {
    transform: translateX(0);
  }
  .sidebar-toggle {
    display: none;
  }
}
</style>
