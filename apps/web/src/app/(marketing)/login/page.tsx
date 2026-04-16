import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { KakaoLoginButton } from '@/components/auth/KakaoLoginButton'
import { getUser } from '@/server/auth/session'

export const metadata: Metadata = { title: '로그인' }
export const dynamic = 'force-dynamic'

interface LoginPageProps {
  searchParams: Promise<{ error?: string; next?: string }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const authUser = await getUser()
  if (authUser) {
    redirect('/me')
  }

  const { error, next } = await searchParams

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-3xl border border-gray-100 bg-white p-8 text-center shadow-sm">
        <p className="text-5xl">👋</p>
        <h1 className="mt-4 text-2xl font-black text-gray-900">바가지킬러 로그인</h1>
        <p className="mt-2 text-sm leading-6 text-gray-500">
          로그인하면 내 제보를 계정과 연결하고, 이후 신뢰 점수를 쌓아갈 수 있습니다.
          익명 제보는 로그인 없이도 계속 가능합니다.
        </p>

        {error && (
          <div className="mt-4 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            로그인 처리에 실패했습니다. 다시 시도해주세요.
          </div>
        )}

        <div className="mt-6 space-y-3">
          <KakaoLoginButton
            next={next ?? '/me'}
            className="w-full rounded-xl bg-yellow-400 py-3 text-sm font-bold text-gray-900 transition hover:bg-yellow-500"
          />
          <Link
            href="/report/new"
            className="block w-full rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
          >
            로그인 없이 제보하러 가기
          </Link>
        </div>
      </div>
    </div>
  )
}
