import { prisma } from '../prisma'
import type { Category, FairnessFlag, Prisma } from '@prisma/client'

export interface ListReportsOptions {
  category?: Category
  fairness?: FairnessFlag
  venueId?: string
  lat?: number
  lng?: number
  radiusM?: number
  limit?: number
  offset?: number
}

export async function listReports(opts: ListReportsOptions = {}) {
  const { category, fairness, venueId, limit = 20, offset = 0 } = opts

  const where: Prisma.ReportWhereInput = {
    status: { not: 'REJECTED' },
    ...(category && { category }),
    ...(fairness && { fairness }),
    ...(venueId && { venueId }),
  }

  // PostGIS 반경 쿼리는 raw SQL로 처리 (ST_DWithin)
  // TODO: opts.lat/lng/radiusM 있을 때 raw query로 교체
  const reports = await prisma.report.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: limit,
    skip: offset,
    include: {
      venue: { select: { name: true } },
      evidence: { select: { url: true, kind: true }, take: 3 },
      _count: { select: { votes: true } },
    },
  })

  return reports
}

export async function getReportById(id: string) {
  return prisma.report.findUnique({
    where: { id },
    include: {
      venue: true,
      evidence: true,
      votes: { select: { kind: true } },
    },
  })
}

export async function createReport(data: Prisma.ReportCreateInput) {
  return prisma.report.create({ data })
}

export async function listNearbyReports(
  lat: number,
  lng: number,
  radiusM: number,
  category?: Category
) {
  // PostGIS ST_DWithin 쿼리
  // 실제 마이그레이션 후 location 컬럼이 있을 때 사용
  const categoryFilter = category ? `AND r.category = '${category}'::\"Category\"` : ''
  const reports = await prisma.$queryRaw<{ id: string; distance: number }[]>`
    SELECT r.id, ST_Distance(r.location, ST_MakePoint(${lng}, ${lat})::geography) AS distance
    FROM "Report" r
    WHERE r.status != 'REJECTED'
      AND ST_DWithin(r.location, ST_MakePoint(${lng}, ${lat})::geography, ${radiusM})
      ${Prisma.raw(categoryFilter)}
    ORDER BY distance ASC
    LIMIT 20
  `
  return reports
}
