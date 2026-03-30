'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Sidebar from '../../../../components/layout/Sidebar'
import ConsultantChat from '../../../../components/volunteer/ConsultantChat'
import VerifyPhoto from '../../../../components/curator/VerifyPhoto'

interface Task { id: string; title: string; description: string; city: string;
  address: string; date: string; duration_hours: number; volunteers_needed: number;
  volunteers_filled: number; difficulty: string; category: string;
  skills_hard: string[]; skills_soft: string[]; reward: string | null;
  location_type: string }

export default function TaskPage() {
  const { id } = useParams<{ id: string }>()
  const [task, setTask] = useState<Task | null>(null)
  const [showVerify, setShowVerify] = useState(false)

  useEffect(() => {
    fetch(`/api/tasks?id=${id}`).then(r => r.json()).then(setTask)
  }, [id])

  if (!task) return (
    <div style={{ display: 'flex' }}>
      <Sidebar role="volunteer" />
      <main className="main-content">
        <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
          <div className="spinner" />
        </div>
      </main>
    </div>
  )

  const diffColor = (d: string) =>
    d === 'easy' ? '#059669' : d === 'medium' ? '#D97706' : '#DC2626'

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar role="volunteer" />
      <main className="main-content">
        <div style={{ maxWidth: 720 }}>
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between',
              alignItems: 'flex-start', gap: 16, marginBottom: 12 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8,
                  marginBottom: 8 }}>
                  <span className="badge badge-emerald">{task.category}</span>
                  <span style={{ fontSize: 12, fontWeight: 600,
                    color: diffColor(task.difficulty) }}>● {task.difficulty}</span>
                </div>
                <h1 style={{ fontSize: 22, fontWeight: 800, color: '#111827',
                  marginBottom: 6 }}>{task.title}</h1>
                <p style={{ fontSize: 14, color: '#374151',
                  lineHeight: 1.6 }}>{task.description}</p>
              </div>
            </div>
            <hr className="divider" />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr',
              gap: 12, fontSize: 14, color: '#374151' }}>
              <div>📍 {task.location_type === 'online'
                ? `Онлайн (${task.city})`
                : `${task.city}, ${task.address}`}</div>
              <div>📅 {task.date?.split('T')[0]}</div>
              <div>⏱ {task.duration_hours} часов</div>
              <div>👥 {task.volunteers_filled ?? 0}/{task.volunteers_needed} волонтёров</div>
              {task.reward && <div style={{ gridColumn: 'span 2' }}>🎁 {task.reward}</div>}
            </div>
            {task.skills_hard?.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#71717A',
                  marginBottom: 6 }}>HARD SKILLS</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {task.skills_hard.map(s => <span key={s} className="tag">{s}</span>)}
                </div>
              </div>
            )}
            {task.skills_soft?.length > 0 && (
              <div style={{ marginTop: 10 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#71717A',
                  marginBottom: 6 }}>SOFT SKILLS</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {task.skills_soft.map(s => <span key={s} className="tag">{s}</span>)}
                </div>
              </div>
            )}
            <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
              <button className="btn-primary" style={{ flex: 1,
                justifyContent: 'center' }}>
                🙋 Откликнуться на задачу
              </button>
              <button onClick={() => setShowVerify(!showVerify)}
                className="btn-secondary">
                📸 Загрузить фото
              </button>
            </div>
          </div>
          {showVerify && (
            <div style={{ marginBottom: 20 }}>
              <VerifyPhoto taskId={task.id} />
            </div>
          )}
          <ConsultantChat taskId={task.id} />
        </div>
      </main>
    </div>
  )
}
