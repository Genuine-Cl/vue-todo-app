<script setup lang="ts">
import { ref, computed, provide } from 'vue'
import { useTodoStore } from '../stores/todo'
import { useTheme } from '../composables/useTheme'
import TodoItem from '../components/TodoItem.vue'
import TodoFilters from '../components/TodoFilters.vue'
import TodoForm from '../components/TodoForm.vue'
import type { Todo,  SubTask,  } from '../types'
import {type Tag} from '../types'
import { onMounted, onUnmounted } from 'vue'

let timer: ReturnType<typeof setInterval> | null = null

onMounted(async () => {
  // 请求通知权限（只需要一次，用户点了“允许”后浏览器会记住）
  if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
    await Notification.requestPermission()
  }

  // 启动时立刻检查一次，之后每分钟检查一次
  store.checkOverdue()
  timer = setInterval(() => store.checkOverdue(), 60_000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
const filterTag = ref<Tag | 'all'>('all')
import type { Priority } from '../types'
type Filter = 'all' | 'active' | 'done'
const showHelp = ref(false)
const store = useTodoStore()
const toastMessage = ref('')
let toastTimer: ReturnType<typeof setTimeout> | null = null

function showToast(msg: string) {
  toastMessage.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMessage.value = ''
  }, 2000)
}

// 关键：把 showToast 提供给所有后代组件
provide('showToast', showToast)
const { theme, toggle } = useTheme()
const filter = ref<Filter>('all')
const search = ref('')
const draggingId = ref<number | null>(null)

const filteredTodos = computed(() => {
  let result = store.todos

  if (filter.value === 'active') result = result.filter((t) => !t.done)
  else if (filter.value === 'done') result = result.filter((t) => t.done)

  if (filterTag.value !== 'all') {
    result = result.filter((t) => t.tags.includes(filterTag.value as Tag))
  }

  const keyword = search.value.trim().toLowerCase()
  if (keyword) {
    result = result.filter((t) => t.text.toLowerCase().includes(keyword))
  }

  return result
})
async function enableNotifications() {
  if (typeof Notification === 'undefined') {
    alert('当前浏览器不支持通知')
    return
  }
  const perm = await Notification.requestPermission()
  if (perm === 'granted') {
    showToast('已开启到期提醒')
    store.checkOverdue()
  } else {
    showToast('你拒绝了通知权限')
  }
}

function onDragStart(id: number) {
  draggingId.value = id
}

function onDrop(targetId: number) {
  if (draggingId.value === null) return
  store.reorder(draggingId.value, targetId)
  draggingId.value = null
}
function importTodos() {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json,application/json'
  input.onchange = async () => {
    const file = input.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const data = JSON.parse(text) as (Todo & {
        subtasks?: SubTask[]
        tags?: Tag[]
        priority?: Priority
      })[]
      if (!Array.isArray(data)) throw new Error('格式不对')
      store.todos = data.map((t) => ({
        ...t,
        priority: t.priority ?? 'medium',
        tags: t.tags ?? [],
        subtasks: t.subtasks ?? [],
      }))
      showToast(`已导入 ${data.length} 条待办`)
    } catch (e) {
      showToast('导入失败：文件格式不对')
      console.error(e)
    }
  }
  input.click()
}

