import type { Directive } from 'vue'

// 用 WeakMap 存每个元素对应的 handler，避免往 DOM 上挂任意属性
const handlers = new WeakMap<HTMLElement, (e: MouseEvent) => void>()

export const vClickOutside: Directive<HTMLElement, () => void> = {
  mounted(el, binding) {
    const handler = (e: MouseEvent) => {
      if (!el.contains(e.target as Node)) {
        binding.value()
      }
    }
    handlers.set(el, handler)
    document.addEventListener('click', handler)
  },
  unmounted(el) {
    const handler = handlers.get(el)
    if (handler) {
      document.removeEventListener('click', handler)
      handlers.delete(el)
    }
  },
}
