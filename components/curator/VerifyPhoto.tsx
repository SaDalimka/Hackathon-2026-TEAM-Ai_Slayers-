'use client'
import { useState } from 'react'

export default function VerifyPhoto({ taskId }: { taskId: string }) {
  const [file, setFile] = useState<File | null>(null)
  const [result, setResult] = useState<{ verdict: string; comment: string } | null>(null)
  const [loading, setLoading] = useState(false)

  async function verify() {
    if (!file) return
    setLoading(true)
    const fd = new FormData()
    fd.append('photo', file)
    fd.append('taskId', taskId)
    const res = await fetch('/api/verify', { method: 'POST', body: fd })
    const data = await res.json()
    setResult(data)
    setLoading(false)
  }

  return (
    <div style={{ background: '#fff', border: '1.5px solid #E4E4E7',
      borderRadius: 16, padding: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <span style={{ fontSize: 20 }}>📸</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15 }}>AI-Верификация</div>
          <div style={{ fontSize: 12, color: '#71717A' }}>Vision · Загрузите фото выполненной работы</div>
        </div>
      </div>
      <input type="file" accept="image/*"
        onChange={e => setFile(e.target.files?.[0] ?? null)}
        style={{ marginBottom: 12, fontSize: 13 }} />
      <button onClick={verify} disabled={!file || loading} className="btn-primary"
        style={{ width: '100%', justifyContent: 'center' }}>
        {loading ? '🔍 Анализирую фото...' : '📤 Проверить фото'}
      </button>
      {result && (
        <div style={{ marginTop: 14, background: result.verdict === 'approved' ? '#D1FAE5' : '#FEE2E2',
          border: `1.5px solid ${result.verdict === 'approved' ? '#6EE7B7' : '#FECACA'}`,
          borderRadius: 12, padding: '12px 16px' }}>
          <div style={{ fontWeight: 700, fontSize: 15,
            color: result.verdict === 'approved' ? '#065F46' : '#991B1B', marginBottom: 4 }}>
            {result.verdict === 'approved' ? '✅ Подтверждено' : '❌ Отклонено'}
          </div>
          <div style={{ fontSize: 13,
            color: result.verdict === 'approved' ? '#065F46' : '#7F1D1D' }}>
            {result.comment}
          </div>
        </div>
      )}
    </div>
  )
}
