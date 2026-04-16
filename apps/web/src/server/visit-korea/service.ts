import type { Category, Prisma, Venue } from '@prisma/client'
import { prisma } from '@/server/db/prisma'
import { BUSAN_MAP_CENTER } from '@/lib/constants'
import {
  getDetailCommon,
  getDetailImage,
  hasVisitKoreaServiceKey,
  listBusanAreaBased,
  listBusanFestivals,
  listBusanLocationBased,
  listBusanStay,
  listCrowdForecast,
  listLocalVisitorStats,
  listMetroVisitorStats,
  searchBusanKeyword,
  searchRelatedKeywords,
  type VisitKoreaCrowdItem,
  type VisitKoreaDetailCommonItem,
  type VisitKoreaListItem,
  type VisitKoreaRelatedItem,
} from './client'
import {
  BUSAN_AREA_CD,
  BUSAN_CROWD_TARGETS,
  VISIT_KOREA_CONTENT_TYPE,
  currentYearDateRange,
  currentYearMonth,
  getBusanSignguCode,
  getCrowdTargetByArea,
  normalizePlaceName,
  parseDistrictFromAddress,
} from './constants'

export type OfficialPlaceKind =
  | 'tourist'
  | 'festival'
  | 'lodging'
  | 'food'
  | 'culture'
  | 'leisure'
  | 'shopping'

export interface OfficialPlaceSummary {
  id: string
  source: 'VISIT_KOREA'
  title: string
  contentId: string
  contentTypeId: number
  kind: OfficialPlaceKind
  district?: string
  areaCode?: string
  signguCode?: string
  address?: string
  lat?: number
  lng?: number
  tel?: string
  homepage?: string
  image?: string
  thumbnail?: string
  overview?: string
}

export interface CrowdSnapshot {
  attractionName: string
  areaLabel: string
  district?: string
  date: string
  rate: number
  label: '여유' | '보통' | '붐빔'
}

export interface RelatedPlaceSummary {
  id: string
  title: string
  district?: string
  categoryLabel?: string
  rank: number
}

export interface VisitorStatSummary {
  scopeType: 'METRO' | 'LOCAL'
  areaCode: string
  signguCode?: string
  statDate: string
  visitorCount: number
  label: string
}

const OFFICIAL_PLACE_TYPES = [
  VISIT_KOREA_CONTENT_TYPE.TOURIST_SPOT,
  VISIT_KOREA_CONTENT_TYPE.FESTIVAL,
  VISIT_KOREA_CONTENT_TYPE.LODGING,
  VISIT_KOREA_CONTENT_TYPE.FOOD,
] as const

type VenueKeywordLookup = Pick<Venue, 'name' | 'area' | 'officialTitle'>

function toNumber(value: unknown) {
  const numeric = Number(value)
  return Number.isFinite(numeric) ? numeric : undefined
}

function toDateString(value: string | undefined) {
  if (!value || value.length < 8) return undefined
  return `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`
}

