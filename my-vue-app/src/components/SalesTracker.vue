<script setup>
import { ref, onMounted } from 'vue'
import { useDataStore } from '../stores/dataStore'
import { useUserStore } from '../stores/userStore'
import { useToast } from 'vue-toastification'

const dataStore = useDataStore()
const userStore = useUserStore()
const toast = useToast()

const sales = ref([])
const newSale = ref({
  date: new Date().toISOString().split('T')[0],
  amount: '',
  category: '',
  branch: '',
  description: ''
})

onMounted(() => {
  fetchSales()
})

const fetchSales = async () => {
  await dataStore.fetchSales()
  // Filter sales based on user role
  if (userStore.user.role === 'Cashier') {
    // Cashiers can only see their own sales (assuming branch-based filtering)
    // For now, show all sales but this can be enhanced with user-branch mapping
    sales.value = dataStore.sales
  } else {
    sales.value = dataStore.sales
  }
}

const addSale = async () => {
  if (!newSale.value.amount || !newSale.value.category || !newSale.value.branch) {
    toast.error('Please fill in all required fields')
    return
  }

  await dataStore.addSale({
    ...newSale.value,
    amount: parseFloat(newSale.value.amount)
  })

  toast.success('Sale added successfully!')
  newSale.value = {
    date: new Date().toISOString().split('T')[0],
    amount: '',
    category: '',
    branch: '',
    description: ''
  }
  fetchSales()
}

const deleteSale = async (id) => {
  if (confirm('Are you sure you want to delete this sale?')) {
    await dataStore.deleteSale(id)
    toast.success('Sale deleted successfully!')
    fetchSales()
  }
}

const categories = ['Food', 'Beverages', 'Other']
const branches = ['Main', 'Branch 1', 'Branch 2']
</script>

<template>
  <div class="sales-tracker">
    <h2>Sales Tracker</h2>

    <div class="add-sale-form">
      <h3>Add New Sale</h3>
      <form @submit.prevent="addSale">
        <div class="form-row">
          <div class="form-group">
            <label>Date:</label>
            <input v-model="newSale.date" type="date" required>
          </div>
          <div class="form-group">
            <label>Amount ($):</label>
            <input v-model="newSale.amount" type="number" step="0.01" required>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Category:</label>
            <select v-model="newSale.category" required>
              <option value="">Select Category</option>
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Branch:</label>
            <select v-model="newSale.branch" required>
              <option value="">Select Branch</option>
              <option v-for="branch in branches" :key="branch" :value="branch">{{ branch }}</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Description:</label>
          <input v-model="newSale.description" type="text">
        </div>
        <button type="submit" class="add-btn">Add Sale</button>
      </form>
    </div>

    <div class="sales-list">
      <h3>Sales List</h3>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Amount</th>
            <th>Category</th>
            <th>Branch</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="sale in sales" :key="sale.id">
            <td>{{ new Date(sale.date).toLocaleDateString() }}</td>
            <td>${{ sale.amount.toFixed(2) }}</td>
            <td>{{ sale.category }}</td>
            <td>{{ sale.branch }}</td>
            <td>{{ sale.description }}</td>
            <td>
              <button @click="deleteSale(sale.id)" class="delete-btn">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="sales.length === 0">No sales recorded yet</p>
    </div>
  </div>
</template>

<style scoped>
.sales-tracker {
  max-width: 1200px;
  margin: 0 auto;
}

.add-sale-form,
.sales-list {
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
  background-color: #27ae60;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.add-btn:hover {
  background-color: #229954;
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
