import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTodoStore } from './todo'

describe('todo store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it('初始有 3 条默认待办', () => {
    const store = useTodoStore()
    expect(store.total).toBe(3)
  })

  it('addTodo 添加一条待办', () => {
    const store = useTodoStore()
    const before = store.total
    store.addTodo('新待办', undefined, 'high', ['工作'])
    expect(store.total).toBe(before + 1)
    const added = store.todos[store.todos.length - 1]!
    expect(added.text).toBe('新待办')
    expect(added.priority).toBe('high')
    expect(added.tags).toEqual(['工作'])
    expect(added.subtasks).toEqual([])
  })

  it('toggleDone 切换完成状态，并更新 doneCount', () => {
    const store = useTodoStore()
    const todo = store.todos.find((t) => !t.done)!
    const beforeDone = store.doneCount
    store.toggleDone(todo.id)
    expect(todo.done).toBe(true)
    expect(store.doneCount).toBe(beforeDone + 1)
  })

  it('removeTodo 删除待办', () => {
    const store = useTodoStore()
    const id = store.todos[0]!.id
    const before = store.total
    store.removeTodo(id)
    expect(store.total).toBe(before - 1)
    expect(store.todos.find((t) => t.id === id)).toBeUndefined()
  })

  it('toggleTag 给没有该标签的待办添加标签', () => {
    const store = useTodoStore()
    const todo = store.todos.find((t) => !t.tags.includes('紧急'))!
    store.toggleTag(todo.id, '紧急')
    expect(todo.tags).toContain('紧急')
  })

  it('toggleTag 给已有该标签的待办移除标签', () => {
    const store = useTodoStore()
    const todo = store.todos.find((t) => t.tags.includes('紧急'))!
    store.toggleTag(todo.id, '紧急')
    expect(todo.tags).not.toContain('紧急')
  })

  it('addSubtask 添加子任务，全部完成时父任务自动完成', () => {
    const store = useTodoStore()
    const todo = store.todos.find((t) => !t.done)!
    todo.subtasks = []

    store.addSubtask(todo.id, '子任务A')
    expect(todo.subtasks).toHaveLength(1)

    const sub = todo.subtasks[0]!
    expect(sub.done).toBe(false)
    expect(todo.done).toBe(false)

    store.toggleSubtask(todo.id, sub.id)
    expect(sub.done).toBe(true)
    expect(todo.done).toBe(true)
  })

  it('removeSubtask 删除子任务', () => {
    const store = useTodoStore()
    const todo = store.todos.find((t) => t.subtasks.length > 0)!
    const subId = todo.subtasks[0]!.id
    const before = todo.subtasks.length
    store.removeSubtask(todo.id, subId)
    expect(todo.subtasks.length).toBe(before - 1)
    expect(todo.subtasks.find((s) => s.id === subId)).toBeUndefined()
  })

  it('sortByPriority 按高→中→低排序', () => {
    const store = useTodoStore()
    store.sortByPriority()
    const ranks = store.todos.map((t) => {
      if (t.priority === 'high') return 0
      if (t.priority === 'medium') return 1
      return 2
    })
    for (let i = 1; i < ranks.length; i++) {
      expect(ranks[i]!).toBeGreaterThanOrEqual(ranks[i - 1]!)
    }
  })

  it('数据持久化到 localStorage', async () => {
    const store = useTodoStore()
    store.addTodo('持久化测试')
    await new Promise((r) => setTimeout(r, 0))
    const raw = localStorage.getItem('vue-todos')
    expect(raw).toBeTruthy()
    const parsed = JSON.parse(raw!) as { text: string }[]
    expect(parsed.some((t) => t.text === '持久化测试')).toBe(true)
  })
})
