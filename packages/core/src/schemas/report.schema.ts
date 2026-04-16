import { z } from 'zod'
import { Category } from '../domain/category'
import { FairnessFlag } from '../domain/report'

const TaxiPayloadSchema = z.object({
  fromAddress: z.string().min(1, '출발지를 입력해주세요'),
  toAddress: z.string().min(1, '목적지를 입력해주세요'),
  meterFare: z.number().int().positive().optional(),
  routeDeviation: z.boolean().optional(),
  refusalReason: z.string().max(200).optional(),
  estimatedDistanceKm: z.number().positive().optional(),
})

const SeafoodPayloadSchema = z.object({
  claimedWeightG: z.number().int().positive('주장 무게를 입력해주세요'),
  actualWeightG: z.number().int().positive().optional(),
  serviceFee: z.number().int().min(0).optional(),
  unit: z.enum(['kg', '마리', '접']),
  marketArea: z.string().min(1),
  isLiveSeafood: z.boolean(),
})

const StreetFoodPayloadSchema = z.object({
  cashOnlyForced: z.boolean(),
  noPriceBoard: z.boolean(),
  menuPhotoUrl: z.string().url().optional(),
})

const LodgingPayloadSchema = z.object({
  checkIn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD 형식'),
  checkOut: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD 형식'),
  roomType: z.string().min(1),
  seatFee: z.number().int().min(0).optional(),
  seasonMultiplier: z.number().min(1).optional(),
  bookingChannel: z.string().optional(),
})

const BaseReportSchema = z.object({
  venueId: z.string().min(1).max(100).optional(),
  locationLabel: z.string().min(1).max(120).optional(),
  itemName: z.string().min(1, '품목명을 입력해주세요').max(100),
  price: z.number().int().positive('가격을 입력해주세요'),
  fairness: z.nativeEnum(FairnessFlag),
  comment: z.string().max(500).optional(),
  occurredAt: z.string().datetime({ offset: true }),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
})

export const CreateReportSchema = z.discriminatedUnion('category', [
  BaseReportSchema.extend({
    category: z.literal(Category.TAXI),
    payload: TaxiPayloadSchema,
  }),
  BaseReportSchema.extend({
    category: z.literal(Category.SEAFOOD),
    payload: SeafoodPayloadSchema,
  }),
  BaseReportSchema.extend({
    category: z.literal(Category.STREET_FOOD),
    payload: StreetFoodPayloadSchema,
  }),
  BaseReportSchema.extend({
    category: z.literal(Category.LODGING),
    payload: LodgingPayloadSchema,
  }),
]).superRefine((data, ctx) => {
  if (data.venueId) return

  if (!data.locationLabel) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['locationLabel'],
      message: '장소명을 선택해주세요',
    })
  }

  if (data.lat === undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['lat'],
      message: '위도 정보가 필요합니다',
    })
  }

  if (data.lng === undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['lng'],
      message: '경도 정보가 필요합니다',
    })
  }
})

export type CreateReportInput = z.infer<typeof CreateReportSchema>

export const ReportQuerySchema = z.object({
  category: z.nativeEnum(Category).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusM: z.coerce.number().int().min(100).max(50000).default(5000),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
  fairness: z.nativeEnum(FairnessFlag).optional(),
})

export type ReportQueryInput = z.infer<typeof ReportQuerySchema>
