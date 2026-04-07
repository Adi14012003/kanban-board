import { useState, useMemo } from 'react'
import {
  DndContext, DragOverlay,
  PointerSensor, useSensor, useSensors, closestCorners,
} from '@dnd-kit/core'
import type { DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core'
import { AlertCircle, RefreshCw } from 'lucide-react'
import { useBoard } from './hooks/useBoard'
import { BoardColumn } from './components/BoardColumn'
import { TaskCard } from './components/TaskCard'
import { TaskModal } from './components/TaskModal'
import { TaskDetail } from './components/TaskDetail'
import { BoardHeader } from './components/BoardHeader'
import type { Task, Status, Priority } from './types'
import { COLUMNS } from './types'

export default function App() {
  const board = useBoard()

  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [createModal, setCreateModal] = useState<{ open: boolean; defaultStatus?: Status }>({ open: false })
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [detailTask, setDetailTask] = useState<Task | null>(null)
  const [search, setSearch] = useState('')
  const [filterPriority, setFilterPriority] = useState<Priority | null>(null)
  const [filterLabel, setFilterLabel] = useState<string | null>(null)
  const [filterMember, setFilterMember] = useState<string | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const filteredTasks = useMemo(() => {
    return board.tasks.filter(t => {
      if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false
      if (filterPriority && t.priority !== filterPriority) return false
      if (filterLabel && !(board.taskLabels[t.id] ?? []).includes(filterLabel)) return false
      if (filterMember && !(board.taskMembers[t.id] ?? []).includes(filterMember)) return false
      return true
    })
  }, [board.tasks, search, filterPriority, filterLabel, filterMember, board.taskLabels, board.taskMembers])

  const tasksByColumn = useMemo(() => {
    const map: Record<Status, Task[]> = { todo: [], in_progress: [], in_review: [], done: [] }
    for (const t of filteredTasks) map[t.status].push(t)
    return map
  }, [filteredTasks])

  const handleDragStart = (e: DragStartEvent) => {
    setActiveTask(e.active.data.current?.task ?? null)
  }

  const handleDragOver = (e: DragOverEvent) => {
    const { active, over } = e
    if (!over || active.id === over.id) return
    const task = board.tasks.find(t => t.id === active.id)
    if (!task) return
    const overColumn = COLUMNS.find(c => c.id === over.id)
    if (overColumn && task.status !== overColumn.id) {
      board.updateStatus(task.id, overColumn.id); return
    }
    const overTask = board.tasks.find(t => t.id === over.id)
    if (overTask && overTask.status !== task.status) {
      board.updateStatus(task.id, overTask.status)
    }
  }

  const handleDragEnd = (_e: DragEndEvent) => setActiveTask(null)

  if (!board.userId && board.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-0">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500">Setting up your workspace…</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-surface-0">
      <BoardHeader
        stats={board.stats}
        labels={board.labels}
        members={board.members}
        search={search}
        filterPriority={filterPriority}
        filterLabel={filterLabel}
        filterMember={filterMember}
        onSearch={setSearch}
        onFilterPriority={setFilterPriority}
        onFilterLabel={setFilterLabel}
        onFilterMember={setFilterMember}
        onCreateLabel={(name, color) => board.createLabel(name, color)}
        onDeleteLabel={id => board.deleteLabel(id)}
        onCreateMember={(name, color) => board.createMember(name, color)}
        onDeleteMember={id => board.deleteMember(id)}
      />

      {board.error && (
        <div className="mx-6 mt-3 flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-2.5 text-sm text-red-400">
          <AlertCircle size={14} />
          {board.error}
          <button onClick={() => board.setError(null)} className="ml-auto text-red-600 hover:text-red-400">✕</button>
        </div>
      )}

      <div className="flex-1 overflow-x-auto">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-5 p-6 min-h-[calc(100vh-120px)]">
            {COLUMNS.map(col => (
              <BoardColumn
                key={col.id}
                column={col}
                tasks={tasksByColumn[col.id]}
                taskLabels={board.taskLabels}
                taskMembers={board.taskMembers}
                labels={board.labels}
                members={board.members}
                onAddTask={() => setCreateModal({ open: true, defaultStatus: col.id })}
                onTaskClick={task => setDetailTask(task)}
              />
            ))}
          </div>

          <DragOverlay dropAnimation={{ duration: 150, easing: 'ease' }}>
            {activeTask && (
              <div className="rotate-2 scale-105 opacity-90">
                <TaskCard
                  task={activeTask}
                  labelIds={board.taskLabels[activeTask.id] ?? []}
                  labels={board.labels}
                  memberIds={board.taskMembers[activeTask.id] ?? []}
                  members={board.members}
                  onClick={() => {}}
                />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      {board.loading && (
        <div className="fixed bottom-4 right-4 flex items-center gap-2 bg-surface-3 border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-400 shadow-lg animate-fade-in">
          <RefreshCw size={11} className="animate-spin" />
          Syncing…
        </div>
      )}

      {createModal.open && (
        <TaskModal
          labels={board.labels}
          members={board.members}
          onSave={data => board.createTask(data)}
          onClose={() => setCreateModal({ open: false })}
        />
      )}

      {editTask && (
        <TaskModal
          task={editTask}
          labels={board.labels}
          members={board.members}
          taskLabelIds={board.taskLabels[editTask.id] ?? []}
          taskMemberIds={board.taskMembers[editTask.id] ?? []}
          onSave={data => board.updateTask(editTask.id, data, data.labelIds, data.memberIds)}
          onDelete={() => board.deleteTask(editTask.id)}
          onClose={() => setEditTask(null)}
        />
      )}

      {detailTask && (
        <TaskDetail
          task={board.tasks.find(t => t.id === detailTask.id) ?? detailTask}
          labels={board.labels}
          members={board.members}
          taskLabelIds={board.taskLabels[detailTask.id] ?? []}
          taskMemberIds={board.taskMembers[detailTask.id] ?? []}
          onClose={() => setDetailTask(null)}
          onEdit={() => { setEditTask(detailTask); setDetailTask(null) }}
          fetchComments={board.fetchComments}
          addComment={board.addComment}
          fetchActivity={board.fetchActivity}
        />
      )}
    </div>
  )
}
