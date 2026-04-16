# 바가지킬러 — 로드맵

## 현재 단계: 스캐폴드 + 설계 문서 (v0.1)

브랜치: `claude/bagaji-killer-design-Dgydl`

완료된 것:
- [x] Turborepo 모노레포 구조 (pnpm 워크스페이스)
- [x] `packages/core` — 프레임워크 독립 도메인 로직, Zod 스키마, 유틸
- [x] Next.js 15 앱 스캐폴드 (App Router, TypeScript strict)
- [x] Tailwind + Pretendard 폰트 테마
- [x] Prisma 스키마 (PostGIS, 4개 도메인 모델)
- [x] 시드 데이터 (부산 주요 업소 8개, 수산물 시세, 택시 요금표)
- [x] 서버 레이어 (Supabase DB/Auth/Storage, 카카오 Geocoding)
- [x] 핵심 UI 컴포넌트 (DomainTile, PriceCard, TrustBadge, TaxiFareCalculator, SeafoodDailyPriceTable, StreetFoodMenuBoard, LodgingFairPriceAlert)
- [x] 모든 도메인 페이지 뼈대 (홈, 택시, 수산물, 노점, 숙박, 지도, 제보, 업소)
- [x] API 라우트 뼈대 (제보 CRUD, 업소 반경 쿼리, 택시 요금 계산, 시세 조회)
- [x] 설계 문서 (architecture, data-model, ui-spec)

---

## 단계 1 — 제보 핵심 기능 (예상 2주)

목표: 실제로 제보를 작성하고 지도에서 볼 수 있는 MVP

- [ ] Supabase 프로젝트 생성 + PostGIS 활성화
- [ ] Prisma 마이그레이션 실행 + 시드 데이터 입력
- [ ] 제보 폼 완성 (카테고리별 전용 필드, Zod 검증)
- [ ] 이미지 업로드 (Supabase Storage + 서명 URL)
- [ ] 지도 마커 연동 (제보 위치 → 카카오맵 마커)
- [ ] 제보 목록 API 완성 (반경 필터, 카테고리 필터)
- [ ] 홈 "내 주변 경보" 위치 기반 실시간 작동
- [ ] 기본 반응형 레이아웃 완성

---

## 단계 2 — 도메인 핵심 기능 (예상 2주)

목표: 4개 도메인 각각의 고유 기능 완성

- [ ] **택시**: 카카오 Directions API 연동 → 실제 거리/시간 기반 요금 계산
- [ ] **수산물**: 시세 수동 입력 관리 UI, 시장별 시세 탭 전환
- [ ] **노점**: 메뉴판 사진 갤러리 완성, 경고 뱃지 필터
- [ ] **숙박**: 공정 가격 API 완성 (날짜+지역 기반), 안심숙소 리스트 관리

---

## 단계 3 — 인증 & 신뢰도 (예상 2주)

목표: 로그인 기반 기능 및 신뢰도 시스템

- [ ] 카카오 OAuth 로그인 (Supabase Auth)
- [ ] 이메일 OTP 로그인
- [ ] 투표 기능 (신뢰/불신/중복)
- [ ] `computeTrust()` 기반 신뢰도 점수 표시
- [ ] 내 제보 목록 / 수정 / 삭제
- [ ] 작성자 신뢰 점수 누적 시스템

---

## 단계 4 — 품질 & 모더레이션 (예상 2주)

목표: 허위 제보 방지 및 서비스 품질 관리

- [ ] 제보 신고 기능
- [ ] 관리자 모더레이션 대시보드 (status 변경)
- [ ] 허위 제보 감지 규칙 (동일 IP 중복 제보, 이상 가격 필터)
- [ ] 양심저울/안심숙소 인증 신청 및 관리
- [ ] 제보 통계 리포트 (지역별, 기간별 바가지 지수)
- [ ] 성능 최적화 (지도 클러스터링, 이미지 캐시)

---

## 단계 5 — 앱 확장 준비 (향후)

목표: React Native 앱 또는 PWA로 모바일 확장

**옵션 A — React Native 앱**
- `apps/mobile/` 생성 (Expo + React Native)
- `packages/core` 의존성 추가 (도메인 로직 그대로 재사용)
- `react-native-kakao-map`으로 지도 교체
- 네이티브 Push Notification (바가지 경보)

**옵션 B — PWA (Service Worker)**
- `apps/web`에 Service Worker 추가
- 오프라인 시세 캐시 (자갈치 시세는 자주 보는 데이터)
- 홈 화면 추가 프롬프트
- Web Push API 기반 경보

---

## 오픈 이슈

| 이슈 | 현황 | 우선순위 |
|------|------|---------|
| 익명 제보 허용 범위 | 미결 (로그인 없이 허용 vs. 기기 토큰 요구) | 높음 |
| 허위 제보 방지 정책 | 스펙 미작성 | 높음 |
| 상점 이의제기 절차 | 미정 (이의신청 → 모더레이터 검토) | 중간 |
| 시세 데이터 수급 | 현재 사용자 제보 기반 / 수협 공식 데이터 연동 검토 | 중간 |
| 서비스 지역 확장 | 현재 부산 한정 / 타 관광지 확장 로드맵 필요 | 낮음 |
| i18n (영어) | 외국인 관광객 대응 | 낮음 |
