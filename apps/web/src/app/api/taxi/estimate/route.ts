import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import { estimateTaxiFare, BUSAN_DEFAULT_FARE_TABLE } from '@core/domain/taxi-fare'
import { prisma } from '@/server/db/prisma'

const EstimateSchema = z.object({
  distanceM: z.coerce.number().int().positive(),
  durationSec: z.coerce.number().int().positive(),
  departAt: z.string().datetime({ offset: true }).optional(),
})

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

    const estimate = estimateTaxiFare({
      distanceM: params.distanceM,
      durationSec: params.durationSec,
      departAt: params.departAt ? new Date(params.departAt) : new Date(),
      table: fareTable,
    })

    return NextResponse.json(estimate)
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 })
    }
    console.error('[GET /api/taxi/estimate]', e)
    return NextResponse.json({ error: '서버 오류' }, { status: 500 })
  }
}
