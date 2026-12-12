export type Priority = 'low' | 'medium' | 'high'

export const ALL_TAGS = ['工作', '学习', '生活', '紧急'] as const
export type Tag = (typeof ALL_TAGS)[number]

export interface SubTask {
  id: number
  text: string
  done: boolean
}

export interface Todo {
  id: number
  text: string
  done: boolean
  dueDate?: string
  priority: Priority
  tags: Tag[]
  subtasks: SubTask[]
}
