import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TodoItem from './TodoItem.vue'
import type { Todo } from '../types'
import { vLazy } from '../directives/lazy'
function makeTodo(overrides: Partial<Todo> = {}): Todo {
  return {
    id: 1,
    text: '测试待办',
    done: false,
    priority: 'medium',
    tags: [],
    subtasks: [],
    ...overrides,
  }
}
const mountOptions = {
  global: {
    directives: { lazy: vLazy },
    provide: {
      showToast: () => {},
    },
  },
}
describe('TodoItem', () => {
  it('渲染待办文字', () => {
    const wrapper = mount(TodoItem, {
      props: { todo: makeTodo({ text: '买牛奶' }) },
      ...mountOptions,
    })
    expect(wrapper.text()).toContain('买牛奶')
  })

  it('勾选复选框时 emit toggle 事件', async () => {
    const wrapper = mount(TodoItem, {
      props: { todo: makeTodo({ id: 42 }) },
      ...mountOptions,
    })
    await wrapper.find('input[type="checkbox"]').trigger('change')
    expect(wrapper.emitted('toggle')).toBeTruthy()
    expect(wrapper.emitted('toggle')![0]).toEqual([42])
  })

  it('点删除按钮时 emit remove 事件', async () => {
    const wrapper = mount(TodoItem, {
      props: { todo: makeTodo({ id: 7 }) },
      ...mountOptions,
    })
    const deleteBtn = wrapper.findAll('button').find((b) => b.text() === '删除')
    await deleteBtn!.trigger('click')
    expect(wrapper.emitted('remove')![0]).toEqual([7])
  })

  it('已完成的待办文字带 done 类', () => {
    const wrapper = mount(TodoItem, {
      props: { todo: makeTodo({ done: true }) },
      ...mountOptions,
    })
    expect(wrapper.find('span.done').exists()).toBe(true)
  })

  it('过期未完成的待办带 overdue 类', () => {
    const wrapper = mount(TodoItem, {
      props: { todo: makeTodo({ dueDate: '2020-01-01', done: false }) },
      ...mountOptions,
    })
    expect(wrapper.find('.overdue').exists()).toBe(true)
  })

  it('显示子任务进度', () => {
    const wrapper = mount(TodoItem, {
      props: {
        todo: makeTodo({
          subtasks: [
            { id: 1, text: '子任务1', done: true },
            { id: 2, text: '子任务2', done: false },
          ],
        }),
      },
      ...mountOptions,
    })
    expect(wrapper.text()).toContain('1 / 2')
  })
})
