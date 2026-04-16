import { NextRequest, NextResponse } from 'next/server'
import { computeTrust } from '@core/domain/trust'
import { getReportById } from '@/server/db/queries/reports'

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function GET(_req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params
    const report = await getReportById(id)

    if (!report) {
      return NextResponse.json({ error: '제보를 찾을 수 없습니다' }, { status: 404 })
    }

    const trustScore = computeTrust({
      evidenceCount: report.evidence.length,
      trustVotes: report.votes.filter((vote) => vote.kind === 'TRUST').length,
      distrustVotes: report.votes.filter((vote) => vote.kind === 'DISTRUST').length,
      duplicateVotes: report.votes.filter((vote) => vote.kind === 'DUPLICATE').length,
      authorTrustScore: report.user?.trustScore ?? 50,
      daysSinceReport: Math.floor((Date.now() - report.createdAt.getTime()) / (1000 * 60 * 60 * 24)),
    })

    return NextResponse.json({
      id: report.id,
      category: report.category,
      itemName: report.itemName,
      price: report.price,
      expectedPrice: report.expectedPrice ?? undefined,
      fairness: report.fairness,
      comment: report.comment ?? undefined,
      occurredAt: report.occurredAt.toISOString(),
      createdAt: report.createdAt.toISOString(),
      lat: report.lat ?? undefined,
      lng: report.lng ?? undefined,
      locationLabel: report.locationLabel ?? undefined,
      status: report.status,
      payload: report.payload,
      venue: report.venue
        ? {
            id: report.venue.id,
            name: report.venue.name,
            address: report.venue.address,
            district: report.venue.district,
            area: report.venue.area ?? undefined,
            lat: report.venue.lat,
            lng: report.venue.lng,
          }
        : null,
      user: report.user
        ? {
            id: report.user.id,
            nickname: report.user.nickname,
            trustScore: report.user.trustScore,
          }
        : null,
      evidenceCount: report.evidence.length,
      evidencePreviewUrls: report.evidence.map((item) => item.url),
      evidence: report.evidence.map((item) => ({
        id: item.id,
        kind: item.kind,
        url: item.url,
        mimeType: item.mimeType,
        width: item.width ?? undefined,
        height: item.height ?? undefined,
      })),
      trustScore,
    })
  } catch (e) {
    console.error('[GET /api/reports/[id]]', e)
    return NextResponse.json({ error: '서버 오류' }, { status: 500 })
  }
}
