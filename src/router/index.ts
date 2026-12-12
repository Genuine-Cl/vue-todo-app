import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

// 1. 定义路由规则
// 使用动态导入 import()，实现路由懒加载，优化首屏速度
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue'),
  },
  {
    path: '/about',
    name: 'About',
    component: () => import('../views/AboutView.vue'),
  },
]

// 2. 创建路由实例
const router = createRouter({
  // 使用 HTML5 历史模式，URL 看起来像正常的网站 (例如 example.com/about)
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

// 3. 导出，供 main.ts 使用
export default router
