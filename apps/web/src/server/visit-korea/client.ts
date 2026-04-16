import { env } from '@/lib/env'
import {
  BUSAN_AREA_CD,
  BUSAN_LDONG_REGN_CD,
  VISIT_KOREA_APP_NAME,
  VISIT_KOREA_BASE_URL,
  VISIT_KOREA_CONTENT_TYPE,
} from './constants'

type Primitive = string | number | boolean | undefined | null

interface VisitKoreaEnvelope<T> {
  response?: {
    header?: {
      resultCode?: string
      resultMsg?: string
    }
    body?: {
      items?: { item?: T | T[] }
      pageNo?: number
      numOfRows?: number
      totalCount?: number
    }
  }
}

export interface VisitKoreaListItem {
  addr1?: string
  addr2?: string
  contentid?: string | number
  contenttypeid?: string | number
  createdtime?: string
  firstimage?: string
  firstimage2?: string
  mapx?: string | number
  mapy?: string | number
  modifiedtime?: string
  tel?: string
  title?: string
  [key: string]: unknown
}

export interface VisitKoreaDetailCommonItem extends VisitKoreaListItem {
  homepage?: string
  overview?: string
  telname?: string
  zipcode?: string
}

export interface VisitKoreaDetailImageItem {
  contentid?: string | number
  imgname?: string
  originimgurl?: string
  smallimageurl?: string
  [key: string]: unknown
}

export interface VisitKoreaCrowdItem {
  baseYmd?: string
  signguCd?: string
  signguNm?: string
  tAtsNm?: string
  cnctrRate?: string | number
  [key: string]: unknown
}

export interface VisitKoreaVisitorItem {
  areaCode?: string
  areaNm?: string
  signguCode?: string
  signguNm?: string
  baseYmd?: string
  touNum?: string | number
  touDivCd?: string
  [key: string]: unknown
}

export interface VisitKoreaRelatedItem {
  rlteTatsCd?: string
  rlteTatsNm?: string
  rlteRegnCd?: string
  rlteRegnNm?: string
  rlteSignguCd?: string
  rlteSignguNm?: string
  rlteCtgryLclsNm?: string
  rlteCtgryMclsNm?: string
  rlteCtgrySclsNm?: string
  rlteRank?: string | number
  [key: string]: unknown
}

export class VisitKoreaError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'VisitKoreaError'
  }
}

export function hasVisitKoreaServiceKey() {
  return env.VISIT_KOREA_SERVICE_KEY.trim().length > 0
}

async function fetchVisitKoreaItems<T>(
  serviceId: string,
  operation: string,
  params: Record<string, Primitive>,
  revalidate = 60 * 60
) {
  if (!hasVisitKoreaServiceKey()) {
    throw new VisitKoreaError('VISIT_KOREA_SERVICE_KEY is missing')
  }

  const url = new URL(`${VISIT_KOREA_BASE_URL}/${serviceId}/${operation}`)
  const baseParams: Record<string, Primitive> = {
    serviceKey: env.VISIT_KOREA_SERVICE_KEY,
    pageNo: 1,
    numOfRows: 10,
    MobileOS: 'WEB',
    MobileApp: VISIT_KOREA_APP_NAME,
    _type: 'json',
  }

  for (const [key, value] of Object.entries({ ...baseParams, ...params })) {
    if (value === undefined || value === null || value === '') continue
    url.searchParams.set(key, String(value))
  }

  const response = await fetch(url, {
    next: { revalidate },
    cache: 'force-cache',
  })

  if (!response.ok) {
    throw new VisitKoreaError(`VisitKorea request failed: ${response.status}`)
  }

  const payload = (await response.json()) as VisitKoreaEnvelope<T>
  const resultCode = payload.response?.header?.resultCode

  if (resultCode && resultCode !== '0000') {
    throw new VisitKoreaError(
      payload.response?.header?.resultMsg ?? `VisitKorea returned ${resultCode}`
    )
  }

  const rawItem = payload.response?.body?.items?.item
  const items = Array.isArray(rawItem) ? rawItem : rawItem ? [rawItem] : []

  return {
    items,
    totalCount: payload.response?.body?.totalCount ?? items.length,
  }
}

export function listBusanAreaBased(options: {
  contentTypeId: number
  pageNo?: number
  numOfRows?: number
  modifiedtime?: string
}) {
  return fetchVisitKoreaItems<VisitKoreaListItem>('KorService2', 'areaBasedList2', {
    contentTypeId: options.contentTypeId,
    lDongRegnCd: BUSAN_LDONG_REGN_CD,
    pageNo: options.pageNo,
    numOfRows: options.numOfRows,
    modifiedtime: options.modifiedtime,
    arrange: 'Q',
  })
}

export function listBusanStay(options: {
  pageNo?: number
  numOfRows?: number
  modifiedtime?: string
}) {
  return fetchVisitKoreaItems<VisitKoreaListItem>('KorService2', 'searchStay2', {
    lDongRegnCd: BUSAN_LDONG_REGN_CD,
    pageNo: options.pageNo,
    numOfRows: options.numOfRows,
    modifiedtime: options.modifiedtime,
    arrange: 'Q',
  })
}

