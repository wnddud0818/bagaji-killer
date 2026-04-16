import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServer } from '@/server/auth/supabase-server'
import { upsertUserFromSupabase } from '@/server/db/queries/users'

/** Supabase OAuth 콜백 핸들러 */
export async function GET(req: NextRequest) {
  const { searchParams, origin } = req.nextUrl
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createSupabaseServer()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (user) {
        await upsertUserFromSupabase(user)
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
}
