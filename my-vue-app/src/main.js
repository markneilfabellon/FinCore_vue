import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import Toast from 'vue-toastification'
import 'vue-toastification/dist/index.css'
import './style.css'
import App from './App.vue'
import axios from 'axios'

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(Toast)
app.mount('#app')

// Configure global axios defaults and interceptors to log network errors
axios.defaults.timeout = 8000
axios.interceptors.response.use(
	response => response,
	error => {
		// Log to console for debugging
		console.warn('Axios response error:', error && error.message ? error.message : error)
		// Do not swallow the error here; the app has global handlers to present friendly UI
		return Promise.reject(error)
	}
)

// Add global handlers to catch uncaught errors and unhandled promise rejections
// Use the toast instance from the app to show user-friendly messages
const toast = app.config && app.config.globalProperties && app.config.globalProperties.$toast

window.addEventListener('error', (event) => {
	console.error('Global error caught:', event.error || event.message)
	try {
		if (toast) toast.error('An unexpected error occurred. Check console for details.')
	} catch (e) {
		console.warn('Toast error in global error handler', e)
	}
})

window.addEventListener('unhandledrejection', (event) => {
	console.warn('Unhandled promise rejection:', event.reason)
	// Prevent the browser default logging so it doesn't surface the full page error overlay
	try {
		event.preventDefault()
	} catch (e) {
		/* ignore */
	}
	try {
		if (toast) toast.error('Network or unexpected error occurred. Using offline data if available.')
	} catch (e) {
		console.warn('Toast error in unhandledrejection handler', e)
	}
})
