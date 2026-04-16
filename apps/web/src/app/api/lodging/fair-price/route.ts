import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import { prisma } from '@/server/db/prisma'

const FairPriceSchema = z
  .object({
    area: z.string().trim().min(1),
    checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    roomType: z.string().trim().min(1).default('스탠다드'),
  })
  .superRefine((data, ctx) => {
    if (!data.checkOut) return
    if (new Date(data.checkOut) < new Date(data.checkIn)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkOut'],
        message: '체크아웃은 체크인 이후여야 합니다',
      })
    }
  })

export async function GET(req: NextRequest) {
  try {
    const query = FairPriceSchema.parse(Object.fromEntries(req.nextUrl.searchParams))
    const checkInDate = new Date(`${query.checkIn}T00:00:00+09:00`)

    const fairPrice = await prisma.lodgingFairPrice.findFirst({
      where: {
        area: query.area,
        roomType: query.roomType,
        effectiveFrom: { lte: checkInDate },
        effectiveTo: { gte: checkInDate },
      },
      orderBy: { effectiveFrom: 'desc' },
    })

    if (!fairPrice) {
      return NextResponse.json({ error: '해당 조건의 공정 가격 기준이 없습니다' }, { status: 404 })
    }

    return NextResponse.json({
      fairMin: fairPrice.fairMin,
      fairMax: fairPrice.fairMax,
      season: fairPrice.season,
      isPeak: fairPrice.season !== '비수기',
    })
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 })
    }
    console.error('[GET /api/lodging/fair-price]', e)
    return NextResponse.json({ error: '숙박 공정 가격 조회에 실패했습니다' }, { status: 500 })
  }
}
