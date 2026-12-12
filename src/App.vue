<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'

</script>

<template>
  <div class="app-container">
    <header>
      <h1>Yes I did it!</h1>
      <nav>
        <!-- 使用 RouterLink 进行导航，它不会触发页面刷新 -->
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/about">关于</RouterLink>
      </nav>
    </header>

    <main>
      <!-- 路由出口：匹配到的页面组件会在这里渲染 -->
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
/* 样式可以暂时保持简单，或者把之前 App.vue 的样式移过来一部分 */
.app-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}
nav {
  display: flex;
  gap: 16px;
  margin-bottom: 20px;
}
nav a {
  text-decoration: none;
  color: var(--text);
  padding: 4px 8px;
  border-radius: 4px;
}
nav a.router-link-active {
  background: #42b883;
  color: white;
}
</style>
