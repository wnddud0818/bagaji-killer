# 바가지킬러 — 데이터 모델 문서

## 1. ERD (Mermaid)

```mermaid
erDiagram
    User {
        string id PK
        string supabaseId UK
        string nickname
        int trustScore
        datetime createdAt
    }
    Venue {
        string id PK
        string name
        Category category
        string address
        string district
        string area
        float lat
        float lng
        TrustBadgeKind trustBadge
        string kakaoPlaceId UK
    }
    Report {
        string id PK
        string userId FK
        string venueId FK
        Category category
        string itemName
        int price
        int expectedPrice
        FairnessFlag fairness
        string comment
        datetime occurredAt
        float lat
        float lng
        json payload
        ReportStatus status
    }
    Evidence {
        string id PK
        string reportId FK
        EvidenceKind kind
        string url
        string mimeType
    }
    Vote {
        string id PK
        string userId FK
        string reportId FK
        VoteKind kind
    }
    TaxiFareTable {
        string id PK
        int baseFare
        int baseDistanceM
        float perMeterFare
        float nightMultiplier
        datetime effectiveFrom
    }
    SeafoodDailyPrice {
        string id PK
        string itemName
        string marketArea
        string unit
        int medianPrice
        datetime date
    }
    LodgingFairPrice {
        string id PK
        string area
        string season
        string roomType
        int fairMin
        int fairMax
    }

    User ||--o{ Report : "작성"
    User ||--o{ Vote : "투표"
    Venue ||--o{ Report : "대상"
    Report ||--o{ Evidence : "증거"
    Report ||--o{ Vote : "받음"
```

---

## 2. 엔티티 설명

### User
사용자 계정. Supabase Auth의 `supabaseId`와 1:1 매핑.
- `trustScore`: 누적 신뢰 점수 (정확한 제보 검증, 투표 참여로 증가)
- 익명 제보 허용 시 `userId`가 null인 Report 존재

### Venue
부산 내 실제 업소/장소.
- `category`: 4개 도메인 중 하나
- `location`: PostGIS `geography(Point,4326)` — GIST 인덱스로 반경 쿼리
- `trustBadge`: 관리자가 인증한 업소 뱃지 (양심저울, 공정가격 등)
- `kakaoPlaceId`: 카카오 장소 ID (외부 연동용)

### Report
핵심 제보 엔티티.
- `category`: 카테고리별 `payload` 해석 기준
- `payload` (JSON): 카테고리별 추가 데이터 — 아래 스키마 참조
- `fairness`: 최종 판정 (유저 자가 평가 + 시스템 추정)
- `location`: PostGIS — 택시 같이 업소 미특정 제보에 사용
- `status`: PENDING → VERIFIED 또는 DISPUTED/REJECTED

### Evidence
사진, 영수증, 메뉴판 등 제보 증거.
- `url`: Supabase Storage 경로
- `capturedAt`: 사진 EXIF의 촬영 시각 (신뢰도 신호)

### Vote
제보에 대한 커뮤니티 검증 투표.
- `kind`: TRUST(신뢰) / DISTRUST(불신) / DUPLICATE(중복)
- `@@unique([userId, reportId, kind])` — 동일 제보에 동일 종류 중복 투표 방지

---

## 3. Category별 payload 스키마 (Zod 기반)

### TAXI
```typescript
{
  fromAddress: string          // "부산역"
  toAddress: string            // "해운대해수욕장"
  meterFare?: number           // 미터기 표시 요금
  routeDeviation?: boolean     // 경로 우회 여부
  refusalReason?: string       // 승차 거부 사유
  estimatedDistanceKm?: number
}
```

### SEAFOOD
```typescript
{
  claimedWeightG: number       // 주장 무게 (g)
  actualWeightG?: number       // 실제 무게 (g, 확인 가능한 경우)
  serviceFee?: number          // 상차림비 별도 청구 금액
  unit: 'kg' | '마리' | '접'
  marketArea: string           // "자갈치시장"
  isLiveSeafood: boolean       // 활어 여부
}
```

### STREET_FOOD
```typescript
{
  cashOnlyForced: boolean      // 현금 결제 강요
  noPriceBoard: boolean        // 가격표 미부착
  menuPhotoUrl?: string        // 메뉴판 사진 URL
}
```

