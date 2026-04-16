# 바가지킬러 — UI/UX 스펙

## 1. 디자인 원칙

1. **신뢰**: 색상(빨강/주황=위험, 초록=안전)과 뱃지로 가격 판정을 직관적으로 전달
2. **속도**: 관광객은 이동 중에 쓴다. 모바일 우선, 핵심 정보는 첫 화면에서 확인 가능
3. **명확성**: 가격, 신뢰도, 위치를 한눈에. 복잡한 UI보다 카드 형태의 단순한 정보
4. **관광객 친화**: 한국어 기본, 영어 병기 로드맵. Pretendard 폰트로 한국어 가독성 최적화

---

## 2. 디자인 토큰

### 컬러 팔레트 (부산 테마)

```css
/* FairnessFlag 색상 */
--color-fair: #22C55E;        /* 합리적 (초록) */
--color-suspicious: #F59E0B;  /* 의심 (주황) */
--color-ripoff: #EF4444;      /* 바가지 (빨강) */

/* 도메인 색상 */
--color-taxi: #F59E0B;        /* 택시 (황금) */
--color-seafood: #3B82F6;     /* 수산물 (바다 파랑) */
--color-street-food: #EF4444; /* 노점 (활기 빨강) */
--color-lodging: #8B5CF6;     /* 숙박 (보라) */

/* 부산 테마 */
--color-busan-sea: #0EA5E9;   /* 바다색 */
--color-busan-night: #1E293B; /* 야경색 */

/* Primary */
--primary: #EF4444;           /* 바가지킬러 레드 */
```

### 타이포그래피

- **폰트**: Pretendard Variable (CDN 서브셋)
- **H1**: 20–24px, font-black (900)
- **H2**: 16–18px, font-bold (700)
- **Body**: 14–16px, font-medium (500)
- **Caption**: 10–12px, font-medium

### 스페이싱 & 라디우스

- 카드 radius: 12–16px (rounded-xl, rounded-2xl)
- 버튼 radius: 8–12px (rounded-lg, rounded-xl)
- 터치 타깃: 최소 44px (모바일 접근성)

---

## 3. 정보 구조 (IA)

```
홈 (/)
├── 택시 (/taxi)
│   └── 요금 계산기 (/taxi/calculator)
├── 수산물 (/seafood)
│   └── 시장별 상세 (/seafood/market/[slug])
├── 노점/먹거리 (/street-food)
├── 숙박 (/lodging)
├── 지도 (/map)
├── 제보하기 (/report/new)
│   └── 제보 상세 (/report/[id])
├── 업소 상세 (/venue/[id])
└── 내 정보 (/me)
```

---

## 4. 페이지 스펙

### 홈 (/)

**목적**: 도메인 선택 진입점. 관광객이 현재 상황에 맞는 도메인을 바로 찾을 수 있어야 함.

| 섹션 | 컴포넌트 | 데이터 소스 |
|------|---------|------------|
| 히어로 | 슬로건 + CTA 버튼 2개 | 정적 |
| 도메인 타일 (4개) | DomainTile | DB 카테고리별 제보 수 |
| 오늘의 수산물 시세 | SeafoodDailyPriceTable | SeafoodDailyPrice |
| 내 주변 바가지 경보 | 위치 기반 CTA | 정적 (→ /map) |

**모바일 레이아웃**: 타일 2×2 그리드. 시세 스트립은 가로 스크롤.

---

### 택시 (/taxi)

**히어로 기능**: `TaxiFareCalculator`

- 출발지/목적지 입력 (카카오 주소 자동완성)
- 예상 요금 밴드 표시 (하한~상한)
- 심야 할증 자동 계산 (출발 시간 기반)
- 결과 공유 링크 생성 (TODO)

**세컨더리**: 최근 택시 제보 지도 (부산역/공항/해운대 중심)

---

### 수산물 (/seafood)

**히어로 기능**: `SeafoodDailyPriceTable`

- 자갈치/민락/기장 탭으로 시장 전환
- 품목별 중간값 + 범위 표시
- "양심저울 인증" 뱃지 업소 강조

**세컨더리**: 양심저울 인증 업소 리스트 → `/venue/[id]`

---

### 노점/먹거리 (/street-food)

**히어로 기능**: `StreetFoodMenuBoard`