function toPlainText(value: string | undefined) {
  if (!value) return undefined

  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

function toPrismaJson(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue
}

function getOfficialPlaceKind(contentTypeId: number): OfficialPlaceKind {
  switch (contentTypeId) {
    case VISIT_KOREA_CONTENT_TYPE.LODGING:
      return 'lodging'
    case VISIT_KOREA_CONTENT_TYPE.FOOD:
      return 'food'
    case VISIT_KOREA_CONTENT_TYPE.FESTIVAL:
      return 'festival'
    case VISIT_KOREA_CONTENT_TYPE.CULTURE:
      return 'culture'
    case VISIT_KOREA_CONTENT_TYPE.LEISURE:
      return 'leisure'
    case VISIT_KOREA_CONTENT_TYPE.SHOPPING:
      return 'shopping'
    default:
      return 'tourist'
  }
}

function toOfficialPlace(
  item: VisitKoreaListItem | VisitKoreaDetailCommonItem,
  detail?: VisitKoreaDetailCommonItem
) {
  const contentId = String(detail?.contentid ?? item.contentid ?? '')
  const contentTypeId = Number(detail?.contenttypeid ?? item.contenttypeid ?? 0)
  const addr1 = detail?.addr1 ?? item.addr1
  const addr2 = detail?.addr2 ?? item.addr2

  const place: OfficialPlaceSummary = {
    id: `visit-korea:${contentId}`,
    source: 'VISIT_KOREA',
    title: detail?.title ?? item.title ?? '이름 없는 관광지',
    contentId,
    contentTypeId,
    kind: getOfficialPlaceKind(contentTypeId),
    district: parseDistrictFromAddress(addr1),
    areaCode: BUSAN_AREA_CD,
    signguCode: getBusanSignguCode(parseDistrictFromAddress(addr1)),
    address: [addr1, addr2].filter(Boolean).join(' '),
    lat: toNumber(detail?.mapy ?? item.mapy),
    lng: toNumber(detail?.mapx ?? item.mapx),
    tel: detail?.tel ?? item.tel,
    homepage: toPlainText(detail?.homepage),
    image: detail?.firstimage ?? item.firstimage,
    thumbnail: detail?.firstimage2 ?? item.firstimage2,
    overview: toPlainText(detail?.overview),
  }

  return place
}

function normalizeCrowdRate(item: VisitKoreaCrowdItem) {
  const numeric = toNumber(item.cnctrRate)
  if (numeric === undefined) return undefined
  return numeric <= 1 ? numeric * 100 : numeric
}

function getCrowdLabel(rate: number): CrowdSnapshot['label'] {
  if (rate >= 70) return '붐빔'
  if (rate >= 40) return '보통'
  return '여유'
}

async function upsertOfficialPlaces(places: OfficialPlaceSummary[]) {
  for (const place of places) {
    await prisma.tourOfficialPlace.upsert({
      where: { contentId: place.contentId },
      update: {
        contentTypeId: place.contentTypeId,
        title: place.title,
        district: place.district,
        areaCode: place.areaCode,
        signguCode: place.signguCode,
        addr1: place.address,
        lat: place.lat,
        lng: place.lng,
        tel: place.tel,
        homepage: place.homepage,
        image: place.image,
        thumbnail: place.thumbnail,
        overview: place.overview,
        raw: toPrismaJson(place),
      },
      create: {
        contentId: place.contentId,
        contentTypeId: place.contentTypeId,
        title: place.title,
        district: place.district,
        areaCode: place.areaCode,
        signguCode: place.signguCode,
        addr1: place.address,
        lat: place.lat,
        lng: place.lng,
        tel: place.tel,
        homepage: place.homepage,
        image: place.image,
        thumbnail: place.thumbnail,
        overview: place.overview,
        raw: toPrismaJson(place),
      },
    })
  }
}

async function saveVisitorStat(input: {
  scopeType: 'METRO' | 'LOCAL'
  areaCode: string
  signguCode?: string
  statDate: string
  visitorCount: number
  raw: unknown
}) {
  const existing = await prisma.tourVisitorStat.findFirst({
    where: {
      scopeType: input.scopeType,
      areaCode: input.areaCode,
      signguCode: input.signguCode ?? null,
      statDate: new Date(input.statDate),
    },
    select: { id: true },
  })

  if (existing) {
    return prisma.tourVisitorStat.update({
      where: { id: existing.id },
      data: {
        visitorCount: input.visitorCount,
        raw: toPrismaJson(input.raw),
      },
    })
  }

  return prisma.tourVisitorStat.create({
    data: {
      scopeType: input.scopeType,
      areaCode: input.areaCode,
      signguCode: input.signguCode,
      statDate: new Date(input.statDate),
      visitorCount: input.visitorCount,
      raw: toPrismaJson(input.raw),
    },
  })
}

async function saveCrowdForecast(input: {
  sourcePlaceName: string
  areaCode: string
  signguCode?: string
  forecastDate: string
  crowdRate: number
  raw: unknown
}) {
  const existing = await prisma.tourCrowdForecast.findFirst({
    where: {
      sourcePlaceName: input.sourcePlaceName,
      areaCode: input.areaCode,
      signguCode: input.signguCode ?? null,
      forecastDate: new Date(input.forecastDate),
    },
    select: { id: true },
  })

  if (existing) {
    return prisma.tourCrowdForecast.update({
      where: { id: existing.id },
      data: {
        crowdRate: input.crowdRate,
        raw: toPrismaJson(input.raw),
      },
    })
  }

  return prisma.tourCrowdForecast.create({
    data: {
      sourcePlaceName: input.sourcePlaceName,
      areaCode: input.areaCode,
      signguCode: input.signguCode,
      forecastDate: new Date(input.forecastDate),
      crowdRate: input.crowdRate,
      raw: toPrismaJson(input.raw),
    },
  })
}

async function fetchDetailedOfficialPlaces(items: VisitKoreaListItem[]) {
  const detailedPlaces = await Promise.all(
    items
      .filter((item) => item.contentid && item.contenttypeid)
      .map(async (item) => {
        const contentId = String(item.contentid)
        try {
          const [{ items: detailItems }, { items: imageItems }] = await Promise.all([
            getDetailCommon(contentId),
            getDetailImage(contentId),
          ])
          const detail = detailItems[0]
          const image = imageItems[0]
          const place = toOfficialPlace(item, detail)

          if (image?.originimgurl && !place.image) {
            place.image = image.originimgurl
          }
          if (image?.smallimageurl && !place.thumbnail) {
            place.thumbnail = image.smallimageurl
          }

          return place
        } catch {
          return toOfficialPlace(item)
        }
      })
  )

  return detailedPlaces.filter((place) => place.contentId)
}

function toSummaryFromCache(
  place: Awaited<ReturnType<typeof prisma.tourOfficialPlace.findMany>>[number]
): OfficialPlaceSummary {
  return {
    id: `visit-korea:${place.contentId}`,
    source: 'VISIT_KOREA',
    title: place.title,
    contentId: place.contentId,
    contentTypeId: place.contentTypeId,
    kind: getOfficialPlaceKind(place.contentTypeId),
    district: place.district ?? undefined,
    areaCode: place.areaCode ?? undefined,
    signguCode: place.signguCode ?? undefined,
    address: [place.addr1, place.addr2].filter(Boolean).join(' ') || undefined,
    lat: place.lat ?? undefined,
    lng: place.lng ?? undefined,
    tel: place.tel ?? undefined,
    homepage: place.homepage ?? undefined,
    image: place.image ?? undefined,
    thumbnail: place.thumbnail ?? undefined,
    overview: place.overview ?? undefined,
  }
}

export function getOfficialCategoryHint(place: OfficialPlaceSummary): Category | null {
  if (place.kind === 'lodging') return 'LODGING'
  if (place.kind === 'food' || place.kind === 'festival') return 'STREET_FOOD'
  return null
}

export async function syncVisitKoreaOfficialPlaces() {
  if (!hasVisitKoreaServiceKey()) return []

  const { start, end } = currentYearDateRange()
  const [{ items: tourist }, { items: festivals }, { items: stays }, { items: food }] =
    await Promise.all([
      listBusanAreaBased({
        contentTypeId: VISIT_KOREA_CONTENT_TYPE.TOURIST_SPOT,
        numOfRows: 18,
      }),
      listBusanFestivals({ startDate: start, endDate: end, numOfRows: 10 }),
      listBusanStay({ numOfRows: 18 }),
      listBusanAreaBased({
        contentTypeId: VISIT_KOREA_CONTENT_TYPE.FOOD,
        numOfRows: 18,
      }),
    ])

  const merged = [...tourist, ...festivals, ...stays, ...food]
  const detailedPlaces = await fetchDetailedOfficialPlaces(merged)
  await upsertOfficialPlaces(detailedPlaces)

  return detailedPlaces
}

export async function getOfficialPlaces(
  options: {
    contentTypes?: readonly number[]
    limit?: number
  } = {}
) {
  const contentTypes = options.contentTypes ?? OFFICIAL_PLACE_TYPES
  const limit = options.limit ?? 24

  const cached = await prisma.tourOfficialPlace.findMany({
    where: { contentTypeId: { in: [...contentTypes] } },
    orderBy: [{ updatedAt: 'desc' }, { title: 'asc' }],
    take: limit,
  })

  if (cached.length > 0) {
    return cached.map(toSummaryFromCache)
  }

  if (!hasVisitKoreaServiceKey()) return []

  const synced = await syncVisitKoreaOfficialPlaces()
  return synced.filter((place) => contentTypes.includes(place.contentTypeId)).slice(0, limit)
}

export async function getOfficialLodgingPlaces(limit = 8) {
  return getOfficialPlaces({
    contentTypes: [VISIT_KOREA_CONTENT_TYPE.LODGING],
    limit,
  })
}

export async function getOfficialFestivalPlaces(limit = 4) {
  return getOfficialPlaces({
    contentTypes: [VISIT_KOREA_CONTENT_TYPE.FESTIVAL],
    limit,
  })
}

export async function getOfficialMapPlaces() {
  const cached = await prisma.tourOfficialPlace.findMany({
    where: { contentTypeId: { in: [...OFFICIAL_PLACE_TYPES] } },
    orderBy: [{ contentTypeId: 'asc' }, { title: 'asc' }],
    take: 60,
  })

  if (cached.length > 0) {
    return cached.map(toSummaryFromCache).filter((place) => place.lat && place.lng)
  }

  if (!hasVisitKoreaServiceKey()) return []

  const results = await Promise.all(
    OFFICIAL_PLACE_TYPES.map((contentTypeId) =>
      listBusanLocationBased({
        mapX: BUSAN_MAP_CENTER.lng,
        mapY: BUSAN_MAP_CENTER.lat,
        radius: 20_000,
        contentTypeId,
        numOfRows: contentTypeId === VISIT_KOREA_CONTENT_TYPE.LODGING ? 18 : 12,
      })
    )
  )

  const merged = results.flatMap((result) => result.items)
  const detailedPlaces = await fetchDetailedOfficialPlaces(merged)
  await upsertOfficialPlaces(detailedPlaces)
  return detailedPlaces.filter((place) => place.lat && place.lng)
}

export async function syncBusanVisitorStats(days = 7) {
  if (!hasVisitKoreaServiceKey()) return []

  const end = new Date()
  const start = new Date()
  start.setDate(end.getDate() - Math.max(days - 1, 0))

  const toYmd = (value: Date) =>
    `${value.getFullYear()}${String(value.getMonth() + 1).padStart(2, '0')}${String(
      value.getDate()
    ).padStart(2, '0')}`

  const [metro, local] = await Promise.all([
    listMetroVisitorStats({ startYmd: toYmd(start), endYmd: toYmd(end), numOfRows: 200 }),
    listLocalVisitorStats({ startYmd: toYmd(start), endYmd: toYmd(end), numOfRows: 800 }),
  ])

  const visitorStats: VisitorStatSummary[] = []

  for (const item of metro.items) {
    if (item.areaCode !== BUSAN_AREA_CD) continue
    const statDate = toDateString(item.baseYmd)
    const visitorCount = toNumber(item.touNum)
    if (!statDate || visitorCount === undefined) continue

    await saveVisitorStat({
      scopeType: 'METRO',
      areaCode: BUSAN_AREA_CD,
      statDate,
      visitorCount,
      raw: item,
    })

    visitorStats.push({
      scopeType: 'METRO',
      areaCode: BUSAN_AREA_CD,
      statDate,
      visitorCount,
      label: item.areaNm ?? '부산',
    })
  }

  for (const item of local.items) {
    const signguCode = item.signguCode
    const visitorCount = toNumber(item.touNum)
    const statDate = toDateString(item.baseYmd)
    if (!signguCode?.startsWith(BUSAN_AREA_CD) || visitorCount === undefined || !statDate) {
      continue
    }

    await saveVisitorStat({
      scopeType: 'LOCAL',
      areaCode: BUSAN_AREA_CD,
      signguCode,
      statDate,
      visitorCount,
      raw: item,
    })
  }

  return visitorStats
}

export async function getLatestBusanVisitorStat() {
  const cached = await prisma.tourVisitorStat.findFirst({
    where: { scopeType: 'METRO', areaCode: BUSAN_AREA_CD },
    orderBy: { statDate: 'desc' },
  })

  if (cached) {
    return {
      scopeType: 'METRO' as const,
      areaCode: cached.areaCode,
      statDate: cached.statDate.toISOString().slice(0, 10),
      visitorCount: cached.visitorCount,
      label: '부산 공식 방문자 집계',
    }
  }

  if (!hasVisitKoreaServiceKey()) return null
  const stats = await syncBusanVisitorStats(1)
  return stats[0] ?? null
}

export async function syncCrowdForecastForTargets(targets = BUSAN_CROWD_TARGETS) {
  if (!hasVisitKoreaServiceKey()) return []

  const snapshots: CrowdSnapshot[] = []

  for (const target of targets) {
    const signguCode = getBusanSignguCode(target.district)
    const response = await listCrowdForecast({
      attractionName: target.attractionName,
      signguCode,
      numOfRows: 30,
    }).catch(() => null)

    if (!response) continue

    for (const item of response.items) {
      const rate = normalizeCrowdRate(item)
      const date = toDateString(item.baseYmd)
      if (rate === undefined || !date) continue

      await saveCrowdForecast({
        sourcePlaceName: target.attractionName,
        areaCode: BUSAN_AREA_CD,
        signguCode,
        forecastDate: date,
        crowdRate: rate,
        raw: item,
      })

      snapshots.push({
        attractionName: target.attractionName,
        areaLabel: target.areaLabel,
        district: target.district,
        date,
        rate,
        label: getCrowdLabel(rate),
      })
    }
  }

  return snapshots
}

export async function getCrowdSnapshotsByArea(areaLabels: readonly string[]) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const snapshots: CrowdSnapshot[] = []

  for (const areaLabel of areaLabels) {
    const target = getCrowdTargetByArea(areaLabel)
    if (!target) continue

    const signguCode = getBusanSignguCode(target.district)
    const cached = await prisma.tourCrowdForecast.findFirst({
      where: {
        sourcePlaceName: target.attractionName,
        areaCode: BUSAN_AREA_CD,
        ...(signguCode ? { signguCode } : {}),
        forecastDate: { gte: today },
      },
      orderBy: { forecastDate: 'asc' },
    })

    if (cached) {
      snapshots.push({
        attractionName: target.attractionName,
        areaLabel: target.areaLabel,
        district: target.district,
        date: cached.forecastDate.toISOString().slice(0, 10),
        rate: cached.crowdRate,
        label: getCrowdLabel(cached.crowdRate),
      })
      continue
    }

    if (!hasVisitKoreaServiceKey()) continue
    const synced = await syncCrowdForecastForTargets([target])
    if (synced[0]) snapshots.push(synced[0])
  }

  return snapshots
}

