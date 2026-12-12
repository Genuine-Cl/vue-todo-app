<script setup lang="ts">
import { ref, computed, nextTick, inject } from 'vue'
import type { Todo } from '../types'

const props = defineProps<{ todo: Todo; isDragging?: boolean }>()
const imgUrl = computed(() => `https://picsum.photos/seed/${props.todo.id}/80/80`)

const emit = defineEmits<{
  (e: 'toggle', id: number): void
  (e: 'remove', id: number): void
  (e: 'edit', id: number, text: string): void
  (e: 'dragstart', id: number): void
  (e: 'drop', id: number): void
  (e: 'dragend'): void
}>()
const showToast = inject<(msg: string) => void>('showToast')
const editing = ref(false)
const draft = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

// 今天的日期字符串，格式和 dueDate 一致，方便直接比较
function todayStr() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

// 是否过期：有截止日期 + 没完成 + 截止日期早于今天
const isOverdue = computed(() => {
  if (!props.todo.dueDate || props.todo.done) return false
  return props.todo.dueDate < todayStr()
})

async function startEdit() {
  editing.value = true
  draft.value = props.todo.text
  await nextTick()
  inputRef.value?.focus()
}

function saveEdit() {
  if (!editing.value) return
  const text = draft.value.trim()
  if (text) emit('edit', props.todo.id, text)
  editing.value = false
}

function cancelEdit() {
  editing.value = false
}
function handleRemove() {
  showToast?.(`已删除：${props.todo.text}`)
  emit('remove', props.todo.id)
}

</script>

<template>
  <li
    draggable="true"
    :class="{ dragging: isDragging }"
    @dragstart="emit('dragstart', todo.id)"
    @dragover.prevent
    @drop.prevent="emit('drop', todo.id)"
    @dragend="emit('dragend')"
  >
    <img v-lazy="imgUrl" :alt="todo.text" class="thumb" width="40" height="40" />
    <input type="checkbox" :checked="todo.done" @change="emit('toggle', todo.id)" />

    <template v-if="editing">
      <input
        ref="inputRef"
        v-model="draft"
        @keyup.enter="saveEdit"
        @keyup.esc="cancelEdit"
        @blur="saveEdit"
      />
    </template>

    <template v-else>
      <span :class="{ done: todo.done, overdue: isOverdue }" @dblclick="startEdit">
        {{ todo.text }}
      </span>
      <span v-if="todo.dueDate" class="due" :class="{ overdue: isOverdue }">
        📅 {{ todo.dueDate }}
        <template v-if="isOverdue">（已过期）</template>
      </span>
    </template>

    <button @click="handleRemove">删除</button>
  </li>
</template>

<style scoped>
li {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 6px 0;
}
span {
  cursor: pointer;
  user-select: none;
}
.done {
  text-decoration: line-through;
  color: var(--muted);
}
.overdue {
  color: #e53935;
  font-weight: bold;
}
.due {
  font-size: 0.85em;
  color: var(--muted);
}
input[type='text'] {
  flex: 1;
}
.thumb {
  border-radius: 4px;
  object-fit: cover;
  background: var(--border); /* 加载前的占位色 */
  flex-shrink: 0;
}
</style>
