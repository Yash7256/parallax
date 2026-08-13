import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { CityScene } from '@/components/three/city/CityScene'
import { detectQuality } from '@/lib/scene-quality'
import { reducedMotion } from '@/lib/anim/config'
import { cityScroll, resetCityScroll } from '@/lib/anim/city-scroll'

export function CityPinned() {
  const sectionRef = useRef<HTMLElement>(null)
  const quality = detectQuality()

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const section = sectionRef.current
      if (!section) return

      const label = section.querySelector('[data-city-label]')
      const type = section.querySelector('[data-city-type]')
      const lines = section.querySelectorAll('[data-city-line]')
      const hud = section.querySelector('[data-city-hud]')
      const voidEl = section.querySelector('[data-city-void]')
      const canvasEl = section.querySelector('[data-city-canvas]')
      if (!label || !type || !lines.length || !hud || !voidEl || !canvasEl) return

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=400%',
          scrub: true,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
        defaults: { ease: 'none' },
      })

      tl.to(cityScroll, { cameraZ: 10, duration: 0.2, ease: 'power2.out' }, 0)
        .to(cityScroll, { cameraY: 0, duration: 0.25, ease: 'power1.inOut' }, 0)
        .to(cityScroll, { farGlow: 1, duration: 0.2, ease: 'power2.out' }, 0.1)
        .to(cityScroll, { nearGlow: 1, duration: 0.2, ease: 'power2.out' }, 0.22)
        .to(cityScroll, { networkOpacity: 1, duration: 0.25, ease: 'power2.out' }, 0.3)
        .to(cityScroll, { cameraZ: 4, duration: 0.35, ease: 'power1.inOut' }, 0.2)
        .fromTo(
          label,
          { autoAlpha: 0, y: 14 },
          { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power2.out' },
          0.08,
        )
        .to(label, { autoAlpha: 0, duration: 0.08 }, 0.5)
        .fromTo(hud, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15, ease: 'power2.out' }, 0.3)
        .fromTo(
          type,
          { autoAlpha: 0, scale: 0.55, yPercent: 14, filter: 'blur(10px)' },
          { autoAlpha: 1, scale: 1, yPercent: 0, filter: 'blur(0px)', duration: 0.13, ease: 'power2.out' },
          0.5,
        )
        .fromTo(
          lines,
          { yPercent: 60, filter: 'blur(8px)' },
          { yPercent: 0, filter: 'blur(0px)', duration: 0.13, ease: 'power2.out', stagger: 0.04 },
          0.52,
        )
        .to(lines[0], { scale: 2.2, yPercent: -6, autoAlpha: 0, filter: 'blur(12px)', duration: 0.12, ease: 'power1.in' }, 0.62)
        .to(lines[1], { scale: 2.55, yPercent: 4, autoAlpha: 0, filter: 'blur(14px)', duration: 0.12, ease: 'power1.in' }, 0.64)
        .to(cityScroll, { cameraZ: 2.4, cameraY: -1.2, duration: 0.12, ease: 'power2.in' }, 0.62)
        .to(cityScroll, { cameraZ: 0.9, cameraTilt: 1, fogDensity: 1, duration: 0.16, ease: 'power2.in' }, 0.74)
        .to(voidEl, { autoAlpha: 1, duration: 0.1, ease: 'power2.inOut' }, 0.88)
        .to(canvasEl, { autoAlpha: 0.08, duration: 0.12 }, 0.88)

      if (import.meta.env.DEV) {
        ;(window as unknown as { __cityTl?: gsap.core.Timeline }).__cityTl = tl
      }
    }, sectionRef)
    return () => {
      resetCityScroll()
      ctx.revert()
    }
  }, [])

  return (
    <section ref={sectionRef} id="city" className="relative h-[100svh] overflow-hidden">
      <div aria-hidden className="absolute inset-0 z-0">
        <div className="glow-crimson absolute inset-0 opacity-60" />
        <div className="glow-electric absolute inset-0 opacity-50" />
        <div className="grid-faint absolute inset-0 [mask-image:radial-gradient(80%_70%_at_50%_55%,black,transparent)] opacity-40" />
      </div>
      <CityScene quality={quality} />

      <div
        aria-hidden
        data-city-label
        className="absolute left-6 top-24 z-20 font-mono text-[11px] uppercase tracking-[0.35em] text-muted md:left-10"
      >
        The City
      </div>
      <div
        aria-hidden
        data-city-hud
        className="absolute bottom-6 left-6 z-20 font-mono text-[10px] uppercase tracking-[0.3em] text-muted/80 md:left-10"
      >
        Sector 07 // Grid live
      </div>

      <div
        data-city-type
        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
      >
        <div className="text-center will-change-transform">
          <span
            data-city-line
            className="block font-display text-[clamp(3.4rem,12.5vw,10.5rem)] uppercase leading-[0.9] tracking-[0.01em] text-ink will-change-transform"
          >
            Every frame
          </span>
          <span
            data-city-line
            className="block font-display text-[clamp(3.4rem,12.5vw,10.5rem)] uppercase leading-[0.9] tracking-[0.01em] text-crimson [text-shadow:0_0_60px_rgb(226_29_47/0.45)] will-change-transform"
          >
            Has a story.
          </span>
        </div>
      </div>

      <div
        aria-hidden
        data-city-void
        className="absolute inset-0 z-30 opacity-0 [background:radial-gradient(62%_62%_at_50%_46%,#050608_0%,#050608_55%,transparent_100%)]"
      />
      <div aria-hidden className="absolute inset-x-0 top-0 z-20 h-24 bg-gradient-to-b from-void to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-void to-transparent" />
    </section>
  )
}