import type { Metadata } from 'next'
import { SeafoodDailyPriceTable } from '@/components/domain/SeafoodDailyPriceTable'
import { TrustBadge } from '@/components/domain/TrustBadge'
import { PageShell } from '@/components/layout/PageShell'
import { CATEGORY_META } from '@core/domain/category'
import { prisma } from '@/server/db/prisma'
import { listVenuesByCategory } from '@/server/db/queries/venues'
import Link from 'next/link'

export const metadata: Metadata = { title: '수산물 시세' }
export const dynamic = 'force-dynamic'

async function getSeafoodData() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [prices, venues] = await Promise.all([
    prisma.seafoodDailyPrice.findMany({
      where: { date: today },
      orderBy: [{ marketArea: 'asc' }, { itemName: 'asc' }],
    }),
    listVenuesByCategory('SEAFOOD'),
  ])

  return { prices, venues }
}

export default async function SeafoodPage() {
  const { prices, venues } = await getSeafoodData()
  const meta = CATEGORY_META.SEAFOOD

  return (
    <PageShell maxWidth="lg">
      <div className="mb-5">
        <h1 className="flex items-center gap-2 text-xl font-black text-gray-900">
          🐠 수산물(회/대게)
        </h1>
        <p className="mt-1 text-sm text-gray-500">{meta.description}</p>
      </div>

      {/* 시세 테이블 */}
      {prices.length > 0 ? (
        <SeafoodDailyPriceTable
          prices={prices.map((p) => ({ ...p }))}
          date={new Date().toLocaleDateString('ko-KR')}
        />
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center text-sm text-gray-400">
          오늘 시세 정보가 아직 없습니다.
          <br />
          첫 번째로 시세를 제보해주세요!
        </div>
      )}

      {/* 양심저울 인증 업소 */}
      {venues.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 font-bold text-gray-900">🏪 주요 시장 업소</h2>
          <div className="space-y-2">
            {venues.map((venue) => (
              <Link
                key={venue.id}
                href={`/venue/${venue.id}`}
                className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4 transition hover:bg-gray-50"
              >
                <div>
                  <p className="font-semibold text-gray-900">{venue.name}</p>
                  <p className="text-sm text-gray-500">{venue.area}</p>
                </div>
                {venue.trustBadge && (
                  <TrustBadge kind={venue.trustBadge} size="sm" />
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4">
        <Link
          href="/report/new?category=SEAFOOD"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-blue-300 bg-blue-50 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
        >
          📢 수산물 바가지 제보하기
        </Link>
      </div>
    </PageShell>
  )
}
