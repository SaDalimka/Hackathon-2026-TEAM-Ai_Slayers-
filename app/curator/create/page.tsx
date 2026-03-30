'use client'
import { useRouter } from 'next/navigation'
import Sidebar from '../../../components/layout/Sidebar'
import InterviewChat from '../../../components/curator/InterviewChat'
import type { Task } from '../../../types'

export default function CreateTaskPage() {
  const router = useRouter()
  async function handlePublish(task: Task) {
    const payload = {
      title: task.title,
      description: task.description,
      skills_required: task.skills_required,
      schedule: task.schedule,
      location: task.location,
      volunteers_needed: task.volunteers_needed,
      reward: task.reward,
      category: task.category,
      difficulty: task.difficulty,
      embedding_source_text: task.embedding_source_text,
    }
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    })
    if (res.ok) {
      router.push(`/curator?refreshed=${Date.now()}`)
      router.refresh()
      return
    }
    const err = await res.json().catch(() => null) as { error?: string } | null
    alert(err?.error ?? `Ошибка публикации (${res.status})`)
  }
  return (
    <div style={{ display: 'flex' }}>
      <Sidebar role="curator" />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">➕ Создание задачи</h1>
            <p className="page-subtitle">AI-интервьюер соберёт все данные через диалог</p>
          </div>
        </div>
        <div style={{ maxWidth: 680 }}>
          <div className="trust-ui-box" style={{ marginBottom: 20 }}>
            🤖 Опишите задачу своими словами — AI задаст уточняющие вопросы и выдаст
            понятное резюме (дата, место, время, цели, награда). После проверки нажмите
            <strong> Опубликовать</strong> — задача появится в дашборде.
          </div>
          <InterviewChat onPublish={handlePublish} />
        </div>
      </main>
    </div>
  )
}
