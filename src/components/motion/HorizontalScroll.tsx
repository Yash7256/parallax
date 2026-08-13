import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import gsap from 'gsap'
import { reducedMotion } from '@/lib/anim/config'
import { cn } from '@/lib/utils'

type HorizontalScrollProps = {
  children: ReactNode
  height?: number
  className?: string
}

export function HorizontalScroll({
  children,
  height = 300,
  className,
}: HorizontalScrollProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const track = trackRef.current
      if (!track) return
      gsap.to(track, {
        x: () => -(track.scrollWidth - window.innerWidth),
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${height}`,
          scrub: true,
          pin: true,
          invalidateOnRefresh: true,
        },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [height])

  return (
    <section ref={sectionRef} className={cn('relative overflow-hidden', className)}>
      <div ref={trackRef} className="flex will-change-transform">
        {children}
      </div>
    </section>
  )
}