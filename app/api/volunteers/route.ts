import { NextResponse } from 'next/server'
import { getSupabase } from '../../../lib/supabase'
import { getEmbedding } from '../../../lib/gemini'

export async function GET() {
  const supabase = getSupabase()
  const { data } = await supabase.from('volunteers').select('*')
    .order('created_at', { ascending: false })
  return NextResponse.json(data ?? [])
}

export async function POST(req: Request) {
  try {
    const supabase = getSupabase()
    const v = await req.json() as Record<string, unknown>

    const name = typeof v.name === 'string' ? v.name.trim() : ''
    if (!name) return NextResponse.json({ error: 'Поле name обязательно' }, { status: 400 })

    const hard = Array.isArray(v.hard_skills) ? v.hard_skills : []
    const soft = Array.isArray(v.soft_skills) ? v.soft_skills : []
    const interests = Array.isArray(v.interests) ? v.interests : []
    const bio = typeof v.bio === 'string' ? v.bio : ''

    const embText = `${hard.join(' ')} ${soft.join(' ')} ${interests.join(' ')} ${bio}`

    let embedding: number[] | null = null
    try {
      embedding = await getEmbedding(embText)
    } catch (e) {
      console.error('[volunteers POST] embedding skipped:', e)
    }

    const { data, error } = await supabase
      .from('volunteers')
      .insert({ ...v, name, embedding })
      .select()
      .single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Ошибка' },
      { status: 500 },
    )
  }
}