function onDragEnd() {
  draggingId.value = null
}
function exportTodos() {
  const data = JSON.stringify(store.todos, null, 2) // 2 空格缩进，方便阅读
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `todos-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url) // 释放内存
}
</script>

<template>
  <div class="header">
    <h1>Yes I did it!</h1>
    <div class="header-actions">
      <button @click.stop="showHelp = !showHelp">📖 帮助</button>
      <button @click="toggle">{{ theme === 'dark' ? '☀️ 浅色' : '🌙 深色' }}</button>
    </div>
  </div>
  <Transition name="toast">
    <div v-if="toastMessage" class="toast">{{ toastMessage }}</div>
  </Transition>
  <!-- 帮助浮层 -->
  <div v-if="showHelp" class="help-panel" v-click-outside="() => (showHelp = false)">
    <h3>快捷键</h3>
    <ul>
      <li><kbd>Enter</kbd> 添加待办</li>
      <li><kbd>双击文字</kbd> 编辑</li>
      <li><kbd>Enter</kbd> 保存编辑</li>
      <li><kbd>Esc</kbd> 取消编辑</li>
    </ul>
    <p>点击浮层外面关闭</p>
  </div>

  <TodoForm @add="store.addTodo" />

  <div class="actions">
    <button @click="store.markAllDone">全部完成</button>
    <button @click="store.clearDone">清除已完成</button>
    <button @click="exportTodos">导出 JSON</button>
    <button @click="importTodos">导入 JSON</button>
    <button @click="store.sortByPriority">按优先级排序</button>
    <button @click="enableNotifications">开启到期提醒</button>
  </div>

  <input v-model="search" placeholder="搜索待办..." class="search" />

  <div v-if="store.total > 0" class="stats">
    <div class="progress-bar">
      <div class="progress-fill" :style="{ width: store.percent + '%' }"></div>
    </div>
    <p>{{ store.doneCount }} / {{ store.total }} 已完成（{{ store.percent }}%）</p>
  </div>

  <TodoFilters :current="filter" @change="filter = $event" />

  <TransitionGroup name="list" tag="ul" class="todo-list">
    <TodoItem
      v-for="todo in filteredTodos"
      :key="todo.id"
      :todo="todo"
      :is-dragging="draggingId === todo.id"
      @toggle="store.toggleDone"
      @remove="store.removeTodo"
      @edit="store.editTodo"
      @dragstart="onDragStart"
      @drop="onDrop"
      @dragend="onDragEnd"
      @toggle-tag="store.toggleTag"
      @add-subtask="store.addSubtask"
      @toggle-subtask="store.toggleSubtask"
      @remove-subtask="store.removeSubtask"
    />
  </TransitionGroup>

  <p v-if="store.total === 0">列表空空如也，加一个吧。</p>
  <p v-else-if="store.todos.every((t) => t.done)">全部完成，厉害！</p>
  <p v-else>还有 {{ store.total - store.doneCount }} 项没完成</p>
</template>

<style scoped>
h1 {
  color: #42b883;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
ul {
  list-style: none;
  padding: 0;
}
.actions {
  margin: 12px 0;
  display: flex;
  gap: 8px;
}
.search {
  margin: 12px 0;
  padding: 6px 10px;
  width: 100%;
  box-sizing: border-box;
  background: var(--card-bg);
  color: var(--text);
  border: 1px solid var(--border);
}
.stats {
  margin: 12px 0;
}
.stats p {
  margin: 4px 0 0;
  font-size: 0.9em;
  color: var(--muted);
}
.progress-bar {
  height: 8px;
  background: var(--border);
  border-radius: 4px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: #42b883;
  transition: width 0.3s ease;
}
.todo-list {
  position: relative;
}
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
.list-leave-active {
  position: absolute;
  width: 100%;
}
.tag-filters {
  display: flex;
  gap: 8px;
  margin: 12px 0;
  flex-wrap: wrap;
}
.tag-filters button.active {
  background: #42b883;
  color: white;
}
.list-move {
  transition: transform 0.3s ease;
}
.header-actions {
  display: flex;
  gap: 8px;
}
.help-panel {
  position: absolute;
  top: 60px;
  right: 20px;
  background: var(--card-bg);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 12px 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 10;
}
.help-panel h3 {
  margin: 0 0 8px;
}
.help-panel ul {
  margin: 0;
  padding-left: 20px;
}
.help-panel kbd {
  background: var(--border);
  padding: 1px 5px;
  border-radius: 3px;
  font-size: 0.85em;
}
.toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: #333;
  color: #fff;
  padding: 8px 16px;
  border-radius: 6px;
  z-index: 100;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.3s,
    transform 0.3s;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-10px);
}
</style>
