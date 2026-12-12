import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'

import type { Todo, Priority, Tag } from '../types'
const STORAGE_KEY = 'vue-todos'

function loadTodos(): Todo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as (Todo & { priority?: Priority })[]
      // 旧数据没有 priority，统一补成 medium
      return parsed.map((t) => ({
        ...t,
        priority: t.priority ?? 'medium',
        tags: t.tags ?? [],
        subtasks: t.subtasks ?? [],
      }))
    }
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
    {
      id: 1,
      text: '学 Vue 基础',
      done: true,
      dueDate: offset(-1),
      priority: 'medium',
      tags: ['学习'],
      subtasks: [
        { id: 101, text: '看官方文档', done: true },
        { id: 102, text: '写 demo', done: true },
      ],
    },
    {
      id: 2,
      text: '练 v-model',
      done: false,
      dueDate: offset(-1),
      priority: 'high',
      tags: ['学习', '紧急'],
      subtasks: [
        { id: 103, text: '输入框绑定', done: false },
        { id: 104, text: '多选框绑定', done: false },
      ],
    },
    {
      id: 3,
      text: '写个小项目',
      done: false,
      dueDate: offset(2),
      priority: 'low',
      tags: ['工作'],
      subtasks: [],
    },
  ]
}

const priorityRank: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

export const useTodoStore = defineStore('todo', () => {
  const todos = ref<Todo[]>(loadTodos())
  const notifiedIds = ref<Set<number>>(new Set())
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
  function checkOverdue() {
    if (typeof Notification === 'undefined') return
    if (Notification.permission !== 'granted') return

    const today = new Date()
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

    todos.value.forEach((t) => {
      if (t.done) return
      if (!t.dueDate) return
      if (t.dueDate > todayStr) return // 还没到期
      if (notifiedIds.value.has(t.id)) return // 已经通知过

      new Notification('待办到期提醒', {
        body: `「${t.text}」已到期，还没完成`,
        tag: `todo-${t.id}`, // 同 tag 的通知会替换，不会堆叠
      })
      notifiedIds.value.add(t.id)
    })
  }
  // actions
  function addTodo(
    text: string,
    dueDate?: string,
    priority: Priority = 'medium',
    tags: Tag[] = [],
  ) {
    const t: Todo = { id: nextId++, text, done: false, priority, tags, subtasks: [] }
    if (dueDate) t.dueDate = dueDate
    todos.value.push(t)
  }

  function removeTodo(id: number) {
    todos.value = todos.value.filter((t) => t.id !== id)
  }
  function addSubtask(todoId: number, text: string) {
    const t = todos.value.find((t) => t.id === todoId)
    if (!t || !text.trim()) return
    const maxId = t.subtasks.reduce((max, s) => Math.max(max, s.id), 0)
    t.subtasks.push({ id: maxId + 1, text: text.trim(), done: false })
  }

  function toggleSubtask(todoId: number, subId: number) {
    const t = todos.value.find((t) => t.id === todoId)
    if (!t) return
    const s = t.subtasks.find((s) => s.id === subId)
    if (!s) return
    s.done = !s.done
    // 全部子任务完成 → 父任务自动完成；有未完成 → 父任务取消完成
    t.done = t.subtasks.length > 0 && t.subtasks.every((s) => s.done)
  }

  function removeSubtask(todoId: number, subId: number) {
    const t = todos.value.find((t) => t.id === todoId)
    if (!t) return
    t.subtasks = t.subtasks.filter((s) => s.id !== subId)
    t.done = t.subtasks.length > 0 && t.subtasks.every((s) => s.done)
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
    if (!moved) return
    todos.value.splice(to, 0, moved)
  }
  function toggleTag(id: number, tag: Tag) {
    const t = todos.value.find((t) => t.id === id)
    if (!t) return
    if (t.tags.includes(tag)) {
      t.tags = t.tags.filter((x) => x !== tag)
    } else {
      t.tags = [...t.tags, tag]
    }
  }

  function sortByPriority() {
    todos.value.sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority])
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
    sortByPriority,
    toggleTag,
    addSubtask,
    toggleSubtask,
    removeSubtask,
    checkOverdue,
  }
})
