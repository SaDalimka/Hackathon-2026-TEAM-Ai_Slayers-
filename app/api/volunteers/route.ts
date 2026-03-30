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
  const supabase = getSupabase()
  const v = await req.json()
  const embText = `${(v.hard_skills ?? []).join(' ')} ${(v.soft_skills ?? []).join(' ')} ${(v.interests ?? []).join(' ')} ${v.bio ?? ''}`
  const embedding = await getEmbedding(embText)
  const { data, error } = await supabase.from('volunteers')
    .insert({ ...v, embedding }).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}
