import { createClient } from '@supabase/supabase-js'
import { env } from '@/lib/env'

const BUCKET = 'evidence'

function getAdminClient() {
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY)
}

/**
 * 파일 업로드용 Signed URL 생성 (클라이언트에서 직접 업로드)
 */
export async function createSignedUploadUrl(fileName: string, reportId: string) {
  const supabase = getAdminClient()
  const path = `reports/${reportId}/${Date.now()}_${fileName}`

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUploadUrl(path)

  if (error) throw error

  const signedUrl = data.signedUrl.startsWith('http')
    ? data.signedUrl
    : `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1${data.signedUrl}`

  return {
    signedUrl,
    token: data.token,
    path,
    publicUrl: `${env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`,
  }
}

/**
 * 파일 삭제 (모더레이션용)
 */
export async function deleteEvidenceFile(path: string) {
  const supabase = getAdminClient()
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) throw error
}
