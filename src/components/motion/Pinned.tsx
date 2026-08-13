import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import gsap from 'gsap'
import { reducedMotion } from '@/lib/anim/config'
import { cn } from '@/lib/utils'

type PinnedProps = {
  children: ReactNode
  height?: number
  className?: string
}

export function Pinned({ children, height = 100, className }: PinnedProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      gsap.to(ref.current, {
        scrollTrigger: {
          trigger: ref.current,
          start: 'top top',
          end: `+=${height}%`,
          pin: true,
        },
      })
    }, ref)
    return () => ctx.revert()
  }, [height])

  return (
    <div ref={ref} data-pinned className={cn('relative', className)}>
      {children}
    </div>
  )
}