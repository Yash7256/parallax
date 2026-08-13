import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import gsap from 'gsap'
import { DURATION, EASE, reducedMotion, SCROLL } from '@/lib/anim/config'
import type { TextTag } from '@/components/ui/typography'

type SplitTextProps = {
  as?: TextTag
  children: ReactNode
  mode?: 'chars' | 'words'
  stagger?: number
  start?: string
  className?: string
}

export function SplitText({
  as: Tag = 'span',
  children,
  mode = 'chars',
  stagger = 0.02,
  start = SCROLL.enter,
  className,
}: SplitTextProps) {
  const ref = useRef<HTMLDivElement>(null)
  const text = String(children)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const scope = ref.current as HTMLElement | null
      const targets = scope?.querySelectorAll('[data-split]')
      if (!targets?.length) return
      gsap.set(targets, { yPercent: 110 })
      gsap.to(targets, {
        yPercent: 0,
        duration: DURATION.base,
        ease: EASE.out,
        stagger,
        scrollTrigger: { trigger: scope, start, once: true },
      })
    }, ref)
    return () => ctx.revert()
  }, [text, mode, stagger, start])

  if (mode === 'words') {
    const words = text.split(' ')
    return (
      <Tag ref={ref} aria-label={text} className={className}>
        {words.map((word, i) => (
          <span
            key={i}
            aria-hidden
            className="inline-block overflow-hidden align-bottom"
          >
            <span data-split className="inline-block will-change-transform">
              {word}
            </span>
            {i < words.length - 1 && <span> </span>}
          </span>
        ))}
      </Tag>
    )
  }

  const chars = Array.from(text)
  return (
    <Tag ref={ref} aria-label={text} className={className}>
      {chars.map((char, i) => (
        <span
          key={i}
          aria-hidden
          className="inline-block overflow-hidden align-bottom"
        >
          <span data-split className="inline-block will-change-transform">
            {char === ' ' ? '\u00A0' : char}
          </span>
        </span>
      ))}
    </Tag>
  )
}