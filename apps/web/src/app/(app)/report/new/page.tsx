'use client'

import { Suspense, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { PageShell } from '@/components/layout/PageShell'
import { PlaceSearchField, type PlaceSearchResult } from '@/components/common/PlaceSearchField'
import { MapView } from '@/components/map/MapView'
import { BUSAN_MAP_CENTER, MAX_EVIDENCE_FILES, MAX_IMAGE_SIZE_BYTES } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { CreateReportSchema } from '@core/schemas/report.schema'
import { Category, CATEGORY_META, getAllCategories, type Category as ReportCategory } from '@core/domain/category'
import { FairnessFlag } from '@core/domain/report'
import { toast } from 'sonner'

const STEPS = ['카테고리', '위치', '상세정보', '증거', '제출'] as const
type Step = 0 | 1 | 2 | 3 | 4

const requiredNumber = (message: string) =>
  z.preprocess(
    (value) => (value === '' || value === null || value === undefined ? undefined : Number(value)),
    z.number({ required_error: message, invalid_type_error: message }).int().positive(message)
  )

const optionalPositiveNumber = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : Number(value)),
  z.number().positive().optional()
)

const optionalNonNegativeInt = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : Number(value)),
  z.number().int().min(0).optional()
)

const optionalPositiveInt = z.preprocess(
  (value) => (value === '' || value === null || value === undefined ? undefined : Number(value)),
  z.number().int().positive().optional()
)

const ReportDraftSchema = z
  .object({
    category: z.nativeEnum(Category, { required_error: '카테고리를 선택해주세요' }),
    venueId: z.string().optional(),
    locationLabel: z.string().min(1, '장소를 선택해주세요'),
    lat: z.number({ required_error: '위치가 필요합니다' }),
    lng: z.number({ required_error: '위치가 필요합니다' }),
    itemName: z.string().min(1, '품목명을 입력해주세요').max(100),
    price: requiredNumber('실제 지불 금액을 입력해주세요'),
    fairness: z.nativeEnum(FairnessFlag),
    comment: z.string().max(500).optional().default(''),
    occurredAt: z.string().min(1, '발생 시각을 입력해주세요'),
    evidenceKind: z.enum(['PHOTO', 'RECEIPT', 'MENU_BOARD', 'METER']),
    taxiFromAddress: z.string().optional().default(''),
    taxiToAddress: z.string().optional().default(''),
    taxiMeterFare: optionalPositiveInt,
    taxiRouteDeviation: z.boolean().default(false),
    taxiRefusalReason: z.string().max(200).optional().default(''),
    seafoodClaimedWeightG: requiredNumber('주장 무게를 입력해주세요').optional(),
    seafoodActualWeightG: optionalPositiveInt,
    seafoodServiceFee: optionalNonNegativeInt,
    seafoodUnit: z.enum(['kg', '마리', '접']).default('kg'),
    seafoodMarketArea: z.string().optional().default(''),
    seafoodIsLiveSeafood: z.boolean().default(true),
    streetCashOnlyForced: z.boolean().default(false),
    streetNoPriceBoard: z.boolean().default(false),
    lodgingCheckIn: z.string().optional().default(''),
    lodgingCheckOut: z.string().optional().default(''),
    lodgingRoomType: z.string().optional().default('스탠다드'),
    lodgingSeatFee: optionalNonNegativeInt,
    lodgingSeasonMultiplier: optionalPositiveNumber,
    lodgingBookingChannel: z.string().optional().default(''),
  })
  .superRefine((data, ctx) => {
    if (data.category === 'TAXI') {
      if (!data.taxiFromAddress) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['taxiFromAddress'],
          message: '출발지를 입력해주세요',
        })
      }
      if (!data.taxiToAddress) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['taxiToAddress'],
          message: '목적지를 입력해주세요',
        })
      }
    }

    if (data.category === 'SEAFOOD') {
      if (data.seafoodClaimedWeightG === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['seafoodClaimedWeightG'],
          message: '주장 무게를 입력해주세요',
        })
      }
      if (!data.seafoodMarketArea) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['seafoodMarketArea'],
          message: '시장명을 입력해주세요',
        })
      }
    }

    if (data.category === 'LODGING') {
      if (!data.lodgingCheckIn) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['lodgingCheckIn'],
          message: '체크인 날짜를 입력해주세요',
        })
      }
      if (!data.lodgingCheckOut) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['lodgingCheckOut'],
          message: '체크아웃 날짜를 입력해주세요',
        })
      }
      if (!data.lodgingRoomType) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['lodgingRoomType'],
          message: '객실 유형을 입력해주세요',
        })
      }
      if (
        data.lodgingCheckIn &&
        data.lodgingCheckOut &&
        new Date(data.lodgingCheckOut) < new Date(data.lodgingCheckIn)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['lodgingCheckOut'],
          message: '체크아웃은 체크인 이후여야 합니다',
        })
      }
    }
  })

