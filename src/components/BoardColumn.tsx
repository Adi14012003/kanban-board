import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { Plus } from 'lucide-react'
import type { Task, Column, Label, TeamMember } from '../types'
import { TaskCard } from './TaskCard'

interface Props {
  column: Column
  tasks: Task[]
  taskLabels: Record<string, string[]>
  taskMembers: Record<string, string[]>
  labels: Label[]
  members: TeamMember[]
  onAddTask: () => void
  onTaskClick: (task: Task) => void
}

const COLUMN_ICONS: Record<string, string> = {
  todo: '○',
  in_progress: '◑',
  in_review: '◕',
  done: '●',
}

export function BoardColumn({ column, tasks, taskLabels, taskMembers, labels, members, onAddTask, onTaskClick }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  return (
    <div className="flex flex-col w-72 flex-shrink-0">
      {/* Column header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <span className={`text-sm ${column.color}`}>{COLUMN_ICONS[column.id]}</span>
          <h3 className={`text-sm font-semibold ${column.color}`}>{column.title}</h3>
          <span className="text-xs font-medium text-slate-600 bg-white/5 rounded-full px-2 py-0.5 min-w-[20px] text-center">
            {tasks.length}
          </span>
        </div>
        <button
          onClick={onAddTask}
          className="p-1 rounded-lg text-slate-600 hover:text-slate-300 hover:bg-white/5 transition-all"
          title="Add task"
        >
          <Plus size={14} />
        </button>
      </div>

      {/* Accent line */}
      <div className={`h-0.5 rounded-full mb-3 ${column.accent} opacity-40`} />

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={`flex-1 flex flex-col gap-2 min-h-[120px] rounded-xl p-2 transition-colors duration-150 ${
          isOver ? 'bg-white/[0.03] ring-1 ring-brand-500/30' : ''
        }`}
      >
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              labelIds={taskLabels[task.id] ?? []}
              labels={labels}
              memberIds={taskMembers[task.id] ?? []}
              members={members}
              onClick={() => onTaskClick(task)}
            />
          ))}
        </SortableContext>

        {tasks.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center py-8 text-slate-700 text-xs gap-2">
            <span className="text-2xl opacity-40">{COLUMN_ICONS[column.id]}</span>
            <span>No tasks yet</span>
          </div>
        )}
      </div>
    </div>
  )
}
