import { z } from 'zod'

const envSchema = z.object({
  // Supabase (공개)
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  // Supabase (서버 전용)
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).default(''),
  // Database
  DATABASE_URL: z.string().min(1).default(''),
  DIRECT_URL: z.string().min(1).default(''),
  // Kakao Map (공개)
  NEXT_PUBLIC_KAKAO_MAP_APP_KEY: z.string().min(1),
  // Kakao REST (서버 전용)
  KAKAO_REST_API_KEY: z.string().min(1).default(''),
  KAKAO_DIRECTIONS_API_KEY: z.string().min(1).default(''),
  // Visit Korea OpenAPI (서버 전용)
  VISIT_KOREA_SERVICE_KEY: z.string().min(1).default(''),
  // App
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
})

const BUILD_TIME_ENV_DEFAULTS = {
  NEXT_PUBLIC_SUPABASE_URL: 'https://placeholder.supabase.co',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: 'placeholder-anon-key',
  SUPABASE_SERVICE_ROLE_KEY: 'placeholder-service-role-key',
  DATABASE_URL:
    'postgresql://postgres:password@db.placeholder.supabase.co:5432/postgres?pgbouncer=true',
  DIRECT_URL: 'postgresql://postgres:password@db.placeholder.supabase.co:5432/postgres',
  NEXT_PUBLIC_KAKAO_MAP_APP_KEY: 'placeholder-kakao-map-key',
  KAKAO_REST_API_KEY: 'placeholder-kakao-rest-key',
  KAKAO_DIRECTIONS_API_KEY: 'placeholder-kakao-directions-key',
  VISIT_KOREA_SERVICE_KEY: 'placeholder-visit-korea-key',
  NEXT_PUBLIC_APP_URL: 'http://localhost:3000',
} as const

const globalForEnvValidation = globalThis as typeof globalThis & {
  __bagajiEnvValidationLogged?: boolean
}

function isBuildPhase() {
  return (
    process.env.NEXT_PHASE === 'phase-production-build' ||
    process.env.npm_lifecycle_event === 'build'
  )
}

/**
 * Zod 검증된 process.env
 * 빌드/런타임에 환경변수 누락 시 명확한 에러 메시지 출력
 */
function validateEnv() {
  const parsed = envSchema.safeParse(process.env)

  if (!parsed.success) {
    if (!globalForEnvValidation.__bagajiEnvValidationLogged) {
      console.error('❌ 환경변수 검증 실패:')
      console.error(parsed.error.flatten().fieldErrors)
    }

    if (process.env.NODE_ENV === 'production' && !isBuildPhase()) {
      throw new Error('환경변수 검증 실패 — 서버를 시작할 수 없습니다')
    }

    if (isBuildPhase()) {
      const fallback = envSchema.parse({
        ...BUILD_TIME_ENV_DEFAULTS,
        ...process.env,
      })
      if (!globalForEnvValidation.__bagajiEnvValidationLogged) {
        console.warn('⚠️ 빌드 단계에서는 placeholder 환경변수로 계속 진행합니다.')
        globalForEnvValidation.__bagajiEnvValidationLogged = true
      }
      return fallback
    }
  }

  return parsed.data ?? (process.env as unknown as z.infer<typeof envSchema>)
}

export const env = validateEnv()