type ReportDraftFormValues = z.infer<typeof ReportDraftSchema>
type EvidenceKindValue = ReportDraftFormValues['evidenceKind']

const CATEGORY_ICONS: Record<ReportCategory, string> = {
  TAXI: '🚖',
  SEAFOOD: '🐠',
  STREET_FOOD: '🍢',
  LODGING: '🏨',
}

function toDateTimeLocalValue(date = new Date()) {
  const timezoneOffsetMs = date.getTimezoneOffset() * 60 * 1000
  return new Date(date.getTime() - timezoneOffsetMs).toISOString().slice(0, 16)
}

function getDefaultEvidenceKind(category?: ReportCategory): EvidenceKindValue {
  if (category === 'TAXI') return 'METER'
  if (category === 'STREET_FOOD') return 'MENU_BOARD'
  return 'PHOTO'
}

async function getImageDimensions(file: File) {
  return new Promise<{ width: number; height: number } | undefined>((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => {
      resolve({ width: image.width, height: image.height })
      URL.revokeObjectURL(objectUrl)
    }
    image.onerror = () => {
      resolve(undefined)
      URL.revokeObjectURL(objectUrl)
    }
    image.src = objectUrl
  })
}

function NewReportPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const presetCategory = searchParams.get('category')
  const presetVenueId = searchParams.get('venueId')
  const initialCategory = getAllCategories().includes(presetCategory as ReportCategory)
    ? (presetCategory as ReportCategory)
    : undefined

  const [step, setStep] = useState<Step>(initialCategory ? 1 : 0)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedPlace, setSelectedPlace] = useState<PlaceSearchResult | null>(null)
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(BUSAN_MAP_CENTER)
  const [currentBias, setCurrentBias] = useState<{ lat: number; lng: number } | null>(null)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [locationLoading, setLocationLoading] = useState(false)

  const {
    register,
    setValue,
    watch,
    trigger,
    getValues,
    formState: { errors },
    handleSubmit,
  } = useForm<ReportDraftFormValues>({
    resolver: zodResolver(ReportDraftSchema),
    defaultValues: {
      category: initialCategory,
      fairness: FairnessFlag.SUSPICIOUS,
      occurredAt: toDateTimeLocalValue(),
      comment: '',
      evidenceKind: getDefaultEvidenceKind(initialCategory),
      taxiRouteDeviation: false,
      streetCashOnlyForced: false,
      streetNoPriceBoard: false,
      seafoodUnit: 'kg',
      seafoodIsLiveSeafood: true,
      lodgingRoomType: '스탠다드',
      venueId: presetVenueId ?? undefined,
    },
  })

  const selectedCategory = watch('category')
  const categories = getAllCategories()
  const locationLabel = watch('locationLabel')
  const lat = watch('lat')
  const lng = watch('lng')
  const evidenceKind = watch('evidenceKind')

  const summaryItems = useMemo(() => {
    if (!selectedCategory) return []

    return [
      ['카테고리', CATEGORY_META[selectedCategory].label],
      ['장소', locationLabel || '-'],
      ['품목', getValues('itemName') || '-'],
      [
        '금액',
        getValues('price') ? `${Number(getValues('price')).toLocaleString('ko-KR')}원` : '-',
      ],
      ['발생 시각', getValues('occurredAt') || '-'],
      ['첨부 파일', `${selectedFiles.length}장`],
    ]
  }, [getValues, locationLabel, selectedCategory, selectedFiles.length])

  useEffect(() => {
    setValue('evidenceKind', getDefaultEvidenceKind(selectedCategory), { shouldValidate: true })
  }, [selectedCategory, setValue])

  useEffect(() => {
    async function loadVenue() {
      if (!presetVenueId) return

      try {
        const response = await fetch(`/api/venues/${presetVenueId}`, { cache: 'no-store' })
        if (!response.ok) return

        const venue = (await response.json()) as {
          id: string
          category: ReportCategory
          name: string
          address: string
          lat: number
          lng: number
        }

        const place: PlaceSearchResult = {
          id: venue.id,
          name: venue.name,
          address: venue.address,
          lat: venue.lat,
          lng: venue.lng,
        }

        setSelectedPlace(place)
        setMapCenter({ lat: venue.lat, lng: venue.lng })
        setCurrentBias({ lat: venue.lat, lng: venue.lng })
        setValue('category', venue.category, { shouldValidate: true })
        setValue('venueId', venue.id)
        setValue('locationLabel', venue.name, { shouldValidate: true })
        setValue('lat', venue.lat, { shouldValidate: true })
        setValue('lng', venue.lng, { shouldValidate: true })
      } catch (error) {
        console.error(error)
      }
    }

    void loadVenue()
  }, [presetVenueId, setValue])

  function applyPlace(place: PlaceSearchResult, options?: { keepVenueId?: boolean }) {
    setSelectedPlace(place)
    setMapCenter({ lat: place.lat, lng: place.lng })
    setCurrentBias({ lat: place.lat, lng: place.lng })
    setValue('locationLabel', place.name, { shouldValidate: true })
    setValue('lat', place.lat, { shouldValidate: true })
    setValue('lng', place.lng, { shouldValidate: true })

    if (!options?.keepVenueId) {
      setValue('venueId', undefined)
    }
  }

  async function selectCurrentLocation() {
    if (!navigator.geolocation) {
      toast.error('현재 위치를 사용할 수 없는 브라우저입니다.')
      return
    }

    setLocationLoading(true)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const currentLat = position.coords.latitude
          const currentLng = position.coords.longitude
          const response = await fetch(
            `/api/places/reverse?lat=${currentLat}&lng=${currentLng}`,
            { cache: 'no-store' }
          )

          if (!response.ok) {
            throw new Error('주소를 찾지 못했습니다')
          }

          const data = (await response.json()) as { address: string; lat: number; lng: number }
          applyPlace({
            id: `coords:${data.lat}:${data.lng}`,
            name: data.address,
            address: data.address,
            lat: data.lat,
            lng: data.lng,
          })
        } catch (error) {
          console.error(error)
          toast.error('현재 위치를 불러오지 못했습니다.')
        } finally {
          setLocationLoading(false)
        }
      },
      () => {
        setLocationLoading(false)
        toast.error('현재 위치 권한이 필요합니다.')
      },
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }

  async function handleMapClick(coords: { lat: number; lng: number }) {
    setLocationLoading(true)
    try {
      const response = await fetch(
        `/api/places/reverse?lat=${coords.lat}&lng=${coords.lng}`,
        { cache: 'no-store' }
      )

      if (!response.ok) {
        throw new Error('좌표 주소 변환 실패')
      }

      const data = (await response.json()) as { address: string; lat: number; lng: number }
      applyPlace({
        id: `coords:${data.lat}:${data.lng}`,
        name: data.address,
        address: data.address,
        lat: data.lat,
        lng: data.lng,
      })
      toast.success('지도에서 위치를 선택했습니다.')
    } catch (error) {
      console.error(error)
      toast.error('지도 좌표를 주소로 변환하지 못했습니다.')
    } finally {
      setLocationLoading(false)
    }
  }

  async function goNextFromStep1() {
    const valid = await trigger(['locationLabel', 'lat', 'lng'])
    if (valid) setStep(2)
  }

  async function goNextFromStep2() {
    const fields: Array<keyof ReportDraftFormValues> = [
      'itemName',
      'price',
      'fairness',
      'occurredAt',
      'comment',
    ]

    if (selectedCategory === 'TAXI') {
      fields.push('taxiFromAddress', 'taxiToAddress', 'taxiMeterFare', 'taxiRefusalReason')
    } else if (selectedCategory === 'SEAFOOD') {
      fields.push(
        'seafoodClaimedWeightG',
        'seafoodActualWeightG',
        'seafoodServiceFee',
        'seafoodUnit',
        'seafoodMarketArea',
        'seafoodIsLiveSeafood'
      )
    } else if (selectedCategory === 'STREET_FOOD') {
      fields.push('streetCashOnlyForced', 'streetNoPriceBoard')
    } else if (selectedCategory === 'LODGING') {
      fields.push(
        'lodgingCheckIn',
        'lodgingCheckOut',
        'lodgingRoomType',
        'lodgingSeatFee',
        'lodgingSeasonMultiplier',
        'lodgingBookingChannel'
      )
    }

    const valid = await trigger(fields)
    if (valid) setStep(3)
  }

  function onFilesChange(files: FileList | null) {
    if (!files) return

    const incoming = Array.from(files)
    const nextFiles = [...selectedFiles, ...incoming].slice(0, MAX_EVIDENCE_FILES)
    const oversized = nextFiles.filter((file) => file.size > MAX_IMAGE_SIZE_BYTES)

    if (oversized.length > 0) {
      toast.error(`파일 용량은 최대 ${Math.floor(MAX_IMAGE_SIZE_BYTES / 1024 / 1024)}MB입니다.`)
    }

    setSelectedFiles(
      nextFiles.filter((file) => file.size <= MAX_IMAGE_SIZE_BYTES).slice(0, MAX_EVIDENCE_FILES)
    )
  }

  async function uploadEvidence(reportId: string, kind: EvidenceKindValue) {
    const successes: Array<{
      kind: EvidenceKindValue
      url: string
      mimeType: string
      width?: number
      height?: number
    }> = []
    let failureCount = 0

    for (const file of selectedFiles) {
      try {
        const signResponse = await fetch('/api/uploads/sign', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName: file.name, reportId }),
        })

        if (!signResponse.ok) {
          throw new Error('signed url failed')
        }

        const signData = (await signResponse.json()) as {
          signedUrl: string
          publicUrl: string
        }

        const uploadResponse = await fetch(signData.signedUrl, {
          method: 'PUT',
          headers: {
            'content-type': file.type || 'application/octet-stream',
            'x-upsert': 'false',
          },
          body: file,
        })

        if (!uploadResponse.ok) {
          throw new Error('upload failed')
        }

        const dimensions = await getImageDimensions(file)
        successes.push({
          kind,
          url: signData.publicUrl,
          mimeType: file.type || 'image/jpeg',
          width: dimensions?.width,
          height: dimensions?.height,
        })
      } catch (error) {
        console.error(error)
        failureCount += 1
      }
    }

    if (successes.length > 0) {
      await fetch(`/api/reports/${reportId}/evidence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ evidence: successes }),
      })
    }

    return { successCount: successes.length, failureCount }
  }

  const onSubmit = handleSubmit(async (values) => {
    if (!values.category) return

    setIsSubmitting(true)

    try {
      const occurredAt = new Date(values.occurredAt).toISOString()

      const payload =
        values.category === 'TAXI'
          ? {
              fromAddress: values.taxiFromAddress,
              toAddress: values.taxiToAddress,
              meterFare: values.taxiMeterFare,
              routeDeviation: values.taxiRouteDeviation,
              refusalReason: values.taxiRefusalReason || undefined,
            }
          : values.category === 'SEAFOOD'
            ? {
                claimedWeightG: values.seafoodClaimedWeightG!,
                actualWeightG: values.seafoodActualWeightG,
                serviceFee: values.seafoodServiceFee,
                unit: values.seafoodUnit,
                marketArea: values.seafoodMarketArea,
                isLiveSeafood: values.seafoodIsLiveSeafood,
              }
            : values.category === 'STREET_FOOD'
              ? {
                  cashOnlyForced: values.streetCashOnlyForced,
                  noPriceBoard: values.streetNoPriceBoard,
                }
              : {
                  checkIn: values.lodgingCheckIn,
                  checkOut: values.lodgingCheckOut,
                  roomType: values.lodgingRoomType,
                  seatFee: values.lodgingSeatFee,
                  seasonMultiplier: values.lodgingSeasonMultiplier,
                  bookingChannel: values.lodgingBookingChannel || undefined,
                }

      const requestBody = CreateReportSchema.parse({
        category: values.category,
        venueId: values.venueId || undefined,
        locationLabel: values.locationLabel,
        itemName: values.itemName,
        price: values.price,
        fairness: values.fairness,
        comment: values.comment || undefined,
        occurredAt,
        lat: values.lat,
        lng: values.lng,
        payload,
      })

      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody),
      })

      const data = (await response.json()) as { id?: string; error?: unknown }

      if (!response.ok || !data.id) {
        throw new Error('제보 생성에 실패했습니다')
      }

      const uploadResult = await uploadEvidence(data.id, values.evidenceKind)
      if (uploadResult.failureCount > 0) {
        toast.warning(`첨부 ${uploadResult.failureCount}장은 업로드하지 못했지만 제보는 저장되었습니다.`)
      } else {
        toast.success('제보가 접수되었습니다.')
      }

      router.push(`/report/${data.id}`)
      router.refresh()
    } catch (error) {
      console.error(error)
      toast.error(error instanceof Error ? error.message : '제보 제출에 실패했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  })

  return (
    <PageShell maxWidth="md">
      <div className="mb-6 flex items-center gap-1">
        {STEPS.map((label, index) => (
          <div key={label} className="flex items-center gap-1">
            <div
              className={cn(
                'flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold',
                index < step
                  ? 'bg-red-500 text-white'
                  : index === step
                    ? 'bg-red-100 text-red-700'
                    : 'bg-gray-100 text-gray-400'
              )}
            >
              {index < step ? '✓' : index + 1}
            </div>
            {index < STEPS.length - 1 && (
              <div className={cn('h-0.5 w-6', index < step ? 'bg-red-500' : 'bg-gray-200')} />
            )}
          </div>
        ))}
        <span className="ml-2 text-sm text-gray-500">{STEPS[step]}</span>
      </div>

      {step === 0 && (
        <div>
          <h1 className="mb-4 text-lg font-black text-gray-900">어떤 바가지인가요?</h1>
          <div className="grid grid-cols-2 gap-3">
            {categories.map((category) => {
              const meta = CATEGORY_META[category]
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setValue('category', category, { shouldValidate: true })
                    setStep(1)
                  }}
                  className="flex flex-col items-start gap-2 rounded-2xl border border-gray-100 bg-white p-4 text-left shadow-sm transition hover:border-red-200 hover:shadow-md"
                >
                  <span className="text-3xl">{CATEGORY_ICONS[category]}</span>
                  <div>
                    <p className="font-bold text-gray-900">{meta.shortLabel}</p>
                    <p className="mt-0.5 text-xs text-gray-500">{meta.description}</p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {step === 1 && (
        <div>
          <h1 className="mb-4 text-lg font-black text-gray-900">어디서 있었나요?</h1>
          <div className="space-y-4">
            <PlaceSearchField
              label="장소 검색"
              placeholder="장소명 또는 주소 검색"
              value={selectedPlace}
              onSelect={(place) => applyPlace(place)}
              bias={currentBias}
            />

            {errors.locationLabel && (
              <p className="text-sm text-red-500">{errors.locationLabel.message}</p>
            )}

            <button
              type="button"
              onClick={selectCurrentLocation}
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 text-sm text-gray-600 transition hover:bg-gray-100"
            >
              {locationLoading ? '위치 확인 중...' : '📍 현재 위치 사용'}
            </button>

            <div className="overflow-hidden rounded-2xl border border-gray-100">
              <div className="border-b border-gray-100 bg-white px-4 py-3 text-sm font-medium text-gray-700">
                지도에서 직접 위치 선택
              </div>
              <MapView
                center={lat !== undefined && lng !== undefined ? { lat, lng } : mapCenter}
                level={5}
                className="h-64 w-full"
                onMapClick={handleMapClick}
                markers={
                  lat !== undefined && lng !== undefined
                    ? [
                        {
                          id: 'selected-location',
                          lat,
                          lng,
                          label: locationLabel,
                          description: '선택된 위치',
                          color: '#EF4444',
                        },
                      ]
                    : []
                }
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setStep(0)}
              className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              이전
            </button>
            <button
              type="button"
              onClick={goNextFromStep1}
              className="flex-[2] rounded-xl bg-red-500 py-3 text-sm font-bold text-white transition hover:bg-red-600"
            >
              다음
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <h1 className="mb-4 text-lg font-black text-gray-900">가격 정보를 입력하세요</h1>
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">품목명</label>
              <input
                type="text"
                placeholder="예: 광어회 1kg, 어묵꼬치, 기본요금"
                {...register('itemName')}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-50"
              />
              {errors.itemName && <p className="mt-1 text-sm text-red-500">{errors.itemName.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">실제 지불 금액</label>
              <div className="relative">
                <input
                  type="number"
                  placeholder="0"
                  {...register('price')}
                  className="w-full rounded-xl border border-gray-200 px-4 py-2.5 pr-8 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-50"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">원</span>
              </div>
              {errors.price && <p className="mt-1 text-sm text-red-500">{errors.price.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">발생 시각</label>
              <input
                type="datetime-local"
                {...register('occurredAt')}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-50"
              />
              {errors.occurredAt && (
                <p className="mt-1 text-sm text-red-500">{errors.occurredAt.message}</p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">바가지 수준</label>
              <div className="flex gap-2">
                {[FairnessFlag.FAIR, FairnessFlag.SUSPICIOUS, FairnessFlag.RIPOFF].map((flag) => {
                  const labels = { FAIR: '합리적', SUSPICIOUS: '의심', RIPOFF: '바가지' }
                  const colors = { FAIR: 'bg-green-500', SUSPICIOUS: 'bg-amber-500', RIPOFF: 'bg-red-500' }
                  return (
                    <button
                      key={flag}
                      type="button"
                      onClick={() => setValue('fairness', flag, { shouldValidate: true })}
                      className={cn(
                        'flex-1 rounded-xl py-2.5 text-sm font-bold text-white transition',
                        watch('fairness') === flag
                          ? colors[flag]
                          : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                      )}
                    >
                      {labels[flag]}
                    </button>
                  )
                })}
              </div>
            </div>

            {selectedCategory === 'TAXI' && (
              <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
                <h2 className="font-semibold text-amber-900">택시 상세 정보</h2>
                <div className="mt-3 space-y-3">
                  <input
                    type="text"
                    placeholder="출발지"
                    {...register('taxiFromAddress')}
                    className="w-full rounded-xl border border-amber-200 px-4 py-2.5 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                  />
                  {errors.taxiFromAddress && (
                    <p className="text-sm text-red-500">{errors.taxiFromAddress.message}</p>
                  )}
                  <input
                    type="text"
                    placeholder="목적지"
                    {...register('taxiToAddress')}
                    className="w-full rounded-xl border border-amber-200 px-4 py-2.5 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                  />
                  {errors.taxiToAddress && (
                    <p className="text-sm text-red-500">{errors.taxiToAddress.message}</p>
                  )}
                  <input
                    type="number"
                    placeholder="미터기 요금 (선택)"
                    {...register('taxiMeterFare')}
                    className="w-full rounded-xl border border-amber-200 px-4 py-2.5 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                  />
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="checkbox" {...register('taxiRouteDeviation')} />
                    경로 우회가 있었습니다
                  </label>
                  <textarea
                    rows={2}
                    placeholder="승차 거부나 정액 요구 등 추가 메모"
                    {...register('taxiRefusalReason')}
                    className="w-full rounded-xl border border-amber-200 px-4 py-2.5 outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                  />
                </div>
              </div>
            )}

            {selectedCategory === 'SEAFOOD' && (
              <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4">
                <h2 className="font-semibold text-blue-900">수산물 상세 정보</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <input
                      type="number"
                      placeholder="주장 무게(g)"
                      {...register('seafoodClaimedWeightG')}
                      className="w-full rounded-xl border border-blue-200 px-4 py-2.5 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                    {errors.seafoodClaimedWeightG && (
                      <p className="mt-1 text-sm text-red-500">{errors.seafoodClaimedWeightG.message}</p>
                    )}
                  </div>
                  <input
                    type="number"
                    placeholder="실제 무게(g, 선택)"
                    {...register('seafoodActualWeightG')}
                    className="w-full rounded-xl border border-blue-200 px-4 py-2.5 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                  <input
                    type="number"
                    placeholder="상차림비(선택)"
                    {...register('seafoodServiceFee')}
                    className="w-full rounded-xl border border-blue-200 px-4 py-2.5 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  />
                  <select
                    {...register('seafoodUnit')}
                    className="w-full rounded-xl border border-blue-200 px-4 py-2.5 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="kg">kg</option>
                    <option value="마리">마리</option>
                    <option value="접">접</option>
                  </select>
                  <div className="sm:col-span-2">
                    <input
                      type="text"
                      placeholder="시장명"
                      {...register('seafoodMarketArea')}
                      className="w-full rounded-xl border border-blue-200 px-4 py-2.5 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                    />
                    {errors.seafoodMarketArea && (
                      <p className="mt-1 text-sm text-red-500">{errors.seafoodMarketArea.message}</p>
                    )}
                  </div>
                  <label className="sm:col-span-2 flex items-center gap-2 text-sm text-gray-700">
                    <input type="checkbox" {...register('seafoodIsLiveSeafood')} />
                    활어였습니다
                  </label>
                </div>
              </div>
            )}

            {selectedCategory === 'STREET_FOOD' && (
              <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
                <h2 className="font-semibold text-red-900">노점 상세 정보</h2>
                <div className="mt-3 space-y-2">
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="checkbox" {...register('streetCashOnlyForced')} />
                    현금 결제를 강요했습니다
                  </label>
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="checkbox" {...register('streetNoPriceBoard')} />
                    가격표가 없었습니다
                  </label>
                </div>
              </div>
            )}

            {selectedCategory === 'LODGING' && (
              <div className="rounded-2xl border border-purple-100 bg-purple-50 p-4">
                <h2 className="font-semibold text-purple-900">숙박 상세 정보</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-600">체크인</label>
                    <input
                      type="date"
                      {...register('lodgingCheckIn')}
                      className="w-full rounded-xl border border-purple-200 px-4 py-2.5 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                    />
                    {errors.lodgingCheckIn && (
                      <p className="mt-1 text-sm text-red-500">{errors.lodgingCheckIn.message}</p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-gray-600">체크아웃</label>
                    <input
                      type="date"
                      {...register('lodgingCheckOut')}
                      className="w-full rounded-xl border border-purple-200 px-4 py-2.5 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                    />
                    {errors.lodgingCheckOut && (
                      <p className="mt-1 text-sm text-red-500">{errors.lodgingCheckOut.message}</p>
                    )}
                  </div>
                  <input
                    type="text"
                    placeholder="객실 유형"
                    {...register('lodgingRoomType')}
                    className="w-full rounded-xl border border-purple-200 px-4 py-2.5 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                  />
                  <input
                    type="number"
                    placeholder="자릿세(선택)"
                    {...register('lodgingSeatFee')}
                    className="w-full rounded-xl border border-purple-200 px-4 py-2.5 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                  />
                  <input
                    type="number"
                    step="0.1"
                    placeholder="성수기 배율(선택)"
                    {...register('lodgingSeasonMultiplier')}
                    className="w-full rounded-xl border border-purple-200 px-4 py-2.5 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                  />
                  <input
                    type="text"
                    placeholder="예약 채널(선택)"
                    {...register('lodgingBookingChannel')}
                    className="w-full rounded-xl border border-purple-200 px-4 py-2.5 outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-100"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">한 줄 코멘트</label>
              <textarea
                rows={3}
                placeholder="어떤 상황이었나요? (선택)"
                {...register('comment')}
                className="w-full resize-none rounded-xl border border-gray-200 px-4 py-2.5 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-50"
              />
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              이전
            </button>
            <button
              type="button"
              onClick={goNextFromStep2}
              className="flex-[2] rounded-xl bg-red-500 py-3 text-sm font-bold text-white transition hover:bg-red-600"
            >
              다음
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h1 className="mb-2 text-lg font-black text-gray-900">증거를 첨부하세요</h1>
          <p className="mb-4 text-sm text-gray-500">영수증, 메뉴판, 미터기 사진이 있으면 신뢰도가 높아집니다.</p>

          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">증거 유형</label>
              <select
                value={evidenceKind}
                onChange={(e) =>
                  setValue('evidenceKind', e.target.value as EvidenceKindValue, {
                    shouldValidate: true,
                  })
                }
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-50"
              >
                <option value="PHOTO">사진</option>
                <option value="RECEIPT">영수증</option>
                <option value="MENU_BOARD">메뉴판</option>
                <option value="METER">미터기</option>
              </select>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 p-6 text-center">
              <span className="text-2xl">📷</span>
              <span className="mt-2 text-sm text-gray-500">
                사진을 클릭해서 추가하세요 (최대 {MAX_EVIDENCE_FILES}장)
              </span>
              <span className="text-xs text-gray-400">
                파일당 최대 {Math.floor(MAX_IMAGE_SIZE_BYTES / 1024 / 1024)}MB
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => onFilesChange(e.target.files)}
              />
            </label>

            {selectedFiles.length > 0 && (
              <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                <h2 className="font-semibold text-gray-900">선택한 파일</h2>
                <ul className="mt-3 space-y-2 text-sm text-gray-600">
                  {selectedFiles.map((file) => (
                    <li key={`${file.name}-${file.size}`} className="flex items-center justify-between gap-3">
                      <span className="truncate">{file.name}</span>
                      <span className="text-xs text-gray-400">
                        {(file.size / 1024 / 1024).toFixed(1)}MB
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              이전
            </button>
            <button
              type="button"
              onClick={() => setStep(4)}
              className="flex-[2] rounded-xl bg-red-500 py-3 text-sm font-bold text-white transition hover:bg-red-600"
            >
              다음
            </button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <h1 className="mb-4 text-lg font-black text-gray-900">제보 내용을 확인하세요</h1>
          <div className="rounded-2xl border border-gray-100 bg-white p-4">
            <div className="space-y-2 text-sm">
              {summaryItems.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-3">
                  <span className="text-gray-500">{label}</span>
                  <span className="text-right font-semibold text-gray-900">{value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setStep(3)}
              className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              이전
            </button>
            <button
              type="button"
              onClick={() => void onSubmit()}
              disabled={isSubmitting}
              className="flex-[2] rounded-xl bg-red-500 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:opacity-50"
            >
              {isSubmitting ? '제출 중...' : '🚨 제보 제출'}
            </button>
          </div>
        </div>
      )}

      <input type="hidden" {...register('venueId')} />
      <input type="hidden" {...register('locationLabel')} />
      <input type="hidden" {...register('lat', { valueAsNumber: true })} />
      <input type="hidden" {...register('lng', { valueAsNumber: true })} />
    </PageShell>
  )
}

export default function NewReportPage() {
  return (
    <Suspense fallback={<PageShell maxWidth="lg">제보 폼을 불러오는 중...</PageShell>}>
      <NewReportPageContent />
    </Suspense>
  )
}
