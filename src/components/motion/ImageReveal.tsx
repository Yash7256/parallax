import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { DURATION, EASE, reducedMotion, SCROLL } from '@/lib/anim/config'
import { cn } from '@/lib/utils'

type ImageRevealProps = {
  src: string
  alt: string
  start?: string
  className?: string
  imgClassName?: string
}

export function ImageReveal({
  src,
  alt,
  start = SCROLL.enter,
  className,
  imgClassName,
}: ImageRevealProps) {
  const scope = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const el = scope.current
      const img = imgRef.current
      if (!el || !img) return

      gsap.set(el, { clipPath: 'inset(0 0 100% 0)' })
      gsap.set(img, { scale: 1.35 })
      gsap
        .timeline({
          scrollTrigger: { trigger: el, start, once: true },
        })
        .to(el, { clipPath: 'inset(0 0 0% 0)', duration: DURATION.long, ease: EASE.inOut }, 0)
        .to(img, { scale: 1, duration: DURATION.long, ease: EASE.out }, 0)
    }, scope)
    return () => ctx.revert()
  }, [start])

  return (
    <div ref={scope} data-cursor-label="VIEW" className={cn('overflow-hidden', className)}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading="lazy"
        className={cn('h-full w-full object-cover will-change-transform', imgClassName)}
      />
    </div>
  )
}