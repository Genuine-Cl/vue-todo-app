import type { Directive } from 'vue'

// 全局只创建一个 IntersectionObserver，所有 v-lazy 元素共用
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target as HTMLImageElement
        const src = img.dataset.src
        if (src) {
          img.src = src
          delete img.dataset.src
        }
        observer.unobserve(img) // 加载完就不必再观察了
      }
    })
  },
  { rootMargin: '100px' }, // 提前 100px 开始加载，滚动更顺滑
)

export const vLazy: Directive<HTMLImageElement, string> = {
  mounted(el, binding) {
    // 先不设 src，把真实地址存到 data-src
    el.dataset.src = binding.value
    observer.observe(el)
  },
  updated(el, binding) {
    // 指令值变了（换了图片地址），重新观察
    if (binding.value !== binding.oldValue) {
      el.dataset.src = binding.value
      el.src = ''
      observer.observe(el)
    }
  },
  unmounted(el) {
    observer.unobserve(el)
  },
}
