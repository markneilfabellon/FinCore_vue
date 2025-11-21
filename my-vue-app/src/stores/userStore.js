import { defineStore } from 'pinia'
import axios from 'axios'
// Fallback local DB import so login can work when json-server isn't running (useful for dev)
import localDb from '../../db.json'

// Helper: localStorage key for local users created while offline
const LOCAL_USERS_KEY = 'local_users'

function loadLocalUsers() {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch (e) {
    return []
  }
}

function saveLocalUsers(users) {
  try {
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users))
  } catch (e) {
    console.warn('Failed to save local users', e)
  }
}

export const useUserStore = defineStore('user', {
  state: () => ({
    user: null,
    users: []
  }),
  actions: {
    async login(username, password) {
      try {
        const response = await axios.get('http://localhost:3001/users')
        const serverUsers = Array.isArray(response.data) ? response.data : []
        const localUsers = loadLocalUsers()
        const users = serverUsers.concat(localUsers)
        const user = users.find(u => u.username === username && u.password === password)
        if (user) {
          this.user = user
          localStorage.setItem('user', JSON.stringify(user))
          return true
        }
        return false
      } catch (error) {
        // If backend is down, try local db.json fallback (development convenience)
        console.warn('Login axios error, falling back to local db.json:', error.message)
        try {
          const users = Array.isArray(localDb.users) ? localDb.users : []
          const localUsers = loadLocalUsers()
          const merged = users.concat(localUsers)
          const user = merged.find(u => u.username === username && u.password === password)
          if (user) {
            this.user = user
            localStorage.setItem('user', JSON.stringify(user))
            return true
          }
        } catch (e) {
          console.error('Fallback login error:', e)
        }
        return false
      }
    },
    async signUp(username, password, role) {
      // Merge server and local users to check duplicates, but tolerate offline
      const localUsers = loadLocalUsers()
      try {
        const response = await axios.get('http://localhost:3001/users')
        const serverUsers = Array.isArray(response.data) ? response.data : []
        const allUsers = serverUsers.concat(localUsers)
        if (allUsers.find(u => u.username === username)) {
          return false // Username already exists
        }

        const newUser = {
          id: String(Date.now()),
          username,
          password,
          role
        }

        try {
          const createResp = await axios.post('http://localhost:3001/users', newUser)
          return createResp.data || newUser
        } catch (postErr) {
          // Could not persist to server; save locally and return local user
          const locals = loadLocalUsers()
          locals.push(newUser)
          saveLocalUsers(locals)
          return newUser
        }
      } catch (error) {
        // Offline: check local users for duplicates, then save locally
        if (localUsers.find(u => u.username === username)) {
          return false
        }
        const newUser = {
          id: String(Date.now()),
          username,
          password,
          role
        }
        const locals = loadLocalUsers()
        locals.push(newUser)
        saveLocalUsers(locals)
        return newUser
      }
    },
    logout() {
      this.user = null
      localStorage.removeItem('user')
    },
    async fetchUsers() {
      try {
        const response = await axios.get('http://localhost:3001/users')
        this.users = response.data
      } catch (error) {
        console.error('Fetch users error:', error)
      }
    },
    async addUser(user) {
      try {
        const response = await axios.post('http://localhost:3001/users', user)
        this.users.push(response.data)
        return response.data
      } catch (error) {
        console.error('Add user error:', error)
        return false
      }
    },
    async signUp(username, password, role) {
      try {
        const response = await axios.post('http://localhost:3001/users', {
          username,
          password,
          role
        })
        return response.data
      } catch (error) {
        console.error('Sign up error:', error)
        return false
      }
    },
    async updateUser(id, user) {
      try {
        await axios.put(`http://localhost:3001/users/${id}`, user)
        const index = this.users.findIndex(u => u.id === id)
        if (index !== -1) {
          this.users[index] = { ...this.users[index], ...user }
        }
      } catch (error) {
        console.error('Update user error:', error)
      }
    },
    async deleteUser(id) {
      try {
        await axios.delete(`http://localhost:3001/users/${id}`)
        this.users = this.users.filter(u => u.id !== id)
      } catch (error) {
        console.error('Delete user error:', error)
      }
    }
  }
})
