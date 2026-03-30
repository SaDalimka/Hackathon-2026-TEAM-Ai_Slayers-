import { NextResponse } from 'next/server'
import { getSupabase } from '../../../lib/supabase'
import { generateTextWithHistory, getEmbedding, PROMPTS } from '../../../lib/gemini'

export async function POST(req: Request) {
  try {
    const { taskId, message, history } = await req.json()
    const supabase = getSupabase()
    const { data: task } = await supabase.from('tasks').select('*').eq('id', taskId).single()
    if (!task) return NextResponse.json({ reply: 'Задача не найдена.' }, { status: 404 })
    const questionEmb = await getEmbedding(message)
    const { data: similar } = await supabase.rpc('match_tasks',
      { query_embedding: questionEmb, match_count: 2 })
    const context = JSON.stringify({ task, relatedContext: similar ?? [] })
    const systemPrompt = PROMPTS.CONSULTANT(context)
    const messages = [
      ...(history ?? []).map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant', content: m.content })),
      { role: 'user' as const, content: message },
    ]
    const reply = await generateTextWithHistory(messages, systemPrompt)
    return NextResponse.json({ reply })
  } catch (err) {
    return NextResponse.json({ reply: err instanceof Error ? err.message : 'Ошибка' },
      { status: 500 })
  }
}