function selectBestKeywordCandidate(venue: VenueKeywordLookup, items: VisitKoreaListItem[]) {
  const venueKeys = [venue.officialTitle, venue.area, venue.name]
    .filter(Boolean)
    .map((value) => normalizePlaceName(String(value)))

  return items.find((item) => {
    const title = normalizePlaceName(item.title ?? '')
    return venueKeys.some((key) => key && (title.includes(key) || key.includes(title)))
  })
}

export async function syncVenueOfficialMappings() {
  if (!hasVisitKoreaServiceKey()) return 0

  const venues = await prisma.venue.findMany({
    where: { category: { not: 'TAXI' } },
    orderBy: { createdAt: 'asc' },
  })

  let mappedCount = 0

  for (const venue of venues) {
    if (venue.officialContentId) continue

    const keyword = venue.area ?? venue.name
    const signguCode = getBusanSignguCode(venue.district ?? venue.area)

    const response = await searchBusanKeyword({
      keyword,
      signguCode,
      numOfRows: 6,
    }).catch(() => null)

    const candidate = response ? selectBestKeywordCandidate(venue, response.items) : null
    if (!candidate?.contentid) continue

    const [detailResponse, imageResponse] = await Promise.all([
      getDetailCommon(String(candidate.contentid)).catch(() => ({ items: [] })),
      getDetailImage(String(candidate.contentid)).catch(() => ({ items: [] })),
    ])

    const detail = detailResponse.items[0]
    const image = imageResponse.items[0]
    const officialPlace = toOfficialPlace(candidate, detail)

    if (image?.originimgurl && !officialPlace.image) {
      officialPlace.image = image.originimgurl
    }
    if (image?.smallimageurl && !officialPlace.thumbnail) {
      officialPlace.thumbnail = image.smallimageurl
    }

    await prisma.venue.update({
      where: { id: venue.id },
      data: {
        officialSource: 'VISIT_KOREA',
        officialContentId: officialPlace.contentId,
        officialContentTypeId: officialPlace.contentTypeId,
        officialTitle: officialPlace.title,
        officialImage: officialPlace.image,
        officialThumbnail: officialPlace.thumbnail,
        officialOverview: officialPlace.overview,
        officialHomepage: officialPlace.homepage,
        officialTel: officialPlace.tel,
        officialRaw: toPrismaJson(officialPlace),
      },
    })

    mappedCount += 1
  }

  return mappedCount
}

