import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="text-5xl">🔍</p>
      <h1 className="text-xl font-black text-gray-900">페이지를 찾을 수 없습니다</h1>
      <p className="text-sm text-gray-500">요청하신 페이지가 존재하지 않거나 이동되었습니다</p>
      <Link
        href="/"
        className="mt-2 rounded-xl bg-red-500 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-red-600"
      >
        홈으로 돌아가기
      </Link>
    </div>
  )
}
