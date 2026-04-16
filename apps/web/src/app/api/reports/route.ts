import { NextRequest, NextResponse } from 'next/server'
import { CreateReportSchema, ReportQuerySchema } from '@core/schemas/report.schema'
import { listReports, createReport } from '@/server/db/queries/reports'
import { ZodError } from 'zod'

export async function GET(req: NextRequest) {
  try {
    const query = ReportQuerySchema.parse(
      Object.fromEntries(req.nextUrl.searchParams)
    )
    const reports = await listReports({
      category: query.category,
      fairness: query.fairness,
      limit: query.limit,
      offset: query.offset,
    })
    return NextResponse.json(reports)
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 })
    }
    console.error('[GET /api/reports]', e)
    return NextResponse.json({ error: '서버 오류' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const data = CreateReportSchema.parse(body)

    const report = await createReport({
      category: data.category,
      itemName: data.itemName,
      price: data.price,
      fairness: data.fairness,
      comment: data.comment,
      occurredAt: new Date(data.occurredAt),
      lat: data.lat,
      lng: data.lng,
      payload: data.payload,
      ...(data.venueId && { venue: { connect: { id: data.venueId } } }),
    })

    return NextResponse.json({ id: report.id }, { status: 201 })
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 })
    }
    console.error('[POST /api/reports]', e)
    return NextResponse.json({ error: '서버 오류' }, { status: 500 })
  }
}