export async function getVenueOfficialDetails(
  venue: Pick<
    Venue,
    | 'id'
    | 'name'
    | 'district'
    | 'area'
    | 'officialContentId'
    | 'officialContentTypeId'
    | 'officialTitle'
    | 'officialImage'
    | 'officialThumbnail'
    | 'officialOverview'
    | 'officialHomepage'
    | 'officialTel'
  >
) {
  if (venue.officialContentId) {
    return {
      contentId: venue.officialContentId,
      contentTypeId: venue.officialContentTypeId ?? undefined,
      title: venue.officialTitle ?? venue.name,
      image: venue.officialImage ?? venue.officialThumbnail ?? undefined,
      overview: venue.officialOverview ?? undefined,
      homepage: venue.officialHomepage ?? undefined,
      tel: venue.officialTel ?? undefined,
    }
  }

  if (!hasVisitKoreaServiceKey()) return null

  const response = await searchBusanKeyword({
    keyword: venue.area ?? venue.name,
    signguCode: getBusanSignguCode(venue.district ?? venue.area),
    numOfRows: 5,
  }).catch(() => null)

  const candidate = response ? selectBestKeywordCandidate(venue, response.items) : null
  if (!candidate?.contentid) return null

  const [detailResponse, imageResponse] = await Promise.all([
    getDetailCommon(String(candidate.contentid)).catch(() => ({ items: [] })),
    getDetailImage(String(candidate.contentid)).catch(() => ({ items: [] })),
  ])

  const detail = detailResponse.items[0]
  const image = imageResponse.items[0]
  const official = toOfficialPlace(candidate, detail)

  return {
    contentId: official.contentId,
    contentTypeId: official.contentTypeId,
    title: official.title,
    image: official.image ?? image?.originimgurl,
    overview: official.overview,
    homepage: official.homepage,
    tel: official.tel,
  }
}

export async function getRelatedPlacesForVenue(
  venue: Pick<Venue, 'name' | 'district' | 'area' | 'officialTitle'>
) {
  if (!hasVisitKoreaServiceKey()) return []

  const keyword = venue.officialTitle ?? venue.area ?? venue.name
  const response = await searchRelatedKeywords({
    keyword,
    baseYm: currentYearMonth(),
    signguCode: getBusanSignguCode(venue.district ?? venue.area),
    numOfRows: 6,
  }).catch(() => null)

  if (!response) return []

  return response.items.map((item: VisitKoreaRelatedItem) => ({
    id: item.rlteTatsCd ?? `${item.rlteTatsNm ?? 'place'}-${item.rlteRank ?? '0'}`,
    title: item.rlteTatsNm ?? '이름 없는 장소',
    district: item.rlteSignguNm,
    categoryLabel: item.rlteCtgryLclsNm,
    rank: Number(item.rlteRank ?? 0),
  }))
}
