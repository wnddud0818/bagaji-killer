import type { Metadata } from 'next'
import { StreetFoodMenuBoard } from '@/components/domain/StreetFoodMenuBoard'
import { CrowdStatusCard } from '@/components/domain/CrowdStatusCard'
import { OfficialPlaceCard } from '@/components/domain/OfficialPlaceCard'
import { PageShell } from '@/components/layout/PageShell'
import { CATEGORY_META } from '@core/domain/category'
import { listReports } from '@/server/db/queries/reports'
import { getCrowdSnapshotsByArea, getOfficialFestivalPlaces } from '@/server/visit-korea/service'
import Link from 'next/link'

export const metadata: Metadata = { title: '노점/먹거리' }
export const dynamic = 'force-dynamic'

async function getStreetFoodReports() {
  try {
    return listReports({ category: 'STREET_FOOD', limit: 12 })
  } catch {
    return []
  }
}

export default async function StreetFoodPage() {
  const meta = CATEGORY_META.STREET_FOOD
  const [reports, officialFestivals, crowdSnapshots] = await Promise.all([
    getStreetFoodReports(),
    getOfficialFestivalPlaces(3).catch(() => []),
    getCrowdSnapshotsByArea(meta.areas).catch(() => []),
  ])

  const menuItems = reports.map((r) => {
    const payload = r.payload as {
      cashOnlyForced?: boolean
      noPriceBoard?: boolean
      menuPhotoUrl?: string
    }
    return {
      id: r.id,
      itemName: r.itemName,
      price: r.price,
      area: r.venue?.name ?? r.locationLabel ?? '부산',
      photoUrl: payload.menuPhotoUrl ?? r.evidence[0]?.url,
      cashOnly: payload.cashOnlyForced ?? false,
      noPriceBoard: payload.noPriceBoard ?? false,
      createdAt: r.createdAt.toISOString(),
    }
  })

  return (
    <PageShell maxWidth="lg">
      <div className="mb-5">
        <h1 className="flex items-center gap-2 text-xl font-black text-gray-900">🍢 노점/먹거리</h1>
        <p className="mt-1 text-sm text-gray-500">{meta.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {meta.areas.map((area) => (
            <span
              key={area}
              className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700"
            >
              {area}
            </span>
          ))}
        </div>
      </div>

      <CrowdStatusCard
        snapshots={crowdSnapshots}
        title="공식 행사/혼잡 참고"
        emptyMessage="공식 행사·혼잡 정보가 아직 없습니다."
      />

      {officialFestivals.length > 0 && (
        <div className="mt-6">
          <div className="mb-3">
            <h2 className="font-bold text-gray-900">🎉 부산 공식 행사 참고</h2>
            <p className="mt-1 text-sm text-gray-500">
              행사 시즌엔 주변 먹거리 가격 편차가 커질 수 있어요.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {officialFestivals.map((place) => (
              <OfficialPlaceCard key={place.contentId} place={place} badgeLabel="공식 행사 정보" />
            ))}
          </div>
        </div>
      )}

      {menuItems.length > 0 ? (
        <StreetFoodMenuBoard className="mt-6" items={menuItems} />
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-gray-200 py-12 text-center text-sm text-gray-400">
          아직 제보된 메뉴가 없습니다.
          <br />
          메뉴판 사진을 찍어 공유해주세요!
        </div>
      )}

      <div className="mt-4">
        <Link
          href="/report/new?category=STREET_FOOD"
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-red-300 bg-red-50 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
        >
          📢 노점 가격 제보하기
        </Link>
      </div>
    </PageShell>
  )
}