- 유저가 찍은 메뉴판 사진 + 가격 오버레이
- 현금 강요/가격표 없음 경고 뱃지
- 지역(BIFF광장/해운대/영도) 필터

---

### 숙박 (/lodging)

**히어로 기능**: `LodgingFairPriceAlert`

- 지역(해운대/광안리 등) + 날짜 입력
- 성수기/비수기 자동 판단
- 공정 가격 범위 표시
- 안심숙소 리스트 (신뢰 뱃지 업소)

---

### 통합 지도 (/map)

- `DomainFilterBar`: 카테고리 멀티 선택
- `MapView` (카카오맵): 부산 중심, 마커 클러스터링
- 마커 클릭 → 바텀시트에 PriceCard/VenueCard

---

### 제보 플로우 (/report/new)

5단계 스텝 위저드:
1. **카테고리**: 4개 카드 선택
2. **위치**: 지도 핀 / 주소 검색 / 현재 위치
3. **상세정보**: 품목, 금액, 공정성, 코멘트 (카테고리별 추가 필드)
4. **증거**: 드래그앤드롭 다중 파일 (최대 5장)
5. **확인**: 요약 표시 후 제출

**카테고리별 3단계 추가 필드**:
- TAXI: 출발지/목적지, 미터기 금액, 경로 우회 체크박스
- SEAFOOD: 품목, 무게(주장/실제), 상차림비, 시장 선택
- STREET_FOOD: 현금 강요 체크박스, 가격표 없음 체크박스
- LODGING: 체크인/아웃, 객실 유형, 자릿세

---

### 업소 상세 (/venue/[id])

| 섹션 | 내용 |
|------|------|
| 헤더 | 업소명, 주소, TrustBadge, 카테고리 태그 |
| 최근 제보 | PriceCard 리스트 (최신순, 증거 썸네일) |
| 제보 CTA | "이 가게 제보하기" 고정 버튼 |

---

## 5. 핵심 컴포넌트 카탈로그

### DomainTile
```typescript
props: {
  category: Category
  reportCount?: number      // 제보 수
  todayStat?: string        // "오늘 시세 업데이트"
}
```
- 도메인 아이콘 + 색상 배경
- 제보 수 표시
- 링크: `/taxi`, `/seafood`, `/street-food`, `/lodging`

### PriceCard
```typescript
props: {
  itemName: string
  price: number
  expectedPrice?: number    // 기준가 (편차 계산용)
  fairness: FairnessFlag
  venueName?: string
  comment?: string
  createdAt: string
  evidenceCount?: number
  trustScore?: number
}
```
- FairnessFlag 색상 뱃지
- 기준가 대비 편차 % 표시 (빨강/초록)
- 증거 사진 수 표시

### TrustBadge
```typescript
props: {
  kind: TrustBadgeKind      // HONEST_SCALE | HONEST_STORE | FAIR_PRICE | VERIFIED_LODGING
  size?: 'sm' | 'md'
}
```

### MapView
```typescript
props: {
  center?: { lat: number; lng: number }
  level?: number
  markers?: MapMarkerData[]
  onMapReady?: (map: KakaoMap) => void
}
```
- 카카오맵 추상화 (RN 포팅 고려)
- 로딩 상태, 오류 상태 처리

---

## 6. 모바일 레이아웃

### 네비게이션
- **Header** (데스크톱): 로고 + 도메인 링크 4개 + 제보/내정보
- **BottomNav** (모바일): 홈 / 지도 / [제보 FAB 중앙] / 시세 / 내정보

### FAB (제보하기)
- `BottomNav` 중앙에 빨간 원형 버튼, 위로 4rem 튀어 오름
- 항상 `z-50`으로 지도 위에도 표시

### 바텀시트
- 지도 마커 클릭 시 아래에서 슬라이드업
- 업소 정보 + 최근 제보 2건 미리보기
- 전체 보기 → `/venue/[id]`

---

## 7. 접근성

- 컬러 대비 WCAG AA 기준 준수 (4.5:1 이상)
- 모든 인터랙티브 요소 터치 타깃 44×44px
- 한국어 스크린리더: `aria-label`, `alt` 한국어 작성
- 키보드 네비게이션: `Tab` 순서, `Enter`로 제보 진행
