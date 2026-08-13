import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import gsap from 'gsap'
import { DURATION, EASE, reducedMotion, SCROLL } from '@/lib/anim/config'
import { cn } from '@/lib/utils'

type RevealVariant = 'fade' | 'rise' | 'clip'

type RevealProps = {
  children: ReactNode
  variant?: RevealVariant
  delay?: number
  duration?: number
  start?: string
  className?: string
}

export function Reveal({
  children,
  variant = 'rise',
  delay = 0,
  duration = DURATION.base,
  start = SCROLL.enter,
  className,
}: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const el = ref.current
      if (!el) return

      if (variant === 'clip') {
        gsap.set(el, { clipPath: 'inset(0 0 100% 0)' })
        gsap.to(el, {
          clipPath: 'inset(0 0 0% 0)',
          duration,
          delay,
          ease: EASE.inOut,
          scrollTrigger: { trigger: el, start, once: true },
        })
        return
      }

      gsap.set(el, { autoAlpha: 0, y: variant === 'fade' ? 0 : 36 })
      gsap.to(el, {
        autoAlpha: 1,
        y: 0,
        duration,
        delay,
        ease: EASE.out,
        scrollTrigger: { trigger: el, start, once: true },
      })
    }, ref)
    return () => ctx.revert()
  }, [variant, delay, duration, start])

  return <div ref={ref} className={cn('will-change-transform', className)}>{children}</div>
}