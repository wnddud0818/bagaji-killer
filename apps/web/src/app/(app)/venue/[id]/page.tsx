import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/layout/PageShell'
import { TrustBadge } from '@/components/domain/TrustBadge'
import { PriceCard } from '@/components/domain/PriceCard'
import { CATEGORY_META } from '@core/domain/category'
import { getVenueById } from '@/server/db/queries/venues'
import { computeTrust } from '@core/domain/trust'
import Link from 'next/link'

interface Props {
  params: Promise<{ id: string }>
}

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
          {venue.area && (
            <span className="text-xs text-gray-400">{venue.area}</span>
          )}
        </div>
      </div>

      {/* 제보 목록 */}
      <div>
        <h2 className="mb-3 font-bold text-gray-900">
          최근 제보 ({venue.reports.length}건)
        </h2>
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
