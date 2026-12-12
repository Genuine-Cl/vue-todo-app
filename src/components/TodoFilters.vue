<script setup lang="ts">
type Filter = 'all' | 'active' | 'done'

defineProps<{ current: Filter }>()

const emit = defineEmits<{
  (e: 'change', filter: Filter): void
}>()

const options: { value: Filter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'active', label: '未完成' },
  { value: 'done', label: '已完成' },
]
</script>

<template>
  <div class="filters">
    <button
      v-for="opt in options"
      :key="opt.value"
      :class="{ active: current === opt.value }"
      @click="emit('change', opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>

<style scoped>
.filters {
  margin: 12px 0;
  display: flex;
  gap: 8px;
}
.filters button.active {
  background: #42b883;
  color: white;
}
</style>
