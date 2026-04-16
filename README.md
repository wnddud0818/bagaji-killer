# 🚨 바가지킬러 (Bagaji Killer)

> **부산 여행의 즐거움, 정직한 가격에서 시작됩니다.**

부산을 여행하는 사람들이 택시, 수산물, 노점, 숙박에서 바가지를 피할 수 있도록 돕는 위치 기반 가격 검증 & 정보 공유 플랫폼입니다.

---

## 서비스 도메인

| 도메인 | 주요 지역 | 핵심 기능 |
|--------|-----------|----------|
| 🚖 교통(택시) | 부산역, 김해공항, 해운대 | 예상 요금 계산기, 제보 지도 |
| 🐠 수산물(회/대게) | 자갈치시장, 민락회타운, 기장시장 | 당일 시세, 양심저울 인증 |
| 🍢 노점/먹거리 | BIFF광장, 해운대 포차거리, 영도 | 유저 메뉴판, 결제 가격 지도 |
| 🏨 시즌/숙박 | 해수욕장 인근, 불꽃축제 지역 | 공정 가격 알림, 안심숙소 리스트 |

---

## 기술 스택

- **프레임워크**: Next.js 15 (App Router) + React 19 + TypeScript (strict)
- **스타일**: Tailwind CSS v3 + Pretendard 폰트
- **지도**: 카카오맵 JavaScript SDK
- **DB/Auth/Storage**: Supabase (Postgres + PostGIS + Auth + Storage)
- **ORM**: Prisma
- **패키지 관리**: pnpm + Turborepo (모노레포)

---

## 시작하기

### 1. 사전 요구사항

- Node.js 20+
- pnpm 9+
- Supabase 프로젝트 (PostGIS 활성화)
- 카카오 개발자 앱 (Map SDK + REST API 키)

### 2. 설치

```bash
git clone https://github.com/wnddud0818/bagaji-killer.git
cd bagaji-killer
pnpm install
```

### 3. 환경변수 설정

```bash
cp .env.example apps/web/.env.local
# .env.local 에서 Supabase, 카카오 키 입력
```

### 4. DB 설정

```bash
cd apps/web
pnpm db:migrate    # Prisma 마이그레이션 적용
pnpm db:seed       # 부산 샘플 데이터 입력
```

### 5. 개발 서버 실행

```bash
# 루트에서
pnpm dev

# 또는 apps/web에서
cd apps/web && pnpm dev
```

`http://localhost:3000` 에서 확인

---

## 프로젝트 구조

```
bagaji-killer/
  apps/
    web/            # Next.js 15 웹 앱
  packages/
    core/           # 프레임워크 독립 공유 로직 (RN 앱과 공유 예정)
  docs/
    architecture.md # 기술 아키텍처 설계
    data-model.md   # 데이터 모델 설계
    ui-spec.md      # UI/UX 스펙
    roadmap.md      # 개발 로드맵
    mvp.md          # 초기 MVP 메모
```

자세한 내용은 [docs/architecture.md](./docs/architecture.md)를 참고하세요.

---

## 개발 명령어

```bash
pnpm dev          # 개발 서버
pnpm build        # 프로덕션 빌드
pnpm typecheck    # 타입 체크
pnpm lint         # ESLint
pnpm test         # 유닛 테스트 (Vitest)

# apps/web 에서
pnpm db:migrate   # DB 마이그레이션
pnpm db:seed      # 시드 데이터
pnpm db:studio    # Prisma Studio
pnpm check-env    # 환경변수 체크
```

---

## 문서

- [아키텍처 설계](./docs/architecture.md)
- [데이터 모델](./docs/data-model.md)
- [UI/UX 스펙](./docs/ui-spec.md)
- [개발 로드맵](./docs/roadmap.md)
- [MVP 메모](./docs/mvp.md)

---

## 라이선스

MIT
