<script setup lang="ts">
import { ref, computed, nextTick, inject } from 'vue'
import type { Todo, Tag } from '../types'

const props = defineProps<{ todo: Todo; isDragging?: boolean }>()

const emit = defineEmits<{
  (e: 'toggle', id: number): void
  (e: 'remove', id: number): void
  (e: 'edit', id: number, text: string): void
  (e: 'dragstart', id: number): void
  (e: 'drop', id: number): void
  (e: 'dragend'): void
  (e: 'toggleTag', id: number, tag: Tag): void
  (e: 'addSubtask', todoId: number, text: string): void
  (e: 'toggleSubtask', todoId: number, subId: number): void
  (e: 'removeSubtask', todoId: number, subId: number): void
}>()

const showToast = inject<(msg: string) => void>('showToast')

const editing = ref(false)
const draft = ref('')
const inputRef = ref<HTMLInputElement | null>(null)
const newSubtaskText = ref('')

// 统一兜底：subtasks 永远是数组
const subtasks = computed(() => props.todo.subtasks ?? [])

const priorityLabel = computed(() => {
  const map = { high: '高优先级', medium: '中优先级', low: '低优先级' }
  return map[props.todo.priority]
})

// 用本地图，避免 picsum 被墙
const imgUrl = computed(() => `/claude_deepseek.png`)

function todayStr() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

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

function submitSubtask() {
  const t = newSubtaskText.value.trim()
  if (!t) return
  emit('addSubtask', props.todo.id, t)
  newSubtaskText.value = ''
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
    <!-- 主行：图片、勾选、文字、优先级、日期、标签、删除 -->
    <div class="main-row">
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
        <span class="priority-dot" :class="todo.priority" :title="priorityLabel"></span>
        <span v-if="todo.dueDate" class="due" :class="{ overdue: isOverdue }">
          📅 {{ todo.dueDate }}
          <template v-if="isOverdue">（已过期）</template>
        </span>
        <span class="tags">
          <span
            v-for="tag in todo.tags"
            :key="tag"
            class="tag"
            @click="emit('toggleTag', todo.id, tag)"
            title="点击移除"
          >
            {{ tag }}
          </span>
        </span>
      </template>

      <button @click="handleRemove">删除</button>
    </div>

    <!-- 子任务区域 -->
    <div class="subtasks">
      <div class="subtask-progress" v-if="subtasks.length > 0">
        {{ subtasks.filter((s) => s.done).length }} / {{ subtasks.length }}
      </div>
      <div v-for="s in subtasks" :key="s.id" class="subtask-row">
        <input type="checkbox" :checked="s.done" @change="emit('toggleSubtask', todo.id, s.id)" />
        <span :class="{ done: s.done }">{{ s.text }}</span>
        <button class="subtask-del" @click="emit('removeSubtask', todo.id, s.id)">×</button>
      </div>
      <div class="subtask-add">
        <input v-model="newSubtaskText" placeholder="添加子任务..." @keyup.enter="submitSubtask" />
      </div>
    </div>
  </li>
</template>

<style scoped>
li {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin: 6px 0;
  padding: 6px 0;
  border-bottom: 1px solid var(--border);
}
.main-row {
  display: flex;
  align-items: center;
  gap: 8px;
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
.thumb {
  border-radius: 4px;
  object-fit: cover;
  background: var(--border);
  flex-shrink: 0;
}
.priority-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}
.priority-dot.high {
  background: #e53935;
}
.priority-dot.medium {
  background: #fdd835;
}
.priority-dot.low {
  background: #9e9e9e;
}
.tags {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.tag {
  background: var(--border);
  color: var(--text);
  font-size: 0.75em;
  padding: 1px 6px;
  border-radius: 10px;
  cursor: pointer;
  user-select: none;
}
.tag:hover {
  background: #e53935;
  color: white;
}
.subtasks {
  padding-left: 48px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.subtask-progress {
  font-size: 0.8em;
  color: var(--muted);
}
.subtask-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.9em;
}
.subtask-row span.done {
  text-decoration: line-through;
  color: var(--muted);
}
.subtask-del {
  background: none;
  border: none;
  color: #e53935;
  cursor: pointer;
  font-size: 1em;
  padding: 0 4px;
}
.subtask-add input {
  width: 100%;
  font-size: 0.85em;
  padding: 2px 6px;
  background: var(--card-bg);
  color: var(--text);
  border: 1px solid var(--border);
  border-radius: 4px;
  box-sizing: border-box;
}
</style>
