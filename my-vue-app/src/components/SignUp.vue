<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/userStore'
import { useToast } from 'vue-toastification'

const router = useRouter()
const userStore = useUserStore()
const toast = useToast()

const username = ref('')
const password = ref('')
const role = ref('Staff')

const roles = ['Admin', 'Cashier', 'Staff']

const signUp = async () => {
  if (!username.value || !password.value) {
    toast.error('Please fill in all fields!')
    return
  }

  const result = await userStore.signUp(username.value, password.value, role.value)
  if (result && result !== false) {
    toast.success('Sign up successful! Please login.')
    // clear form
    username.value = ''
    password.value = ''
    role.value = 'Staff'
    router.push('/login')
  } else {
    toast.error('Sign up failed! Username may already exist or server is unreachable.')
  }
}
</script>

<template>
  <div class="signup-container">
    <div class="signup-form">
      <h2>FinCore Sign Up</h2>
      <form @submit.prevent="signUp">
        <div class="form-group">
          <label for="username">Username:</label>
          <input id="username" v-model="username" type="text" required>
        </div>
        <div class="form-group">
          <label for="password">Password:</label>
          <input id="password" v-model="password" type="password" required>
        </div>
        <div class="form-group">
          <label for="role">Role:</label>
          <select id="role" v-model="role" required>
            <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
          </select>
        </div>
        <button type="submit" class="signup-btn">Sign Up</button>
      </form>
      <p class="login-link">Already have an account? <router-link to="/login">Login</router-link></p>
    </div>
  </div>
</template>

<style scoped>
.signup-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #ecf0f1;
}

.signup-form {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

.form-group {
  margin-bottom: 1rem;
}

label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: bold;
}

input, select {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.signup-btn {
  width: 100%;
  padding: 0.75rem;
  background-color: #27ae60;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 1rem;
}

.signup-btn:hover {
  background-color: #229954;
}

.login-link {
  text-align: center;
  margin-top: 1rem;
  color: #7f8c8d;
}

.login-link a {
  color: #3498db;
  text-decoration: none;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>
