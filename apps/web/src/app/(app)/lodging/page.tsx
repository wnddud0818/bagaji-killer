import type { Metadata } from 'next'
import { LodgingFairPriceAlert } from '@/components/domain/LodgingFairPriceAlert'
import { CrowdStatusCard } from '@/components/domain/CrowdStatusCard'
import { OfficialPlaceCard } from '@/components/domain/OfficialPlaceCard'
import { PageShell } from '@/components/layout/PageShell'
import { CATEGORY_META } from '@core/domain/category'
import { listVenuesByCategory } from '@/server/db/queries/venues'
import { TrustBadge } from '@/components/domain/TrustBadge'
import { getCrowdSnapshotsByArea, getOfficialLodgingPlaces } from '@/server/visit-korea/service'
import Link from 'next/link'

export const metadata: Metadata = { title: '시즌/숙박' }
export const dynamic = 'force-dynamic'

export default async function LodgingPage() {
  const meta = CATEGORY_META.LODGING
  const [venues, officialStays, crowdSnapshots] = await Promise.all([
    listVenuesByCategory('LODGING').catch(() => []),
    getOfficialLodgingPlaces(6).catch(() => []),
    getCrowdSnapshotsByArea(meta.areas).catch(() => []),
  ])

  return (
    <PageShell maxWidth="lg">
      <div className="mb-5">
        <h1 className="flex items-center gap-2 text-xl font-black text-gray-900">🏨 시즌/숙박</h1>
        <p className="mt-1 text-sm text-gray-500">{meta.description}</p>
      </div>

      {/* 공정 가격 확인기 */}
      <LodgingFairPriceAlert />

      <div className="mt-6">
        <CrowdStatusCard
          snapshots={crowdSnapshots}
          title="공식 관광 혼잡 참고"
          emptyMessage="공식 혼잡 예측 데이터가 아직 없습니다."
        />
      </div>

      {officialStays.length > 0 && (
        <div className="mt-6">
          <div className="mb-3">
            <h2 className="font-bold text-gray-900">🏨 공식 관광 숙소 참고</h2>
            <p className="mt-1 text-sm text-gray-500">
              한국관광공사 메타데이터를 바탕으로 주변 숙소 정보를 함께 보여줍니다.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {officialStays.map((place) => (
              <OfficialPlaceCard key={place.contentId} place={place} />
            ))}
          </div>
        </div>
      )}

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
                {venue.trustBadge && <TrustBadge kind={venue.trustBadge} size="sm" />}
              </Link>
            ))}
          </div>
        </div>
      )}

      {officialStays.length === 0 && venues.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-200 py-10 text-center text-sm text-gray-400">
          내부 숙소 제보나 공식 숙소 데이터가 아직 없습니다.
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
