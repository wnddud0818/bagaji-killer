import { NextRequest, NextResponse } from 'next/server'
import { CreateReportSchema, ReportQuerySchema } from '@core/schemas/report.schema'
import { buildReportSummary, listReports, createReport } from '@/server/db/queries/reports'
import { createSupabaseServer } from '@/server/auth/supabase-server'
import { upsertUserFromSupabase } from '@/server/db/queries/users'
import { prisma } from '@/server/db/prisma'
import { ZodError } from 'zod'

export async function GET(req: NextRequest) {
  try {
    const query = ReportQuerySchema.parse(
      Object.fromEntries(req.nextUrl.searchParams)
    )
    const reports = await listReports({
      category: query.category,
      fairness: query.fairness,
      lat: query.lat,
      lng: query.lng,
      radiusM: query.radiusM,
      limit: query.limit,
      offset: query.offset,
    })
    return NextResponse.json(reports.map(buildReportSummary))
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

    let userConnect:
      | {
          connect: {
            id: string
          }
        }
      | undefined

    const supabase = await createSupabaseServer()
    const {
      data: { user: authUser },
    } = await supabase.auth.getUser()

    if (authUser) {
      const appUser = await upsertUserFromSupabase(authUser)
      userConnect = { connect: { id: appUser.id } }
    }

    let venueConnect:
      | {
          connect: {
            id: string
          }
        }
      | undefined
    let lat = data.lat
    let lng = data.lng
    let locationLabel = data.locationLabel

    if (data.venueId) {
      const venue = await prisma.venue.findUnique({
        where: { id: data.venueId },
        select: { id: true, name: true, lat: true, lng: true },
      })

      if (!venue) {
        return NextResponse.json({ error: '업소를 찾을 수 없습니다' }, { status: 404 })
      }

      venueConnect = { connect: { id: venue.id } }
      lat = lat ?? venue.lat
      lng = lng ?? venue.lng
      locationLabel = locationLabel ?? venue.name
    }

    const report = await createReport({
      category: data.category,
      itemName: data.itemName,
      price: data.price,
      fairness: data.fairness,
      comment: data.comment,
      occurredAt: new Date(data.occurredAt),
      lat,
      lng,
      locationLabel,
      payload: data.payload,
      ...(userConnect && { user: userConnect }),
      ...(venueConnect && { venue: venueConnect }),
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
