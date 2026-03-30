'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Sidebar from '../../components/layout/Sidebar'

interface Task { id: string; title: string; description: string; city: string;
  date: string; volunteers_needed: number; volunteers_filled: number;
  difficulty: string; category: string; skills_hard: string[];
  reward: string | null; location_type: string }

export default function VolunteerPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/tasks').then(r => r.json()).then(setTasks).finally(() => setLoading(false))
  }, [])

  const diffColor = (d: string) =>
    d === 'easy' ? '#059669' : d === 'medium' ? '#D97706' : '#DC2626'

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar role="volunteer" />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">🗂️ Доступные задачи</h1>
            <p className="page-subtitle">Задачи организаторов · AI-консультант по каждой задаче</p>
          </div>
        </div>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
            <div className="spinner" />
          </div>
        ) : tasks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 0', color: '#9CA3AF' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
            <div>Задач пока нет. Организаторы скоро добавят!</div>
          </div>
        ) : (
          <div className="grid-cards">
            {tasks.map(task => (
              <Link key={task.id} href={`/volunteer/task/${task.id}`}
                style={{ textDecoration: 'none' }}>
                <div className="card card-clickable" style={{ height: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between',
                    alignItems: 'flex-start', marginBottom: 8 }}>
                    <span className="badge badge-emerald">{task.category}</span>
                    <span style={{ fontSize: 12, fontWeight: 600,
                      color: diffColor(task.difficulty) }}>● {task.difficulty}</span>
                  </div>
                  <h3 style={{ fontWeight: 700, fontSize: 15, color: '#111827',
                    marginBottom: 6 }}>{task.title}</h3>
                  <p style={{ fontSize: 13, color: '#6B7280', marginBottom: 10,
                    display: '-webkit-box', WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {task.description}
                  </p>
                  <div style={{ display: 'flex', gap: 12, fontSize: 12,
                    color: '#71717A', marginBottom: 10 }}>
                    <span>📍 {task.city}</span>
                    <span>👥 {task.volunteers_filled ?? 0}/{task.volunteers_needed}</span>
                  </div>
                  {task.reward && (
                    <div style={{ fontSize: 12, color: '#7C3AED', marginBottom: 8 }}>
                      🎁 {task.reward}
                    </div>
                  )}
                  {task.skills_hard?.slice(0, 3).map(s => (
                    <span key={s} className="tag" style={{ marginRight: 4 }}>{s}</span>
                  ))}
                  <div style={{ marginTop: 12, display: 'flex',
                    alignItems: 'center', gap: 6, fontSize: 12, color: '#7C3AED' }}>
                    <span>💬 Спросить AI-консультанта</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
