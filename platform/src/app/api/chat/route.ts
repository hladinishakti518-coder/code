import { openai } from '@ai-sdk/openai'
import { streamText, convertToModelMessages } from 'ai'
import { createClient } from '@/lib/supabase/server'
import { getTenantByDomain } from '@/lib/tenant'
import { headers } from 'next/headers'
import { NextRequest } from 'next/server'

export const maxDuration = 30

export async function POST(req: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return new Response('Unauthorized', { status: 401 })

  const body = await req.json()
  // AI SDK v6: messages — массив UIMessage, lessonId — из body
  const { messages, lessonId } = body

  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)

  // RAG: загружаем контекст урока
  let lessonContext = ''
  if (lessonId) {
    const { data: lesson } = await supabase
      .from('lessons')
      .select('title, transcript, summary')
      .eq('id', lessonId)
      .single()

    if (lesson) {
      lessonContext = [
        lesson.summary ? `## Краткое содержание\n${lesson.summary}` : '',
        lesson.transcript ? `## Транскрипт\n${lesson.transcript.slice(0, 6000)}` : '',
      ].filter(Boolean).join('\n\n')
    }
  }

  const systemPrompt = [
    tenant?.ai_system_prompt ?? 'Ты методист онлайн-школы. Отвечай по существу.',
    lessonContext
      ? `\n\nОтвечай ТОЛЬКО на основе следующего контекста урока:\n\n${lessonContext}`
      : '',
    '\n\nОтвечай на русском языке. Будь краток и конкретен.',
  ].join('')

  // Конвертируем UIMessage[] → ModelMessage[] для streamText
  const modelMessages = await convertToModelMessages(messages)

  const result = streamText({
    model: openai('gpt-4o-mini'),
    system: systemPrompt,
    messages: modelMessages,
  })

  return result.toTextStreamResponse()
}
