'use client'
import { useState } from 'react'
import type { ChatMessage } from '../../types'

export default function ConsultantChat({ taskId }: { taskId: string }) {
  const [history, setHistory] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isWaiting, setIsWaiting] = useState(false)

  async function sendMessage() {
    const text = input.trim()
    if (!text || isWaiting) return
    setInput('')
    setHistory(h => [...h, { role: 'user', content: text }])
    setIsWaiting(true)
    try {
      const res = await fetch('/api/consultant', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ taskId, message: text, history }),
      })
      const data = await res.json()
      setHistory(h => [...h, { role: 'assistant', content: data.reply }])
    } catch {
      setHistory(h => [...h, { role: 'assistant',
        content: 'Произошла ошибка. Попробуйте ещё раз.' }])
    } finally { setIsWaiting(false) }
  }

  return (
    <div style={{ background: '#fff', border: '1.5px solid #E4E4E7', borderRadius: 16, overflow: 'hidden' }}>
      <div style={{ background: 'linear-gradient(135deg, #059669, #047857)',
        padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 20 }}>🔍</span>
        <div>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>AI-Консультант</div>
          <div style={{ color: '#A7F3D0', fontSize: 12 }}>RAG · Отвечает только по данным задачи</div>
        </div>
      </div>
      <div style={{ background: '#FFFBEB', borderBottom: '1px solid #FDE68A',
        padding: '8px 16px', fontSize: 12, color: '#92400E',
        display: 'flex', alignItems: 'center', gap: 6 }}>
        ⚠️ Бот не имеет права галлюцинировать. Ответы строго из описания задачи.
      </div>
      <div style={{ padding: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10,
          maxHeight: 280, overflowY: 'auto', marginBottom: 12 }}>
          {history.length === 0 && (
            <div style={{ textAlign: 'center', padding: '24px 16px', color: '#9CA3AF' }}>
              <div style={{ fontSize: 28, marginBottom: 6 }}>❓</div>
              <div style={{ fontSize: 13 }}>Задайте вопрос по задаче.<br/>
                Например: "Нужно ли брать свои перчатки?"</div>
            </div>
          )}
          {history.map((m, i) => (
            <div key={i} style={{ display: 'flex',
              justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
              <div className={m.role === 'user' ? 'chat-bubble-user' : 'chat-bubble-consultant'}>
                {m.content}
              </div>
            </div>
          ))}
          {isWaiting && (
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div className="chat-bubble-consultant"
                style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="spinner" style={{ width: 14, height: 14,
                  borderTopColor: '#059669' }} />Ищу в данных задачи...
              </div>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="input-field" style={{ flex: 1 }}
            placeholder="Ваш вопрос по задаче..."
            value={input} disabled={isWaiting}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') {
              e.preventDefault(); void sendMessage() } }} />
          <button onClick={() => void sendMessage()}
            disabled={isWaiting || !input.trim()}
            style={{ background: '#059669', color: '#fff', border: 'none',
              padding: '10px 16px', borderRadius: 10, fontSize: 14,
              fontWeight: 600, cursor: 'pointer' }}>→</button>
        </div>
      </div>
    </div>
  )
}
