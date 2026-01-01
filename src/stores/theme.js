import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useThemeStore = defineStore('theme', () => {
  const isDark = ref(false)

  // 根据时间自动切换主题
  const checkTime = () => {
    const hour = new Date().getHours()
    isDark.value = hour >= 18 || hour < 6 // 晚上6点到早上6点为暗色主题
  }

  // 初始化时检查
  checkTime()

  // 监听时间变化（每小时检查一次）
  setInterval(checkTime, 3600000)

  const toggleTheme = () => {
    isDark.value = !isDark.value
  }

  return {
    isDark,
    toggleTheme,
    checkTime
  }
})


