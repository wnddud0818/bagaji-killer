import type { Metadata } from 'next'
import { StreetFoodMenuBoard } from '@/components/domain/StreetFoodMenuBoard'
import { PageShell } from '@/components/layout/PageShell'
import { CATEGORY_META } from '@core/domain/category'
import { listReports } from '@/server/db/queries/reports'
import Link from 'next/link'

export const metadata: Metadata = { title: '노점/먹거리' }

async function getStreetFoodReports() {
  try {
    return listReports({ category: 'STREET_FOOD', limit: 12 })
  } catch {
    return []
  }
}

export default async function StreetFoodPage() {
  const reports = await getStreetFoodReports()
  const meta = CATEGORY_META.STREET_FOOD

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
      area: r.venue?.name ?? '부산',
      photoUrl: payload.menuPhotoUrl,
      cashOnly: payload.cashOnlyForced ?? false,
      noPriceBoard: payload.noPriceBoard ?? false,
      createdAt: r.createdAt.toISOString(),
    }
  })

  return (
    <PageShell maxWidth="lg">
      <div className="mb-5">
        <h1 className="flex items-center gap-2 text-xl font-black text-gray-900">
          🍢 노점/먹거리
        </h1>
        <p className="mt-1 text-sm text-gray-500">{meta.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {meta.areas.map((area) => (
            <span key={area} className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
              {area}
            </span>
          ))}
        </div>
      </div>

      {menuItems.length > 0 ? (
        <StreetFoodMenuBoard items={menuItems} />
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center text-sm text-gray-400">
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
