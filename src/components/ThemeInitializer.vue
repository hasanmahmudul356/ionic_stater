<!-- src/components/ThemeInitializer.vue -->
<template>
  <!-- This component doesn't render anything, just initializes theme -->
</template>

<script setup>
import { onMounted } from 'vue'
import { useTheme } from '@/lib/useTheme'

const { effectiveTheme } = useTheme()

onMounted(() => {
  console.log('ThemeInitializer mounted, current theme:', effectiveTheme.value)

  // Force theme check on app start
  const checkAndApplyTheme = () => {
    const root = document.documentElement
    const currentTheme = root.getAttribute('theme')
    const savedTheme = localStorage.getItem('app-theme') || 'light'

    if (!currentTheme || currentTheme !== savedTheme) {
      console.log('Theme mismatch, applying saved theme:', savedTheme)
      root.setAttribute('theme', savedTheme)
      root.classList.remove('light', 'dark')
      root.classList.add(savedTheme)
    }
  }

  // Check immediately
  checkAndApplyTheme()

  // Check after a short delay
  setTimeout(checkAndApplyTheme, 500)

  // Check when page becomes visible
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      checkAndApplyTheme()
    }
  })
})
</script>