 <script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useDataStore } from '../stores/dataStore'
import { useToast } from 'vue-toastification'

const dataStore = useDataStore()
const toast = useToast()

// Use the Pinia store inventory directly via a computed so changes stay reactive
const inventory = computed(() => dataStore.inventory)

// Use reactive for the form model and v-model.number on numeric inputs
const newItem = reactive({
  name: '',
  quantity: '',
  minStock: '',
  price: '',
  category: ''
})

onMounted(() => {
  fetchInventory()
  dataStore.fetchNotifications()
})

const fetchInventory = async () => {
  await dataStore.fetchInventory()
}

const addItem = async () => {
  // Validate required text fields
  if (!newItem.name || !newItem.category) {
    toast.error('Please fill in name and category')
    return
  }

  // Numeric fields may be zero; ensure they are provided (not empty string/null)
  if (newItem.quantity === '' || newItem.minStock === '' || newItem.price === '') {
    toast.error('Please provide quantity, min stock and price (0 is allowed)')
    return
  }

  await dataStore.addInventoryItem({
    ...newItem,
    quantity: parseInt(newItem.quantity),
    minStock: parseInt(newItem.minStock),
    price: parseFloat(newItem.price)
  })
  toast.success('Item added successfully!')
  newItem.name = ''
  newItem.quantity = ''
  newItem.minStock = ''
  newItem.price = ''
  newItem.category = ''
  fetchInventory()
}

const updateQuantity = async (id, newQuantity) => {
  const item = inventory.value.find(i => i.id === id)
  if (item) {
    const q = parseInt(newQuantity)
    await dataStore.updateInventoryItem(id, { ...item, quantity: Number.isNaN(q) ? 0 : q })
    toast.success('Quantity updated successfully!')
    fetchInventory()
  }
}

const deleteItem = async (id) => {
  if (confirm('Are you sure you want to delete this item?')) {
    await dataStore.deleteInventoryItem(id)
    toast.success('Item deleted successfully!')
    fetchInventory()
  }
}

const lowStockItems = computed(() => (Array.isArray(inventory.value) ? inventory.value.filter(item => (Number(item.quantity) || 0) <= (Number(item.minStock) || 0)) : []))
const categories = ['Food', 'Beverages', 'Supplies', 'Other']
</script>

<template>
  <div class="inventory-monitor">
    <h2>Inventory Monitor</h2>

    <div class="add-item-form">
      <h3>Add New Item</h3>
      <form @submit.prevent="addItem">
        <div class="form-row">
          <div class="form-group">
            <label>Name:</label>
            <input v-model="newItem.name" type="text" required>
          </div>
          <div class="form-group">
            <label>Category:</label>
            <select v-model="newItem.category" required>
              <option value="">Select Category</option>
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Quantity:</label>
            <input v-model.number="newItem.quantity" type="number" min="0" required>
          </div>
          <div class="form-group">
            <label>Min Stock:</label>
            <input v-model.number="newItem.minStock" type="number" min="0" required>
          </div>
          <div class="form-group">
            <label>Price ($):</label>
            <input v-model.number="newItem.price" type="number" step="0.01" min="0" required>
          </div>
        </div>
        <button type="submit" class="add-btn">Add Item</button>
      </form>
    </div>

    <div class="inventory-list">
      <h3>Inventory List</h3>
      <div class="low-stock-alert" v-if="lowStockItems.length > 0">
        <h4>⚠️ Low Stock Alerts</h4>
        <ul>
          <li v-for="item in lowStockItems" :key="item.id">
            {{ item.name }}: {{ item.quantity }} remaining (min: {{ item.minStock }})
          </li>
        </ul>
      </div>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Quantity</th>
            <th>Min Stock</th>
            <th>Price</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in inventory" :key="item.id" :class="{ 'low-stock': item.quantity <= item.minStock }">
            <td>{{ item.name }}</td>
            <td>{{ item.category }}</td>
            <td>
              <input
                :value="item.quantity"
                @change="updateQuantity(item.id, $event.target.value)"
                type="number"
                min="0"
                class="quantity-input"
              >
            </td>
            <td>{{ item.minStock }}</td>
            <td>${{ (Number(item.price) || 0).toFixed(2) }}</td>
            <td :class="{ 'status-low': item.quantity <= item.minStock, 'status-ok': item.quantity > item.minStock }">
              {{ item.quantity <= item.minStock ? 'Low Stock' : 'OK' }}
            </td>
            <td>
              <button @click="deleteItem(item.id)" class="delete-btn">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="inventory.length === 0">No items in inventory</p>
    </div>
  </div>
</template>

<style scoped>
.inventory-monitor {
  max-width: 1200px;
  margin: 0 auto;
}

.add-item-form,
.inventory-list {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 2rem;
}

.form-row {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.form-group {
  flex: 1;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: bold;
}

input,
select {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.add-btn {
  background-color: #3498db;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.add-btn:hover {
  background-color: #2980b9;
}

.low-stock-alert {
  background-color: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 4px;
  padding: 1rem;
  margin-bottom: 1rem;
}

.low-stock-alert h4 {
  color: #856404;
  margin: 0 0 0.5rem 0;
}

.low-stock-alert ul {
  margin: 0;
  padding-left: 1rem;
}

.low-stock-alert li {
  color: #856404;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
}

th,
td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid #eee;
}

th {
  background-color: #f8f9fa;
  font-weight: bold;
}

.quantity-input {
  width: 80px;
  text-align: center;
}

.low-stock {
  background-color: #ffeaa7;
}

.status-low {
  color: #e74c3c;
  font-weight: bold;
}

.status-ok {
  color: #27ae60;
}

.delete-btn {
  background-color: #e74c3c;
  color: white;
  border: none;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
}

.delete-btn:hover {
  background-color: #c0392b;
}

@media (max-width: 768px) {
  .form-row {
    flex-direction: column;
  }
}
</style>
