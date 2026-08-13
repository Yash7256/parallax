import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { reducedMotion } from '@/lib/anim/config'
import { MediaFrame } from '@/components/media/MediaFrame'
import type { MediaAspect, MediaReveal } from '@/components/media/MediaFrame'
import { cn } from '@/lib/utils'

type HoverMediaProps = {
  src: string
  alt: string
  aspect?: MediaAspect
  reveal?: MediaReveal
  kind?: 'image' | 'video'
  videoSrc?: string
  chip?: string
  cursorLabel?: string
  className?: string
}

export function HoverMedia({
  src,
  alt,
  aspect,
  reveal,
  kind = 'image',
  videoSrc,
  chip,
  cursorLabel,
  className,
}: HoverMediaProps) {
  const scope = useRef<HTMLDivElement>(null)
  const zoomRef = useRef<HTMLDivElement>(null)
  const moverRef = useRef<HTMLImageElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const state = useRef({ active: false, nx: 0, ny: 0, cx: 0, cy: 0, rot: 0 })

  useEffect(() => {
    const ctx = gsap.context(() => {
      const scopeEl = scope.current
      if (!scopeEl) return
      const rm = reducedMotion()
      const mover = () => moverRef.current ?? videoRef.current

      const onEnter = () => {
        if (zoomRef.current) {
          gsap.to(zoomRef.current, { scale: 1.06, duration: 1.4, ease: 'power3.out', overwrite: 'auto' })
        }
        if (rm) return
        state.current.active = true
        if (videoRef.current && videoSrc) {
          videoRef.current.play().catch(() => {})
        }
      }

      const onLeave = () => {
        if (zoomRef.current) {
          gsap.to(zoomRef.current, { scale: 1, duration: 1.2, ease: 'power3.out', overwrite: 'auto' })
        }
        const s = state.current
        s.active = false
        s.cx = 0
        s.cy = 0
        s.rot = 0
        if (!rm) {
          const el = mover()
          if (el) {
            gsap.to(el, { x: 0, y: 0, rotation: 0, duration: 1.1, ease: 'power3.out', overwrite: 'auto' })
          }
        }
        if (videoRef.current && videoSrc) {
          videoRef.current.pause()
        }
      }

      const onMove = (e: PointerEvent) => {
        const rect = scopeEl.getBoundingClientRect()
        state.current.nx = ((e.clientX - rect.left) / rect.width) * 2 - 1
        state.current.ny = ((e.clientY - rect.top) / rect.height) * 2 - 1
      }

      scopeEl.addEventListener('pointerenter', onEnter)
      scopeEl.addEventListener('pointerleave', onLeave)
      scopeEl.addEventListener('pointermove', onMove)

      if (rm) {
        return () => {
          scopeEl.removeEventListener('pointerenter', onEnter)
          scopeEl.removeEventListener('pointerleave', onLeave)
          scopeEl.removeEventListener('pointermove', onMove)
        }
      }

      const tick = () => {
        const s = state.current
        if (!s.active) return
        s.cx += (s.nx * 8 - s.cx) * 0.14
        s.cy += (s.ny * 6 - s.cy) * 0.14
        s.rot += (s.nx * 0.6 - s.rot) * 0.14
        const el = mover()
        if (el) {
          el.style.transform = `translate3d(${s.cx.toFixed(2)}px, ${s.cy.toFixed(2)}px, 0) rotate(${s.rot.toFixed(2)}deg)`
        }
      }
      gsap.ticker.add(tick)
      return () => {
        gsap.ticker.remove(tick)
        scopeEl.removeEventListener('pointerenter', onEnter)
        scopeEl.removeEventListener('pointerleave', onLeave)
        scopeEl.removeEventListener('pointermove', onMove)
      }
    }, scope)
    return () => ctx.revert()
  }, [videoSrc])

  return (
    <div ref={scope} className={cn('group', className)}>
      <MediaFrame
        aspect={aspect}
        reveal={reveal}
        cursorLabel={cursorLabel}
        className="h-full w-full"
      >
        <div ref={zoomRef} className="h-full w-full will-change-transform">
          {videoSrc ? (
            <video
              ref={videoRef}
              src={videoSrc}
              poster={src}
              muted
              loop
              playsInline
              preload="metadata"
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              ref={moverRef}
              src={src}
              alt={alt}
              loading="lazy"
              draggable={false}
              className="h-full w-full object-cover will-change-transform"
            />
          )}
        </div>

        {kind === 'video' && (
          <span
            aria-hidden
            className="absolute inset-0 z-10 flex items-center justify-center opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-ink/40 bg-void/50 backdrop-blur-sm">
              <span className="ml-0.5 h-0 w-0 border-y-[7px] border-l-[11px] border-y-transparent border-l-ink" />
            </span>
          </span>
        )}

        {chip && (
          <span
            data-media-chip
            className="absolute bottom-3 left-3 z-10 flex items-center gap-2 bg-void/60 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.3em] text-ink/90 backdrop-blur-sm"
          >
            {kind === 'video' && (
              <span
                aria-hidden
                className="h-1.5 w-1.5 rounded-full bg-crimson"
              />
            )}
            {chip}
          </span>
        )}
      </MediaFrame>
    </div>
  )
}