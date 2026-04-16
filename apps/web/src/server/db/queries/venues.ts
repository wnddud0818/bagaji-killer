import { prisma } from '../prisma'
import type { Category, Prisma } from '@prisma/client'

export async function listNearbyVenues(
  lat: number,
  lng: number,
  radiusM: number,
  category?: Category,
  limit = 20
) {
  // PostGIS ST_DWithin
  const categoryFilter = category ? `AND v.category = '${category}'::\"Category\"` : ''
  const venues = await prisma.$queryRaw<
    { id: string; name: string; distance: number }[]
  >`
    SELECT v.id, v.name, ST_Distance(v.location, ST_MakePoint(${lng}, ${lat})::geography) AS distance
    FROM "Venue" v
    WHERE ST_DWithin(v.location, ST_MakePoint(${lng}, ${lat})::geography, ${radiusM})
      ${Prisma.raw(categoryFilter)}
    ORDER BY distance ASC
    LIMIT ${limit}
  `
  return venues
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
        include: { evidence: { take: 2 } },
      },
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
