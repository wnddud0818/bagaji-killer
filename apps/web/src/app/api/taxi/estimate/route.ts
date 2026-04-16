import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import { estimateTaxiFare, BUSAN_DEFAULT_FARE_TABLE } from '@core/domain/taxi-fare'
import { prisma } from '@/server/db/prisma'
import { getTaxiDirections } from '@/server/map/kakao-directions'

const LegacyEstimateSchema = z.object({
  distanceM: z.coerce.number().int().positive(),
  durationSec: z.coerce.number().int().positive(),
  departAt: z.string().datetime({ offset: true }).optional(),
})

const DirectionsEstimateSchema = z.object({
  fromLat: z.coerce.number().min(-90).max(90),
  fromLng: z.coerce.number().min(-180).max(180),
  toLat: z.coerce.number().min(-90).max(90),
  toLng: z.coerce.number().min(-180).max(180),
  departAt: z.string().datetime({ offset: true }).optional(),
})

const EstimateSchema = z.union([DirectionsEstimateSchema, LegacyEstimateSchema])

export async function GET(req: NextRequest) {
  try {
    const params = EstimateSchema.parse(
      Object.fromEntries(req.nextUrl.searchParams)
    )

    // 최신 요금 테이블 조회
    let fareTable = BUSAN_DEFAULT_FARE_TABLE
    try {
      const dbTable = await prisma.taxiFareTable.findFirst({
        where: { region: '부산', effectiveTo: null },
        orderBy: { effectiveFrom: 'desc' },
      })
      if (dbTable) {
        fareTable = {
          region: dbTable.region,
          baseFare: dbTable.baseFare,
          baseDistanceM: dbTable.baseDistanceM,
          perMeterFare: dbTable.perMeterFare,
          perTimeFare: dbTable.perTimeFare,
          nightMultiplier: dbTable.nightMultiplier,
          nightStartHour: dbTable.nightStartHour,
          nightEndHour: dbTable.nightEndHour,
        }
      }
    } catch {
      // DB 연결 없을 때 기본값 사용
    }

    const departAt = params.departAt ? new Date(params.departAt) : new Date()
    let distanceM: number
    let durationSec: number
    let routeTaxiFare: number | undefined
    let provider: 'LEGACY' | 'KAKAO_DIRECTIONS'

    if ('fromLat' in params) {
      const directions = await getTaxiDirections({
        fromLat: params.fromLat,
        fromLng: params.fromLng,
        toLat: params.toLat,
        toLng: params.toLng,
      })

      distanceM = directions.distanceM
      durationSec = directions.durationSec
      routeTaxiFare = directions.taxiFare
      provider = 'KAKAO_DIRECTIONS'
    } else {
      distanceM = params.distanceM
      durationSec = params.durationSec
      provider = 'LEGACY'
    }

    const estimate = estimateTaxiFare({
      distanceM,
      durationSec,
      departAt,
      table: fareTable,
    })

    return NextResponse.json({
      ...estimate,
      distanceM,
      durationSec,
      routeTaxiFare,
      provider,
    })
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 })
    }
    console.error('[GET /api/taxi/estimate]', e)
    return NextResponse.json({ error: '서버 오류' }, { status: 500 })
  }
}
