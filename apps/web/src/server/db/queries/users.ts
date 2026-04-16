import type { User as SupabaseUser } from '@supabase/supabase-js'
import { prisma } from '../prisma'

function getNickname(user: SupabaseUser) {
  const metadata = user.user_metadata
  return (
    metadata?.nickname ??
    metadata?.name ??
    metadata?.full_name ??
    user.email?.split('@')[0] ??
    '바가지킬러 사용자'
  )
}

export async function upsertUserFromSupabase(user: SupabaseUser) {
  return prisma.user.upsert({
    where: { supabaseId: user.id },
    update: {
      nickname: getNickname(user),
    },
    create: {
      supabaseId: user.id,
      nickname: getNickname(user),
    },
  })
}

export async function getUserBySupabaseId(supabaseId: string) {
  return prisma.user.findUnique({
    where: { supabaseId },
  })
}
