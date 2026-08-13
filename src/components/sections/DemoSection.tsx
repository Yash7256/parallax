import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { Parallax } from '@/components/motion/Parallax'
import { Pinned } from '@/components/motion/Pinned'
import { ScaleOnScroll } from '@/components/motion/ScaleOnScroll'
import { SplitText } from '@/components/motion/SplitText'
import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { Eyebrow } from '@/components/ui/typography'
import { reducedMotion } from '@/lib/anim/config'

function ScrubLine() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const pin = ref.current?.closest('[data-pinned]')
      if (!pin) return
      gsap.fromTo(
        ref.current,
        { xPercent: -60 },
        {
          xPercent: 60,
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            start: 'top top',
            end: '+=100%',
            scrub: true,
          },
        },
      )
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden
      className="absolute bottom-10 left-0 h-px w-1/3 bg-gradient-to-r from-transparent via-crimson to-transparent will-change-transform"
    />
  )
}

export function DemoSection() {
  return (
    <Section id="demo" className="border-t border-ink/10 py-28 md:py-40">
      <Container>
        <Eyebrow index="00">Signal test // Lenis ↔ GSAP</Eyebrow>
        <SplitText
          as="h2"
          className="mt-6 font-display uppercase leading-[0.95] text-[clamp(2.5rem,6vw,4.5rem)]"
        >
          One system. One motion.
        </SplitText>
        <p className="mt-6 max-w-[46ch] text-base leading-relaxed text-muted md:text-lg">
          This section proves the pipeline: Lenis feeds the scroll, ScrollTrigger
          reads it, GSAP moves the world. Heading reveal, parallax, scale and a
          pinned panel — all from the same signal.
        </p>

        <div className="mt-24 grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <Parallax speed={0.35}>
            <p className="font-display uppercase leading-none text-ink/15 text-[clamp(3rem,8vw,7rem)]">
              Velocity
            </p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
              Parallax // 0.35 drift
            </p>
          </Parallax>
          <ScaleOnScroll className="border border-ink/10 bg-abyss p-8 md:p-12">
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
              Scale // 88% → 100%
            </p>
            <p className="mt-4 font-display uppercase leading-none text-2xl text-ink md:text-4xl">
              The grid responds
            </p>
          </ScaleOnScroll>
        </div>

        <Pinned className="mt-24">
          <div className="flex min-h-[100svh] flex-col justify-between border border-ink/10 bg-abyss p-8 md:p-14">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
                Pinned // 100vh
              </p>
              <p className="mt-4 font-display uppercase leading-[0.95] text-[clamp(2.5rem,6vw,5rem)] text-ink">
                It holds
                <br />
                while you scroll
              </p>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted">
              The line below scrubs across the pin
            </p>
            <ScrubLine />
          </div>
        </Pinned>
      </Container>
    </Section>
  )
}