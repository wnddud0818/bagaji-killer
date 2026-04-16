import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: {
    default: '바가지킬러 — 부산 여행 가격 가이드',
    template: '%s | 바가지킬러',
  },
  description: '부산 여행의 즐거움, 정직한 가격에서 시작됩니다. 택시, 수산물, 노점, 숙박 바가지 제보 & 시세 정보.',
  keywords: ['부산여행', '바가지', '택시요금', '수산물시세', '자갈치시장', '해운대', '기장'],
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: '바가지킬러',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#EF4444',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        {children}
        <Providers />
      </body>
    </html>
  )
}
