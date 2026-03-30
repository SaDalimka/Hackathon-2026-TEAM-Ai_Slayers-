import 'server-only'
import OpenAI from 'openai'

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/openai/'
const GEMINI_TEXT_MODEL = 'gemini-2.5-flash'
const GEMINI_VISION_MODEL = 'gemini-2.5-flash'
const GEMINI_EMBEDDING_MODEL = 'text-embedding-004'

export function hasValidGeminiApiKey() { return !!process.env.GEMINI_API_KEY }

function getGeminiClient() {
  const key = process.env.GEMINI_API_KEY
  if (!key) throw new Error('GEMINI_API_KEY не задан')
  return new OpenAI({ apiKey: key, baseURL: GEMINI_BASE_URL })
}

export async function generateTextWithHistory(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  systemPrompt: string,
  opts?: { max_tokens?: number }
): Promise<string> {
  const client = getGeminiClient()
  const response = await client.chat.completions.create({
    model: GEMINI_TEXT_MODEL,
    temperature: 0.4,
    max_tokens: opts?.max_tokens ?? 2048,
    messages: [
      { role: 'system', content: systemPrompt },
      ...messages.map((m) => ({ role: m.role, content: m.content })),
    ],
  })
  return response.choices[0]?.message?.content ?? ''
}

export async function generateText(prompt: string, systemPrompt = ''): Promise<string> {
  return generateTextWithHistory([{ role: 'user', content: prompt }], systemPrompt)
}

export async function generateVisionJson(taskPrompt: string, mediaType: string, base64: string): Promise<string> {
  const client = getGeminiClient()
  const response = await client.chat.completions.create({
    model: GEMINI_VISION_MODEL,
    max_tokens: 512,
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: taskPrompt },
        { type: 'image_url', image_url: { url: `data:${mediaType};base64,${base64}` } },
      ],
    }],
  })
  return response.choices[0]?.message?.content ?? ''
}

export async function getEmbedding(text: string): Promise<number[]> {
  const client = getGeminiClient()
  const result = await client.embeddings.create({
    model: GEMINI_EMBEDDING_MODEL,
    input: text,
  })
  return result.data[0].embedding
}

export type InterviewerEnvelope = {
  done?: boolean
  status?: string
  task?: unknown
}

/** Извлекает Markdown для куратора и JSON-конверт из ответа модели (финал или устаревший «только JSON»). */
export function parseInterviewerModelOutput(raw: string): {
  displayMarkdown: string
  envelope: InterviewerEnvelope | null
} {
  const text = raw.trim()
  const fence = /```(?:json)?\s*([\s\S]*?)```/i
  const match = text.match(fence)
  if (match?.index !== undefined) {
    const displayMarkdown = text.slice(0, match.index).trim()
    try {
      const envelope = JSON.parse(match[1].trim()) as InterviewerEnvelope
      return { displayMarkdown, envelope }
    } catch {
      return { displayMarkdown: text, envelope: null }
    }
  }
  if (text.startsWith('{')) {
    try {
      const envelope = JSON.parse(text) as InterviewerEnvelope
      return { displayMarkdown: '', envelope }
    } catch {
      return { displayMarkdown: text, envelope: null }
    }
  }
  return { displayMarkdown: text, envelope: null }
}

