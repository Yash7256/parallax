import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import gsap from 'gsap'
import { EASE, reducedMotion, SCROLL } from '@/lib/anim/config'
import { cn } from '@/lib/utils'

type ScaleOnScrollProps = {
  children: ReactNode
  from?: number
  scrub?: boolean
  start?: string
  className?: string
}

export function ScaleOnScroll({
  children,
  from = 0.88,
  scrub = false,
  start = SCROLL.enter,
  className,
}: ScaleOnScrollProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      gsap.fromTo(
        ref.current,
        { scale: from, autoAlpha: 0 },
        {
          scale: 1,
          autoAlpha: 1,
          ease: scrub ? 'none' : EASE.out,
          scrollTrigger: {
            trigger: ref.current,
            start,
            end: scrub ? 'top 15%' : undefined,
            scrub,
            once: !scrub,
          },
        },
      )
    }, ref)
    return () => ctx.revert()
  }, [from, scrub, start])

  return (
    <div ref={ref} className={cn('will-change-transform', className)}>
      {children}
    </div>
  )
}