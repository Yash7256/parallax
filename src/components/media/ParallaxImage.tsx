import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { reducedMotion } from '@/lib/anim/config'
import { MediaFrame } from '@/components/media/MediaFrame'
import type { MediaAspect, MediaReveal } from '@/components/media/MediaFrame'
import { cn } from '@/lib/utils'

type ParallaxImageProps = {
  src: string
  alt: string
  aspect?: MediaAspect
  reveal?: MediaReveal
  speed?: number
  cursorLabel?: string
  className?: string
}

export function ParallaxImage({
  src,
  alt,
  aspect,
  reveal,
  speed = 0.1,
  cursorLabel,
  className,
}: ParallaxImageProps) {
  const scope = useRef<HTMLDivElement>(null)
  const imgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const img = imgRef.current
      if (!img) return
      gsap.fromTo(
        img,
        { yPercent: -speed * 100 },
        {
          yPercent: speed * 100,
          ease: 'none',
          scrollTrigger: {
            trigger: scope.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      )
    }, scope)
    return () => ctx.revert()
  }, [speed])

  return (
    <div ref={scope}>
      <MediaFrame
        aspect={aspect}
        reveal={reveal}
        cursorLabel={cursorLabel}
        className={className}
      >
        <div
          data-media-parallax
          className="absolute inset-x-0 -top-[10%] h-[120%] overflow-hidden"
        >
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            loading="lazy"
            draggable={false}
            className={cn('h-full w-full object-cover will-change-transform')}
          />
        </div>
      </MediaFrame>
    </div>
  )
}