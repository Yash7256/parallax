import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { EASE, reducedMotion } from '@/lib/anim/config'
import { endScroll, resetEndScroll } from '@/lib/anim/end-scroll'
import { EndScene } from '@/components/three/EndScene'

const LINES = ['SEE YOU', 'ON THE', 'OTHER SIDE.']

export function CTASection() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const section = sectionRef.current
      if (!section) return

      const lines = section.querySelectorAll('[data-end-line]')
      const type = section.querySelector('[data-end-type]')
      const overlay = section.querySelector('[data-end-overlay]')
      const atmosphere = section.querySelector('[data-end-atmosphere]')
      const label = section.querySelector('[data-end-label]')
      if (!type || !overlay || !atmosphere || !label) return

      gsap.fromTo(
        lines,
        { yPercent: 115 },
        {
          yPercent: 0,
          duration: 1.05,
          ease: EASE.out,
          stagger: 0.12,
          scrollTrigger: { trigger: section, start: 'top 78%', once: true },
        },
      )
      gsap.fromTo(
        label,
        { autoAlpha: 0, y: 14 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: EASE.out,
          delay: 0.55,
          scrollTrigger: { trigger: section, start: 'top 78%', once: true },
        },
      )

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: 'bottom bottom',
          scrub: true,
        },
      })
      tl.to(endScroll, { darken: 1, duration: 0.6 }, 0.4)
        .to(endScroll, { slow: 1, duration: 0.6 }, 0.4)
        .to(endScroll, { dim: 1, duration: 0.6 }, 0.4)
        .to(overlay, { autoAlpha: 1, duration: 0.6 }, 0.4)
        .to(atmosphere, { autoAlpha: 0.2, duration: 0.6 }, 0.4)
        .to(type, { scale: 1.035, duration: 0.6 }, 0.4)

      if (import.meta.env.DEV) {
        ;(window as unknown as { __endTl?: gsap.core.Timeline }).__endTl = tl
      }
    }, sectionRef)
    return () => {
      resetEndScroll()
      ctx.revert()
    }
  }, [])

  return (
    <Section
      ref={sectionRef}
      id="connect"
      className="min-h-[150svh] overflow-x-clip"
    >
      <div className="sticky top-0 flex h-screen flex-col overflow-hidden">
        <EndScene />
        <div
          aria-hidden
          data-end-atmosphere
          className="absolute inset-0 z-10"
        >
          <div className="glow-crimson absolute inset-0" />
          <div className="glow-electric absolute inset-0" />
        </div>
        <div
          aria-hidden
          data-end-overlay
          className="absolute inset-0 z-20 bg-void opacity-0"
        />
        <Container className="relative z-30 flex flex-1 flex-col items-center justify-center text-center">
          <h2
            data-end-type
            className="font-display uppercase leading-[0.9] tracking-[0.01em] text-[clamp(3rem,9.5vw,9rem)] will-change-transform"
          >
            {LINES.map((line, i) => (
              <span key={line} className="block overflow-hidden">
                <span
                  data-end-line
                  className={`block will-change-transform ${
                    i === LINES.length - 1 ? 'text-crimson' : 'text-ink'
                  }`}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>
          <div data-end-label className="mt-12 flex flex-col items-center gap-8">
            <Button href="#top" size="lg">
              Enter the city
            </Button>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
              Transmission end // 06:00
            </p>
          </div>
        </Container>
      </div>
    </Section>
  )
}