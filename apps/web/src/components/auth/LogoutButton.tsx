'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseClient } from '@/server/auth/supabase-client'
import { toast } from 'sonner'

interface LogoutButtonProps {
  className?: string
}

export function LogoutButton({ className }: LogoutButtonProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  async function handleLogout() {
    setIsLoading(true)

    try {
      const supabase = createSupabaseClient()
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error('로그아웃에 실패했습니다')
      setIsLoading(false)
    }
  }

  return (
    <button type="button" onClick={handleLogout} disabled={isLoading} className={className}>
      {isLoading ? '로그아웃 중...' : '로그아웃'}
    </button>
  )
}
