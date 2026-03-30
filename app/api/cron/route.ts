import { NextResponse } from 'next/server'
import { getSupabase } from '../../../lib/supabase'
import { generateText, PROMPTS } from '../../../lib/gemini'

export async function GET() {
  const supabase = getSupabase()
  const in24h = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  const now = new Date().toISOString()
  const { data: urgentTasks } = await supabase.from('tasks').select('*')
    .eq('status', 'active').lte('date', in24h).gte('date', now)
  if (!urgentTasks?.length) return NextResponse.json({ sent: 0, message: 'Нет горящих задач' })
  const notifications: Array<{ task: string; volunteer: string; message: string }> = []
  for (const task of urgentTasks) {
    if ((task.volunteers_filled ?? 0) >= (task.volunteers_needed ?? 1)) continue
    const { data: matches } = await supabase.rpc('match_volunteers',
      { query_embedding: task.embedding, match_count: 3 })
    for (const volunteer of (matches ?? [])) {
      const message = await generateText(
        PROMPTS.CRON_NOTIFICATION(
          `${task.title}: ${task.description}`,
          `${volunteer.name}, навыки: ${volunteer.hard_skills?.join(', ')}`
        )
      )
      notifications.push({ task: task.title, volunteer: volunteer.name, message })
      console.log(`📨 Уведомление для ${volunteer.name}:`, message)
    }
  }
  return NextResponse.json({ sent: notifications.length, notifications })
}
