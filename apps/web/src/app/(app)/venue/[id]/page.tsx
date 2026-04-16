import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/layout/PageShell'
import { TrustBadge } from '@/components/domain/TrustBadge'
import { PriceCard } from '@/components/domain/PriceCard'
import { CrowdStatusCard } from '@/components/domain/CrowdStatusCard'
import { CATEGORY_META } from '@core/domain/category'
import { getVenueById } from '@/server/db/queries/venues'
import { computeTrust } from '@core/domain/trust'
import {
  getCrowdSnapshotsByArea,
  getRelatedPlacesForVenue,
  getVenueOfficialDetails,
} from '@/server/visit-korea/service'
import Link from 'next/link'
import Image from 'next/image'

interface Props {
  params: Promise<{ id: string }>
}

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const venue = await getVenueById(id)
  if (!venue) return { title: '업소를 찾을 수 없습니다' }
  return { title: venue.name }
}

export default async function VenuePage({ params }: Props) {
  const { id } = await params
  const venue = await getVenueById(id)
  if (!venue) notFound()

  const meta = CATEGORY_META[venue.category]
  const [officialDetails, relatedPlaces, crowdSnapshots] = await Promise.all([
    getVenueOfficialDetails(venue).catch(() => null),
    getRelatedPlacesForVenue(venue).catch(() => []),
    getCrowdSnapshotsByArea([venue.area ?? venue.name]).catch(() => []),
  ])

  return (
    <PageShell maxWidth="lg">
      {/* 업소 헤더 */}
      <div className="mb-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <h1 className="text-xl font-black text-gray-900">{venue.name}</h1>
            <p className="mt-0.5 text-sm text-gray-500">{venue.address}</p>
          </div>
          {venue.trustBadge && <TrustBadge kind={venue.trustBadge} />}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span
            className="rounded-full px-2.5 py-0.5 text-xs font-medium text-white"
            style={{ backgroundColor: meta.color }}
          >
            {meta.shortLabel}
          </span>
          {venue.area && <span className="text-xs text-gray-400">{venue.area}</span>}
        </div>
      </div>

      {officialDetails && (
        <div className="mb-6 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          {officialDetails.image && (
            <div className="relative aspect-[16/9] bg-gray-50">
              <Image
                src={officialDetails.image}
                alt={officialDetails.title}
                fill
                className="object-cover"
                sizes="100vw"
              />
            </div>
          )}
          <div className="space-y-3 p-5">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                공식 관광정보
              </span>
              {officialDetails.tel && (
                <span className="text-xs text-gray-400">{officialDetails.tel}</span>
              )}
            </div>
            {officialDetails.overview && (
              <p className="text-sm leading-6 text-gray-600">{officialDetails.overview}</p>
            )}
            {officialDetails.homepage && (
              <p className="text-xs text-gray-400">{officialDetails.homepage}</p>
            )}
          </div>
        </div>
      )}

      <div className="mb-6">
        <CrowdStatusCard
          snapshots={crowdSnapshots}
          title="이 주변 공식 혼잡 참고"
          emptyMessage="이 장소 주변 공식 혼잡 예측은 아직 없습니다."
        />
      </div>

      {/* 제보 목록 */}
      <div>
        <h2 className="mb-3 font-bold text-gray-900">최근 제보 ({venue.reports.length}건)</h2>
        {venue.reports.length > 0 ? (
          <div className="space-y-3">
            {venue.reports.map((report) => {
              const trustScore = computeTrust({
                evidenceCount: report.evidence.length,
                trustVotes: 0,
                distrustVotes: 0,
                duplicateVotes: 0,
                authorTrustScore: 50,
                daysSinceReport: Math.floor(
                  (Date.now() - report.createdAt.getTime()) / (1000 * 60 * 60 * 24)
                ),
              })
              return (
                <PriceCard
                  key={report.id}
                  itemName={report.itemName}
                  price={report.price}
                  expectedPrice={report.expectedPrice ?? undefined}
                  fairness={report.fairness}
                  comment={report.comment ?? undefined}
                  createdAt={report.createdAt.toISOString()}
                  evidenceCount={report.evidence.length}
                  trustScore={trustScore}
                />
              )
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-gray-200 py-8 text-center text-sm text-gray-400">
            아직 제보가 없습니다
          </div>
        )}
      </div>

      {relatedPlaces.length > 0 && (
        <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-3">
            <h2 className="font-bold text-gray-900">📍 근처 공식 대안 장소</h2>
            <p className="mt-1 text-sm text-gray-500">
              관광공사 연관 관광지 데이터를 바탕으로 주변 대안 장소를 보여줍니다.
            </p>
          </div>
          <div className="space-y-2">
            {relatedPlaces.map((place) => (
              <div
                key={place.id}
                className="flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-gray-900">{place.title}</p>
                  <p className="text-xs text-gray-500">
                    {[place.categoryLabel, place.district].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <span className="rounded-full bg-gray-50 px-2 py-1 text-xs font-medium text-gray-500">
                  #{place.rank}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5">
        <Link
          href={`/report/new?venueId=${venue.id}&category=${venue.category}`}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-500 py-3 text-sm font-bold text-white transition hover:bg-red-600"
        >
          📢 이 가게 제보하기
        </Link>
      </div>
    </PageShell>
  )
}
