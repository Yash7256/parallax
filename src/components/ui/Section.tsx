import type { ReactNode, Ref } from 'react'
import { cn } from '@/lib/utils'

type SectionProps = {
  id?: string
  ref?: Ref<HTMLElement>
  children: ReactNode
  className?: string
}

export function Section({ id, ref, children, className }: SectionProps) {
  return (
    <section id={id} ref={ref} className={cn('relative scroll-mt-20', className)}>
      {children}
    </section>
  )
}