import { NextRequest, NextResponse } from 'next/server'
import { VenueQuerySchema } from '@core/schemas/venue.schema'
import { listNearbyVenues, listVenuesByCategory } from '@/server/db/queries/venues'
import { ZodError } from 'zod'

export async function GET(req: NextRequest) {
  try {
    const query = VenueQuerySchema.parse(
      Object.fromEntries(req.nextUrl.searchParams)
    )

    // PostGIS가 없는 환경(개발 초기)에서는 카테고리 필터만 적용
    let venues
    try {
      venues = await listNearbyVenues(query.lat, query.lng, query.radiusM, query.category)
    } catch {
      // PostGIS 확장 없을 경우 fallback
      venues = await listVenuesByCategory(query.category ?? 'SEAFOOD', {
        district: query.district,
        area: query.area,
      })
    }

    return NextResponse.json(venues)
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 })
    }
    console.error('[GET /api/venues/nearby]', e)
    return NextResponse.json({ error: '서버 오류' }, { status: 500 })
  }
}
