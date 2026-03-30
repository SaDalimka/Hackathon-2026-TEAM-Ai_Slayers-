'use client'
import { useMemo, useState } from 'react'
import type { ChatMessage, Task } from '../../types'

type Resp = { reply: string; done: false } | { reply: string; done: true; task: Task }

export default function InterviewChat({ onPublish }: { onPublish?: (t: Task) => void | Promise<void> }) {
  const [history, setHistory] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isWaiting, setIsWaiting] = useState(false)
  const [task, setTask] = useState<Task | null>(null)
  const [error, setError] = useState<string | null>(null)
  const canChat = useMemo(() => !isWaiting && task === null, [isWaiting, task])

  async function sendMessage() {
    const text = input.trim()
    if (!text || !canChat) return
    setError(null); setInput('')
    const prev = history
    setHistory(h => [...h, { role: 'user', content: text }])
    setIsWaiting(true)
    try {
      const res = await fetch('/api/interview', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: text, history: prev }),
      })
      if (!res.ok) {
        const p = await res.json().catch(() => null) as { reply?: string } | null
        throw new Error(p?.reply ?? 'Ошибка сервера')
      }
      const data = await res.json() as Resp
      if (data.done) {
        setTask(data.task)
        setHistory(h => [...h, { role: 'assistant',
          content: data.reply || 'Данные собраны! Проверьте и опубликуйте.' }])
        return
      }
      setHistory(h => [...h, { role: 'assistant', content: data.reply }])
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка')
      setHistory(h => [...h, { role: 'assistant', content: 'Произошла ошибка. Попробуйте ещё раз.' }])
    } finally { setIsWaiting(false) }
  }

  return (
    <div style={{ background: '#fff', border: '1.5px solid #E4E4E7',
      borderRadius: 16, overflow: 'hidden' }}>
      <div style={{ background: 'linear-gradient(135deg, #7C3AED, #5B21B6)',
        padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 20 }}>🤖</span>
        <div>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>AI-Интервьюер</div>
          <div style={{ color: '#DDD6FE', fontSize: 12 }}>
            Structured Outputs · Опишите задачу свободным текстом
          </div>
        </div>
      </div>
      <div style={{ padding: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10,
          maxHeight: 380, overflowY: 'auto', marginBottom: 12 }}>
          {history.length === 0 && (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: '#9CA3AF' }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>💬</div>
              <div style={{ fontSize: 14 }}>Напишите о задаче в свободной форме.</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>Например: "Нужны люди на эко-субботник в парке"</div>
            </div>
          )}
          {history.map((m, i) => (
            <div key={i} style={{ display: 'flex',
              justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div className={m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-ai'}>
                {m.content}
              </div>
            </div>
          ))}
          {isWaiting && task === null && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div className="chat-bubble-ai" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="spinner" style={{ width: 16, height: 16 }} />
                AI думает...
              </div>
            </div>
          )}
        </div>
        {error && (
          <div style={{ background: '#FEF2F2', border: '1px solid #FECACA',
            borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#DC2626',
            marginBottom: 12 }}>{error}</div>
        )}
        {task ? (
          <div style={{ background: '#F5F3FF', border: '1.5px solid #DDD6FE',
            borderRadius: 12, padding: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between',
              alignItems: 'flex-start', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8,
                  marginBottom: 6 }}>
                  <span className="badge badge-violet">✅ Задача сформирована</span>
                </div>
                <div style={{ fontWeight: 700, fontSize: 16, color: '#111827',
                  marginBottom: 4 }}>{task.title}</div>
                <div style={{ fontSize: 13, color: '#374151',
                  marginBottom: 8 }}>{task.description}</div>
                {task.ai_reasoning && (
                  <div style={{ fontSize: 12, color: '#5B21B6', background: '#EDE9FE',
                    borderRadius: 8, padding: '8px 10px', marginBottom: 8, lineHeight: 1.45 }}>
                    <strong style={{ display: 'block', marginBottom: 4 }}>Почему так (AI)</strong>
                    {task.ai_reasoning}
                  </div>
                )}
                <div style={{ fontSize: 13, color: '#6B7280', display: 'flex',
                  flexDirection: 'column', gap: 3 }}>
                  <span>📅 {task.schedule?.date} {task.schedule?.time_start} · {task.schedule?.duration_hours}ч</span>
                  <span>📍 {task.location?.type === 'remote' || task.location?.type === 'online'
                    ? `Удалённо · ${task.location?.city}` : `${task.location?.city}, ${task.location?.address}`}</span>
                  <span>👥 {task.volunteers_needed} волонтёров · {task.difficulty}</span>
                </div>
                {task.skills_required?.hard?.length > 0 && (
                  <div style={{ marginTop: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                    {task.skills_required.hard.map((s: string) => (
                      <span key={s} className="tag">{s}</span>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={() => onPublish?.(task)}
                className="btn-primary" style={{ whiteSpace: 'nowrap' }}>
                📢 Опубликовать
              </button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 8 }}>
            <textarea className="input-field"
              style={{ minHeight: 44, maxHeight: 120, resize: 'none', flex: 1 }}
              placeholder="Опишите задачу... (AI задаст уточняющие вопросы)"
              value={input} disabled={!canChat}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault(); void sendMessage() } }} />
            <button onClick={() => void sendMessage()}
              disabled={!canChat || !input.trim()}
              className="btn-primary" style={{ padding: '10px 16px' }}>→</button>
          </div>
        )}
      </div>
    </div>
  )
}