export function listBusanFestivals(options: {
  startDate: string
  endDate: string
  pageNo?: number
  numOfRows?: number
}) {
  return fetchVisitKoreaItems<VisitKoreaListItem>('KorService2', 'searchFestival2', {
    eventStartDate: options.startDate,
    eventEndDate: options.endDate,
    lDongRegnCd: BUSAN_LDONG_REGN_CD,
    pageNo: options.pageNo,
    numOfRows: options.numOfRows,
    arrange: 'Q',
  })
}

export function listBusanLocationBased(options: {
  mapX: number
  mapY: number
  radius: number
  contentTypeId?: number
  pageNo?: number
  numOfRows?: number
}) {
  return fetchVisitKoreaItems<VisitKoreaListItem>('KorService2', 'locationBasedList2', {
    mapX: options.mapX,
    mapY: options.mapY,
    radius: options.radius,
    contentTypeId: options.contentTypeId,
    lDongRegnCd: BUSAN_LDONG_REGN_CD,
    pageNo: options.pageNo,
    numOfRows: options.numOfRows,
    arrange: options.contentTypeId ? 'S' : 'E',
  })
}

export function searchBusanKeyword(options: {
  keyword: string
  signguCode?: string
  pageNo?: number
  numOfRows?: number
}) {
  return fetchVisitKoreaItems<VisitKoreaListItem>('KorService2', 'searchKeyword2', {
    keyword: options.keyword,
    lDongRegnCd: BUSAN_LDONG_REGN_CD,
    lDongSignguCd: options.signguCode,
    pageNo: options.pageNo,
    numOfRows: options.numOfRows,
    arrange: 'Q',
  })
}

export function getDetailCommon(contentId: string) {
  return fetchVisitKoreaItems<VisitKoreaDetailCommonItem>(
    'KorService2',
    'detailCommon2',
    { contentId },
    60 * 60 * 12
  )
}

export function getDetailIntro(contentId: string, contentTypeId: number) {
  return fetchVisitKoreaItems<Record<string, unknown>>(
    'KorService2',
    'detailIntro2',
    { contentId, contentTypeId },
    60 * 60 * 12
  )
}

export function getDetailImage(contentId: string, imageYN = 'Y') {
  return fetchVisitKoreaItems<VisitKoreaDetailImageItem>(
    'KorService2',
    'detailImage2',
    { contentId, imageYN },
    60 * 60 * 12
  )
}

export function listCrowdForecast(options: {
  attractionName: string
  signguCode?: string
  pageNo?: number
  numOfRows?: number
}) {
  return fetchVisitKoreaItems<VisitKoreaCrowdItem>(
    'TatsCnctrRateService',
    'tatsCnctrRatedList',
    {
      areaCd: BUSAN_AREA_CD,
      signguCd: options.signguCode,
      tAtsNm: options.attractionName,
      pageNo: options.pageNo,
      numOfRows: options.numOfRows ?? 30,
    },
    60 * 60 * 6
  )
}

export function listMetroVisitorStats(options: {
  startYmd: string
  endYmd: string
  pageNo?: number
  numOfRows?: number
}) {
  return fetchVisitKoreaItems<VisitKoreaVisitorItem>(
    'DataLabService',
    'metcoRegnVisitrDDList',
    {
      startYmd: options.startYmd,
      endYmd: options.endYmd,
      pageNo: options.pageNo,
      numOfRows: options.numOfRows ?? 100,
    },
    60 * 60 * 6
  )
}

export function listLocalVisitorStats(options: {
  startYmd: string
  endYmd: string
  pageNo?: number
  numOfRows?: number
}) {
  return fetchVisitKoreaItems<VisitKoreaVisitorItem>(
    'DataLabService',
    'locgoRegnVisitrDDList',
    {
      startYmd: options.startYmd,
      endYmd: options.endYmd,
      pageNo: options.pageNo,
      numOfRows: options.numOfRows ?? 200,
    },
    60 * 60 * 6
  )
}

export function searchRelatedKeywords(options: {
  keyword: string
  baseYm: string
  signguCode?: string
  pageNo?: number
  numOfRows?: number
}) {
  return fetchVisitKoreaItems<VisitKoreaRelatedItem>(
    'TarRlteTarService1',
    'searchKeyword1',
    {
      baseYm: options.baseYm,
      areaCd: BUSAN_AREA_CD,
      signguCd: options.signguCode,
      keyword: options.keyword,
      pageNo: options.pageNo,
      numOfRows: options.numOfRows ?? 10,
    },
    60 * 60 * 6
  )
}

export const VISIT_KOREA_DEFAULT_CONTENT_TYPES = [
  VISIT_KOREA_CONTENT_TYPE.TOURIST_SPOT,
  VISIT_KOREA_CONTENT_TYPE.FESTIVAL,
  VISIT_KOREA_CONTENT_TYPE.LODGING,
  VISIT_KOREA_CONTENT_TYPE.FOOD,
] as const
