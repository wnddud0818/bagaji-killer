import type { Metadata } from 'next'
import { PageShell } from '@/components/layout/PageShell'
import Link from 'next/link'

export const metadata: Metadata = { title: '내 정보' }

export default function MePage() {
  // TODO: getUser() 로 세션 체크 후 로그인 유도
  return (
    <PageShell maxWidth="md">
      <h1 className="mb-6 text-xl font-black text-gray-900">내 정보</h1>

      {/* 로그인 유도 카드 (비로그인 상태) */}
      <div className="rounded-2xl border border-gray-100 bg-white p-6 text-center shadow-sm">
        <p className="text-4xl mb-3">👤</p>
        <h2 className="font-bold text-gray-900">로그인이 필요합니다</h2>
        <p className="mt-1 text-sm text-gray-500">
          로그인하면 내 제보를 관리하고<br />신뢰 점수를 쌓을 수 있습니다
        </p>
        <div className="mt-4 space-y-2">
          <button className="w-full rounded-xl bg-yellow-400 py-3 text-sm font-bold text-gray-900 transition hover:bg-yellow-500">
            카카오로 로그인
          </button>
          <button className="w-full rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50">
            이메일로 로그인
          </button>
        </div>
      </div>

      {/* 가이드 */}
      <div className="mt-6 space-y-3">
        <h3 className="font-semibold text-gray-700">바가지킬러 이용 가이드</h3>
        {[
          { icon: '🚨', title: '바가지 제보', desc: '부당 요금을 당했다면 즉시 제보하세요', href: '/report/new' },
          { icon: '🗺️', title: '지도로 확인', desc: '내 주변 바가지 제보를 지도로 확인', href: '/map' },
          { icon: '🐟', title: '수산물 시세', desc: '오늘의 시장 시세를 미리 확인', href: '/seafood' },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 transition hover:bg-gray-50"
          >
            <span className="text-2xl">{item.icon}</span>
            <div className="flex-1">
              <p className="font-semibold text-gray-900">{item.title}</p>
              <p className="text-sm text-gray-500">{item.desc}</p>
            </div>
            <span className="text-gray-300">→</span>
          </Link>
        ))}
      </div>
    </PageShell>
  )
}
