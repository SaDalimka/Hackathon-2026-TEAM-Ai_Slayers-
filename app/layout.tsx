import './globals.css'

import type { Metadata } from 'next'
import { ReactNode } from 'react'

export const metadata: Metadata = {
  title: 'Proji AI Exchange',
  description: 'AI-платформа Proji',
}

export default function RootLayout(props: { children: ReactNode }) {
  const { children } = props
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}

