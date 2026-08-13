import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { reducedMotion } from '@/lib/anim/config'
import { MediaFrame } from '@/components/media/MediaFrame'
import type { MediaAspect, MediaReveal } from '@/components/media/MediaFrame'
import { cn } from '@/lib/utils'

type RevealImageProps = {
  src: string
  alt: string
  aspect?: MediaAspect
  reveal?: MediaReveal
  scrollScale?: boolean
  cursorLabel?: string
  className?: string
  imgClassName?: string
}

export function RevealImage({
  src,
  alt,
  aspect,
  reveal,
  scrollScale = false,
  cursorLabel,
  className,
  imgClassName,
}: RevealImageProps) {
  const scope = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const img = imgRef.current
      if (!img) return
      if (scrollScale) {
        gsap.fromTo(
          img,
          { scale: 1.15 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: scope.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        )
      } else {
        gsap.fromTo(
          img,
          { scale: 1.28 },
          {
            scale: 1,
            duration: 1.6,
            ease: 'power4.out',
            scrollTrigger: { trigger: scope.current, start: 'top 85%', once: true },
          },
        )
      }
    }, scope)
    return () => ctx.revert()
  }, [scrollScale])

  return (
    <div ref={scope}>
      <MediaFrame
        aspect={aspect}
        reveal={reveal}
        cursorLabel={cursorLabel}
        className={className}
      >
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading="lazy"
          draggable={false}
          className={cn('h-full w-full object-cover will-change-transform', imgClassName)}
        />
      </MediaFrame>
    </div>
  )
}