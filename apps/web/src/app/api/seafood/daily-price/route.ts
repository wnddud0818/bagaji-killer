import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/server/db/prisma'

export async function GET(req: NextRequest) {
  try {
    const area = req.nextUrl.searchParams.get('area')

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const prices = await prisma.seafoodDailyPrice.findMany({
      where: {
        date: today,
        ...(area && { marketArea: area }),
      },
      orderBy: [{ marketArea: 'asc' }, { itemName: 'asc' }],
    })

    return NextResponse.json(prices)
  } catch (e) {
    console.error('[GET /api/seafood/daily-price]', e)
    return NextResponse.json({ error: '서버 오류' }, { status: 500 })
  }
}
