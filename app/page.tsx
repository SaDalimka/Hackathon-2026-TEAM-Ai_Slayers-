'use client'
import Link from 'next/link'
import { useEffect } from 'react'
import { getSupabase } from '../lib/supabase'

export default function HomePage() {
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const supabase = getSupabase()
      const { data, error } = await supabase.from('tasks').select('*')
      if (cancelled) return
      if (error) {
        console.error('[tasks]', error)
        return
      }
      console.log('[tasks]', data ?? [])
    })()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main style={{ minHeight: '100vh', background: '#F5F5F7',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ textAlign: 'center', marginBottom: 48 }}>
        <div style={{ fontSize: 36, fontWeight: 800, color: '#7C3AED',
          marginBottom: 8 }}>Proji</div>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#111827',
          marginBottom: 8 }}>AI-биржа социальных задач</h1>
        <p style={{ fontSize: 16, color: '#71717A' }}>
          Платформа Sun Proactive — умный подбор волонтёров через AI
        </p>
      </div>
      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap',
        justifyContent: 'center' }}>
        <Link href="/curator" style={{ display: 'flex', flexDirection: 'column',
          alignItems: 'center', gap: 16, background: '#fff',
          border: '2px solid #E4E4E7', borderRadius: 20, padding: '40px 48px',
          textDecoration: 'none', transition: 'all 0.2s',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#7C3AED';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(124,58,237,0.15)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#E4E4E7';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)' }}>
          <span style={{ fontSize: 56 }}>🏢</span>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#111827',
              marginBottom: 4 }}>Организатор</div>
            <div style={{ fontSize: 14, color: '#71717A' }}>
              Создавайте задачи через AI<br/>и управляйте волонтёрами
            </div>
          </div>
          <span style={{ background: '#7C3AED', color: '#fff', padding: '8px 20px',
            borderRadius: 10, fontSize: 14, fontWeight: 600 }}>Войти →</span>
        </Link>
        <Link href="/volunteer" style={{ display: 'flex', flexDirection: 'column',
          alignItems: 'center', gap: 16, background: '#fff',
          border: '2px solid #E4E4E7', borderRadius: 20, padding: '40px 48px',
          textDecoration: 'none', transition: 'all 0.2s',
          boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = '#059669';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(5,150,105,0.15)' }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = '#E4E4E7';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 2px 8px rgba(0,0,0,0.06)' }}>
          <span style={{ fontSize: 56 }}>🙋</span>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 20, fontWeight: 700, color: '#111827',
              marginBottom: 4 }}>Волонтёр</div>
            <div style={{ fontSize: 14, color: '#71717A' }}>
              Находите задачи<br/>и применяйте навыки
            </div>
          </div>
          <span style={{ background: '#059669', color: '#fff', padding: '8px 20px',
            borderRadius: 10, fontSize: 14, fontWeight: 600 }}>Войти →</span>
        </Link>
      </div>
      <div style={{ marginTop: 48, display: 'flex', gap: 32, flexWrap: 'wrap',
        justifyContent: 'center' }}>
        {[
          ['🤖', 'AI-интервьюер', 'Создание задач через диалог'],
          ['🔍', 'Семантический матчинг', 'Векторный поиск по навыкам'],
          ['📸', 'Vision верификация', 'Проверка выполнения по фото'],
          ['⚡', 'Авто-менеджер', 'Фоновые уведомления AI'],
        ].map(([icon, title, desc]) => (
          <div key={title} style={{ textAlign: 'center', maxWidth: 140 }}>
            <div style={{ fontSize: 28, marginBottom: 6 }}>{icon}</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{title}</div>
            <div style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>{desc}</div>
          </div>
        ))}
      </div>
    </main>
  )
}

