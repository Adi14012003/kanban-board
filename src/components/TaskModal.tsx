import { useState, useEffect } from 'react'
import { X, Tag, Plus, Trash2, Users } from 'lucide-react'
import type { Task, Label, Priority, TeamMember } from '../types'
import { PRIORITY_CONFIG } from '../types'
import { Avatar } from './Avatar'

interface Props {
  task?: Task | null
  labels: Label[]
  members: TeamMember[]
  taskLabelIds?: string[]
  taskMemberIds?: string[]
  onSave: (data: {
    title: string; description?: string; priority: Priority; due_date?: string; labelIds: string[]; memberIds: string[]
  }) => void
  onDelete?: () => void
  onClose: () => void
  defaultStatus?: string
}

export function TaskModal({ task, labels, members, taskLabelIds = [], taskMemberIds = [], onSave, onDelete, onClose }: Props) {
  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'normal')
  const [dueDate, setDueDate] = useState(task?.due_date ?? '')
  const [selectedLabels, setSelectedLabels] = useState<string[]>(taskLabelIds)
  const [selectedMembers, setSelectedMembers] = useState<string[]>(taskMemberIds)
  const [showLabelPicker, setShowLabelPicker] = useState(false)
  const [showMemberPicker, setShowMemberPicker] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [onClose])

  const handleSave = () => {
    if (!title.trim()) { setError('Title is required'); return }
    onSave({ title: title.trim(), description: description.trim() || undefined, priority, due_date: dueDate || undefined, labelIds: selectedLabels, memberIds: selectedMembers })
    onClose()
  }

  const toggleLabel = (id: string) => {
    setSelectedLabels(prev => prev.includes(id) ? prev.filter(l => l !== id) : [...prev, id])
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-md bg-surface-2 border border-white/10 rounded-2xl shadow-2xl animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 pb-4 border-b border-white/5">
          <h2 className="text-base font-semibold text-white">{task ? 'Edit Task' : 'New Task'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all">
            <X size={16} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Title */}
          <div>
            <input
              autoFocus
              value={title}
              onChange={e => { setTitle(e.target.value); setError('') }}
              placeholder="Task title..."
              className="w-full bg-surface-4 border border-white/8 rounded-xl px-4 py-2.5 text-sm text-white
                placeholder:text-slate-600 focus:outline-none focus:border-brand-500/60 focus:bg-surface-5 transition-all"
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) handleSave() }}
            />
            {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
          </div>

          {/* Description */}
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Add a description..."
            rows={3}
            className="w-full bg-surface-4 border border-white/8 rounded-xl px-4 py-2.5 text-sm text-white
              placeholder:text-slate-600 focus:outline-none focus:border-brand-500/60 resize-none transition-all"
          />

          {/* Priority + Due Date row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1.5 block">Priority</label>
              <div className="flex gap-1.5">
                {(Object.keys(PRIORITY_CONFIG) as Priority[]).map(p => (
                  <button
                    key={p}
                    onClick={() => setPriority(p)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      priority === p
                        ? `${PRIORITY_CONFIG[p].color} bg-white/10 ring-1 ring-current`
                        : 'text-slate-600 hover:text-slate-400 bg-white/5 hover:bg-white/8'
                    }`}
                  >
                    {PRIORITY_CONFIG[p].label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500 mb-1.5 block">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full bg-surface-4 border border-white/8 rounded-xl px-3 py-1.5 text-xs text-slate-300
                  focus:outline-none focus:border-brand-500/60 transition-all [color-scheme:dark]"
              />
            </div>
          </div>

          {/* Members */}
          {members.length > 0 && (
            <div>
              <button
                onClick={() => setShowMemberPicker(!showMemberPicker)}
                className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-300 transition-colors"
              >
                <Users size={12} />
                Assignees
                {selectedMembers.length > 0 && (
                  <div className="flex -space-x-1 ml-1">
                    {members.filter(m => selectedMembers.includes(m.id)).map(m => (
                      <Avatar key={m.id} name={m.name} color={m.color} size="sm" />
                    ))}
                  </div>
                )}
              </button>
              {showMemberPicker && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {members.map(member => (
                    <button
                      key={member.id}
                      onClick={() => setSelectedMembers(prev =>
                        prev.includes(member.id) ? prev.filter(id => id !== member.id) : [...prev, member.id]
                      )}
                      className={`flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium transition-all border ${
                        selectedMembers.includes(member.id)
                          ? 'border-white/20 bg-white/10 text-white'
                          : 'border-white/5 bg-white/5 text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      <Avatar name={member.name} color={member.color} size="sm" />
                      {member.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Labels */}
          {labels.length > 0 && (
            <div>
              <button
                onClick={() => setShowLabelPicker(!showLabelPicker)}
                className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-300 transition-colors"
              >
                <Tag size={12} />
                Labels
                {selectedLabels.length > 0 && (
                  <span className="text-brand-400">({selectedLabels.length})</span>
                )}
              </button>
              {showLabelPicker && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {labels.map(label => (
                    <button
                      key={label.id}
                      onClick={() => toggleLabel(label.id)}
                      className={`flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-all ${
                        selectedLabels.includes(label.id) ? 'ring-1' : 'opacity-50 hover:opacity-80'
                      }`}
                      style={{
                        background: label.color + '22',
                        color: label.color,
                      }}
                    >
                      {selectedLabels.includes(label.id) && <Plus size={9} className="rotate-45" />}
                      {label.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-5 pt-0">
          {task && onDelete ? (
            <button
              onClick={() => { onDelete(); onClose() }}
              className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-400 transition-colors"
            >
              <Trash2 size={13} />
              Delete
            </button>
          ) : <div />}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-5 py-2 text-sm font-medium text-white bg-brand-600 hover:bg-brand-500 rounded-xl transition-all shadow-glow"
            >
              {task ? 'Save' : 'Create'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
