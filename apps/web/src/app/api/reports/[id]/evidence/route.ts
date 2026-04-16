import { NextRequest, NextResponse } from 'next/server'
import { z, ZodError } from 'zod'
import { EvidenceKind } from '@prisma/client'
import { createReportEvidence, getReportById } from '@/server/db/queries/reports'

const CreateEvidenceSchema = z.object({
  evidence: z
    .array(
      z.object({
        kind: z.nativeEnum(EvidenceKind),
        url: z.string().url(),
        mimeType: z.string().min(1),
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
      })
    )
    .max(5),
})

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function POST(req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params
    const report = await getReportById(id)

    if (!report) {
      return NextResponse.json({ error: '제보를 찾을 수 없습니다' }, { status: 404 })
    }

    const body = await req.json()
    const parsed = CreateEvidenceSchema.parse(body)
    await createReportEvidence(id, parsed.evidence)

    return NextResponse.json({ ok: true })
  } catch (e) {
    if (e instanceof ZodError) {
      return NextResponse.json({ error: e.flatten() }, { status: 400 })
    }
    console.error('[POST /api/reports/[id]/evidence]', e)
    return NextResponse.json({ error: '증거 저장에 실패했습니다' }, { status: 500 })
  }
}
