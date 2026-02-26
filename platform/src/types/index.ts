export type UserRole = 'student' | 'teacher' | 'admin'

export interface BrandingJson {
  primaryColor: string
  secondaryColor: string
  logoUrl: string
  fontFamily?: string
}

export interface Tenant {
  id: string
  domain: string
  name: string
  branding_json: BrandingJson
  ai_system_prompt: string
  created_at: string
}

export interface User {
  id: string
  tenant_id: string
  email: string
  telegram_id: string | null
  role: UserRole
  full_name: string | null
  created_at: string
}

export interface Course {
  id: string
  tenant_id: string
  title: string
  description: string
  slug: string
  price_ton: number
  price_rub: number | null
  cover_url: string | null
  is_published: boolean
  created_at: string
}

export interface Lesson {
  id: string
  course_id: string
  title: string
  order_index: number
  video_url: string | null
  video_duration: number | null
  transcript: string | null
  summary: string | null
  created_at: string
}

export interface Timecode {
  id: string
  lesson_id: string
  time_seconds: number
  label: string
}

export interface UserProgress {
  id: string
  user_id: string
  lesson_id: string
  completed: boolean
  ai_feedback_log: string | null
  skill_points: number
  completed_at: string | null
}
