import { ref, watch } from 'vue'

type Theme = 'light' | 'dark'
const THEME_KEY = 'vue-theme'

function loadTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved === 'dark' || saved === 'light') return saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

// 模块级单例：所有组件共享同一个 theme
const theme = ref<Theme>(loadTheme())

// 初始化时立刻应用
document.documentElement.setAttribute('data-theme', theme.value)

watch(theme, (newTheme) => {
  document.documentElement.setAttribute('data-theme', newTheme)
  localStorage.setItem(THEME_KEY, newTheme)
})

export function useTheme() {
  function toggle() {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }
  return { theme, toggle }
}
