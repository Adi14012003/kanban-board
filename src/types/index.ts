export type Status = 'todo' | 'in_progress' | 'in_review' | 'done'
export type Priority = 'low' | 'normal' | 'high'

export interface Task {
  id: string
  title: string
  description?: string | null
  status: Status
  priority: Priority
  due_date?: string | null
  user_id: string
  created_at: string
  labels?: string[]
  comments?: Comment[]
  activity?: Activity[]
}

export interface Comment {
  id: string
  task_id: string
  user_id: string
  content: string
  created_at: string
}

export interface Activity {
  id: string
  task_id: string
  user_id: string
  action: string
  from_value?: string | null
  to_value?: string | null
  created_at: string
}

export interface Label {
  id: string
  user_id: string
  name: string
  color: string
  created_at: string
}

export interface TaskLabel {
  task_id: string
  label_id: string
  label?: Label
}

export interface BoardStats {
  total: number
  completed: number
  overdue: number
  in_progress: number
}

export type ColumnId = Status

export interface Column {
  id: ColumnId
  title: string
  color: string
  accent: string
}

export const COLUMNS: Column[] = [
  { id: 'todo', title: 'To Do', color: 'text-slate-400', accent: 'bg-slate-500' },
  { id: 'in_progress', title: 'In Progress', color: 'text-blue-400', accent: 'bg-blue-500' },
  { id: 'in_review', title: 'In Review', color: 'text-amber-400', accent: 'bg-amber-500' },
  { id: 'done', title: 'Done', color: 'text-emerald-400', accent: 'bg-emerald-500' },
]

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; dot: string }> = {
  low: { label: 'Low', color: 'text-slate-400', dot: 'bg-slate-500' },
  normal: { label: 'Normal', color: 'text-blue-400', dot: 'bg-blue-500' },
  high: { label: 'High', color: 'text-red-400', dot: 'bg-red-500' },
}

export const STATUS_LABELS: Record<Status, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  in_review: 'In Review',
  done: 'Done',
}

// Supabase Database type
export interface Database {
  public: {
    Tables: {
      tasks: {
        Row: {
          id: string
          title: string
          description: string | null
          status: Status
          priority: Priority
          due_date: string | null
          user_id: string
          created_at: string
        }
        Insert: Omit<Task, 'id' | 'created_at'>
        Update: Partial<Omit<Task, 'id' | 'user_id' | 'created_at'>>
      }
      comments: {
        Row: Comment
        Insert: Omit<Comment, 'id' | 'created_at'>
        Update: Partial<Pick<Comment, 'content'>>
      }
      activity_log: {
        Row: Activity
        Insert: Omit<Activity, 'id' | 'created_at'>
        Update: never
      }
      labels: {
        Row: Label
        Insert: Omit<Label, 'id' | 'created_at'>
        Update: Partial<Pick<Label, 'name' | 'color'>>
      }
      task_labels: {
        Row: TaskLabel
        Insert: TaskLabel
        Update: never
      }
    }
  }
}

export interface TeamMember {
  id: string
  user_id: string
  name: string
  color: string
  created_at: string
}