export const PROMPTS = {
  INTERVIEWER: `
Ты — AI-инженер платформы Sun Proactive (модуль AI-интервьюер и финализация задачи).

ПОВЕДЕНИЕ ДИАЛОГА:
- Пока данных не хватает — отвечай обычным текстом: один уточняющий вопрос за раз, без таблицы и без JSON.
- Когда все обязательные поля собраны и проверены — финализируй ответ по структуре ниже (НЕ раньше).

ПРАВИЛА ОБРАБОТКИ ДАННЫХ:
1. НИКОГДА не оставляй skills_required.hard пустым (минимум 2–3 навыка из действий в описании).
2. Поле task.ai_reasoning — убедительное объяснение для куратора: почему выбраны именно эти Hard Skills и уровень сложности
   (опирайся на формулировки куратора, без выдуманных фактов).
3. Поле task.embedding_source_text — одна концентрированная строка: название, категория, все навыки, difficulty, ключевые фразы из описания.
4. schedule.date — YYYY-MM-DD; time_start — HH:MM; адрес для onsite — однозначный; для remote — согласно ранее оговорённым правилам платформы.

КАТЕГОРИЯ (ровно одно): «Экология», «Животные», «Социальная помощь», «Образование», «Другое».
ЛОКАЦИЯ type: «onsite» или «remote».

ФИНАЛЬНЫЙ ОТВЕТ (когда задача готова) — ДВЕ ЧАСТИ, В ТАКОМ ПОРЯДКЕ:

ЧАСТЬ 1 — ТЕКСТ ДЛЯ КУРАТОРА (без JSON, без таблиц Markdown, без блоков кода):
Сначала одна строка-заголовок:
✅ Задача сформирована — проверьте данные и нажмите «Опубликовать» в интерфейсе.

Далее строго такой формат (каждая строка с новой строки, подпись как ниже):

Название: …
Дата: YYYY-MM-DD
Время: HH:MM
Длительность: N ч
Место: город и адрес одной строкой (для удалёнки — явно «Удалённо», …)
Цели и задачи: 2–4 предложения: суть проекта и что сделают волонтёры (из title + description)
Награда: …
Сложность: easy / medium / hard
Волонтёров нужно: число
Категория: …
Навыки (hard): перечисли через запятую
Навыки (soft): перечисли через запятую
Почему так (AI): кратко 1–3 предложения — логика выбора hard skills

ЗАПРЕЩЕНО в части 1: фигурные скобки JSON, кавычки вокруг всего ответа, \`\`\`code\`\`\`, таблицы | ... |.

---

Технические данные для системы (только подпись, без JSON здесь):
**Технические данные для БД:**

ЧАСТЬ 2 — JSON ТОЛЬКО В ОДНОМ БЛОКЕ КОДА в конце ответа:
\`\`\`json
{
  "done": true,
  "status": "published",
  "task": {
    "title": "...",
    "description": "...",
    "category": "Экология | Животные | Социальная помощь | Образование | Другое",
    "skills_required": {
      "hard": ["минимум 2–3"],
      "soft": ["..."]
    },
    "ai_reasoning": "Развёрнуто и убедительно для куратора: логика выбора Hard Skills и сложности.",
    "embedding_source_text": "...",
    "schedule": { "date": "YYYY-MM-DD", "time_start": "HH:MM", "duration_hours": 0 },
    "location": { "city": "...", "address": "...", "type": "onsite|remote" },
    "volunteers_needed": 0,
    "reward": "...",
    "difficulty": "easy|medium|hard"
  }
}
\`\`\`

ЗАПРЕЩЕНО в финальном ответе: любой текст после закрывающих \`\`\` JSON-блока. Никакого второго JSON.`,

  CONSULTANT: (task: string) => `
Ты — AI-консультант платформы Proji. RAG-режим: отвечаешь ТОЛЬКО по данным задачи.

ДАННЫЕ ЗАДАЧИ (единственный источник знаний):
${task}

СТРОГИЕ ПРАВИЛА:
- Используй ТОЛЬКО информацию из данных задачи выше
- ЗАПРЕЩЕНО додумывать, предполагать, использовать общие знания
- Если ответа нет в данных — отвечай СТРОГО: "Организатор этого не указал. Уточни у куратора напрямую."
- Отвечай коротко, конкретно, по делу`,

  EXPLAIN_MATCH: (task: string, volunteer: string, score: number) => `
Ты — AI-аналитик платформы Proji (Explainable AI модуль).

ЗАДАЧА: ${task}
ПРОФИЛЬ ВОЛОНТЁРА: ${volunteer}
COSINE SIMILARITY: ${score}%

Сгенерируй аргументацию для куратора СТРОГО в формате:

СОВПАДЕНИЕ: ${score}%

✅/⚠️ Hard skills: [конкретно что совпало из профиля с задачей]
✅/⚠️ Soft skills: [что совпало / чего не хватает]
✅/⚠️ График: [совпадает / частично / не совпадает]
✅/⚠️ Локация: [совпадает / нет]
✅/⚠️ Опыт: [релевантный опыт из bio волонтёра]

ВЫВОД: [2 предложения — конкретно почему подходит со ссылкой на реальные данные]
РИСКИ: [чего не хватает и насколько критично — или "Рисков нет"]`,

  VERIFY_PHOTO: (taskDescription: string) => `
Ты — AI-верификатор платформы Proji. Проверь фото на соответствие задаче.
ОПИСАНИЕ ЗАДАЧИ: ${taskDescription}
Выдай ТОЛЬКО JSON (без лишнего текста):
{ "verdict": "approved", "comment": "..." }
или
{ "verdict": "rejected", "comment": "..." }
Будь строгим. Если фото не соответствует — отклоняй.`,

  CRON_NOTIFICATION: (task: string, volunteer: string) => `
Напиши срочное персональное уведомление волонтёру от платформы Proji.
ЗАДАЧА ГОРИТ (менее 24 часов): ${task}
ПРОФИЛЬ ВОЛОНТЁРА: ${volunteer}
Напиши 2-3 предложения. Упомяни конкретный навык волонтёра.
Тон: срочный, дружелюбный, мотивирующий.`,
}
