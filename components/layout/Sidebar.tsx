'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const curatorLinks = [
  { href: '/curator', label: 'Дашборд', icon: '📊' },
  { href: '/curator/create', label: 'Создать задачу', icon: '➕' },
]
const volunteerLinks = [
  { href: '/volunteer', label: 'Задачи', icon: '🗂️' },
  { href: '/volunteer/profile', label: 'Мой профиль', icon: '👤' },
]

export default function Sidebar({ role }: { role: 'curator' | 'volunteer' }) {
  const pathname = usePathname()
  const links = role === 'curator' ? curatorLinks : volunteerLinks
  const roleLabel = role === 'curator' ? '🏢 Организатор' : '🙋 Волонтёр'
  const roleColor = role === 'curator' ? '#7C3AED' : '#059669'

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">Proji</div>
      <div style={{ padding: '12px 20px' }}>
        <span
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: roleColor,
            background: role === 'curator' ? '#EDE9FE' : '#D1FAE5',
            padding: '3px 10px',
            borderRadius: 99,
          }}
        >
          {roleLabel}
        </span>
      </div>
      <div className="sidebar-section">Навигация</div>
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={`sidebar-link ${pathname === l.href ? 'active' : ''}`}
        >
          <span>{l.icon}</span>
          <span>{l.label}</span>
        </Link>
      ))}
      <div
        style={{
          marginTop: 'auto',
          padding: '16px 20px',
          borderTop: '1px solid #E4E4E7',
        }}
      >
        <Link href="/" className="sidebar-link" style={{ padding: '6px 0' }}>
          ← Сменить роль
        </Link>
      </div>
    </aside>
  )
}
