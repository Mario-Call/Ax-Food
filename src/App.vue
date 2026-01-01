<template>
  <div id="app" :class="themeClass">
    <router-view />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useThemeStore } from './stores/theme'

const themeStore = useThemeStore()
const themeClass = computed(() => themeStore.isDark ? 'dark-theme' : 'light-theme')
</script>

<style lang="scss">
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#app {
  min-height: 100vh;
  transition: background-color 0.3s ease, color 0.3s ease;
}

.light-theme {
  background-color: #f8f9fa;
  color: #212529;
}

.dark-theme {
  background-color: #1a1a1a;
  color: #e9ecef;
}
</style>


