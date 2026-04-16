#!/usr/bin/env node
/**
 * 필수 환경변수 체크 스크립트
 * pnpm check-env 로 실행
 */

const REQUIRED_VARS = [
  'NEXT_PUBLIC_SUPABASE_URL',
  'NEXT_PUBLIC_SUPABASE_ANON_KEY',
  'DATABASE_URL',
  'NEXT_PUBLIC_KAKAO_MAP_APP_KEY',
]

const OPTIONAL_VARS = [
  'SUPABASE_SERVICE_ROLE_KEY',
  'DIRECT_URL',
  'KAKAO_REST_API_KEY',
  'KAKAO_DIRECTIONS_API_KEY',
  'VISIT_KOREA_SERVICE_KEY',
  'NEXT_PUBLIC_APP_URL',
]

let hasError = false

console.log('\n🔍 바가지킬러 환경변수 체크\n')

for (const key of REQUIRED_VARS) {
  if (process.env[key]) {
    console.log(`  ✅ ${key}`)
  } else {
    console.error(`  ❌ ${key} — 필수 환경변수가 없습니다`)
    hasError = true
  }
}

for (const key of OPTIONAL_VARS) {
  if (process.env[key]) {
    console.log(`  ✅ ${key} (선택)`)
  } else {
    console.warn(`  ⚠️  ${key} — 선택 환경변수 없음 (일부 기능 제한)`)
  }
}

console.log()

if (hasError) {
  console.error('❌ 필수 환경변수가 없습니다. .env.example 을 참고하여 .env.local 을 작성하세요.\n')
  process.exit(1)
}

console.log('✅ 환경변수 체크 완료\n')
