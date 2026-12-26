import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { toast } from '@/utils/error'
import { registerLoginRedirect } from '@/api/client'
import { useAuthStore } from '@/stores/auth'

const app = createApp(App)

app.use(createPinia())
app.use(router)

// Global error handler - registered before mount so first-render errors are caught
app.config.errorHandler = (err, _instance, info) => {
  console.error('[Global Error]', err, info)
  const message = err instanceof Error ? err.message : String(err)
  toast.error(message || 'An unexpected error occurred')
}

// Catch unhandled promise rejections
window.addEventListener('unhandledrejection', (event) => {
  console.error('[Unhandled Rejection]', event.reason)
  event.preventDefault() // Prevent default browser behavior
  const message = event.reason instanceof Error ? event.reason.message : String(event.reason || '')
  if (message && !message.includes('canceled')) {
    toast.error(message || 'An unexpected error occurred')
  }
})

// Initialize cross-tab auth sync
const authStore = useAuthStore()
authStore.setupStorageSync()

// Session expiry navigates via the router instead of a full page reload
registerLoginRedirect(() => {
  if (router.currentRoute.value.path !== '/login') {
    router.push('/login')
  }
})

app.mount('#app')
