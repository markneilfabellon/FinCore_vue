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

const login = async () => {
  const success = await userStore.login(username.value, password.value)
  if (success) {
    toast.success('Login successful!')
    router.push('/dashboard')
  } else {
    toast.error('Invalid credentials!')
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-form">
      <h2>FinCore Login</h2>
      <form @submit.prevent="login">
        <div class="form-group">
          <label for="username">Username:</label>
          <input id="username" v-model="username" type="text" required>
        </div>
        <div class="form-group">
          <label for="password">Password:</label>
          <input id="password" v-model="password" type="password" required>
        </div>
        <button type="submit" class="login-btn">Login</button>
      </form>
      
      <p class="signup-link">Don't have an account? <router-link to="/signup">Sign Up</router-link></p>

      
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #ecf0f1;
}

.login-form {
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

input {
  width: 100%;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.login-btn {
  width: 100%;
  padding: 0.75rem;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 1rem;
}

.login-btn:hover {
  background-color: #2980b9;
}

.demo-accounts {
  margin-top: 2rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.demo-accounts h3 {
  margin-bottom: 0.5rem;
  color: #7f8c8d;
}

.demo-accounts p {
  margin: 0.25rem 0;
  font-size: 0.9rem;
  color: #7f8c8d;
}

.signup-link {
  text-align: center;
  margin-top: 1rem;
  color: #7f8c8d;
}

.signup-link a {
  color: #3498db;
  text-decoration: none;
}

.signup-link a:hover {
  text-decoration: underline;
}
</style>
