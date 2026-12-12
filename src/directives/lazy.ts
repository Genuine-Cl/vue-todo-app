import type { Directive } from 'vue'

// 懒初始化：只有真正用到时才创建，且环境不支持时返回 null
let observer: IntersectionObserver | null = null

function getObserver(): IntersectionObserver | null {
  if (typeof IntersectionObserver === 'undefined') return null
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const img = entry.target as HTMLImageElement
            const src = img.dataset.src
            if (src) {
              img.src = src
              delete img.dataset.src
            }
            observer!.unobserve(img)
          }
        })
      },
      { rootMargin: '100px' },
    )
  }
  return observer
}

export const vLazy: Directive<HTMLImageElement, string> = {
  mounted(el, binding) {
    const obs = getObserver()
    // 环境不支持 IntersectionObserver：直接加载，不懒了
    if (!obs) {
      el.src = binding.value
      return
    }
    el.dataset.src = binding.value
    obs.observe(el)
  },
  updated(el, binding) {
    const obs = getObserver()
    if (!obs) {
      el.src = binding.value
      return
    }
    if (binding.value !== binding.oldValue) {
      el.dataset.src = binding.value
      el.src = ''
      obs.observe(el)
    }
  },
  unmounted(el) {
    observer?.unobserve(el)
  },
}
