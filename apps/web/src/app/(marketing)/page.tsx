import { Suspense } from 'react'
import { DomainTile } from '@/components/domain/DomainTile'
import { SeafoodDailyPriceTable } from '@/components/domain/SeafoodDailyPriceTable'
import { getLatestBusanVisitorStat } from '@/server/visit-korea/service'
import { getAllCategories } from '@core/domain/category'
import Link from 'next/link'
import { prisma } from '@/server/db/prisma'

export const dynamic = 'force-dynamic'

async function getDomainStats() {
  try {
    const counts = await prisma.report.groupBy({
      by: ['category'],
      _count: true,
      where: { status: { not: 'REJECTED' } },
    })
    return Object.fromEntries(counts.map((c) => [c.category, c._count]))
  } catch {
    return {}
  }
}

async function getTodaySeafoodPrices() {
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return prisma.seafoodDailyPrice.findMany({
      where: { date: today },
      orderBy: [{ marketArea: 'asc' }, { itemName: 'asc' }],
    })
  } catch {
    return []
  }
}

export default async function HomePage() {
  const [stats, seafoodPrices, visitorStat] = await Promise.all([
    getDomainStats(),
    getTodaySeafoodPrices(),
    getLatestBusanVisitorStat().catch(() => null),
  ])
  const categories = getAllCategories()

  const DOMAIN_TODAY_STATS: Partial<Record<string, string>> = {
    TAXI: '심야 할증 운행 중',
    SEAFOOD: '오늘 시세 업데이트',
    STREET_FOOD: '가격 정보 확인',
    LODGING: '성수기 요금 주의',
  }

  return (
    <div className="pb-nav mx-auto max-w-2xl">
      {/* 히어로 */}
      <section className="px-4 py-8 text-center">
        <h1 className="text-2xl font-black tracking-tight text-gray-900 sm:text-3xl">
          🚨 바가지킬러
        </h1>
        <p className="mt-2 text-base font-medium text-gray-600">
          부산 여행의 즐거움, 정직한 가격에서 시작됩니다.
        </p>
        {visitorStat && (
          <p className="mt-2 text-xs text-gray-400">
            {visitorStat.label} · {visitorStat.statDate} 기준{' '}
            {Math.round(visitorStat.visitorCount).toLocaleString('ko-KR')}명
          </p>
        )}
        <div className="mt-4 flex items-center justify-center gap-3">
          <Link
            href="/report/new"
            className="rounded-xl bg-red-500 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-red-600"
          >
            📢 바가지 제보하기
          </Link>
          <Link
            href="/map"
            className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            🗺️ 지도로 보기
          </Link>
        </div>
      </section>

      {/* 4개 도메인 타일 */}
      <section className="px-4">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">
          어디서 바가지 당하셨나요?
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {categories.map((cat) => (
            <DomainTile
              key={cat}
              category={cat}
              reportCount={stats[cat] ?? 0}
              todayStat={DOMAIN_TODAY_STATS[cat]}
            />
          ))}
        </div>
      </section>

      {/* 오늘의 수산물 시세 */}
      {seafoodPrices.length > 0 && (
        <section className="mt-6 px-4">
          <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-gray-100" />}>
            <SeafoodDailyPriceTable
              prices={seafoodPrices.map((p) => ({
                itemName: p.itemName,
                marketArea: p.marketArea,
                unit: p.unit,
                lowPrice: p.lowPrice,
                highPrice: p.highPrice,
                medianPrice: p.medianPrice,
              }))}
              date={new Date().toLocaleDateString('ko-KR')}
            />
          </Suspense>
        </section>
      )}

      {/* 내 주변 경보 CTA */}
      <section className="mt-6 px-4">
        <Link
          href="/map"
          className="flex items-center justify-between rounded-2xl border border-orange-100 bg-orange-50 p-4 transition hover:bg-orange-100"
        >
          <div>
            <p className="font-bold text-orange-800">🔔 내 주변 바가지 경보</p>
            <p className="mt-0.5 text-sm text-orange-600">현재 위치 주변 제보를 확인하세요</p>
          </div>
          <span className="text-2xl">→</span>
        </Link>
      </section>
    </div>
  )
}
