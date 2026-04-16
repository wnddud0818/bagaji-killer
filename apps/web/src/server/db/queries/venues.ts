import { haversineDistanceM } from '@core/utils/geo'
import { prisma } from '../prisma'
import type { Category, Prisma } from '@prisma/client'

export async function listNearbyVenues(
  lat: number,
  lng: number,
  radiusM: number,
  category?: Category,
  limit = 20
) {
  const venues = await prisma.venue.findMany({
    where: {
      ...(category && { category }),
    },
    orderBy: { name: 'asc' },
  })

  return venues
    .map((venue) => ({
      ...venue,
      distance: haversineDistanceM(lat, lng, venue.lat, venue.lng),
    }))
    .filter((venue) => venue.distance <= radiusM)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)
}

export async function listVenuesByArea(area: string, category?: Category) {
  return prisma.venue.findMany({
    where: {
      area,
      ...(category && { category }),
    },
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { reports: true } },
    },
  })
}

export async function getVenueById(id: string) {
  return prisma.venue.findUnique({
    where: { id },
    include: {
      reports: {
        where: { status: { not: 'REJECTED' } },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { evidence: { take: 2, orderBy: { createdAt: 'desc' } } },
      },
      _count: { select: { reports: true } },
    },
  })
}

export async function listVenuesByCategory(
  category: Category,
  opts: { district?: string; area?: string } = {}
) {
  return prisma.venue.findMany({
    where: {
      category,
      ...(opts.district && { district: opts.district }),
      ...(opts.area && { area: opts.area }),
    },
    orderBy: { name: 'asc' },
  })
}

export async function listMapVenues(options: {
  categories?: Category[]
  lat?: number
  lng?: number
  radiusM?: number
  limit?: number
} = {}) {
  const { categories, lat, lng, radiusM = 5000, limit = 100 } = options

  const venues = await prisma.venue.findMany({
    where: {
      ...(categories && categories.length > 0 ? { category: { in: categories } } : {}),
    },
    orderBy: { name: 'asc' },
    take: limit,
    include: {
      _count: { select: { reports: true } },
    },
  })

  if (lat === undefined || lng === undefined) {
    return venues
  }

  return venues.filter((venue) => haversineDistanceM(lat, lng, venue.lat, venue.lng) <= radiusM)
}

export function buildVenueSummary(
  venue: Prisma.VenueGetPayload<{ include: { _count: { select: { reports: true } } } }>
) {
  return {
    id: venue.id,
    name: venue.name,
    category: venue.category,
    address: venue.address,
    district: venue.district,
    area: venue.area ?? undefined,
    lat: venue.lat,
    lng: venue.lng,
    trustBadge: venue.trustBadge ?? undefined,
    reportCount: venue._count.reports,
    officialSource: venue.officialSource ?? undefined,
    officialContentId: venue.officialContentId ?? undefined,
    officialContentTypeId: venue.officialContentTypeId ?? undefined,
    officialTitle: venue.officialTitle ?? undefined,
    officialImage: venue.officialImage ?? undefined,
    officialThumbnail: venue.officialThumbnail ?? undefined,
    officialOverview: venue.officialOverview ?? undefined,
    officialHomepage: venue.officialHomepage ?? undefined,
    officialTel: venue.officialTel ?? undefined,
  }
}
