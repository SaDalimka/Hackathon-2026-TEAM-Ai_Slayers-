'use client'
import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import Sidebar from '../../components/layout/Sidebar'

interface Task { id: string; title: string; date: string; volunteers_needed: number;
  volunteers_filled: number; difficulty: string; category: string;
  description: string; city: string; skills_hard: string[] }
interface Match { volunteer: { name: string; hard_skills: string[];
  email: string; similarity: number }; score: number; explanation: string }
type Application = {
  id: string
  status: string
  created_at: string
  volunteer: {
    id: string
    name: string
    email: string
    hard_skills: string[]
    soft_skills: string[]
  } | null
}

function CuratorDashboardInner() {
  const searchParams = useSearchParams()
  const refreshKey = searchParams.get('refreshed') ?? ''
  const [tasks, setTasks] = useState<Task[]>([])
  const [matches, setMatches] = useState<Record<string, Match[]>>({})
  const [applications, setApplications] = useState<Record<string, Application[]>>({})
  const [loadingApps, setLoadingApps] = useState<string | null>(null)
  const [loadingMatch, setLoadingMatch] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [cronResult, setCronResult] = useState<string | null>(null)

  async function loadTasks() {
    setLoading(true)
    fetch('/api/tasks')
      .then(r => r.json())
      .then((data: unknown) => setTasks(Array.isArray(data) ? data : []))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    void loadTasks()
  }, [refreshKey])

  async function findVolunteers(taskId: string) {
    setLoadingMatch(taskId)
    const res = await fetch('/api/matching', { method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ taskId }) })
    const data = await res.json()
    setMatches(m => ({ ...m, [taskId]: data }))
    setLoadingMatch(null)
  }

  async function loadApplications(taskId: string) {
    setLoadingApps(taskId)
    try {
      const res = await fetch(`/api/applications?taskId=${taskId}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error ?? `Ошибка заявок (${res.status})`)
      setApplications(a => ({ ...a, [taskId]: Array.isArray(data) ? data : [] }))
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Не удалось загрузить заявки')
    } finally {
      setLoadingApps(null)
    }
  }

  async function deleteTask(taskId: string) {
    const ok = confirm('Удалить задачу? Это действие нельзя отменить.')
    if (!ok) return
    try {
      const res = await fetch(`/api/tasks?id=${taskId}`, { method: 'DELETE' })
      const data = await res.json().catch(() => null) as { error?: string } | null
      if (!res.ok) throw new Error(data?.error ?? `Ошибка удаления (${res.status})`)
      setTasks(t => t.filter(x => x.id !== taskId))
      setApplications(a => {
        const { [taskId]: _, ...rest } = a
        return rest
      })
      setMatches(m => {
        const { [taskId]: _, ...rest } = m
        return rest
      })
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Не удалось удалить задачу')
    }
  }

  async function runCron() {
    const res = await fetch('/api/cron')
    const data = await res.json()
    setCronResult(`Отправлено уведомлений: ${data.sent}`)
    setTimeout(() => setCronResult(null), 5000)
  }

  const diffColor = (d: string) =>
    d === 'easy' ? '#059669' : d === 'medium' ? '#D97706' : '#DC2626'

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar role="curator" />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">📊 Дашборд организатора</h1>
            <p className="page-subtitle">Управление задачами и подбор волонтёров через AI</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={runCron} className="btn-secondary">
              ⚡ Запустить AI-менеджера
            </button>
            <Link href="/curator/create" className="btn-primary">
              + Создать задачу
            </Link>
          </div>
        </div>
        {cronResult && (
          <div className="notification-banner" style={{ marginBottom: 20 }}>
            <span>⚡ {cronResult}</span>
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)',
          gap: 16, marginBottom: 28 }}>
          {[
            ['📋', tasks.length, 'Активных задач'],
            ['👥', tasks.reduce((s, t) => s + (t.volunteers_filled ?? 0), 0), 'Волонтёров набрано'],
            ['🎯', tasks.filter(t => (t.volunteers_filled ?? 0) >= (t.volunteers_needed ?? 1)).length, 'Задач закрыто'],
          ].map(([icon, num, label]) => (
            <div key={String(label)} className="stat-card">
              <div style={{ fontSize: 24, marginBottom: 4 }}>{icon}</div>
              <div className="stat-number">{num}</div>
              <div className="stat-label">{label}</div>
            </div>
          ))}
        </div>
        <div className="section-title">🗂️ Активные задачи</div>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
            <div className="spinner" />
          </div>
        ) : tasks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#9CA3AF' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📋</div>
            <div style={{ fontSize: 16, fontWeight: 600 }}>Задач пока нет</div>
            <Link href="/curator/create" className="btn-primary"
              style={{ marginTop: 16, display: 'inline-flex' }}>
              + Создать первую задачу
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {tasks.map(task => (
              <div key={task.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between',
                  alignItems: 'flex-start', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8,
                      marginBottom: 6 }}>
                      <span className="badge badge-violet">{task.category}</span>
                      <span style={{ fontSize: 12, fontWeight: 600,
                        color: diffColor(task.difficulty) }}>
                        ● {task.difficulty}
                      </span>
                    </div>
                    <h3 style={{ fontWeight: 700, fontSize: 16,
                      color: '#111827', marginBottom: 4 }}>{task.title}</h3>
                    <p style={{ fontSize: 13, color: '#6B7280',
                      marginBottom: 8 }}>{task.description}</p>
                    <div style={{ display: 'flex', gap: 16, fontSize: 13,
                      color: '#71717A', marginBottom: 8 }}>
                      <span>📍 {task.city}</span>
                      <span>👥 {task.volunteers_filled ?? 0}/{task.volunteers_needed}</span>
                      <span>📅 {task.date?.split('T')[0]}</span>
                    </div>
                    <div style={{ width: '100%', maxWidth: 200 }}>
                      <div className="match-score-bar">
                        <div className="match-score-fill" style={{
                          width: `${Math.round(((task.volunteers_filled ?? 0) / (task.volunteers_needed ?? 1)) * 100)}%`
                        }} />
                      </div>
                    </div>
                    {task.skills_hard?.length > 0 && (
                      <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {task.skills_hard.map(s => <span key={s} className="tag">{s}</span>)}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <button onClick={() => findVolunteers(task.id)}
                      disabled={loadingMatch === task.id}
                      className="btn-secondary" style={{ whiteSpace: 'nowrap' }}>
                      {loadingMatch === task.id ? '🔍 Ищу...' : '🎯 Подобрать волонтёров'}
                    </button>
                    <button
                      onClick={() => void loadApplications(task.id)}
                      disabled={loadingApps === task.id}
                      className="btn-secondary"
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {loadingApps === task.id ? '👥 Загружаю...' : '👥 Заявки'}
                    </button>
                    <button
                      onClick={() => void deleteTask(task.id)}
                      className="btn-secondary"
                      style={{ whiteSpace: 'nowrap', borderColor: '#FECACA', color: '#B91C1C' }}
                    >
                      🗑️ Удалить
                    </button>
                  </div>
                </div>
                {applications[task.id] && (
                  <div style={{ marginTop: 16, borderTop: '1px solid #E4E4E7', paddingTop: 16 }}>
                    <div className="section-title" style={{ fontSize: 14 }}>
                      👥 Заявки
                      <span style={{ fontSize: 11, color: '#71717A', fontWeight: 400 }}>
                        {` (${applications[task.id].length})`}
                      </span>
                    </div>
                    {applications[task.id].length === 0 ? (
                      <div style={{ fontSize: 12, color: '#71717A' }}>Пока нет заявок.</div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {applications[task.id].map((a) => (
                          <div key={a.id} className="trust-ui-box">
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                              <div style={{ fontWeight: 700, fontSize: 14 }}>
                                {a.volunteer?.name ?? 'Волонтёр'}
                                {a.volunteer?.email && (
                                  <span style={{ fontSize: 12, color: '#71717A', marginLeft: 8 }}>
                                    {a.volunteer.email}
                                  </span>
                                )}
                              </div>
                              <span className="badge" style={{ background: '#F4F4F5', color: '#374151' }}>
                                {a.status}
                              </span>
                            </div>
                            {a.volunteer?.hard_skills?.length ? (
                              <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                                {a.volunteer.hard_skills.slice(0, 10).map(s => (
                                  <span key={s} className="tag">{s}</span>
                                ))}
                              </div>
                            ) : null}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {matches[task.id] && (
                  <div style={{ marginTop: 16, borderTop: '1px solid #E4E4E7',
                    paddingTop: 16 }}>
                    <div className="section-title" style={{ fontSize: 14 }}>
                      🤖 AI-рекомендации
                      <span style={{ fontSize: 11, color: '#71717A',
                        fontWeight: 400 }}>Explainable AI · Cosine Similarity</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      {matches[task.id].map((m, i) => (
                        <div key={i} className="trust-ui-box">
                          <div style={{ display: 'flex', justifyContent: 'space-between',
                            alignItems: 'center', marginBottom: 6 }}>
                            <div style={{ fontWeight: 700, fontSize: 14 }}>
                              {m.volunteer.name}
                              <span style={{ fontSize: 12, color: '#71717A',
                                marginLeft: 8 }}>{m.volunteer.email}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <div style={{ width: 60 }}>
                                <div className="match-score-bar">
                                  <div className="match-score-fill"
                                    style={{ width: `${m.score}%` }} />
                                </div>
                              </div>
                              <span style={{ fontWeight: 800, color: '#7C3AED',
                                fontSize: 15 }}>{m.score}%</span>
                            </div>
                          </div>
                          <div style={{ fontSize: 12, color: '#4C1D95',
                            whiteSpace: 'pre-line' }}>{m.explanation}</div>
                          <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                            {m.volunteer.hard_skills?.map(s =>
                              <span key={s} className="tag">{s}</span>)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default function CuratorDashboard() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex' }}>
        <Sidebar role="curator" />
        <main className="main-content" style={{ display: 'flex', justifyContent: 'center',
          alignItems: 'center', minHeight: 280 }}>
          <div className="spinner" />
        </main>
      </div>
    }>
      <CuratorDashboardInner />
    </Suspense>
  )
}
