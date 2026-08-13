import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { HeroScene } from '@/components/three/HeroScene'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { EASE, reducedMotion } from '@/lib/anim/config'
import { heroScroll, resetHeroScroll } from '@/lib/anim/hero-scroll'

const HEADING_LINES = ['CREATE', 'THE', 'IMPOSSIBLE.']

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const section = sectionRef.current
      if (!section) return

      const lines = section.querySelectorAll('[data-hero-line]')
      const atmosphere = section.querySelector('[data-hero-atmosphere]')
      const grid = section.querySelector('[data-hero-grid]')
      const label = section.querySelector('[data-hero-label]')
      const support = section.querySelector('[data-hero-support]')
      const cta = section.querySelector('[data-hero-cta]')
      const indicator = section.querySelector('[data-hero-indicator]')
      const dot = section.querySelector('[data-hero-indicator-dot]')
      if (!atmosphere || !grid || !label || !support || !cta || !indicator || !dot) return

      const tl = gsap.timeline({ defaults: { ease: EASE.out } })

      tl.fromTo(
        atmosphere,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 1.6, ease: 'power2.out' },
        0,
      )
        .fromTo(grid, { scale: 1.06 }, { scale: 1, duration: 2.4, ease: 'power2.out' }, 0)
        .fromTo(label, { yPercent: 120 }, { yPercent: 0, duration: 0.7 }, 0.55)
        .fromTo(
          lines,
          { yPercent: 120, autoAlpha: 0, filter: 'blur(10px)' },
          { yPercent: 0, autoAlpha: 1, filter: 'blur(0px)', duration: 1.05, stagger: 0.14 },
          0.85,
        )
        .fromTo(
          support,
          { autoAlpha: 0, y: 18, filter: 'blur(6px)' },
          { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: 0.8 },
          1.85,
        )
        .fromTo(
          cta,
          { clipPath: 'inset(0 0 100% 0)' },
          { clipPath: 'inset(0 0 0% 0)', duration: 0.85, ease: EASE.inOut },
          2.15,
        )
        .fromTo(indicator, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, 2.55)
        .add(() => {
          gsap.to(dot, {
            y: 44,
            duration: 1.4,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          })
        }, 2.85)

      // Scroll-driven transition: camera travels through the digital environment
      // as the hero scrolls out (scrub maps timeline progress 0 -> 1 to hero
      // top -> hero bottom reaching viewport top).
      const scrollTl = gsap
        .timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
          },
          defaults: { ease: 'none' },
        })
        .to(heroScroll, { cameraZ: 6.8, duration: 0.3, ease: 'power1.inOut' }, 0)
        .to(
          heroScroll,
          { networkSpin: 0.09, particleSpin: 0.022, particleDrift: 0.16, duration: 0.3 },
          0.3,
        )
        .to(heroScroll, { cameraZ: 2.2, cameraTilt: 1, duration: 0.4, ease: 'power2.in' }, 0.6)
        .to(heroScroll, { disperse: 1, duration: 0.4, ease: 'power2.inOut' }, 0.6)
        .to(heroScroll, { edgeFade: 1, duration: 0.4, ease: 'power1.in' }, 0.6)

        if (import.meta.env.DEV) {
          ;(window as unknown as { __scrollTl?: gsap.core.Timeline }).__scrollTl = scrollTl
        }
    }, sectionRef)
    return () => {
      resetHeroScroll()
      ctx.revert()
    }
  }, [])

  return (
    <Section
      ref={sectionRef}
      id="top"
      className="flex min-h-[100svh] flex-col overflow-hidden"
    >
      <div aria-hidden data-hero-atmosphere className="absolute inset-0">
        <div className="glow-crimson absolute inset-0" />
        <div className="glow-electric absolute inset-0" />
        <div
          data-hero-grid
          className="grid-faint absolute inset-0 [mask-image:radial-gradient(75%_65%_at_50%_35%,black,transparent)]"
        />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-void to-transparent" />
      </div>
      <HeroScene />
      <div
        aria-hidden
        className="absolute inset-0 z-10 [background:radial-gradient(58%_46%_at_50%_44%,rgb(5_6_8/0.55),transparent_74%)]"
      />
      <Container className="relative z-20 flex flex-1 flex-col justify-center pb-32 pt-32 md:pb-36">
        <p className="overflow-hidden">
          <span
            data-hero-label
            className="block font-mono text-[11px] uppercase tracking-[0.3em] text-muted will-change-transform"
          >
            Another digital dimension
          </span>
        </p>
        <h1 className="mt-8 font-display uppercase leading-[0.92] tracking-[0.01em] text-[clamp(3.5rem,11vw,9rem)]">
          {HEADING_LINES.map((line, i) => (
            <span key={line} className="block overflow-hidden">
              <span
                data-hero-line
                className={`block will-change-transform ${
                  i === HEADING_LINES.length - 1 ? 'text-crimson' : 'text-ink'
                }`}
              >
                {line}
              </span>
            </span>
          ))}
        </h1>
        <p
          data-hero-support
          className="mt-8 max-w-[44ch] text-base leading-relaxed text-muted md:text-lg"
        >
          Step inside an original universe — where the city itself is the
          interface.
        </p>
        <div data-hero-cta className="mt-12">
          <Button href="#city" size="lg">
            Enter experience
          </Button>
        </div>
      </Container>
      <div
        data-hero-indicator
        className="absolute bottom-8 right-6 z-20 flex items-center gap-4 md:right-10"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
          Scroll
        </span>
        <span className="relative block h-12 w-px bg-ink/15">
          <span
            data-hero-indicator-dot
            className="absolute left-0 top-0 block h-2 w-px bg-crimson"
          />
        </span>
      </div>
    </Section>
  )
}