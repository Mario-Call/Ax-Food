import { ref, createApp } from 'vue'
import Toast from '../components/Toast.vue'

const toastQueue = ref([])

export const useToast = () => {
  const showToast = (message, type = 'success', duration = 2000) => {
    const toastId = Date.now()
    const toast = {
      id: toastId,
      message,
      type,
      duration,
      visible: true
    }

    toastQueue.value.push(toast)

    // 创建临时组件实例
    const container = document.createElement('div')
    document.body.appendChild(container)

    const app = createApp(Toast, {
      visible: true,
      message,
      type,
      duration,
      'onUpdate:visible': (val) => {
        if (!val) {
          setTimeout(() => {
            app.unmount()
            document.body.removeChild(container)
            const index = toastQueue.value.findIndex(t => t.id === toastId)
            if (index > -1) {
              toastQueue.value.splice(index, 1)
            }
          }, 300)
        }
      }
    })

    app.mount(container)
  }

  return {
    showToast,
    success: (message, duration) => showToast(message, 'success', duration),
    error: (message, duration) => showToast(message, 'error', duration),
    info: (message, duration) => showToast(message, 'info', duration)
  }
}


