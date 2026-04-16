import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import { reverseGeocode } from '@/server/map/kakao-geocode'

const ReverseSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
})

export async function GET(req: NextRequest) {
  try {
    const query = ReverseSchema.parse(Object.fromEntries(req.nextUrl.searchParams))
    const result = await reverseGeocode(query.lat, query.lng)

    if (!result) {
      return NextResponse.json({ error: '주소를 찾을 수 없습니다' }, { status: 404 })
    }

    return NextResponse.json(result)
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 })
    }
    console.error('[GET /api/places/reverse]', e)
    return NextResponse.json({ error: '좌표 변환에 실패했습니다' }, { status: 500 })
  }
}
