/**
 * 바가지킬러 시드 데이터
 * 부산 주요 POI 및 참조 데이터
 *
 * 실행: pnpm db:seed
 */

import { PrismaClient, Category, FairnessFlag, TrustBadgeKind } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 바가지킬러 시드 데이터 시작...')

  // 1. 택시 요금 테이블
  await prisma.taxiFareTable.upsert({
    where: { id: 'busan-2024' },
    update: {},
    create: {
      id: 'busan-2024',
      region: '부산',
      baseFare: 4000,
      baseDistanceM: 1600,
      perMeterFare: 0.1,
      perTimeFare: 0.033,
      nightMultiplier: 1.2,
      nightStartHour: 23,
      nightEndHour: 4,
      effectiveFrom: new Date('2024-01-01'),
    },
  })
  console.log('  ✅ 택시 요금 테이블')

  // 2. 주요 업소 시드
  const venues = [
    // 수산물
    {
      id: 'jagalchi-main',
      name: '자갈치시장 1관',
      category: Category.SEAFOOD,
      address: '부산 중구 자갈치해안로 52',
      district: '중구',
      area: '자갈치시장',
      lat: 35.0972,
      lng: 129.0297,
      trustBadge: TrustBadgeKind.HONEST_SCALE,
    },
    {
      id: 'minrak-hoe-1',
      name: '민락회타운 A동',
      category: Category.SEAFOOD,
      address: '부산 수영구 민락수변로 17번길',
      district: '수영구',
      area: '민락회타운',
      lat: 35.1531,
      lng: 129.1186,
      trustBadge: null,
    },
    {
      id: 'gijang-market',
      name: '기장전통시장',
      category: Category.SEAFOOD,
      address: '부산 기장군 기장읍 차성로 226',
      district: '기장군',
      area: '기장시장',
      lat: 35.2477,
      lng: 129.2153,
      trustBadge: TrustBadgeKind.HONEST_SCALE,
    },
    // 노점/먹거리
    {
      id: 'biff-square',
      name: 'BIFF광장 어묵골목',
      category: Category.STREET_FOOD,
      address: '부산 중구 비프광장로 36',
      district: '중구',
      area: 'BIFF광장',
      lat: 35.1012,
      lng: 129.0214,
      trustBadge: TrustBadgeKind.HONEST_STORE,
    },
    {
      id: 'haeundae-pocha',
      name: '해운대 포차거리',
      category: Category.STREET_FOOD,
      address: '부산 해운대구 해운대해변로 298',
      district: '해운대구',
      area: '해운대 포차거리',
      lat: 35.1588,
      lng: 129.1603,
      trustBadge: null,
    },
    // 택시 주요 승차지
    {
      id: 'busan-station-taxi',
      name: '부산역 택시 승차대',
      category: Category.TAXI,
      address: '부산 동구 중앙대로 206 (부산역)',
      district: '동구',
      area: '부산역',
      lat: 35.1148,
      lng: 129.0422,
      trustBadge: null,
    },
    {
      id: 'gimhae-airport-taxi',
      name: '김해공항 택시 승차대',
      category: Category.TAXI,
      address: '부산 강서구 공항진입로 108',
      district: '강서구',
      area: '김해공항',
      lat: 35.1796,
      lng: 128.9382,
      trustBadge: null,
    },
    // 숙박
    {
      id: 'haeundae-beach-area',
      name: '해운대 해수욕장 인근 숙박지구',
      category: Category.LODGING,
      address: '부산 해운대구 해운대해변로',
      district: '해운대구',
      area: '해운대해수욕장',
      lat: 35.1589,
      lng: 129.1603,
      trustBadge: TrustBadgeKind.VERIFIED_LODGING,
    },
  ]

  for (const venue of venues) {
    const { id, trustBadge, ...rest } = venue
    await prisma.venue.upsert({
      where: { id },
      update: {},
      create: {
        id,
        ...rest,
        trustBadge: trustBadge ?? undefined,
      },
    })
  }
  console.log(`  ✅ 업소 ${venues.length}개`)

  // 3. 수산물 당일 시세 (샘플)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const seafoodPrices = [
    { itemName: '광어', marketArea: '자갈치시장', lowPrice: 35000, highPrice: 55000, medianPrice: 45000 },
    { itemName: '우럭', marketArea: '자갈치시장', lowPrice: 28000, highPrice: 45000, medianPrice: 35000 },
    { itemName: '대게', marketArea: '기장시장', lowPrice: 25000, highPrice: 45000, medianPrice: 35000 },
    { itemName: '전복', marketArea: '기장시장', unit: '마리', lowPrice: 8000, highPrice: 15000, medianPrice: 11000 },
    { itemName: '고등어', marketArea: '자갈치시장', lowPrice: 5000, highPrice: 12000, medianPrice: 8000 },
    { itemName: '새우', marketArea: '민락회타운', lowPrice: 30000, highPrice: 50000, medianPrice: 38000 },
    { itemName: '문어', marketArea: '자갈치시장', lowPrice: 40000, highPrice: 70000, medianPrice: 55000 },
    { itemName: '꽃게', marketArea: '기장시장', unit: '마리', lowPrice: 5000, highPrice: 12000, medianPrice: 8000 },
  ]

  for (const price of seafoodPrices) {
    await prisma.seafoodDailyPrice.upsert({
      where: {
        itemName_marketArea_date: {
          itemName: price.itemName,
          marketArea: price.marketArea,
          date: today,
        },
      },
      update: {},
      create: {
        ...price,
        unit: (price as { unit?: string }).unit ?? 'kg',
        date: today,
        source: '시드 데이터',
      },
    })
  }
  console.log(`  ✅ 수산물 시세 ${seafoodPrices.length}개`)

  // 4. 숙박 공정가격 밴드
  const lodgingPrices = [
    {
      area: '해운대',
      season: '성수기',
      roomType: '스탠다드',
      fairMin: 150000,
      fairMax: 300000,
      effectiveFrom: new Date('2024-07-01'),
      effectiveTo: new Date('2024-08-31'),
    },
    {
      area: '해운대',
      season: '비수기',
      roomType: '스탠다드',
      fairMin: 70000,
      fairMax: 150000,
      effectiveFrom: new Date('2024-09-01'),
      effectiveTo: new Date('2025-06-30'),
    },
    {
      area: '광안리',
      season: '불꽃축제',
      roomType: '스탠다드',
      fairMin: 200000,
      fairMax: 400000,
      effectiveFrom: new Date('2024-10-24'),
      effectiveTo: new Date('2024-10-27'),
    },
  ]

  for (const price of lodgingPrices) {
    await prisma.lodgingFairPrice.create({ data: price }).catch(() => {})
  }
  console.log(`  ✅ 숙박 공정가격 ${lodgingPrices.length}개`)

  // 5. 샘플 제보
  const sampleReports = [
    {
      category: Category.TAXI,
      itemName: '부산역 → 해운대',
      price: 35000,
      expectedPrice: 20000,
      fairness: FairnessFlag.RIPOFF,
      comment: '기본 경로 대신 우회해서 미터기 돌렸습니다',
      occurredAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      lat: 35.1148,
      lng: 129.0422,
      venueId: 'busan-station-taxi',
      payload: {
        fromAddress: '부산역',
        toAddress: '해운대해수욕장',
        meterFare: 35000,
        routeDeviation: true,
      },
    },
    {
      category: Category.SEAFOOD,
      itemName: '광어 1kg',
      price: 80000,
      expectedPrice: 45000,
      fairness: FairnessFlag.RIPOFF,
      comment: '저울 눈금 확인 안 됐고 상차림비 30,000원 별도 청구',
      occurredAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
      lat: 35.0972,
      lng: 129.0297,
      venueId: 'jagalchi-main',
      payload: {
        claimedWeightG: 1000,
        actualWeightG: 850,
        serviceFee: 30000,
        unit: 'kg',
        marketArea: '자갈치시장',
        isLiveSeafood: true,
      },
    },
    {
      category: Category.STREET_FOOD,
      itemName: '어묵꼬치',
      price: 5000,
      expectedPrice: 2000,
      fairness: FairnessFlag.SUSPICIOUS,
      comment: '현금만 받고 가격표 없음',
      occurredAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      lat: 35.1012,
      lng: 129.0214,
      venueId: 'biff-square',
      payload: {
        cashOnlyForced: true,
        noPriceBoard: true,
      },
    },
  ]

  for (const report of sampleReports) {
    await prisma.report.create({ data: report })
  }
  console.log(`  ✅ 샘플 제보 ${sampleReports.length}개`)

  console.log('\n🎉 시드 데이터 완료!\n')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
