import { NextResponse } from 'next/server'
import {
  hasValidGeminiApiKey,
  generateTextWithHistory,
  parseInterviewerModelOutput,
  PROMPTS,
} from '../../../lib/gemini'
import type { ChatMessage, Task } from '../../../types'

export async function POST(req: Request) {
  try {
    const body: { message: string; history: ChatMessage[] } = await req.json()
    if (!body?.message || !Array.isArray(body?.history))
      return NextResponse.json({ reply: 'Некорректный запрос.', done: false }, { status: 400 })
    if (!hasValidGeminiApiKey())
      return NextResponse.json({ done: false,
        reply: 'GEMINI_API_KEY не задан в .env.local' })
    const messages = [
      ...body.history.map(m => ({ role: m.role as 'user' | 'assistant', content: m.content })),
      { role: 'user' as const, content: body.message },
    ]
    const text = await generateTextWithHistory(messages, PROMPTS.INTERVIEWER, { max_tokens: 4096 })
    const { displayMarkdown, envelope } = parseInterviewerModelOutput(text)
    if (envelope?.done === true && envelope.task) {
      if (envelope.status !== 'published') {
        return NextResponse.json({
          done: false,
          reply: `${displayMarkdown}\n\n⚠️ Для финализации в системе в JSON нужен флаг \`"status": "published"\`.`
            .trim(),
        })
      }
      const reply = displayMarkdown || '### ✅ Задача успешно сформирована'
      return NextResponse.json({ done: true, task: envelope.task as Task, reply })
    }
    return NextResponse.json({ done: false, reply: displayMarkdown || text.trim() })
  } catch (err) {
    return NextResponse.json({ reply: err instanceof Error ? err.message : 'Ошибка',
      done: false }, { status: 500 })
  }
}

