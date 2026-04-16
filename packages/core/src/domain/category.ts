/**
 * 바가지킬러 서비스 도메인 카테고리
 * 이 파일은 프레임워크 독립 — next/react-dom/@supabase/ssr 임포트 금지
 */

export const Category = {
  TAXI: 'TAXI',
  SEAFOOD: 'SEAFOOD',
  STREET_FOOD: 'STREET_FOOD',
  LODGING: 'LODGING',
} as const

export type Category = (typeof Category)[keyof typeof Category]

export const CATEGORY_META = {
  [Category.TAXI]: {
    label: '교통(택시)',
    shortLabel: '택시',
    description: '부당 요금, 경로 우회, 승차 거부',
    iconKey: 'taxi',
    color: '#F59E0B',
    areas: ['부산역', '김해공항', '해운대', '광안리', '서면'],
    href: '/taxi',
  },
  [Category.SEAFOOD]: {
    label: '수산물(회/대게)',
    shortLabel: '수산물',
    description: '저울치기, 싯가 불투명, 상차림비 폭탄',
    iconKey: 'fish',
    color: '#3B82F6',
    areas: ['자갈치시장', '민락회타운', '기장시장', '부산공동어시장'],
    href: '/seafood',
  },
  [Category.STREET_FOOD]: {
    label: '노점/먹거리',
    shortLabel: '노점',
    description: '가격 미표기, 현금 결제 강요, 가격 편차',
    iconKey: 'utensils',
    color: '#EF4444',
    areas: ['BIFF광장', '해운대 포차거리', '영도', '광복동'],
    href: '/street-food',
  },
  [Category.LODGING]: {
    label: '시즌/숙박',
    shortLabel: '숙박',
    description: '과도한 자릿세, 성수기 숙박비 뻥튀기',
    iconKey: 'hotel',
    color: '#8B5CF6',
    areas: ['해운대해수욕장', '광안리해수욕장', '송정해수욕장', '불꽃축제 지역'],
    href: '/lodging',
  },
} as const satisfies Record<
  Category,
  {
    label: string
    shortLabel: string
    description: string
    iconKey: string
    color: string
    areas: readonly string[]
    href: string
  }
>

export function getCategoryMeta(category: Category) {
  return CATEGORY_META[category]
}

export function getAllCategories(): Category[] {
  return Object.values(Category)
}
