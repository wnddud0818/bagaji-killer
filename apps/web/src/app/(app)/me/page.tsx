import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/layout/PageShell'
import { KakaoLoginButton } from '@/components/auth/KakaoLoginButton'
import { LogoutButton } from '@/components/auth/LogoutButton'
import { getUser } from '@/server/auth/session'
import { getUserBySupabaseId, upsertUserFromSupabase } from '@/server/db/queries/users'
import { prisma } from '@/server/db/prisma'

export const metadata: Metadata = { title: '내 정보' }
export const dynamic = 'force-dynamic'

export default async function MePage() {
  const authUser = await getUser()

  if (!authUser) {
    return (
      <PageShell maxWidth="md">
        <h1 className="mb-6 text-xl font-black text-gray-900">내 정보</h1>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm">
          <p className="mb-3 text-4xl">👤</p>
          <h2 className="font-bold text-gray-900">로그인이 필요합니다</h2>
          <p className="mt-1 text-sm text-gray-500">
            로그인하면 내 제보를 계정과 연결하고
            <br />
            신뢰 점수를 쌓을 수 있습니다.
          </p>
          <div className="mt-4 space-y-2">
            <KakaoLoginButton
              className="w-full rounded-xl bg-yellow-400 py-3 text-sm font-bold text-gray-900 transition hover:bg-yellow-500"
            />
            <Link
              href="/report/new"
              className="block w-full rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              익명으로 제보하기
            </Link>
          </div>
        </div>
      </PageShell>
    )
  }

  const appUser = (await getUserBySupabaseId(authUser.id)) ?? (await upsertUserFromSupabase(authUser))
  const reportCount = await prisma.report.count({
    where: { userId: appUser.id },
  })

  return (
    <PageShell maxWidth="md">
      <h1 className="mb-6 text-xl font-black text-gray-900">내 정보</h1>

      <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-gray-400">로그인 계정</p>
            <h2 className="mt-1 text-xl font-black text-gray-900">{appUser.nickname}</h2>
            <p className="mt-1 text-sm text-gray-500">{authUser.email ?? '카카오 계정'}</p>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            인증 사용자
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-gray-50 p-4">
            <p className="text-xs text-gray-400">작성한 제보</p>
            <p className="mt-1 text-2xl font-black text-gray-900">{reportCount}</p>
          </div>
          <div className="rounded-2xl bg-gray-50 p-4">
            <p className="text-xs text-gray-400">신뢰 점수</p>
            <p className="mt-1 text-2xl font-black text-gray-900">{appUser.trustScore}</p>
          </div>
        </div>

        <div className="mt-5 flex gap-2">
          <Link
            href="/report/new"
            className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-red-600"
          >
            새 제보 작성
          </Link>
          <LogoutButton className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50" />
        </div>
      </div>
    </PageShell>
  )
}
