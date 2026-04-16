import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import { FAIRNESS_META } from '@core/domain/report'
import { buildReportSummary, listReports } from '@/server/db/queries/reports'
import { listMapVenues } from '@/server/db/queries/venues'

const MapMarkersSchema = z.object({
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusM: z.coerce.number().int().min(100).max(20000).default(5000),
})

export async function GET(req: NextRequest) {
  try {
    const query = MapMarkersSchema.parse(Object.fromEntries(req.nextUrl.searchParams))

    const [reportRecords, venueRecords] = await Promise.all([
      listReports({
        lat: query.lat,
        lng: query.lng,
        radiusM: query.radiusM,
        limit: 80,
      }),
      listMapVenues({
        lat: query.lat,
        lng: query.lng,
        radiusM: query.radiusM,
        limit: 80,
      }),
    ])

    const reportMarkers = reportRecords
      .map(buildReportSummary)
      .filter((report) => report.lat !== undefined && report.lng !== undefined)
      .map((report) => ({
        id: report.id,
        type: 'REPORT' as const,
        category: report.category,
        lat: report.lat!,
        lng: report.lng!,
        title: report.itemName,
        subtitle:
          [report.locationLabel ?? report.venueName, FAIRNESS_META[report.fairness].label]
            .filter(Boolean)
            .join(' · ') || '사용자 제보',
        href: `/report/${report.id}`,
        fairness: report.fairness,
      }))

    const venueMarkers = venueRecords.map((venue) => ({
      id: venue.id,
      type: 'VENUE' as const,
      category: venue.category,
      lat: venue.lat,
      lng: venue.lng,
      title: venue.name,
      subtitle: [venue.area ?? venue.district, `${venue._count.reports}건 제보`].join(' · '),
      href: `/venue/${venue.id}`,
      trustBadge: venue.trustBadge ?? undefined,
    }))

    return NextResponse.json([...venueMarkers, ...reportMarkers])
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 })
    }
    console.error('[GET /api/map/markers]', e)
    return NextResponse.json({ error: '마커를 불러오지 못했습니다' }, { status: 500 })
  }
}
