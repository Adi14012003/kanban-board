import { useState, useEffect, useRef } from 'react'
import { X, Send, Clock, MessageSquare, Edit2, Users } from 'lucide-react'
import { formatDistanceToNow, format } from 'date-fns'
import type { Task, Comment, Activity, Label, TeamMember } from '../types'
import { PRIORITY_CONFIG, STATUS_LABELS } from '../types'
import { Avatar } from './Avatar'

interface Props {
  task: Task
  labels: Label[]
  members: TeamMember[]
  taskLabelIds: string[]
  taskMemberIds: string[]
  onClose: () => void
  onEdit: () => void
  fetchComments: (taskId: string) => Promise<Comment[]>
  addComment: (taskId: string, content: string) => Promise<Comment | null>
  fetchActivity: (taskId: string) => Promise<Activity[]>
}

const ACTION_LABELS: Record<string, string> = {
  created: 'Task created',
  status_change: 'Status changed',
  priority_change: 'Priority changed',
  comment_added: 'Comment added',
}

export function TaskDetail({ task, labels, members, taskLabelIds, taskMemberIds, onClose, onEdit, fetchComments, addComment, fetchActivity }: Props) {
  const [comments, setComments] = useState<Comment[]>([])
  const [activity, setActivity] = useState<Activity[]>([])
  const [newComment, setNewComment] = useState('')
  const [tab, setTab] = useState<'comments' | 'activity'>('comments')
  const [sending, setSending] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const load = async () => {
      const [c, a] = await Promise.all([fetchComments(task.id), fetchActivity(task.id)])
      setComments(c)
      setActivity(a)
    }
    load()
  }, [task.id])

  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [onClose])

  const handleSendComment = async () => {
    if (!newComment.trim() || sending) return
    setSending(true)
    const c = await addComment(task.id, newComment.trim())
    if (c) setComments(prev => [...prev, c])
    setNewComment('')
    setSending(false)
  }

  const taskLabels = labels.filter(l => taskLabelIds.includes(l.id))
  const taskMembers = members.filter(m => taskMemberIds.includes(m.id))
  const p = PRIORITY_CONFIG[task.priority]

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-sm h-full max-h-[calc(100vh-2rem)] bg-surface-2 border border-white/10
          rounded-2xl shadow-2xl animate-slide-up flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start gap-2 p-5 pb-4 border-b border-white/5">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${p.dot}`} />
              <span className={`text-xs font-medium ${p.color}`}>{p.label}</span>
              <span className="text-xs text-slate-600">·</span>
              <span className="text-xs text-slate-500">{STATUS_LABELS[task.status]}</span>
            </div>
            <h2 className="text-sm font-semibold text-white leading-snug">{task.title}</h2>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button onClick={onEdit} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all">
              <Edit2 size={14} />
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/5 transition-all">
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {task.description && (
            <p className="text-sm text-slate-400 leading-relaxed">{task.description}</p>
          )}

          <div className="grid grid-cols-2 gap-3 text-xs">
            {task.due_date && (
              <div>
                <span className="text-slate-600 block mb-0.5">Due date</span>
                <span className="text-slate-300">{format(new Date(task.due_date), 'MMM d, yyyy')}</span>
              </div>
            )}
            <div>
              <span className="text-slate-600 block mb-0.5">Created</span>
              <span className="text-slate-300">{formatDistanceToNow(new Date(task.created_at), { addSuffix: true })}</span>
            </div>
          </div>

          {taskMembers.length > 0 && (
            <div>
              <span className="text-slate-600 text-xs flex items-center gap-1 mb-1.5">
                <Users size={10} /> Assignees
              </span>
              <div className="flex flex-wrap gap-1.5">
                {taskMembers.map(m => (
                  <div key={m.id} className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs"
                    style={{ background: m.color + '18', color: m.color }}>
                    <Avatar name={m.name} color={m.color} size="sm" />
                    {m.name}
                  </div>
                ))}
              </div>
            </div>
          )}

          {taskLabels.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {taskLabels.map(label => (
                <span
                  key={label.id}
                  className="px-2 py-0.5 rounded-md text-xs font-medium"
                  style={{ background: label.color + '22', color: label.color }}
                >
                  {label.name}
                </span>
              ))}
            </div>
          )}

          {/* Tabs */}
          <div className="flex gap-1 bg-surface-4 rounded-xl p-1">
            {(['comments', 'activity'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  tab === t ? 'bg-surface-1 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {t === 'comments' ? <MessageSquare size={11} /> : <Clock size={11} />}
                {t.charAt(0).toUpperCase() + t.slice(1)}
                {t === 'comments' && comments.length > 0 && (
                  <span className="text-brand-400">({comments.length})</span>
                )}
              </button>
            ))}
          </div>

          {tab === 'comments' && (
            <div className="space-y-3">
              {comments.length === 0 && (
                <p className="text-center text-xs text-slate-700 py-4">No comments yet</p>
              )}
              {comments.map(c => (
                <div key={c.id} className="bg-surface-4 rounded-xl p-3">
                  <p className="text-sm text-slate-300 leading-relaxed">{c.content}</p>
                  <p className="text-[11px] text-slate-600 mt-1.5">
                    {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                  </p>
                </div>
              ))}
            </div>
          )}

          {tab === 'activity' && (
            <div className="space-y-2">
              {activity.length === 0 && (
                <p className="text-center text-xs text-slate-700 py-4">No activity yet</p>
              )}
              {activity.map(a => (
                <div key={a.id} className="flex items-start gap-2.5">
                  <div className="w-1 h-1 rounded-full bg-slate-700 mt-2 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400">
                      {ACTION_LABELS[a.action] ?? a.action}
                      {a.from_value && a.to_value && (
                        <span className="text-slate-600">
                          {' '}· <span className="text-slate-500">{a.from_value}</span> → <span className="text-slate-300">{a.to_value}</span>
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-slate-700 mt-0.5">
                      {formatDistanceToNow(new Date(a.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Comment input */}
        <div className="p-4 border-t border-white/5">
          <div className="flex gap-2 items-end">
            <textarea
              ref={inputRef}
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              rows={2}
              className="flex-1 bg-surface-4 border border-white/8 rounded-xl px-3 py-2 text-xs text-white
                placeholder:text-slate-600 focus:outline-none focus:border-brand-500/60 resize-none transition-all"
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendComment() }
              }}
            />
            <button
              onClick={handleSendComment}
              disabled={!newComment.trim() || sending}
              className="p-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-40 disabled:cursor-not-allowed
                text-white transition-all flex-shrink-0"
            >
              <Send size={13} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
