import { NextResponse } from 'next/server'
import { getSupabase } from '../../../lib/supabase'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const taskId = searchParams.get('taskId')
    if (!taskId) return NextResponse.json({ error: 'Нужен taskId' }, { status: 400 })

    const supabase = getSupabase()
    const { data, error } = await supabase
      .from('applications')
      .select(`
        id,
        status,
        created_at,
        volunteer:volunteers (
          id,
          name,
          email,
          hard_skills,
          soft_skills,
          interests,
          location,
          availability,
          experience,
          bio
        )
      `)
      .eq('task_id', taskId)
      .order('created_at', { ascending: false })

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json(data ?? [])
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Ошибка' },
      { status: 500 },
    )
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json() as {
      taskId?: string
      volunteerId?: string
    }

    const taskId = body.taskId
    const volunteerId = body.volunteerId

    if (!taskId || !volunteerId)
      return NextResponse.json({ error: 'Нужны taskId и volunteerId' }, { status: 400 })

    const supabase = getSupabase()

    // Проверяем, нет ли уже заявки от этого волонтёра на эту задачу
    const { data: existing, error: checkError } = await supabase
      .from('applications')
      .select('id, status')
      .eq('task_id', taskId)
      .eq('volunteer_id', volunteerId)
      .maybeSingle()

    if (checkError)
      return NextResponse.json({ error: checkError.message }, { status: 500 })

    if (existing)
      return NextResponse.json({ id: existing.id, status: existing.status, duplicate: true })

    const { data, error } = await supabase
      .from('applications')
      .insert({
        task_id: taskId,
        volunteer_id: volunteerId,
        status: 'pending',
      })
      .select()
      .single()

    if (error)
      return NextResponse.json({ error: error.message }, { status: 500 })

    return NextResponse.json(data)
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Ошибка' },
      { status: 500 },
    )
  }
}

