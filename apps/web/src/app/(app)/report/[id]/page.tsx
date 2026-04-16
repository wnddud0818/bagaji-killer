import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CATEGORY_META, type Category as ReportCategory } from '@core/domain/category'
import { FAIRNESS_META } from '@core/domain/report'
import { computeTrust } from '@core/domain/trust'
import { PriceCard } from '@/components/domain/PriceCard'
import { PageShell } from '@/components/layout/PageShell'
import { getReportById } from '@/server/db/queries/reports'

interface ReportDetailPageProps {
  params: Promise<{ id: string }>
}

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: ReportDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const report = await getReportById(id)
  return {
    title: report ? report.itemName : '제보를 찾을 수 없습니다',
  }
}

function renderPayloadSummary(
  category: ReportCategory,
  payload: unknown
): Array<[string, string | number | boolean | undefined]> {
  if (!payload || typeof payload !== 'object') return []
  const data = payload as Record<string, unknown>

  switch (category) {
    case 'TAXI':
      return [
        ['출발지', typeof data.fromAddress === 'string' ? data.fromAddress : undefined],
        ['목적지', typeof data.toAddress === 'string' ? data.toAddress : undefined],
        ['미터기 요금', typeof data.meterFare === 'number' ? `${data.meterFare.toLocaleString()}원` : undefined],
        ['경로 우회', data.routeDeviation ? '예' : '아니오'],
      ]
    case 'SEAFOOD':
      return [
        ['시장', typeof data.marketArea === 'string' ? data.marketArea : undefined],
        ['주장 무게', typeof data.claimedWeightG === 'number' ? `${data.claimedWeightG}g` : undefined],
        ['실제 무게', typeof data.actualWeightG === 'number' ? `${data.actualWeightG}g` : undefined],
        ['상차림비', typeof data.serviceFee === 'number' ? `${data.serviceFee.toLocaleString()}원` : undefined],
      ]
    case 'STREET_FOOD':
      return [
        ['현금 결제 강요', data.cashOnlyForced ? '있음' : '없음'],
        ['가격표 없음', data.noPriceBoard ? '있음' : '없음'],
      ]
    case 'LODGING':
      return [
        ['체크인', typeof data.checkIn === 'string' ? data.checkIn : undefined],
        ['체크아웃', typeof data.checkOut === 'string' ? data.checkOut : undefined],
        ['객실 유형', typeof data.roomType === 'string' ? data.roomType : undefined],
        ['예약 채널', typeof data.bookingChannel === 'string' ? data.bookingChannel : undefined],
      ]
    default:
      return []
  }
}

export default async function ReportDetailPage({ params }: ReportDetailPageProps) {
  const { id } = await params
  const report = await getReportById(id)

  if (!report) {
    notFound()
  }

  const trustScore = computeTrust({
    evidenceCount: report.evidence.length,
    trustVotes: report.votes.filter((vote) => vote.kind === 'TRUST').length,
    distrustVotes: report.votes.filter((vote) => vote.kind === 'DISTRUST').length,
    duplicateVotes: report.votes.filter((vote) => vote.kind === 'DUPLICATE').length,
    authorTrustScore: report.user?.trustScore ?? 50,
    daysSinceReport: Math.floor((Date.now() - report.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
  })

  const payloadRows = renderPayloadSummary(report.category, report.payload)
  const meta = CATEGORY_META[report.category]
  const fairness = FAIRNESS_META[report.fairness]

  return (
    <PageShell maxWidth="lg">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="rounded-full px-2.5 py-1 text-xs font-semibold text-white"
              style={{ backgroundColor: meta.color }}
            >
              {meta.shortLabel}
            </span>
            <span
              className="rounded-full px-2.5 py-1 text-xs font-semibold text-white"
              style={{ backgroundColor: fairness.color }}
            >
              {fairness.label}
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-black text-gray-900">{report.itemName}</h1>
          <p className="mt-1 text-sm text-gray-500">
            {report.locationLabel ?? report.venue?.name ?? '위치 정보 없음'} ·{' '}
            {report.occurredAt.toLocaleString('ko-KR')}
          </p>
        </div>
        {report.venue && (
          <Link
            href={`/venue/${report.venue.id}`}
            className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
          >
            업소 보기
          </Link>
        )}
      </div>

      <PriceCard
        itemName={report.itemName}
        price={report.price}
        expectedPrice={report.expectedPrice ?? undefined}
        fairness={report.fairness}
        venueName={report.venue?.name ?? report.locationLabel ?? undefined}
        comment={report.comment ?? undefined}
        createdAt={report.createdAt.toISOString()}
        evidenceCount={report.evidence.length}
        trustScore={trustScore}
      />

      {payloadRows.length > 0 && (
        <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-gray-900">상세 정보</h2>
          <div className="mt-4 space-y-3 text-sm">
            {payloadRows
              .filter(([, value]) => value !== undefined && value !== null && value !== '')
              .map(([label, value]) => (
                <div key={label} className="flex items-center justify-between gap-3">
                  <span className="text-gray-400">{label}</span>
                  <span className="text-right font-medium text-gray-900">{String(value)}</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {report.evidence.length > 0 && (
        <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h2 className="font-bold text-gray-900">첨부 증거</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {report.evidence.map((evidence) => (
              <div
                key={evidence.id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-gray-50"
              >
                <Image
                  src={evidence.url}
                  alt={evidence.kind}
                  width={evidence.width ?? 1200}
                  height={evidence.height ?? 900}
                  className="aspect-[4/3] h-auto w-full object-cover"
                  unoptimized
                />
                <div className="px-4 py-3 text-xs text-gray-500">
                  {evidence.kind} · {evidence.mimeType}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-gray-900">제보자 정보</h2>
        <p className="mt-3 text-sm text-gray-500">
          {report.user
            ? `${report.user.nickname} · 신뢰 점수 ${report.user.trustScore}`
            : '익명 제보'}
        </p>
      </div>
    </PageShell>
  )
}
