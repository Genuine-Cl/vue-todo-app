<script setup lang="ts">
import { ref } from 'vue'
import type { Priority } from '../types'

const priority = ref<Priority>('medium')
const emit = defineEmits<{
  (e: 'add', text: string, dueDate?: string, priority?: Priority, tags?: Tag[]): void
}>()
import { ALL_TAGS, type Tag } from '../types'

const tags = ref<Tag[]>([])
const text = ref('')
const dueDate = ref('')

function submit() {
  const t = text.value.trim()
  if (!t) return
  emit('add', t, dueDate.value || undefined, priority.value, [...tags.value])
  text.value = ''
  dueDate.value = ''
  priority.value = 'medium'
  tags.value = []
}
</script>

<template>
  <div class="add-bar">
    <input v-model="text" placeholder="输入待办事项" @keyup.enter="submit" v-focus />
    <input type="date" v-model="dueDate" />
    <button @click="submit">添加</button>
  </div>
  <select v-model="priority">
    <option value="high">高</option>
    <option value="medium">中</option>
    <option value="low">低</option>
  </select>
  <div class="tag-picker">
    <label v-for="tag in ALL_TAGS" :key="tag" class="tag-option">
      <input type="checkbox" :value="tag" v-model="tags" />
      {{ tag }}
    </label>
  </div>
</template>

<style scoped>
.add-bar {
  margin: 12px 0;
  display: flex;
  gap: 8px;
  align-items: center;
}
.tag-picker {
  display: flex;
  gap: 12px;
  margin: 8px 0;
}
.tag-option {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 0.9em;
  cursor: pointer;
}
</style>
