export type ChatMessage = {
  role: 'user' | 'assistant'
  content: string
}

export type Task = {
  title: string
  description: string
  skills_required: { hard: string[]; soft: string[] }
  schedule: { date: string; time_start: string; duration_hours: number }
  location: { type: 'onsite' | 'online' | 'remote'; city: string; address: string }
  volunteers_needed: number
  reward: string | null
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  ai_reasoning?: string
  embedding_source_text?: string
}