### LODGING
```typescript
{
  checkIn: string              // "2024-08-01"
  checkOut: string             // "2024-08-02"
  roomType: string             // "스탠다드"
  seatFee?: number             // 자릿세 별도 청구 금액
  seasonMultiplier?: number    // 성수기 배율 (예: 3.0 = 3배)
  bookingChannel?: string      // "현장", "야놀자", "에어비앤비"
}
```

---

## 4. PostGIS 사용

### 컬럼 정의 (Prisma)
```prisma
location Unsupported("geography(Point,4326)")?
```

### GIST 인덱스 (마이그레이션 SQL)
```sql
CREATE INDEX venue_location_gix ON "Venue" USING GIST (location);
CREATE INDEX report_location_gix ON "Report" USING GIST (location);
```

### 좌표 입력
```sql
-- Venue 생성 시
UPDATE "Venue"
SET location = ST_MakePoint(lng, lat)::geography
WHERE id = $1;
```

### 반경 쿼리 예시
```sql
-- 부산역(35.1148, 129.0422) 반경 2km 업소 조회
SELECT id, name,
  ST_Distance(location, ST_MakePoint(129.0422, 35.1148)::geography) AS distance_m
FROM "Venue"
WHERE ST_DWithin(location, ST_MakePoint(129.0422, 35.1148)::geography, 2000)
ORDER BY distance_m ASC;
```

---

## 5. 신뢰도 계산식

```typescript
// packages/core/src/domain/trust.ts

trust = (
  min(evidenceCount, 3) × 20          // 증거 기여 (최대 60점)
  + trustVotes × 5                     // 신뢰 투표
  + distrustVotes × (-8)               // 불신 투표
  + duplicateVotes × (-15)             // 중복 신고
  + authorTrustScore × 0.2             // 작성자 신뢰도 (최대 20점)
) × 0.5^(daysSinceReport / 180)        // 시간 감쇄 (반감기 180일)

결과: 0 ~ 100 클램프
등급: 60+ = high(신뢰), 30~60 = medium(보통), 0~30 = low(낮음)
```

---

## 6. RLS 정책 요약

| 테이블 | anon 읽기 | 로그인 쓰기 | moderator |
|--------|----------|------------|-----------|
| Venue | ✅ | ❌ | ✅ CRUD |
| Report | ✅ (status != REJECTED) | ✅ (자신의 것만) | ✅ CRUD |
| Evidence | ✅ | ✅ (자신의 Report) | ✅ |
| Vote | ❌ count만 | ✅ (사용자당 1표) | ✅ |
| SeafoodDailyPrice | ✅ | ❌ | ✅ |
| TaxiFareTable | ✅ | ❌ | ✅ |
| LodgingFairPrice | ✅ | ❌ | ✅ |

---

## 7. 시드 데이터 (부산 주요 POI)

`apps/web/prisma/seed.ts`에 포함:
- **업소 8개**: 자갈치시장, 민락회타운, 기장전통시장, BIFF광장 어묵골목, 해운대 포차거리, 부산역 택시 승차대, 김해공항 택시 승차대, 해운대 해수욕장 숙박지구
- **택시 요금 테이블 1개**: 2024년 부산 기준 (기본 4,000원 / 1.6km)
- **수산물 시세 8종**: 광어, 우럭, 대게, 전복, 고등어, 새우, 문어, 꽃게
- **숙박 공정가격 3개**: 해운대 성수기/비수기, 광안리 불꽃축제 기간
- **샘플 제보 3건**: 택시 우회, 수산물 저울치기, 노점 현금 강요

---

## 8. 마이그레이션 전략

1. `pnpm db:migrate` — Prisma 마이그레이션 적용
2. PostGIS GIST 인덱스는 `prisma/migrations/[timestamp]_add_postgis_index/migration.sql`에 수동 추가:
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE INDEX venue_location_gix ON "Venue" USING GIST (location);
CREATE INDEX report_location_gix ON "Report" USING GIST (location);
```
3. location 컬럼 값은 `prisma/seed.ts`에서 직접 SQL로 업데이트
