import { cn } from '@/lib/utils'

interface PageShellProps {
  children: React.ReactNode
  className?: string
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
}

export function PageShell({ children, className, maxWidth = 'xl' }: PageShellProps) {
  const widthClass = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    full: 'max-w-full',
  }[maxWidth]

  return (
    <main className={cn('mx-auto w-full px-4 pb-20 pt-4 md:pb-8', widthClass, className)}>
      {children}
    </main>
  )
}
