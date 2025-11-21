<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '../stores/userStore'
import { useToast } from 'vue-toastification'

const userStore = useUserStore()
const toast = useToast()

const users = ref([])
const newUser = ref({
  username: '',
  role: '',
  password: ''
})

onMounted(() => {
  fetchUsers()
})

const fetchUsers = async () => {
  await userStore.fetchUsers()
  users.value = userStore.users
}

const addUser = async () => {
  if (!newUser.value.username || !newUser.value.role || !newUser.value.password) {
    toast.error('Please fill in all fields')
    return
  }

  await userStore.addUser(newUser.value)
  toast.success('User added successfully!')
  newUser.value = {
    username: '',
    role: '',
    password: ''
  }
  fetchUsers()
}

const deleteUser = async (id) => {
  if (confirm('Are you sure you want to delete this user?')) {
    await userStore.deleteUser(id)
    toast.success('User deleted successfully!')
    fetchUsers()
  }
}

const roles = ['Admin', 'Cashier', 'Staff']
</script>

<template>
  <div class="user-management">
    <h2>User Management</h2>

    <div class="add-user-form">
      <h3>Add New User</h3>
      <form @submit.prevent="addUser">
        <div class="form-row">
          <div class="form-group">
            <label>Username:</label>
            <input v-model="newUser.username" type="text" required>
          </div>
          <div class="form-group">
            <label>Role:</label>
            <select v-model="newUser.role" required>
              <option value="">Select Role</option>
              <option v-for="role in roles" :key="role" :value="role">{{ role }}</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>Password:</label>
          <input v-model="newUser.password" type="password" required>
        </div>
        <button type="submit" class="add-btn">Add User</button>
      </form>
    </div>

    <div class="users-list">
      <h3>Users List</h3>
      <table>
        <thead>
          <tr>
            <th>Username</th>
            <th>Role</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in users" :key="user.id">
            <td>{{ user.username }}</td>
            <td>{{ user.role }}</td>
            <td>
              <button @click="deleteUser(user.id)" class="delete-btn" :disabled="user.username === 'admin'">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
      <p v-if="users.length === 0">No users found</p>
    </div>
  </div>
</template>

<style scoped>
.user-management {
  max-width: 1200px;
  margin: 0 auto;
}

.add-user-form,
.users-list {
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

.delete-btn:hover:not(:disabled) {
  background-color: #c0392b;
}

.delete-btn:disabled {
  background-color: #bdc3c7;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .form-row {
    flex-direction: column;
  }
}
</style>
