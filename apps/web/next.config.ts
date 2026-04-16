import type { NextConfig } from 'next'
import path from 'node:path'

const nextConfig: NextConfig = {
  typedRoutes: true,
  outputFileTracingRoot: path.join(process.cwd(), '../..'),
  // Supabase Storage 및 Kakao 이미지 도메인 허용
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '*.supabase.co',
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 't1.kakaocdn.net',
      },
      {
        protocol: 'https',
        hostname: '*.visitkorea.or.kr',
      },
      {
        protocol: 'http',
        hostname: '*.visitkorea.or.kr',
      },
    ],
  },
  // packages/core 트랜스파일
  transpilePackages: ['@bagaji-killer/core'],
}

export default nextConfig
