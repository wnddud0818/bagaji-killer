import { createSupabaseServer } from './supabase-server'
import { redirect } from 'next/navigation'

export async function getSession() {
  const supabase = await createSupabaseServer()
  const { data: { session } } = await supabase.auth.getSession()
  return session
}

export async function getUser() {
  const supabase = await createSupabaseServer()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

/** 로그인 필요 페이지에서 사용 — 미로그인 시 /login으로 리다이렉트 */
export async function requireSession() {
  const session = await getSession()
  if (!session) redirect('/login')
  return session
}
