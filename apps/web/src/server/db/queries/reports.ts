import { computeTrust } from '@core/domain/trust'
import { haversineDistanceM } from '@core/utils/geo'
import { prisma } from '../prisma'
import type { Prisma, Category, FairnessFlag, EvidenceKind } from '@prisma/client'
import type { ReportSummary } from '@core/domain/report'

const reportListInclude = {
  venue: { select: { id: true, name: true } },
  evidence: {
    select: { url: true, kind: true, mimeType: true, width: true, height: true },
    take: 3,
    orderBy: { createdAt: 'desc' },
  },
  _count: { select: { votes: true, evidence: true } },
} as const

type ReportListRecord = Prisma.ReportGetPayload<{
  include: typeof reportListInclude
}>

export interface ListReportsOptions {
  category?: Category
  categories?: Category[]
  fairness?: FairnessFlag
  venueId?: string
  lat?: number
  lng?: number
  radiusM?: number
  limit?: number
  offset?: number
}

function buildReportWhere(opts: ListReportsOptions): Prisma.ReportWhereInput {
  const categories =
    opts.categories && opts.categories.length > 0
      ? opts.categories
      : opts.category
        ? [opts.category]
        : undefined

  return {
    status: { not: 'REJECTED' },
    ...(categories ? { category: { in: categories } } : {}),
    ...(opts.fairness && { fairness: opts.fairness }),
    ...(opts.venueId && { venueId: opts.venueId }),
  }
}

function sortByDistance(
  reports: ReportListRecord[],
  lat: number,
  lng: number,
  radiusM: number
) {
  return reports
    .filter((report) => report.lat !== null && report.lng !== null)
    .map((report) => ({
      report,
      distance: haversineDistanceM(lat, lng, report.lat!, report.lng!),
    }))
    .filter((item) => item.distance <= radiusM)
    .sort((a, b) => {
      if (a.distance !== b.distance) return a.distance - b.distance
      return b.report.createdAt.getTime() - a.report.createdAt.getTime()
    })
    .map((item) => item.report)
}

export function buildReportSummary(report: ReportListRecord): ReportSummary {
  const trustScore = computeTrust({
    evidenceCount: report.evidence.length,
    trustVotes: 0,
    distrustVotes: 0,
    duplicateVotes: 0,
    authorTrustScore: 50,
    daysSinceReport: Math.floor((Date.now() - report.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
  })

  return {
    id: report.id,
    category: report.category,
    itemName: report.itemName,
    price: report.price,
    expectedPrice: report.expectedPrice ?? undefined,
    fairness: report.fairness,
    comment: report.comment ?? undefined,
    occurredAt: report.occurredAt.toISOString(),
    lat: report.lat ?? undefined,
    lng: report.lng ?? undefined,
    locationLabel: report.locationLabel ?? undefined,
    venueId: report.venueId ?? undefined,
    venueName: report.venue?.name ?? undefined,
    evidenceCount: report._count.evidence,
    evidencePreviewUrls: report.evidence.map((evidence) => evidence.url),
    trustScore,
    createdAt: report.createdAt.toISOString(),
  }
}

export async function listReports(opts: ListReportsOptions = {}) {
  const { lat, lng, radiusM = 5000, limit = 20, offset = 0 } = opts
  const where = buildReportWhere(opts)

  const reports = await prisma.report.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: lat !== undefined && lng !== undefined ? Math.max(limit + offset, 100) : limit,
    skip: lat !== undefined && lng !== undefined ? 0 : offset,
    include: reportListInclude,
  })

  if (lat === undefined || lng === undefined) {
    return reports
  }

  return sortByDistance(reports, lat, lng, radiusM).slice(offset, offset + limit)
}

export async function getReportById(id: string) {
  return prisma.report.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, nickname: true, trustScore: true } },
      venue: true,
      evidence: { orderBy: { createdAt: 'desc' } },
      votes: { select: { kind: true } },
    },
  })
}

export async function createReport(data: Prisma.ReportCreateInput) {
  return prisma.report.create({ data })
}

export async function createReportEvidence(
  reportId: string,
  evidence: Array<{
    kind: EvidenceKind
    url: string
    mimeType: string
    width?: number
    height?: number
  }>
) {
  if (evidence.length === 0) return

  await prisma.evidence.createMany({
    data: evidence.map((item) => ({
      reportId,
      kind: item.kind,
      url: item.url,
      mimeType: item.mimeType,
      width: item.width,
      height: item.height,
    })),
  })

  const report = await prisma.report.findUnique({
    where: { id: reportId },
    select: { category: true, payload: true },
  })

  if (!report || report.category !== 'STREET_FOOD') return

  const currentPayload =
    typeof report.payload === 'object' && report.payload !== null
      ? (report.payload as Record<string, unknown>)
      : {}

  if (typeof currentPayload.menuPhotoUrl === 'string') return

  await prisma.report.update({
    where: { id: reportId },
    data: {
      payload: {
        ...currentPayload,
        menuPhotoUrl: evidence[0]?.url,
      },
    },
  })
}
