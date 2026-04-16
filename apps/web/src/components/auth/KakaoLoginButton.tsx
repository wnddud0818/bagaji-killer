'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseClient } from '@/server/auth/supabase-client'
import { toast } from 'sonner'

interface KakaoLoginButtonProps {
  next?: string
  className?: string
  children?: React.ReactNode
}

export function KakaoLoginButton({
  next = '/me',
  className,
  children = '카카오로 로그인',
}: KakaoLoginButtonProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  async function handleLogin() {
    setIsLoading(true)
    try {
      const supabase = createSupabaseClient()
      const redirectTo = `${window.location.origin}/api/auth/callback?next=${encodeURIComponent(next)}`
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'kakao',
        options: { redirectTo },
      })

      if (error) {
        throw error
      }

      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error('카카오 로그인 시작에 실패했습니다')
      setIsLoading(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleLogin}
      disabled={isLoading}
      className={className}
    >
      {isLoading ? '로그인 준비 중...' : children}
    </button>
  )
}
