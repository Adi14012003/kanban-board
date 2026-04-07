import { useState } from 'react'
import { Search, Tag, Plus, X, LayoutGrid, CheckCircle2, AlertTriangle, Activity } from 'lucide-react'
import type { Label, Priority, BoardStats, TeamMember } from '../types'
import { PRIORITY_CONFIG } from '../types'
import { TeamPanel } from './TeamPanel'
import { Avatar } from './Avatar'

const LABEL_COLORS = ['#6366f1','#ec4899','#f59e0b','#10b981','#3b82f6','#ef4444','#8b5cf6','#06b6d4']

interface Props {
  stats: BoardStats
  labels: Label[]
  members: TeamMember[]
  search: string
  filterPriority: Priority | null
  filterLabel: string | null
  filterMember: string | null
  onSearch: (v: string) => void
  onFilterPriority: (p: Priority | null) => void
  onFilterLabel: (id: string | null) => void
  onFilterMember: (id: string | null) => void
  onCreateLabel: (name: string, color: string) => void
  onDeleteLabel: (id: string) => void
  onCreateMember: (name: string, color: string) => void
  onDeleteMember: (id: string) => void
}

export function BoardHeader({
  stats, labels, members, search, filterPriority, filterLabel, filterMember,
  onSearch, onFilterPriority, onFilterLabel, onFilterMember,
  onCreateLabel, onDeleteLabel, onCreateMember, onDeleteMember,
}: Props) {
  const [showLabelMgr, setShowLabelMgr] = useState(false)
  const [newLabelName, setNewLabelName] = useState('')
  const [newLabelColor, setNewLabelColor] = useState(LABEL_COLORS[0])

  const handleCreateLabel = () => {
    if (!newLabelName.trim()) return
    onCreateLabel(newLabelName.trim(), newLabelColor)
    setNewLabelName('')
    setNewLabelColor(LABEL_COLORS[0])
  }

  return (
    <div className="flex-shrink-0 px-6 py-4 border-b border-white/5 bg-surface-1/50">
      {/* Top row: logo + stats */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center shadow-glow">
            <LayoutGrid size={14} className="text-white" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-white">Board</h1>
            <p className="text-[11px] text-slate-600">Guest workspace</p>
          </div>
        </div>

        {/* Stats pills */}
        <div className="flex items-center gap-2">
          <StatPill icon={<LayoutGrid size={11} />} value={stats.total} label="Total" color="text-slate-400" />
          <StatPill icon={<CheckCircle2 size={11} />} value={stats.completed} label="Done" color="text-emerald-400" />
          <StatPill icon={<Activity size={11} />} value={stats.in_progress} label="Active" color="text-blue-400" />
          {stats.overdue > 0 && (
            <StatPill icon={<AlertTriangle size={11} />} value={stats.overdue} label="Overdue" color="text-red-400" pulse />
          )}
        </div>
      </div>

      {/* Bottom row: search + filters */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Search */}
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
          <input
            value={search}
            onChange={e => onSearch(e.target.value)}
            placeholder="Search tasks..."
            className="w-full bg-surface-4 border border-white/8 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white
              placeholder:text-slate-600 focus:outline-none focus:border-brand-500/60 transition-all"
          />
          {search && (
            <button onClick={() => onSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-600 hover:text-white">
              <X size={12} />
            </button>
          )}
        </div>

        {/* Priority filter */}
        <div className="flex gap-1">
          {(Object.keys(PRIORITY_CONFIG) as Priority[]).map(p => (
            <button
              key={p}
              onClick={() => onFilterPriority(filterPriority === p ? null : p)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                filterPriority === p
                  ? `${PRIORITY_CONFIG[p].color} bg-white/10 ring-1 ring-current`
                  : 'text-slate-600 hover:text-slate-300 bg-white/5 hover:bg-white/8'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${PRIORITY_CONFIG[p].dot}`} />
              {PRIORITY_CONFIG[p].label}
            </button>
          ))}
        </div>

        {/* Label filter */}
        {labels.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            {labels.map(label => (
              <button
                key={label.id}
                onClick={() => onFilterLabel(filterLabel === label.id ? null : label.id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  filterLabel === label.id ? 'ring-1' : 'opacity-50 hover:opacity-80'
                }`}
                style={{ background: label.color + '22', color: label.color }}
              >
                <Tag size={9} />
                {label.name}
              </button>
            ))}
          </div>
        )}

        {/* Member filter */}
        {members.length > 0 && (
          <div className="flex gap-1 flex-wrap">
            {members.map(member => (
              <button
                key={member.id}
                onClick={() => onFilterMember(filterMember === member.id ? null : member.id)}
                className={`flex items-center gap-1.5 px-2 py-1 rounded-xl text-xs font-medium transition-all border ${
                  filterMember === member.id
                    ? 'border-white/20 bg-white/10 text-white'
                    : 'border-white/5 bg-white/5 text-slate-500 hover:text-slate-300 opacity-60 hover:opacity-100'
                }`}
              >
                <Avatar name={member.name} color={member.color} size="sm" />
                {member.name}
              </button>
            ))}
          </div>
        )}

        {/* Team panel */}
        <TeamPanel
          members={members}
          onAdd={onCreateMember}
          onDelete={onDeleteMember}
        />

        {/* Manage labels */}
        <div className="relative">
          <button
            onClick={() => setShowLabelMgr(!showLabelMgr)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs text-slate-600 hover:text-slate-300 bg-white/5 hover:bg-white/8 transition-all"
          >
            <Tag size={11} />
            Labels
          </button>

          {showLabelMgr && (
            <div className="absolute right-0 top-full mt-1 w-64 bg-surface-3 border border-white/10 rounded-xl shadow-2xl z-20 p-3 animate-scale-in">
              <p className="text-xs font-semibold text-slate-400 mb-2">Manage Labels</p>
              <div className="space-y-1.5 mb-3 max-h-40 overflow-y-auto">
                {labels.map(label => (
                  <div key={label.id} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: label.color }} />
                    <span className="flex-1 text-xs text-slate-300">{label.name}</span>
                    <button onClick={() => onDeleteLabel(label.id)} className="text-slate-700 hover:text-red-400 transition-colors">
                      <X size={11} />
                    </button>
                  </div>
                ))}
                {labels.length === 0 && <p className="text-xs text-slate-700">No labels yet</p>}
              </div>
              <div className="space-y-2">
                <input
                  value={newLabelName}
                  onChange={e => setNewLabelName(e.target.value)}
                  placeholder="Label name..."
                  className="w-full bg-surface-4 border border-white/8 rounded-lg px-3 py-1.5 text-xs text-white placeholder:text-slate-600 focus:outline-none"
                  onKeyDown={e => { if (e.key === 'Enter') handleCreateLabel() }}
                />
                <div className="flex gap-1.5 flex-wrap">
                  {LABEL_COLORS.map(c => (
                    <button
                      key={c}
                      onClick={() => setNewLabelColor(c)}
                      className={`w-5 h-5 rounded-full transition-all ${newLabelColor === c ? 'ring-2 ring-offset-1 ring-offset-surface-3 ring-white scale-110' : 'hover:scale-110'}`}
                      style={{ background: c }}
                    />
                  ))}
                </div>
                <button
                  onClick={handleCreateLabel}
                  disabled={!newLabelName.trim()}
                  className="w-full flex items-center justify-center gap-1 py-1.5 bg-brand-600 hover:bg-brand-500
                    disabled:opacity-40 text-white text-xs font-medium rounded-lg transition-all"
                >
                  <Plus size={11} />
                  Add Label
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatPill({ icon, value, label, color, pulse }: { icon: React.ReactNode; value: number; label: string; color: string; pulse?: boolean }) {
  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white/5 text-xs ${color} ${pulse ? 'animate-pulse' : ''}`}>
      {icon}
      <span className="font-semibold">{value}</span>
      <span className="text-slate-600 hidden sm:inline">{label}</span>
    </div>
  )
}
