import { NextResponse } from 'next/server'
import { getSupabase } from '../../../lib/supabase'
import { getEmbedding } from '../../../lib/gemini'

export async function GET(req: Request) {
  const supabase = getSupabase()
  const { searchParams } = new URL(req.url)
  const id = searchParams.get('id')
  if (id) {
    const { data } = await supabase.from('tasks').select('*').eq('id', id).single()
    return NextResponse.json(data)
  }
  const { data } = await supabase.from('tasks').select('*')
    .eq('status', 'active').order('created_at', { ascending: false })
  return NextResponse.json(data ?? [])
}

function locationTypeForDb(raw: string | undefined) {
  if (raw === 'remote' || raw === 'online') return 'online'
  return 'onsite'
}

export async function POST(req: Request) {
  const supabase = getSupabase()
  const task = await req.json()
  const fromModel = typeof task.embedding_source_text === 'string'
    ? task.embedding_source_text.trim()
    : ''
  const embText = fromModel || `${task.title} ${task.description} ${(task.skills_required?.hard ?? []).join(' ')} ${(task.skills_required?.soft ?? []).join(' ')}`
  let embedding: number[] | null = null
  try {
    embedding = await getEmbedding(embText)
  } catch (e) {
    console.error('[tasks POST] embedding skipped:', e)
  }
  const volunteersNeeded = Number(task.volunteers_needed)
  const durationHours = task.schedule?.duration_hours != null
    ? Number(task.schedule.duration_hours)
    : null
  const { data, error } = await supabase.from('tasks').insert({
    title: String(task.title ?? ''),
    description: String(task.description ?? ''),
    skills_hard: task.skills_required?.hard ?? [],
    skills_soft: task.skills_required?.soft ?? [],
    date: task.schedule?.date ? `${task.schedule.date}T${task.schedule.time_start ?? '09:00'}:00Z` : null,
    duration_hours: Number.isFinite(durationHours) ? durationHours : null,
    location_type: locationTypeForDb(task.location?.type),
    city: task.location?.city, address: task.location?.address,
    volunteers_needed: Number.isFinite(volunteersNeeded) && volunteersNeeded > 0 ? volunteersNeeded : 1,
    reward: task.reward ?? null, category: task.category,
    difficulty: task.difficulty, status: 'active', embedding,
  }).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(req: Request) {
  try {
    const supabase = getSupabase()
    const { searchParams } = new URL(req.url)
    const id = searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'Нужен id' }, { status: 400 })

    const { data, error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', id)
      .select()
      .maybeSingle()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ ok: true, deleted: data })
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Ошибка' },
      { status: 500 },
    )
  }
}
