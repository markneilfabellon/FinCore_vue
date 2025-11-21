import { defineStore } from 'pinia'
import axios from 'axios'
// Local fallback for development when json-server is not running
import localDb from '../../db.json'

// localStorage keys for offline overrides
const LOCAL_OVERRIDES_PREFIX = 'local_override_'

function loadLocalOverride(key) {
  try {
    const raw = localStorage.getItem(LOCAL_OVERRIDES_PREFIX + key)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch (e) {
    return []
  }
}

function saveLocalOverride(key, arr) {
  try {
    localStorage.setItem(LOCAL_OVERRIDES_PREFIX + key, JSON.stringify(arr))
  } catch (e) {
    console.warn('Failed to save local override', key, e)
  }
}

export const useDataStore = defineStore('data', {
  state: () => ({
    sales: [],
    expenses: [],
    inventory: [],
    notifications: [],
    serverAvailable: false
  }),
  getters: {
    totalSales: (state) => state.sales.reduce((sum, sale) => sum + (Number(sale.amount) || 0), 0),
    totalExpenses: (state) => state.expenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0),
    // Pinia getters cannot reference state.getters; calculate profit from other getters via a function
    profit: (state) => {
      const sales = state.sales.reduce((sum, sale) => sum + (Number(sale.amount) || 0), 0)
      const expenses = state.expenses.reduce((sum, expense) => sum + (Number(expense.amount) || 0), 0)
      return sales - expenses
    },
    lowStockItems: (state) => state.inventory.filter(item => (Number(item.quantity) || 0) <= (Number(item.minStock) || 0)),
    overspendingAlerts: (state) => {
      const monthlyExpenses = state.expenses.reduce((sum, expense) => {
        const month = new Date(expense.date).getMonth()
        sum[month] = (sum[month] || 0) + expense.amount
        return sum
      }, {})
      return Object.entries(monthlyExpenses).filter(([month, amount]) => amount > 1000) // Example threshold
    }
  },
  actions: {
    async fetchSales() {
      try {
        const response = await axios.get('http://localhost:3001/sales')
        this.sales = response.data
        // Sync any local overrides to the server
        await this.syncLocalOverrides('sales')
      } catch (error) {
        console.warn('Fetch sales error, falling back to local db:', error.message)
        // Merge server static db.json with any local offline overrides
        const base = Array.isArray(localDb.sales) ? localDb.sales.slice() : []
        const overrides = loadLocalOverride('sales')
        // apply overrides by replacing items with same id
        const map = new Map(base.map(s => [String(s.id), s]))
        overrides.forEach(o => map.set(String(o.id), o))
        this.sales = Array.from(map.values())
      }
    },
    async addSale(sale) {
      try {
        const response = await axios.post('http://localhost:3001/sales', sale)
        this.sales.push(response.data)
        await this.checkNotifications()
      } catch (error) {
        console.warn('Add sale error, saving local override:', error.message)
        // Create a local saved item and persist locally so UI works offline
        const localItem = { ...sale, id: String(Date.now()) }
        this.sales.push(localItem)
        const overrides = loadLocalOverride('sales')
        overrides.push(localItem)
        saveLocalOverride('sales', overrides)
        await this.checkNotifications()
      }
    },
    async updateSale(id, sale) {
      try {
        await axios.put(`http://localhost:3001/sales/${id}`, sale)
        const index = this.sales.findIndex(s => s.id === id)
        if (index !== -1) {
          this.sales[index] = { ...this.sales[index], ...sale }
        }
      } catch (error) {
        console.warn('Update sale error, applying local override:', error.message)
        // Apply local override
        const index = this.sales.findIndex(s => String(s.id) === String(id))
        if (index !== -1) {
          this.sales[index] = { ...this.sales[index], ...sale }
        }
        // update overrides store
        const overrides = loadLocalOverride('sales')
        const oi = overrides.find(o => String(o.id) === String(id))
        if (oi) {
          Object.assign(oi, sale)
        } else {
          overrides.push({ ...sale, id: String(id) })
        }
        saveLocalOverride('sales', overrides)
      }
    },
    async deleteSale(id) {
      try {
        await axios.delete(`http://localhost:3001/sales/${id}`)
        this.sales = this.sales.filter(s => s.id !== id)
      } catch (error) {
        console.warn('Delete sale error, applying local removal:', error.message)
        // remove locally
        this.sales = this.sales.filter(s => String(s.id) !== String(id))
        // update overrides
        let overrides = loadLocalOverride('sales')
        overrides = overrides.filter(o => String(o.id) !== String(id))
        saveLocalOverride('sales', overrides)
      }
    },
    async fetchExpenses() {
      try {
        const response = await axios.get('http://localhost:3001/expenses')
        this.expenses = response.data
      } catch (error) {
        console.warn('Fetch expenses error, falling back to local db:', error.message)
        this.expenses = Array.isArray(localDb.expenses) ? localDb.expenses : []
      }
    },
    async addExpense(expense) {
      try {
        const response = await axios.post('http://localhost:3001/expenses', expense)
        this.expenses.push(response.data)
        await this.checkNotifications()
      } catch (error) {
        console.error('Add expense error:', error)
      }
    },
    async updateExpense(id, expense) {
      try {
        await axios.put(`http://localhost:3001/expenses/${id}`, expense)
        const index = this.expenses.findIndex(e => e.id === id)
        if (index !== -1) {
          this.expenses[index] = { ...this.expenses[index], ...expense }
        }
      } catch (error) {
        console.error('Update expense error:', error)
      }
    },
    async deleteExpense(id) {
      try {
        await axios.delete(`http://localhost:3001/expenses/${id}`)
        this.expenses = this.expenses.filter(e => e.id !== id)
      } catch (error) {
        console.error('Delete expense error:', error)
      }
    },
    async fetchInventory() {
      try {
        const response = await axios.get('http://localhost:3001/inventory')
        this.inventory = response.data
      } catch (error) {
        console.warn('Fetch inventory error, falling back to local db:', error.message)
        // Merge server static db.json with any local offline overrides
        const base = Array.isArray(localDb.inventory) ? localDb.inventory.slice() : []
        const overrides = loadLocalOverride('inventory')
        // apply overrides by replacing items with same id
        const map = new Map(base.map(i => [String(i.id), i]))
        overrides.forEach(o => map.set(String(o.id), o))
        this.inventory = Array.from(map.values())
      }
    },
    async addInventoryItem(item) {
      try {
        const response = await axios.post('http://localhost:3001/inventory', item)
        this.inventory.push(response.data)
        await this.checkNotifications()
      } catch (error) {
        console.warn('Add inventory item error, saving local override:', error.message)
        // Create a local saved item and persist locally so UI works offline
        const localItem = { ...item, id: String(Date.now()) }
        this.inventory.push(localItem)
        const overrides = loadLocalOverride('inventory')
        overrides.push(localItem)
        saveLocalOverride('inventory', overrides)
        await this.checkNotifications()
      }
    },
    async updateInventoryItem(id, item) {
      try {
        const response = await axios.put(`http://localhost:3001/inventory/${id}`, item)
        // Update local inventory cache. Compare ids as strings to avoid type mismatch issues
        const index = this.inventory.findIndex(i => String(i.id) === String(id))
        if (index !== -1) {
          // prefer server-returned object if present
          if (response && response.data) {
            this.inventory[index] = response.data
          } else {
            this.inventory[index] = { ...this.inventory[index], ...item }
          }
        }
        await this.checkNotifications()
      } catch (error) {
        console.warn('Update inventory item error, applying local override:', error.message)
        // Apply local override
        const index = this.inventory.findIndex(i => String(i.id) === String(id))
        if (index !== -1) {
          this.inventory[index] = { ...this.inventory[index], ...item }
        }
        // update overrides store
        const overrides = loadLocalOverride('inventory')
        const oi = overrides.find(o => String(o.id) === String(id))
        if (oi) {
          Object.assign(oi, item)
        } else {
          overrides.push({ ...item, id: String(id) })
        }
        saveLocalOverride('inventory', overrides)
        await this.checkNotifications()
      }
    },
    async deleteInventoryItem(id) {
      try {
        await axios.delete(`http://localhost:3001/inventory/${id}`)
        this.inventory = this.inventory.filter(i => String(i.id) !== String(id))
  // Remove notifications for the deleted item (compare as strings)
  const toDelete = this.notifications.filter(n => String(n.itemId) === String(id)).map(n => n.id)
  await Promise.all(toDelete.map(notificationId => this.deleteNotification(notificationId)))
      } catch (error) {
        console.warn('Delete inventory item error, applying local override:', error.message)
        // remove locally
        this.inventory = this.inventory.filter(i => String(i.id) !== String(id))
        // update overrides
        let overrides = loadLocalOverride('inventory')
        overrides = overrides.filter(o => String(o.id) !== String(id))
        saveLocalOverride('inventory', overrides)
  const toDelete = this.notifications.filter(n => String(n.itemId) === String(id)).map(n => n.id)
  await Promise.all(toDelete.map(notificationId => this.deleteNotification(notificationId)))
      }
    },

    async syncLocalOverrides(collection) {
      // only attempt if server is reachable
      try {
        await axios.get('http://localhost:3001/sales', { timeout: 2000 })
      } catch (e) {
        return
      }

      const overrides = loadLocalOverride(collection)
      if (!Array.isArray(overrides) || overrides.length === 0) return

      const remainingOverrides = []
      for (const o of overrides) {
        const id = String(o.id)
        let synced = false
        try {
          await axios.put(`http://localhost:3001/${collection}/${id}`, o)
          synced = true
        } catch (putErr) {
          try {
            const toPost = { ...o }
            delete toPost.id
            await axios.post(`http://localhost:3001/${collection}`, toPost)
            synced = true
          } catch (postErr) {
            console.warn('Sync failed for override', o, putErr.message, postErr.message)
          }
        }
        if (!synced) {
          remainingOverrides.push(o)
        }
      }
      saveLocalOverride(collection, remainingOverrides)
    },
    async fetchNotifications() {
      try {
        const response = await axios.get('http://localhost:3001/notifications')
        this.notifications = response.data
      } catch (error) {
        console.warn('Fetch notifications error, falling back to local db:', error.message)
        // Merge db.json notifications with any local overrides
        const base = Array.isArray(localDb.notifications) ? localDb.notifications.slice() : []
        const overrides = loadLocalOverride('notifications')
        const map = new Map(base.map(n => [String(n.id), n]))
        overrides.forEach(o => map.set(String(o.id), o))
        this.notifications = Array.from(map.values())
      }
    },
    async addNotification(notification) {
      // Prevent duplicate notifications for same item/month
      const isLow = notification.type === 'low_stock' && notification.itemId != null
      const isOverspending = notification.type === 'overspending' && notification.month != null
      const existing = this.notifications.find(n => {
        if (isLow) return n.type === 'low_stock' && String(n.itemId) === String(notification.itemId)
        if (isOverspending) return n.type === 'overspending' && String(n.month) === String(notification.month)
        return n.type === notification.type && n.message === notification.message
      })
      if (existing) return existing

      try {
        const response = await axios.post('http://localhost:3001/notifications', notification)
        this.notifications.push(response.data)
        // remove any matching local overrides (dedupe)
        let overrides = loadLocalOverride('notifications')
        overrides = overrides.filter(o => {
          if (isLow) return !(o.type === 'low_stock' && String(o.itemId) === String(notification.itemId))
          if (isOverspending) return !(o.type === 'overspending' && String(o.month) === String(notification.month))
          return !(o.type === notification.type && o.message === notification.message)
        })
        saveLocalOverride('notifications', overrides)
        return response.data
      } catch (error) {
        console.warn('Add notification error, saving local override:', error.message)
        // Save notification locally so UI reflects it while offline
        const localNote = { ...notification, id: String(Date.now()) }
        this.notifications.push(localNote)
        const overrides = loadLocalOverride('notifications')
        overrides.push(localNote)
        saveLocalOverride('notifications', overrides)
        return localNote
      }
    },
    async deleteNotification(id) {
      try {
        await axios.delete(`http://localhost:3001/notifications/${id}`)
        this.notifications = this.notifications.filter(n => String(n.id) !== String(id))
        // Also remove from local overrides if present
        let overrides = loadLocalOverride('notifications')
        overrides = overrides.filter(o => String(o.id) !== String(id))
        saveLocalOverride('notifications', overrides)
      } catch (error) {
        console.warn('Delete notification error, applying local removal:', error.message)
        // Remove locally if server deletion failed
        this.notifications = this.notifications.filter(n => String(n.id) !== String(id))
        let overrides = loadLocalOverride('notifications')
        overrides = overrides.filter(o => String(o.id) !== String(id))
        saveLocalOverride('notifications', overrides)
      }
    },
    async checkNotifications() {
      // Check for low stock
      // guard: ensure lowStockItems is an array
      const low = Array.isArray(this.lowStockItems) ? this.lowStockItems : []
      for (const item of low) {
        const existing = this.notifications.find(n => n.type === 'low_stock' && String(n.itemId) === String(item.id))
        if (!existing) {
          await this.addNotification({
            type: 'low_stock',
            message: `Low stock alert: ${item.name} (${item.quantity} remaining)`,
            itemId: String(item.id),
            date: new Date().toISOString()
          })
        }
      }

      // Remove notifications for items that are no longer low stock
      const toDelete = []
      this.notifications.forEach(notification => {
        if (notification.type === 'low_stock') {
          const item = this.inventory.find(i => String(i.id) === String(notification.itemId))
          if (item && (Number(item.quantity) || 0) > (Number(item.minStock) || 0)) {
            toDelete.push(notification.id)
          }
        }
      })
      // Await deletions so state is consistent before continuing
      for (const id of toDelete) {
        await this.deleteNotification(id)
      }

      // Check for overspending (simplified)
      const monthlyExpenses = this.expenses.reduce((sum, expense) => {
        const month = new Date(expense.date).getMonth()
        sum[month] = (sum[month] || 0) + expense.amount
        return sum
      }, {})
      for (const [month, amount] of Object.entries(monthlyExpenses)) {
        if (amount > 1000) { // Example threshold
          const existing = this.notifications.find(n => n.type === 'overspending' && String(n.month) === String(month))
          if (!existing) {
            await this.addNotification({
              type: 'overspending',
              message: `Overspending alert: $${amount} in month ${parseInt(month) + 1}`,
              month: month,
              date: new Date().toISOString()
            })
          }
        }
      }
    }
  }
})
