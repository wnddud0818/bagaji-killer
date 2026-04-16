import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // 실험적 기능
  experimental: {
    typedRoutes: true,
  },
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
    ],
  },
  // packages/core 트랜스파일
  transpilePackages: ['@bagaji-killer/core'],
}

export default nextConfig
