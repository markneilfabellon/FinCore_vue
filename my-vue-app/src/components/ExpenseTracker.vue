<script setup>
import { ref, onMounted } from 'vue'
import { useDataStore } from '../stores/dataStore'
import { useToast } from 'vue-toastification'

const dataStore = useDataStore()
const toast = useToast()

const expenses = ref([])
const newExpense = ref({
  date: new Date().toISOString().split('T')[0],
  amount: '',
  category: '',
  description: ''
})

onMounted(() => {
  fetchExpenses()
})

const fetchExpenses = async () => {
  await dataStore.fetchExpenses()
  expenses.value = dataStore.expenses
}

const addExpense = async () => {
  if (!newExpense.value.amount || !newExpense.value.category) {
    toast.error('Please fill in all required fields')
    return
  }

  await dataStore.addExpense({
    ...newExpense.value,
    amount: parseFloat(newExpense.value.amount)
  })

  toast.success('Expense added successfully!')
  newExpense.value = {
    date: new Date().toISOString().split('T')[0],
    amount: '',
    category: '',
    description: ''
  }
  fetchExpenses()
}

const deleteExpense = async (id) => {
  if (confirm('Are you sure you want to delete this expense?')) {
    await dataStore.deleteExpense(id)
    toast.success('Expense deleted successfully!')
    fetchExpenses()
  }
}

const categories = ['Utilities', 'Supplies', 'Rent', 'Salaries', 'Marketing', 'Other']
</script>

<template>
  <div class="expense-tracker">
    <h2>Expense Tracker</h2>

    <div class="add-expense-form">
      <h3>Add New Expense</h3>
      <form @submit.prevent="addExpense">
        <div class="form-row">
          <div class="form-group">
            <label>Date:</label>
            <input v-model="newExpense.date" type="date" required>
          </div>
          <div class="form-group">
            <label>Amount ($):</label>
            <input v-model="newExpense.amount" type="number" step="0.01" required>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Category:</label>
            <select v-model="newExpense.category" required>
              <option value="">Select Category</option>
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Description:</label>
          <input v-model="newExpense.description" type="text">
        </div>
        <button type="submit" class="add-btn">Add Expense</button>
      </form>
    </div>

    <div class="expenses-list">
      <h3>Expenses List</h3>
      <table>
        <thead>
          <tr>
            <th>Date</th>
            <th>Amount</th>
            <th>Category</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="expense in expenses" :key="expense.id">
            <td>{{ new Date(expense.date).toLocaleDateString() }}</td>
            <td>${{ expense.amount.toFixed(2) }}</td>
            <td>{{ expense.category }}</td>
            <td>{{ expense.description }}</td>
            <td>
              <button @click="deleteExpense(expense.id)" class="delete-btn">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="expenses.length === 0">No expenses recorded yet</p>
    </div>
  </div>
</template>

<style scoped>
.expense-tracker {
  max-width: 1200px;
  margin: 0 auto;
}

.add-expense-form,
.expenses-list {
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
  background-color: #e74c3c;
  color: white;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.add-btn:hover {
  background-color: #c0392b;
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
