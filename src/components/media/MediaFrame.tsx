import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import gsap from 'gsap'
import { reducedMotion } from '@/lib/anim/config'
import { cn } from '@/lib/utils'

const ASPECTS = {
  square: '1 / 1',
  '4/3': '4 / 3',
  '3/2': '3 / 2',
  '16/9': '16 / 9',
  '21/9': '21 / 9',
  '3/4': '3 / 4',
} as const

const CLIPS: Record<string, string> = {
  inset: 'inset(0 0 100% 0)',
  wipe: 'inset(0 100% 0 0)',
  diagonal: 'polygon(0 0, 0 0, 0 100%, 0 100%)',
}

const FINAL_CLIPS: Record<string, string> = {
  inset: 'inset(0 0 0% 0)',
  wipe: 'inset(0 0% 0 0)',
  diagonal: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)',
}

export type MediaAspect = keyof typeof ASPECTS
export type MediaReveal = 'inset' | 'wipe' | 'diagonal' | 'none'

type MediaFrameProps = {
  children: ReactNode
  aspect?: MediaAspect
  reveal?: MediaReveal
  cursorLabel?: string
  revealStart?: string
  className?: string
}

export function MediaFrame({
  children,
  aspect = '16/9',
  reveal = 'inset',
  cursorLabel,
  revealStart = 'top 85%',
  className,
}: MediaFrameProps) {
  const scope = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reveal === 'none' || reducedMotion()) return
      const el = scope.current
      if (!el) return
      gsap.set(el, { clipPath: CLIPS[reveal] })
      gsap.to(el, {
        clipPath: FINAL_CLIPS[reveal],
        duration: 1.3,
        ease: 'power2.inOut',
        scrollTrigger: { trigger: el, start: revealStart, once: true },
      })
    }, scope)
    return () => ctx.revert()
  }, [reveal, revealStart])

  return (
    <div
      ref={scope}
      data-media-frame
      data-media-reveal={reveal}
      className={cn('relative overflow-hidden border border-ink/10 bg-panel', className)}
      style={{ aspectRatio: ASPECTS[aspect] }}
    >
      {cursorLabel ? (
        <div data-cursor-label={cursorLabel} className="absolute inset-0 z-10">
          {children}
        </div>
      ) : (
        children
      )}
      <div aria-hidden className="vignette pointer-events-none absolute inset-0 z-20" />
    </div>
  )
}