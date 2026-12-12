<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits<{
  (e: 'add', text: string, dueDate?: string): void
}>()

const text = ref('')
const dueDate = ref('')

function submit() {
  const t = text.value.trim()
  if (!t) return
  emit('add', t, dueDate.value || undefined)
  text.value = ''
  dueDate.value = ''
}
</script>

<template>
  <div class="add-bar">
    <input v-model="text" placeholder="输入待办事项" @keyup.enter="submit" v-focus />
    <input type="date" v-model="dueDate" />
    <button @click="submit">添加</button>
  </div>
</template>

<style scoped>
.add-bar {
  margin: 12px 0;
  display: flex;
  gap: 8px;
  align-items: center;
}
</style>
