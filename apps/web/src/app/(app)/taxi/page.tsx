import type { Metadata } from 'next'
import { TaxiFareCalculator } from '@/components/domain/TaxiFareCalculator'
import { PageShell } from '@/components/layout/PageShell'
import { CATEGORY_META } from '@core/domain/category'
import Link from 'next/link'

export const metadata: Metadata = { title: '택시' }

export default function TaxiPage() {
  const meta = CATEGORY_META.TAXI

  return (
    <PageShell maxWidth="lg">
      {/* 헤더 */}
      <div className="mb-5">
        <h1 className="flex items-center gap-2 text-xl font-black text-gray-900">
          🚖 교통(택시)
        </h1>
        <p className="mt-1 text-sm text-gray-500">{meta.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {meta.areas.map((area) => (
            <span key={area} className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
              {area}
            </span>
          ))}
        </div>
      </div>

      {/* 요금 계산기 */}
      <TaxiFareCalculator />

      {/* 제보 유도 */}
      <div className="mt-4">
        <Link
          href="/report/new?category=TAXI"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-amber-300 bg-amber-50 py-3 text-sm font-semibold text-amber-700 transition hover:bg-amber-100"
        >
          📢 택시 바가지 제보하기
        </Link>
      </div>

      {/* 주의 안내 */}
      <div className="mt-5 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
        <h3 className="mb-2 font-semibold">🛡️ 이런 상황을 조심하세요</h3>
        <ul className="space-y-1 text-xs text-gray-500">
          <li>• 기본 경로를 벗어나 우회하는 경우</li>
          <li>• 미터기를 켜지 않고 정액 요금을 요구하는 경우</li>
          <li>• 특정 숙소·식당으로 유도하는 경우</li>
          <li>• 외국어 사용 시 웃돈을 요구하는 경우</li>
        </ul>
      </div>
    </PageShell>
  )
}
