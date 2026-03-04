'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getTenantByDomain } from '@/lib/tenant'

async function getAdminContext() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Unauthorized')

  const { data: profile } = await supabase
    .from('users').select('role, tenant_id').eq('id', user.id).single()
  if (profile?.role !== 'admin') throw new Error('Forbidden')

  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)

  return { supabase, user, tenantId: tenant?.id ?? profile.tenant_id }
}

// ── COURSES ──────────────────────────────────────────────

export async function createCourse(formData: FormData) {
  const { supabase, tenantId } = await getAdminContext()

  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const slug = formData.get('slug') as string
  const price_rub = formData.get('price_rub') ? Number(formData.get('price_rub')) : null
  const price_ton = Number(formData.get('price_ton') ?? 0)
  const cover_url = (formData.get('cover_url') as string) || null
  const is_published = formData.get('is_published') === 'on'

  const { data, error } = await supabase.from('courses').insert({
    tenant_id: tenantId,
    title, description, slug, price_rub, price_ton, cover_url, is_published,
  }).select('id').single()

  if (error) throw new Error(error.message)
  revalidatePath('/admin/courses')
  redirect(`/admin/courses/${data.id}`)
}

export async function updateCourse(courseId: string, formData: FormData) {
  const { supabase } = await getAdminContext()

  await supabase.from('courses').update({
    title: formData.get('title') as string,
    description: formData.get('description') as string,
    slug: formData.get('slug') as string,
    price_rub: formData.get('price_rub') ? Number(formData.get('price_rub')) : null,
    price_ton: Number(formData.get('price_ton') ?? 0),
    cover_url: (formData.get('cover_url') as string) || null,
    is_published: formData.get('is_published') === 'on',
  }).eq('id', courseId)

  revalidatePath('/admin/courses')
  revalidatePath(`/admin/courses/${courseId}`)
}

export async function deleteCourse(courseId: string) {
  const { supabase } = await getAdminContext()
  await supabase.from('courses').delete().eq('id', courseId)
  revalidatePath('/admin/courses')
  redirect('/admin/courses')
}

// ── LESSONS ──────────────────────────────────────────────

export async function createLesson(courseId: string, formData: FormData) {
  const { supabase } = await getAdminContext()

  const { data: existing } = await supabase
    .from('lessons').select('order_index').eq('course_id', courseId)
    .order('order_index', { ascending: false }).limit(1).single()

  const nextIndex = (existing?.order_index ?? -1) + 1

  const { data, error } = await supabase.from('lessons').insert({
    course_id: courseId,
    title: formData.get('title') as string,
    video_url: (formData.get('video_url') as string) || null,
    video_duration: formData.get('video_duration') ? Number(formData.get('video_duration')) : null,
    transcript: (formData.get('transcript') as string) || null,
    summary: (formData.get('summary') as string) || null,
    order_index: nextIndex,
  }).select('id').single()

  if (error) throw new Error(error.message)

  // Создаём тайм-коды если переданы
  const timecodesRaw = formData.get('timecodes') as string
  if (timecodesRaw && data) {
    const timecodes = parseTimecodes(timecodesRaw, data.id)
    if (timecodes.length) await supabase.from('timecodes').insert(timecodes)
  }

  revalidatePath(`/admin/courses/${courseId}`)
  redirect(`/admin/courses/${courseId}/lessons/${data.id}`)
}

export async function updateLesson(lessonId: string, courseId: string, formData: FormData) {
  const { supabase } = await getAdminContext()

  await supabase.from('lessons').update({
    title: formData.get('title') as string,
    video_url: (formData.get('video_url') as string) || null,
    video_duration: formData.get('video_duration') ? Number(formData.get('video_duration')) : null,
    transcript: (formData.get('transcript') as string) || null,
    summary: (formData.get('summary') as string) || null,
  }).eq('id', lessonId)

  // Перезаписываем тайм-коды
  const timecodesRaw = formData.get('timecodes') as string
  await supabase.from('timecodes').delete().eq('lesson_id', lessonId)
  if (timecodesRaw) {
    const timecodes = parseTimecodes(timecodesRaw, lessonId)
    if (timecodes.length) await supabase.from('timecodes').insert(timecodes)
  }

  revalidatePath(`/admin/courses/${courseId}/lessons/${lessonId}`)
  revalidatePath(`/admin/courses/${courseId}`)
}

