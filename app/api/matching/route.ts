import { NextResponse } from 'next/server'
import { getSupabase } from '../../../lib/supabase'
import { generateText, PROMPTS } from '../../../lib/gemini'

export async function POST(req: Request) {
  const { taskId } = await req.json()
  const supabase = getSupabase()
  const { data: task } = await supabase.from('tasks').select('*').eq('id', taskId).single()
  if (!task) return NextResponse.json({ error: 'Задача не найдена' }, { status: 404 })
  const { data: matches } = await supabase.rpc('match_volunteers',
    { query_embedding: task.embedding, match_count: 5 })
  const results = await Promise.all(
    (matches ?? []).map(async (v: Record<string, unknown>) => {
      const score = Math.round((v.similarity as number) * 100)
      const explanation = await generateText(
        PROMPTS.EXPLAIN_MATCH(JSON.stringify(task), JSON.stringify(v), score))
      return { volunteer: v, score, explanation }
    })
  )
  return NextResponse.json(results)
}
