'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from '../../../components/layout/Sidebar'

export default function VolunteerProfilePage() {
  const router = useRouter()
  const [form, setForm] = useState({
    name: '', email: '', hard_skills: '', soft_skills: '',
    interests: '', availability: '', location: '', experience: '', bio: ''
  })
  const [saving, setSaving] = useState(false)

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }))

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch('/api/volunteers', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...form,
          hard_skills: form.hard_skills.split(',').map(s => s.trim()).filter(Boolean),
          soft_skills: form.soft_skills.split(',').map(s => s.trim()).filter(Boolean),
          interests: form.interests.split(',').map(s => s.trim()).filter(Boolean),
        }),
      })
      setSaving(false)
      if (res.ok) {
        const data = await res.json()
        localStorage.setItem('volunteer_id', data.id)
        router.push('/volunteer')
      } else {
        const data = await res.json().catch(() => null) as { error?: string } | null
        alert(data?.error ?? `Ошибка при сохранении профиля (${res.status})`)
      }
    } catch (e) {
      setSaving(false)
      alert(e instanceof Error ? e.message : 'Не удалось сохранить профиль')
    }
  }

  return (
    <div style={{ display: 'flex' }}>
      <Sidebar role="volunteer" />
      <main className="main-content">
        <div className="page-header">
          <div>
            <h1 className="page-title">👤 Мой профиль</h1>
            <p className="page-subtitle">Заполните профиль — AI будет подбирать задачи по смыслу</p>
          </div>
        </div>
        <div style={{ maxWidth: 560 }}>
          <div className="trust-ui-box" style={{ marginBottom: 20 }}>
            🔍 <strong>Семантический матчинг:</strong> Ваш профиль будет преобразован
            в вектор embeddings. Система подбирает задачи по смыслу навыков, а не по
            точному совпадению слов.
          </div>
          <div className="card">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                ['name', 'Имя', 'text', 'Иван Иванов'],
                ['email', 'Email', 'email', 'ivan@example.com'],
                ['location', 'Город', 'text', 'Алматы'],
                ['availability', 'Доступность', 'text', 'Выходные, вечера'],
                ['experience', 'Опыт волонтёрства', 'text', 'Участвовал в 3 субботниках'],
              ].map(([k, label, type, placeholder]) => (
                <div key={k}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#374151',
                    display: 'block', marginBottom: 6 }}>{label}</label>
                  <input type={type} className="input-field"
                    placeholder={placeholder} value={form[k as keyof typeof form]}
                    onChange={set(k)} />
                </div>
              ))}
              {[
                [
                  'hard_skills',
                  'Навыки (что именно умеете делать руками, через запятую)',
                  'Работа с детьми, Помощь пожилым, Уборка территории',
                ],
                [
                  'soft_skills',
                  'Личные качества (через запятую)',
                  'Коммуникабельность, Ответственность, Умение работать в команде',
                ],
                [
                  'interests',
                  'Интересы (через запятую)',
                  'Экология, Животные, Образование, Социальные проекты',
                ],
              ].map(([k, label, placeholder]) => (
                <div key={k}>
                  <label style={{ fontSize: 13, fontWeight: 600, color: '#374151',
                    display: 'block', marginBottom: 6 }}>{label}</label>
                  <input className="input-field" placeholder={placeholder}
                    value={form[k as keyof typeof form]} onChange={set(k)} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151',
                  display: 'block', marginBottom: 6 }}>О себе</label>
                <textarea className="input-field"
                  style={{ minHeight: 90, resize: 'none' }}
                  placeholder="Расскажите о себе, своём опыте и мотивации..."
                  value={form.bio} onChange={set('bio')} />
              </div>
              <button onClick={handleSave} disabled={saving}
                className="btn-primary" style={{ justifyContent: 'center' }}>
                {saving ? '⏳ Сохраняю...' : '✅ Сохранить профиль'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