export async function deleteLesson(lessonId: string, courseId: string) {
  const { supabase } = await getAdminContext()
  await supabase.from('lessons').delete().eq('id', lessonId)
  revalidatePath(`/admin/courses/${courseId}`)
  redirect(`/admin/courses/${courseId}`)
}

export async function moveLessonUp(lessonId: string, courseId: string) {
  const { supabase } = await getAdminContext()

  const { data: current } = await supabase
    .from('lessons')
    .select('order_index')
    .eq('id', lessonId)
    .single()
  if (!current) return

  const { data: prev } = await supabase
    .from('lessons')
    .select('id, order_index')
    .eq('course_id', courseId)
    .lt('order_index', current.order_index)
    .order('order_index', { ascending: false })
    .limit(1)
    .single()

  if (!prev) return

  await supabase.from('lessons').update({ order_index: prev.order_index }).eq('id', lessonId)
  await supabase.from('lessons').update({ order_index: current.order_index }).eq('id', prev.id)

  revalidatePath(`/admin/courses/${courseId}`)
}

export async function moveLessonDown(lessonId: string, courseId: string) {
  const { supabase } = await getAdminContext()

  const { data: current } = await supabase
    .from('lessons')
    .select('order_index')
    .eq('id', lessonId)
    .single()
  if (!current) return

  const { data: next } = await supabase
    .from('lessons')
    .select('id, order_index')
    .eq('course_id', courseId)
    .gt('order_index', current.order_index)
    .order('order_index', { ascending: true })
    .limit(1)
    .single()

  if (!next) return

  await supabase.from('lessons').update({ order_index: next.order_index }).eq('id', lessonId)
  await supabase.from('lessons').update({ order_index: current.order_index }).eq('id', next.id)

  revalidatePath(`/admin/courses/${courseId}`)
}

// ── USERS ────────────────────────────────────────────────

export async function updateUserRole(userId: string, role: string) {
  const { supabase } = await getAdminContext()
  await supabase.from('users').update({ role }).eq('id', userId)
  revalidatePath('/admin/users')
}

// ── TENANT SETTINGS ───────────────────────────────────────

export async function updateTenantSettings(formData: FormData) {
  await getAdminContext()

  const headersList = await headers()
  const domain = headersList.get('x-tenant-domain') ?? 'localhost'
  const tenant = await getTenantByDomain(domain)
  if (!tenant) throw new Error('Tenant not found')

  const name = formData.get('name') as string
  const primaryColor = (formData.get('primaryColor') as string) || '#6366f1'
  const secondaryColor = (formData.get('secondaryColor') as string) || '#818cf8'
  const logoUrl = (formData.get('logoUrl') as string) || ''
  const ai_system_prompt = (formData.get('ai_system_prompt') as string) || ''

  const branding_json = {
    ...tenant.branding_json,
    primaryColor,
    secondaryColor,
    logoUrl,
  }

  const admin = createAdminClient()
  await admin.from('tenants').update({ name, branding_json, ai_system_prompt }).eq('id', tenant.id)

  revalidatePath('/admin/settings')
}

// ── COURSE ACCESS ─────────────────────────────────────────

export async function grantCourseAccess(userId: string, courseId: string) {
  const { supabase } = await getAdminContext()

  const { data: lessons } = await supabase
    .from('lessons')
    .select('id')
    .eq('course_id', courseId)

  if (!lessons?.length) return

  const rows = lessons.map((l) => ({ user_id: userId, lesson_id: l.id, completed: false }))
  const admin = createAdminClient()
  await admin.from('user_progress').upsert(rows, {
    onConflict: 'user_id,lesson_id',
    ignoreDuplicates: true,
  })

  revalidatePath(`/admin/users/${userId}`)
}

export async function grantCourseAccessFromForm(userId: string, formData: FormData) {
  const courseId = formData.get('courseId') as string
  if (!courseId) return
  await grantCourseAccess(userId, courseId)
}

// ── HELPERS ──────────────────────────────────────────────

function parseTimecodes(raw: string, lessonId: string) {
  // Формат: "0:30 Введение\n1:45 Тема 1"
  return raw.split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(\d+):(\d+)\s+(.+)$/)
      if (!match) return null
      return {
        lesson_id: lessonId,
        time_seconds: Number(match[1]) * 60 + Number(match[2]),
        label: match[3].trim(),
      }
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
}
