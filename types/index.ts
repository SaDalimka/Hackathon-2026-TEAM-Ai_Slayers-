export interface Task {
  id: string
  title: string
  description: string
  skills_required: {
    hard: string[]
    soft: string[]
  }
  schedule: {
    date: string
    time_start: string
    duration_hours: number
  }
  location: {
    type: 'onsite' | 'online' | 'remote'
    city: string
    address: string
  }
  volunteers_needed: number
  volunteers_filled: number
  reward: string | null
  category: string
  difficulty: 'easy' | 'medium' | 'hard'
  /** Объяснение AI для Trust UI (интервьюер) */
  ai_reasoning?: string
  /** Текст для эмбеддинга (интервьюер) */
  embedding_source_text?: string
  status: 'active' | 'closed' | 'completed'
  embedding?: number[]
  created_at: string
}

export interface Volunteer {
  id: string
  name: string
  email: string
  hard_skills: string[]
  soft_skills: string[]
  interests: string[]
  availability: string
  location: string
  experience: string
  bio: string
  embedding?: number[]
}

export interface MatchResult {
  volunteer: Volunteer
  score: number
  explanation: string
  risks: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface VerifyResult {
  verdict: 'approved' | 'rejected'
  comment: string
}

