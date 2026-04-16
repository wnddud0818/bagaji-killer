# 바가지킬러 — 아키텍처 문서

## 1. 서비스 개요

**바가지킬러**는 부산을 여행하는 사람들이 택시, 수산물, 노점/먹거리, 숙박 분야에서 부당한 요금(바가지)을 피할 수 있도록 돕는 위치 기반 가격 검증 플랫폼입니다.

- **슬로건**: 부산 여행의 즐거움, 정직한 가격에서 시작됩니다.
- **핵심 가치**: 투명성, 신뢰성, 지역 상생
- **타깃 사용자**: 부산 방문 관광객, 현지 주민, 가격 정보 기여자

### 4대 서비스 도메인

| 도메인 | 주요 지역 | 해결 과제 | 핵심 기능 |
|--------|-----------|----------|----------|
| 교통(택시) | 부산역, 김해공항, 해운대, 광안리 | 부당 요금, 경로 우회, 승차 거부 | 예상 요금 계산기, 제보 지도 |
| 수산물(회/대게) | 자갈치시장, 민락회타운, 기장시장 | 저울치기, 싯가 불투명, 상차림비 폭탄 | 당일 시세, 양심저울 인증 |
| 노점/먹거리 | BIFF광장, 해운대 포차거리, 영도 | 가격 미표기, 현금 강요, 가격 편차 | 유저 메뉴판, 결제 가격 지도 |
| 시즌/숙박 | 해수욕장 인근, 불꽃축제 지역 | 과도한 자릿세, 성수기 숙박비 폭리 | 공정 가격 알림, 안심숙소 리스트 |

---

## 2. 기술 스택 및 선택 이유

### 프레임워크 — Next.js 15 (App Router) + React 19

- **선택 이유**: Server Components로 SEO에 중요한 가격·업소 정보를 서버 사이드 렌더링. Route Handlers로 API를 같은 코드베이스에서 관리. `pnpm dev` 하나로 풀스택 개발.
- **대안 비교**: Vite+React(SPA)는 SEO 불리, SvelteKit은 RN 공유 어려움.

### 데이터베이스 — Supabase (Postgres + PostGIS + Auth + Storage)

- **선택 이유**: PostGIS로 위치 기반 쿼리(`ST_DWithin`) 바로 사용. RLS(Row Level Security)로 UGC 앱 보안 처리. Supabase Storage로 영수증·메뉴판 사진 업로드. Auth의 카카오 OAuth 지원.
- **ORM**: Prisma (타입 안전, PostGIS 확장 지원, 팀 온보딩 쉬움)
- **대안 비교**: 자체 호스팅 Postgres는 운영 부담 큼. Drizzle은 PostGIS DX 부족.

### 지도 — 카카오맵 JavaScript SDK

- **선택 이유**: 한국 POI(자갈치시장, BIFF광장, 택시 승차대 등) 품질 최고. 무료 쿼터 충분. Directions API와 주소 검색 API 연계 용이.
- **대안 비교**: Naver Map은 JS SDK 상업용 제한, 시장·포차 POI 품질 다소 부족. OSM은 한국 POI 데이터 빈약.

### 스타일 — Tailwind CSS v3 + Pretendard 폰트

- **선택 이유**: 한국 감성의 커스텀 테마 적용 용이. Pretendard로 한국어 타이포그래피 최적화. shadcn/ui 프리미티브로 접근성 보장.

### 패키지 관리 — pnpm + Turborepo (모노레포)

- **선택 이유**: 미래 React Native 앱 추가 시 `packages/core`를 그대로 공유. Turborepo로 빌드 캐시 최적화.

---

## 3. 전체 아키텍처

```
사용자 브라우저
  ↕ HTTPS
┌─────────────────────────────────────┐
│  Next.js 15 (apps/web)              │
│  ┌──────────────┐  ┌─────────────┐  │
│  │ Server       │  │ Route       │  │
│  │ Components   │  │ Handlers    │  │
│  │ (SSR/SSG)    │  │ (REST API)  │  │
│  └──────────────┘  └──────┬──────┘  │
└─────────────────────────────│───────┘
                              ↕
┌─────────────────────────────────────┐
│  Supabase                           │
│  ┌─────────┐  ┌──────┐  ┌───────┐  │
│  │ Postgres │  │ Auth │  │Storage│  │
│  │ +PostGIS │  │      │  │       │  │
│  └─────────┘  └──────┘  └───────┘  │
└─────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────┐
│  Kakao API                          │
│  Map SDK / Directions / Geocoding   │
└─────────────────────────────────────┘
```

