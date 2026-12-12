import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Todo } from '../types'

const STORAGE_KEY = 'vue-todos'


function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Todo[]
  } catch (e) {
    console.warn('读取本地数据失败', e)
  }
  const today = new Date()
  function offset(days: number) {
    const d = new Date(today)
    d.setDate(d.getDate() + days)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }
  return [
    { id: 1, text: '学 Vue 基础', done: true, dueDate: offset(-1) },
    { id: 2, text: '练 v-model', done: false, dueDate: offset(-1) },
    { id: 3, text: '写个小项目', done: false, dueDate: offset(2) },
  ]
}

export const useTodoStore = defineStore('todo', () => {
  const todos = ref<Todo[]>(loadTodos())
  let nextId = todos.value.reduce((max, t) => Math.max(max, t.id), 0) + 1

  watch(todos, (newTodos) => localStorage.setItem(STORAGE_KEY, JSON.stringify(newTodos)), {
    deep: true,
  })

  // getters
  const total = computed(() => todos.value.length)
  const doneCount = computed(() => todos.value.filter((t) => t.done).length)
  const percent = computed(() =>
    total.value === 0 ? 0 : Math.round((doneCount.value / total.value) * 100),
  )

  // actions
  function addTodo(text: string, dueDate?: string) {
    const t: Todo = { id: nextId++, text, done: false }
    if (dueDate) t.dueDate = dueDate
    todos.value.push(t)
  }

  function removeTodo(id: number) {
    todos.value = todos.value.filter((t) => t.id !== id)
  }

  function toggleDone(id: number) {
    const t = todos.value.find((t) => t.id === id)
    if (t) t.done = !t.done
  }

  function editTodo(id: number, text: string) {
    const t = todos.value.find((t) => t.id === id)
    if (t) t.text = text
  }

  function markAllDone() {
    todos.value.forEach((t) => (t.done = true))
  }

  function clearDone() {
    todos.value = todos.value.filter((t) => !t.done)
  }

  function reorder(fromId: number, toId: number) {
    if (fromId === toId) return
    const from = todos.value.findIndex((t) => t.id === fromId)
    const to = todos.value.findIndex((t) => t.id === toId)
    if (from === -1 || to === -1) return

    const [moved] = todos.value.splice(from, 1)
    if (!moved) return // ← 加这一行
    todos.value.splice(to, 0, moved)
  }

  return {
    todos,
    total,
    doneCount,
    percent,
    addTodo,
    removeTodo,
    toggleDone,
    editTodo,
    markAllDone,
    clearDone,
    reorder,
  }
})
