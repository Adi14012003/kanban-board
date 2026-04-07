import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import type { Task, Comment, Activity, Label, Status, Priority, TeamMember } from '../types'

export function useBoard() {
  const [userId, setUserId] = useState<string | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [labels, setLabels] = useState<Label[]>([])
  const [members, setMembers] = useState<TeamMember[]>([])
  const [taskMembers, setTaskMembers] = useState<Record<string, string[]>>({})
  const [taskLabels, setTaskLabels] = useState<Record<string, string[]>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // ── Auth: anonymous sign-in ──────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        setUserId(session.user.id)
      } else {
        const { data, error } = await supabase.auth.signInAnonymously()
        if (error) setError('Failed to create guest session.')
        else setUserId(data.user?.id ?? null)
      }
    }
    init()
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUserId(session?.user?.id ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  // ── Fetch tasks ──────────────────────────────────────────────────────────
  const fetchTasks = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('created_at', { ascending: true })
    if (error) { setError(error.message); setLoading(false); return }
    setTasks(data ?? [])
    setLoading(false)
  }, [userId])

  // ── Fetch labels ─────────────────────────────────────────────────────────
  const fetchLabels = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase.from('labels').select('*').order('name')
    setLabels(data ?? [])
  }, [userId])

  // ── Fetch team members ────────────────────────────────────────────────────
  const fetchMembers = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase.from('team_members').select('*').order('name')
    setMembers(data ?? [])
  }, [userId])

  // ── Fetch task-member associations ────────────────────────────────────────
  const fetchTaskMembers = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase.from('task_members').select('task_id, member_id')
    const map: Record<string, string[]> = {}
    for (const row of data ?? []) {
      if (!map[row.task_id]) map[row.task_id] = []
      map[row.task_id].push(row.member_id)
    }
    setTaskMembers(map)
  }, [userId])

  // ── Fetch task-label associations ────────────────────────────────────────
  const fetchTaskLabels = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase.from('task_labels').select('task_id, label_id')
    const map: Record<string, string[]> = {}
    for (const row of data ?? []) {
      if (!map[row.task_id]) map[row.task_id] = []
      map[row.task_id].push(row.label_id)
    }
    setTaskLabels(map)
  }, [userId])

  useEffect(() => {
    if (userId) { fetchTasks(); fetchLabels(); fetchTaskLabels(); fetchMembers(); fetchTaskMembers() }
  }, [userId, fetchTasks, fetchLabels, fetchTaskLabels, fetchMembers, fetchTaskMembers])

  // ── Create task ──────────────────────────────────────────────────────────
  const createTask = async (params: {
    title: string
    description?: string
    priority?: Priority
    due_date?: string
    labelIds?: string[]
    memberIds?: string[]
  }) => {
    if (!userId) return
    const { data, error } = await supabase.from('tasks').insert({
      title: params.title,
      description: params.description || null,
      status: 'todo',
      priority: params.priority ?? 'normal',
      due_date: params.due_date || null,
      user_id: userId,
    }).select().single()
    if (error) { setError(error.message); return }
    if (data && params.labelIds?.length) {
      await supabase.from('task_labels').insert(
        params.labelIds.map(lid => ({ task_id: data.id, label_id: lid }))
      )
      await fetchTaskLabels()
    }
    if (data && params.memberIds?.length) {
      await supabase.from('task_members').insert(
        params.memberIds.map(mid => ({ task_id: data.id, member_id: mid }))
      )
      await fetchTaskMembers()
    }
    await logActivity(data.id, 'created', undefined, 'todo')
    setTasks(prev => [...prev, data])
  }

  // ── Update task status ───────────────────────────────────────────────────
  const updateStatus = async (taskId: string, newStatus: Status) => {
    const oldTask = tasks.find(t => t.id === taskId)
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: newStatus } : t))
    const { error } = await supabase.from('tasks').update({ status: newStatus }).eq('id', taskId)
    if (error) {
      setError(error.message)
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, status: oldTask?.status ?? 'todo' } : t))
      return
    }
    await logActivity(taskId, 'status_change', oldTask?.status, newStatus)
  }

  // ── Update task ──────────────────────────────────────────────────────────
  const updateTask = async (taskId: string, updates: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'due_date'>>, labelIds?: string[], memberIds?: string[]) => {
    const { error } = await supabase.from('tasks').update(updates).eq('id', taskId)
    if (error) { setError(error.message); return }
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t))
    if (labelIds !== undefined) {
      await supabase.from('task_labels').delete().eq('task_id', taskId)
      if (labelIds.length) {
        await supabase.from('task_labels').insert(labelIds.map(lid => ({ task_id: taskId, label_id: lid })))
      }
      await fetchTaskLabels()
    }
    if (memberIds !== undefined) {
      await supabase.from('task_members').delete().eq('task_id', taskId)
      if (memberIds.length) {
        await supabase.from('task_members').insert(memberIds.map(mid => ({ task_id: taskId, member_id: mid })))
      }
      await fetchTaskMembers()
    }
    if (updates.priority) await logActivity(taskId, 'priority_change', undefined, updates.priority)
  }

  // ── Delete task ──────────────────────────────────────────────────────────
  const deleteTask = async (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId))
    await supabase.from('tasks').delete().eq('id', taskId)
  }

  // ── Comments ─────────────────────────────────────────────────────────────
  const fetchComments = async (taskId: string): Promise<Comment[]> => {
    const { data } = await supabase.from('comments').select('*').eq('task_id', taskId).order('created_at')
    return data ?? []
  }

  const addComment = async (taskId: string, content: string): Promise<Comment | null> => {
    if (!userId) return null
    const { data, error } = await supabase.from('comments').insert({
      task_id: taskId, user_id: userId, content
    }).select().single()
    if (error) { setError(error.message); return null }
    await logActivity(taskId, 'comment_added')
    return data
  }

  // ── Activity log ─────────────────────────────────────────────────────────
  const logActivity = async (taskId: string, action: string, fromValue?: string, toValue?: string) => {
    if (!userId) return
    await supabase.from('activity_log').insert({
      task_id: taskId, user_id: userId, action,
      from_value: fromValue ?? null, to_value: toValue ?? null,
    })
  }

  const fetchActivity = async (taskId: string): Promise<Activity[]> => {
    const { data } = await supabase.from('activity_log').select('*').eq('task_id', taskId).order('created_at', { ascending: false })
    return data ?? []
  }

  // ── Labels ───────────────────────────────────────────────────────────────
  const createLabel = async (name: string, color: string) => {
    if (!userId) return
    const { data, error } = await supabase.from('labels').insert({ name, color, user_id: userId }).select().single()
    if (error) { setError(error.message); return }
    setLabels(prev => [...prev, data])
    return data
  }

  const deleteLabel = async (labelId: string) => {
    await supabase.from('labels').delete().eq('id', labelId)
    setLabels(prev => prev.filter(l => l.id !== labelId))
  }

  // ── Stats ─────────────────────────────────────────────────────────────────
  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.status === 'done').length,
    in_progress: tasks.filter(t => t.status === 'in_progress').length,
    overdue: tasks.filter(t => {
      if (!t.due_date || t.status === 'done') return false
      return new Date(t.due_date) < new Date()
    }).length,
  }

  // ── Team Members ──────────────────────────────────────────────────────────
  const createMember = async (name: string, color: string) => {
    if (!userId) return
    const { data, error } = await supabase.from('team_members').insert({ name, color, user_id: userId }).select().single()
    if (error) { setError(error.message); return }
    setMembers(prev => [...prev, data])
    return data
  }

  const deleteMember = async (memberId: string) => {
    await supabase.from('team_members').delete().eq('id', memberId)
    setMembers(prev => prev.filter(m => m.id !== memberId))
  }

  return {
    userId, tasks, labels, taskLabels, members, taskMembers, loading, error, setError, stats,
    createTask, updateStatus, updateTask, deleteTask,
    fetchComments, addComment, fetchActivity, createLabel, deleteLabel,
    createMember, deleteMember,
    refetch: fetchTasks,
  }
}
