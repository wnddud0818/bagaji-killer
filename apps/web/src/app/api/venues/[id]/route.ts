import { NextRequest, NextResponse } from 'next/server'
import { buildVenueSummary, getVenueById } from '@/server/db/queries/venues'

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function GET(_req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params
    const venue = await getVenueById(id)

    if (!venue) {
      return NextResponse.json({ error: '업소를 찾을 수 없습니다' }, { status: 404 })
    }

    return NextResponse.json({
      ...buildVenueSummary(venue),
      reports: venue.reports.map((report) => ({
        id: report.id,
        category: report.category,
        itemName: report.itemName,
        price: report.price,
        expectedPrice: report.expectedPrice ?? undefined,
        fairness: report.fairness,
        comment: report.comment ?? undefined,
        createdAt: report.createdAt.toISOString(),
      })),
    })
  } catch (e) {
    console.error('[GET /api/venues/[id]]', e)
    return NextResponse.json({ error: '서버 오류' }, { status: 500 })
  }
}
