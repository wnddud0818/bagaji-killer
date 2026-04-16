import { z } from 'zod'
import { Category } from '../domain/category'
import { TrustBadgeKind } from '../domain/venue'

export const VenueQuerySchema = z.object({
  category: z.nativeEnum(Category).optional(),
  lat: z.coerce.number().min(-90).max(90),
  lng: z.coerce.number().min(-180).max(180),
  radiusM: z.coerce.number().int().min(100).max(20000).default(3000),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  district: z.string().optional(),
  area: z.string().optional(),
})

export type VenueQueryInput = z.infer<typeof VenueQuerySchema>

export const CreateVenueSchema = z.object({
  name: z.string().min(1).max(100),
  category: z.nativeEnum(Category),
  address: z.string().min(1),
  district: z.string().min(1),
  area: z.string().optional(),
  lat: z.number().min(35).max(36),   // 부산 범위
  lng: z.number().min(128).max(130),
  phone: z.string().regex(/^0\d{1,2}-\d{3,4}-\d{4}$/).optional(),
  kakaoPlaceId: z.string().optional(),
  trustBadge: z.nativeEnum(TrustBadgeKind).optional(),
})

export type CreateVenueInput = z.infer<typeof CreateVenueSchema>
