import type { Metadata } from 'next'
import { LodgingFairPriceAlert } from '@/components/domain/LodgingFairPriceAlert'
import { PageShell } from '@/components/layout/PageShell'
import { CATEGORY_META } from '@core/domain/category'
import { listVenuesByCategory } from '@/server/db/queries/venues'
import { TrustBadge } from '@/components/domain/TrustBadge'
import Link from 'next/link'

export const metadata: Metadata = { title: '시즌/숙박' }

export default async function LodgingPage() {
  const meta = CATEGORY_META.LODGING
  const venues = await listVenuesByCategory('LODGING').catch(() => [])

  return (
    <PageShell maxWidth="lg">
      <div className="mb-5">
        <h1 className="flex items-center gap-2 text-xl font-black text-gray-900">
          🏨 시즌/숙박
        </h1>
        <p className="mt-1 text-sm text-gray-500">{meta.description}</p>
      </div>

      {/* 공정 가격 확인기 */}
      <LodgingFairPriceAlert />

      {/* 안심숙소 리스트 */}
      {venues.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 font-bold text-gray-900">🛡️ 안심숙소 리스트</h2>
          <div className="space-y-2">
            {venues.map((venue) => (
              <Link
                key={venue.id}
                href={`/venue/${venue.id}`}
                className="flex items-center justify-between rounded-xl border border-gray-100 bg-white p-4 transition hover:bg-gray-50"
              >
                <div>
                  <p className="font-semibold text-gray-900">{venue.name}</p>
                  <p className="text-sm text-gray-500">{venue.area ?? venue.district}</p>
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
          href="/report/new?category=LODGING"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-purple-300 bg-purple-50 py-3 text-sm font-semibold text-purple-700 transition hover:bg-purple-100"
        >
          📢 숙박 바가지 제보하기
        </Link>
      </div>
    </PageShell>
  )
}
