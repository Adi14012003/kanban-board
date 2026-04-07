import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { format, isPast, isToday, isTomorrow } from 'date-fns'
import { AlertCircle, Calendar, Tag, GripVertical } from 'lucide-react'
import type { Task, Label, TeamMember } from '../types'
import { PRIORITY_CONFIG } from '../types'
import { Avatar } from './Avatar'

interface Props {
  task: Task
  labelIds: string[]
  labels: Label[]
  memberIds: string[]
  members: TeamMember[]
  onClick: () => void
}

export function TaskCard({ task, labelIds, labels, memberIds, members, onClick }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { task },
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  const taskLabels = labels.filter(l => labelIds.includes(l.id))
  const taskMembers = members.filter(m => memberIds.includes(m.id))
  const p = PRIORITY_CONFIG[task.priority]

  const dueDateInfo = (() => {
    if (!task.due_date || task.status === 'done') return null
    const d = new Date(task.due_date)
    if (isPast(d) && !isToday(d)) return { label: 'Overdue', cls: 'text-red-400 bg-red-500/10' }
    if (isToday(d)) return { label: 'Due today', cls: 'text-amber-400 bg-amber-500/10' }
    if (isTomorrow(d)) return { label: 'Due tomorrow', cls: 'text-amber-400 bg-amber-500/10' }
    return { label: format(d, 'MMM d'), cls: 'text-slate-400 bg-white/5' }
  })()

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onClick}
      className="group relative bg-surface-3 border border-white/5 rounded-xl p-3.5 cursor-pointer
        hover:border-white/10 hover:bg-surface-4 hover:shadow-card-hover transition-all duration-150
        animate-scale-in select-none"
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        onClick={e => e.stopPropagation()}
        className="absolute right-2 top-2 opacity-0 group-hover:opacity-40 hover:!opacity-80
          cursor-grab active:cursor-grabbing p-1 rounded transition-opacity"
      >
        <GripVertical size={14} className="text-slate-400" />
      </div>

      {/* Priority dot + title */}
      <div className="flex items-start gap-2 pr-5">
        <span className={`mt-1.5 flex-shrink-0 w-1.5 h-1.5 rounded-full ${p.dot}`} />
        <p className="text-sm font-medium text-white/90 leading-snug line-clamp-2">{task.title}</p>
      </div>

      {/* Description preview */}
      {task.description && (
        <p className="text-xs text-slate-500 mt-1.5 ml-3.5 line-clamp-1">{task.description}</p>
      )}

      {/* Labels */}
      {taskLabels.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2.5 ml-3.5">
          {taskLabels.map(label => (
            <span
              key={label.id}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-medium"
              style={{ background: label.color + '22', color: label.color }}
            >
              <Tag size={8} />
              {label.name}
            </span>
          ))}
        </div>
      )}

      {/* Footer: due date */}
      {(dueDateInfo) && (
        <div className="flex items-center gap-3 mt-2.5 ml-3.5">
          {dueDateInfo && (
            <span className={`inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded-md ${dueDateInfo.cls}`}>
              {dueDateInfo.label === 'Overdue' ? <AlertCircle size={10} /> : <Calendar size={10} />}
              {dueDateInfo.label}
            </span>
          )}
        </div>
      )}

      {/* Bottom metadata row */}
      <div className="flex items-center justify-between mt-2.5 ml-3.5">
        <span className={`text-[11px] font-medium ${p.color}`}>{p.label}</span>
        {taskMembers.length > 0 && (
          <div className="flex -space-x-1">
            {taskMembers.slice(0, 3).map(m => (
              <Avatar key={m.id} name={m.name} color={m.color} size="sm" />
            ))}
            {taskMembers.length > 3 && (
              <div className="w-6 h-6 rounded-full bg-surface-5 border border-surface-2 flex items-center justify-center text-[9px] text-slate-400 font-medium">
                +{taskMembers.length - 3}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
