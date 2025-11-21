<script setup>
import { ref, onMounted, computed } from 'vue'
import { useDataStore } from '../stores/dataStore'

const dataStore = useDataStore()

onMounted(() => {
  dataStore.fetchSales()
  dataStore.fetchExpenses()
  dataStore.fetchInventory()
  dataStore.fetchNotifications()
})

const totalSales = computed(() => dataStore.totalSales)
const totalExpenses = computed(() => dataStore.totalExpenses)
const profit = computed(() => totalSales.value - totalExpenses.value)
const lowStockItems = computed(() => dataStore.lowStockItems)
const recentNotifications = computed(() => dataStore.notifications.slice(-5).reverse())
</script>

<template>
  <div class="dashboard">
    <h2>Dashboard</h2>

    <div class="stats-grid">
      <div class="stat-card">
        <h3>Total Sales</h3>
        <p class="stat-value">${{ totalSales.toFixed(2) }}</p>
      </div>
      <div class="stat-card">
        <h3>Total Expenses</h3>
        <p class="stat-value">${{ totalExpenses.toFixed(2) }}</p>
      </div>
      <div class="stat-card" :class="{ 'profit': profit >= 0, 'loss': profit < 0 }">
        <h3>Profit/Loss</h3>
        <p class="stat-value">${{ profit.toFixed(2) }}</p>
      </div>
      <div class="stat-card">
        <h3>Low Stock Items</h3>
        <p class="stat-value">{{ lowStockItems.length }}</p>
      </div>
    </div>

    <div class="dashboard-sections">
      <div class="section">
        <h3>Recent Notifications</h3>
        <ul class="notification-list">
          <li v-for="notification in recentNotifications" :key="notification.id" class="notification-item">
            <span class="notification-type" :class="notification.type">{{ notification.type }}</span>
            <span class="notification-message">{{ notification.message }}</span>
            <span class="notification-date">{{ new Date(notification.date).toLocaleDateString() }}</span>
          </li>
        </ul>
        <p v-if="recentNotifications.length === 0">No recent notifications</p>
      </div>

      <div class="section">
        <h3>Low Stock Alerts</h3>
        <ul class="alert-list">
          <li v-for="item in lowStockItems" :key="item.id" class="alert-item">
            <strong>{{ item.name }}</strong>: {{ item.quantity }} remaining (min: {{ item.minStock }})
          </li>
        </ul>
        <p v-if="lowStockItems.length === 0">All items are sufficiently stocked</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.stat-card.profit .stat-value {
  color: #27ae60;
}

.stat-card.loss .stat-value {
  color: #e74c3c;
}

.stat-value {
  font-size: 2rem;
  font-weight: bold;
  margin-top: 0.5rem;
}

.dashboard-sections {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

.section {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.notification-list,
.alert-list {
  list-style: none;
  padding: 0;
}

.notification-item,
.alert-item {
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

.notification-type {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: bold;
  text-transform: uppercase;
  margin-right: 0.5rem;
}

.notification-type.low_stock {
  background-color: #f39c12;
  color: white;
}

.notification-type.overspending {
  background-color: #e74c3c;
  color: white;
}

.notification-date {
  float: right;
  color: #7f8c8d;
  font-size: 0.8rem;
}

@media (max-width: 768px) {
  .dashboard-sections {
    grid-template-columns: 1fr;
  }
}
</style>
