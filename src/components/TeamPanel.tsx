import { useState } from 'react'
import { Users, Plus, X } from 'lucide-react'
import type { TeamMember } from '../types'
import { Avatar } from './Avatar'

const MEMBER_COLORS = [
  '#6366f1', '#ec4899', '#f59e0b', '#10b981',
  '#3b82f6', '#ef4444', '#8b5cf6', '#06b6d4',
  '#f97316', '#84cc16',
]

interface Props {
  members: TeamMember[]
  onAdd: (name: string, color: string) => void
  onDelete: (id: string) => void
}

export function TeamPanel({ members, onAdd, onDelete }: Props) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [color, setColor] = useState(MEMBER_COLORS[0])

  const handleAdd = () => {
    if (!name.trim()) return
    onAdd(name.trim(), color)
    setName('')
    setColor(MEMBER_COLORS[Math.floor(Math.random() * MEMBER_COLORS.length)])
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs text-slate-500 hover:text-slate-300 bg-white/5 hover:bg-white/8 transition-all"
      >
        <Users size={11} />
        Team
        {members.length > 0 && (
          <span className="text-brand-400">({members.length})</span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-64 bg-surface-3 border border-white/10 rounded-xl shadow-2xl z-20 p-3 animate-scale-in">
          <p className="text-xs font-semibold text-slate-400 mb-2">Team Members</p>

          {/* Member list */}
          <div className="space-y-1.5 mb-3 max-h-40 overflow-y-auto">
            {members.length === 0 && (
              <p className="text-xs text-slate-700">No members yet</p>
            )}
            {members.map(m => (
              <div key={m.id} className="flex items-center gap-2">
                <Avatar name={m.name} color={m.color} size="sm" />
                <span className="flex-1 text-xs text-slate-300">{m.name}</span>
                <button
                  onClick={() => onDelete(m.id)}
                  className="text-slate-700 hover:text-red-400 transition-colors"
                >
                  <X size={11} />
                </button>
              </div>
            ))}
          </div>

          {/* Add member */}
          <div className="space-y-2">
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Member name..."
              className="w-full bg-surface-4 border border-white/8 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-600 focus:outline-none"
              onKeyDown={e => { if (e.key === 'Enter') handleAdd() }}
            />
            <div className="flex gap-1.5 flex-wrap">
              {MEMBER_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-5 h-5 rounded-full transition-all ${color === c ? 'ring-2 ring-offset-1 ring-offset-surface-3 ring-white scale-110' : 'hover:scale-110'}`}
                  style={{ background: c }}
                />
              ))}
            </div>
            <button
              onClick={handleAdd}
              disabled={!name.trim()}
              className="w-full flex items-center justify-center gap-1 py-1.5 bg-brand-600 hover:bg-brand-500
                disabled:opacity-40 text-white text-xs font-medium rounded-lg transition-all"
            >
              <Plus size={11} />
              Add Member
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
