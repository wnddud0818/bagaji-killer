import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import { createSignedUploadUrl } from '@/server/storage/supabase-storage'

const SignSchema = z.object({
  fileName: z.string().min(1).max(200),
  reportId: z.string().min(1),
})

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { fileName, reportId } = SignSchema.parse(body)

    const result = await createSignedUploadUrl(fileName, reportId)
    return NextResponse.json(result)
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 })
    }
    console.error('[POST /api/uploads/sign]', e)
    return NextResponse.json({ error: '서버 오류' }, { status: 500 })
  }
}
