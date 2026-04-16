import { prisma } from '@/server/db/prisma'
import {
  syncBusanVisitorStats,
  syncCrowdForecastForTargets,
  syncVenueOfficialMappings,
  syncVisitKoreaOfficialPlaces,
} from './service'
import { hasVisitKoreaServiceKey } from './client'

async function main() {
  if (!hasVisitKoreaServiceKey()) {
    throw new Error('VISIT_KOREA_SERVICE_KEY 환경변수가 필요합니다.')
  }

  console.log('🌊 VisitKorea 동기화 시작...')

  const officialPlaces = await syncVisitKoreaOfficialPlaces()
  console.log(`  ✅ 공식 장소 ${officialPlaces.length}건 캐시`)

  const mappedVenues = await syncVenueOfficialMappings()
  console.log(`  ✅ 내부 Venue 매핑 ${mappedVenues}건`)

  const crowdSnapshots = await syncCrowdForecastForTargets()
  console.log(`  ✅ 혼잡 예측 ${crowdSnapshots.length}건 캐시`)

  const visitorStats = await syncBusanVisitorStats(7)
  console.log(`  ✅ 방문자 통계 ${visitorStats.length}건 캐시`)

  console.log('🎉 VisitKorea 동기화 완료')
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
