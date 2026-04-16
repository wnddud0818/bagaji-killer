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
  // App
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
})

/**
 * Zod 검증된 process.env
 * 빌드/런타임에 환경변수 누락 시 명확한 에러 메시지 출력
 */
function validateEnv() {
  const parsed = envSchema.safeParse(process.env)

  if (!parsed.success) {
    console.error('❌ 환경변수 검증 실패:')
    console.error(parsed.error.flatten().fieldErrors)
    // 프로덕션에서만 강제 종료 (개발 중 실수 방지)
    if (process.env.NODE_ENV === 'production') {
      throw new Error('환경변수 검증 실패 — 서버를 시작할 수 없습니다')
    }
  }

  return parsed.data ?? (process.env as unknown as z.infer<typeof envSchema>)
}

export const env = validateEnv()
