import { NextResponse } from 'next/server'
import { getSupabase } from '../../../lib/supabase'
import { generateVisionJson, PROMPTS } from '../../../lib/gemini'

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get('photo') as File
    const taskId = formData.get('taskId') as string
    if (!file || !taskId) return NextResponse.json({ error: 'Нет фото или taskId' }, { status: 400 })
    const supabase = getSupabase()
    const { data: task } = await supabase.from('tasks').select('*').eq('id', taskId).single()
    if (!task) return NextResponse.json({ error: 'Задача не найдена' }, { status: 404 })
    const bytes = await file.arrayBuffer()
    const base64 = Buffer.from(bytes).toString('base64')
    const mediaType = (file.type as 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp') || 'image/jpeg'
    const text = await generateVisionJson(
      PROMPTS.VERIFY_PHOTO(`${task.title}: ${task.description}`),
      mediaType,
      base64
    )
    const jsonStr = text.trim().startsWith('{') ? text.trim()
      : text.match(/\{[\s\S]*\}/)?.[0] ?? '{}'
    const result = JSON.parse(jsonStr) as { verdict: string; comment: string }
    if (result.verdict === 'approved') {
      await supabase.from('applications')
        .update({ verified: true, verification_comment: result.comment })
        .eq('task_id', taskId)
    }
    return NextResponse.json(result)
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Ошибка' },
      { status: 500 })
  }
}
