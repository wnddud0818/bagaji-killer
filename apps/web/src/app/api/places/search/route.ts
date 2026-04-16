import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import { searchPlaces } from '@/server/map/kakao-geocode'

const SearchPlacesSchema = z.object({
  query: z.string().trim().min(1),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
})

export async function GET(req: NextRequest) {
  try {
    const query = SearchPlacesSchema.parse(Object.fromEntries(req.nextUrl.searchParams))
    const places = await searchPlaces(query.query, query.lat, query.lng)
    return NextResponse.json(places)
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 })
    }
    console.error('[GET /api/places/search]', e)
    return NextResponse.json({ error: '장소 검색에 실패했습니다' }, { status: 500 })
  }
}
