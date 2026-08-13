import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { WebCoreScene } from '@/components/three/webcore/WebCoreScene'
import { detectQuality } from '@/lib/scene-quality'
import { reducedMotion } from '@/lib/anim/config'
import { coreScroll, resetCoreScroll } from '@/lib/anim/web-core-scroll'

const INFO = [
  { index: '01', label: 'Connect', copy: 'Every node is a junction — link into the field.' },
  { index: '02', label: 'Create', copy: 'Shape the signal. The core responds to your hand.' },
  { index: '03', label: 'Experience', copy: 'Step inside a structure that never stops moving.' },
]

export function WebCoreSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const quality = detectQuality()

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const section = sectionRef.current
      if (!section) return

      const label = section.querySelector('[data-core-label]')
      const canvasEl = section.querySelector('[data-core-canvas]')
      const info = section.querySelectorAll('[data-core-info]')
      if (!label || !canvasEl || !info.length) return

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
          invalidateOnRefresh: true,
        },
        defaults: { ease: 'none' },
      })

      tl.fromTo(canvasEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, ease: 'power2.out' }, 0)
        .to(coreScroll, { cameraZ: 9, duration: 0.15, ease: 'power2.out' }, 0)
        .to(coreScroll, { cameraZ: 6.2, duration: 0.2, ease: 'power1.inOut' }, 0.15)
        .to(coreScroll, { rotationSpeed: 0.34, duration: 0.2, ease: 'power2.out' }, 0.15)
        .to(coreScroll, { compress: 1, duration: 0.2, ease: 'power1.inOut' }, 0.3)
        .to(coreScroll, { compress: 0, duration: 0.16 }, 0.52)
        .to(coreScroll, { expand: 1, duration: 0.17, ease: 'power1.inOut' }, 0.55)
        .to(coreScroll, { fragmentOffset: 1, duration: 0.17, ease: 'power2.in' }, 0.68)
        .to(coreScroll, { cameraZ: 7, duration: 0.12 }, 0.68)
        .to(coreScroll, { fragmentOffset: 0, duration: 0.15, ease: 'power2.inOut' }, 0.85)
        .to(coreScroll, { expand: 0, duration: 0.12 }, 0.8)
        .to(coreScroll, { rotationSpeed: 0.16, cameraZ: 8, duration: 0.14, ease: 'power2.out' }, 0.82)
        .fromTo(
          label,
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power2.out' },
          0.1,
        )
        .to(label, { autoAlpha: 0, duration: 0.08 }, 0.86)
        .fromTo(
          info,
          { autoAlpha: 0, y: 26 },
          { autoAlpha: 1, y: 0, duration: 0.15, ease: 'power2.out', stagger: 0.06 },
          0.45,
        )
        .to(info, { autoAlpha: 0, duration: 0.08, stagger: 0.04 }, 0.88)

      if (import.meta.env.DEV) {
        ;(window as unknown as { __coreTl?: gsap.core.Timeline }).__coreTl = tl
        ;(window as unknown as { __ScrollTrigger?: typeof ScrollTrigger }).__ScrollTrigger = ScrollTrigger
      }
    }, sectionRef)
    return () => {
      resetCoreScroll()
      ctx.revert()
    }
  }, [])

  return (
    <section
      ref={sectionRef}
      id="network"
      className="relative min-h-[200svh] scroll-mt-20 overflow-x-clip"
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        <div aria-hidden className="absolute inset-0 z-0">
          <div className="glow-crimson absolute inset-0 opacity-40" />
          <div className="glow-electric absolute inset-0 opacity-40" />
          <div className="grid-faint absolute inset-0 opacity-25 [mask-image:radial-gradient(70%_60%_at_50%_50%,black,transparent)]" />
        </div>
        <WebCoreScene quality={quality} />

        <div
          aria-hidden
          data-core-label
          className="absolute left-6 top-24 z-20 font-mono text-[11px] uppercase tracking-[0.35em] text-muted md:left-10"
        >
          Digital web core
        </div>
        <div
          aria-hidden
          className="absolute right-6 top-24 z-20 font-mono text-[10px] uppercase tracking-[0.3em] text-muted/60 md:right-10"
        >
          Node // Live
        </div>

        {INFO.map((item, i) => (
          <div
            key={item.index}
            data-core-info
            className={`pointer-events-none absolute z-20 w-56 md:w-72 ${
              i === 0
                ? 'left-6 top-1/2 -translate-y-1/2 md:left-14'
                : i === 1
                  ? 'right-6 top-1/2 -translate-y-1/2 md:right-14'
                  : 'bottom-16 left-1/2 -translate-x-1/2 text-center'
            }`}
          >
            <div className={i === 2 ? 'mx-auto w-fit border-t border-ink/15 pt-5' : 'border-t border-ink/15 pt-5'}>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-crimson">
                {item.index} —
              </p>
              <p className="mt-3 font-display text-3xl uppercase leading-none text-ink md:text-4xl">
                {item.label}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted md:text-sm">
                {item.copy}
              </p>
            </div>
          </div>
        ))}

        <div aria-hidden className="absolute inset-x-0 top-0 z-20 h-24 bg-gradient-to-b from-void to-transparent" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-void to-transparent" />
      </div>
    </section>
  )
}