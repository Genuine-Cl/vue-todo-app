import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { visualizer } from 'rollup-plugin-visualizer'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    visualizer({
      open: true, // 构建后自动打开报告
      gzipSize: true, // 显示 gzip 后的体积（更接近真实传输大小）
      brotliSize: true, // 显示 brotli 后的体积（更小）
      filename: 'dist/stats.html',
    }),
    VitePWA({
      registerType: 'autoUpdate', // 新版本自动更新
      manifest: {
        name: '我的待办',
        short_name: '待办',
        description: '一个 Vue 3 待办应用',
        theme_color: '#42b883',
        background_color: '#ffffff',
        icons: [
          {
            src: '/pwa-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/pwa-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      include: ['src/**/*.{ts,vue}'],
      exclude: ['src/main.ts', 'src/types.ts'],
    },
  },
})