---

## 4. 디렉터리 구조 및 의존 규칙

```
bagaji-killer/                      # pnpm 워크스페이스 루트
  apps/
    web/                            # Next.js 15 앱
      src/
        app/                        # App Router (페이지, API)
        components/                 # UI 컴포넌트
        server/                     # 서버 전용 (DB, Auth, Storage)
        lib/                        # 공유 유틸 (env, constants)
      prisma/                       # 스키마, 마이그레이션, 시드
  packages/
    core/                           # 프레임워크 독립 공유 로직
      src/
        domain/                     # 순수 도메인 타입·로직
        schemas/                    # Zod 검증 스키마
        api-client/                 # fetch 래퍼 (Next 의존 없음)
        utils/                      # 지리, 통화, 날짜 유틸
```

### 핵심 의존 규칙 — `packages/core` 격리

`packages/core`는 **next, react-dom, @supabase/ssr** 임포트 금지.

이 규칙을 지키면 나중에 React Native 앱(`apps/mobile`)을 추가할 때 `packages/core`를 그대로 공유 가능합니다. ESLint `no-restricted-imports` 규칙으로 빌드 타임에 강제합니다.

```
apps/web  →  packages/core  ✅
apps/mobile  →  packages/core  ✅ (미래)
packages/core  →  next  ❌ (ESLint 오류)
```

---

## 5. 모노레포 확장 계획 (모바일 앱)

현재 구조는 단일 Next.js 앱이지만 pnpm 워크스페이스를 준비했습니다. React Native 앱 추가 시:

1. `apps/mobile/` 폴더 생성 (Expo + React Native)
2. `packages/core` 의존성 추가 (`"@bagaji-killer/core": "workspace:*"`)
3. `packages/core/src/utils/geo.ts`, `domain/taxi-fare.ts` 등 공유 로직 바로 사용
4. 지도는 `react-native-kakao-map`으로 교체 (MapView 추상화 덕에 최소 변경)
5. turbo.json에 mobile 빌드 태스크 추가

---

## 6. 인증 전략

### 인증 흐름
1. **카카오 OAuth** (권장) — Supabase Auth의 카카오 프로바이더
2. **이메일 OTP** — Supabase Auth
3. **익명 제보** — 로그인 없이도 제보 가능 (단, 수정·삭제 불가)

### RLS (Row Level Security) 요약
- `Report`: 누구나 읽기 가능 (status != REJECTED). 쓰기는 로그인 필요 OR 익명 토큰.
- `Vote`: 로그인 사용자만 투표. 사용자당 제보당 1표.
- `Venue`: 읽기는 공개. 쓰기는 moderator 역할만.

---

## 7. 배포

| 서비스 | 플랫폼 | 비고 |
|--------|--------|------|
| 웹 앱 | Vercel | Next.js 제로 설정 배포 |
| 데이터베이스 | Supabase | Postgres + PostGIS + Auth + Storage |
| 도메인 | TBD | - |

### 필수 환경변수
```bash
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
DATABASE_URL                    # pgbouncer 연결
DIRECT_URL                      # 직접 연결 (마이그레이션용)
NEXT_PUBLIC_KAKAO_MAP_APP_KEY
KAKAO_REST_API_KEY
NEXT_PUBLIC_APP_URL
```

---

## 8. 성능 고려사항

- **지도 클러스터링**: Kakao MarkerClusterer로 500+ 마커도 부드럽게 처리
- **Kakao SDK 지연 로딩**: `kakao-map-loader.ts`에서 비동기 로드, Promise 캐시로 중복 방지
- **SSR 캐시**: 수산물 시세(1시간), 업소 목록(1시간)은 `next.revalidate`로 캐시
- **이미지**: Supabase Storage CDN + next/image 최적화
- **Pretendard 폰트**: CDN 서브셋 로딩으로 FOIT 최소화

---

## 9. 보안 / 개인정보

- **EXIF 제거**: 업로드 전 클라이언트에서 EXIF(위치 정보) 제거
- **위치 반올림**: 제보 위치는 ~100m 단위로 반올림 (신고자 보호)
- **영수증 마스킹**: 개인정보가 담길 수 있는 영수증 사진은 모더레이션 후 공개
- **RLS**: 모든 테이블에 Row Level Security 적용
- **CORS**: Next.js Route Handlers는 기본 동일 출처 정책 적용
