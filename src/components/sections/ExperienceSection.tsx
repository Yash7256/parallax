import { useEffect, useMemo, useRef } from 'react'
import gsap from 'gsap'
import { reducedMotion } from '@/lib/anim/config'
import { cn } from '@/lib/utils'

const SCENES = [
  {
    index: '01',
    title: 'Vision',
    copy: 'Every build begins with a signal — a fragment of intent we trace into a picture.',
  },
  {
    index: '02',
    title: 'Motion',
    copy: 'Interaction is choreography. Every frame calculated, every transition timed.',
  },
  {
    index: '03',
    title: 'System',
    copy: 'Structure beneath the surface — data, logic and design converging into a living architecture.',
  },
  {
    index: '04',
    title: 'Impact',
    copy: 'Work that lands. Remembered, shared, impossible to ignore.',
  },
] as const

export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null)
  const rm = useMemo(() => reducedMotion(), [])

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (reducedMotion()) return
      const section = sectionRef.current
      if (!section) return

      const track = section.querySelector<HTMLElement>('[data-exp-track]')
      const wordmark = section.querySelector<HTMLElement>('[data-exp-wordmark]')
      const bgA = section.querySelector<HTMLElement>('[data-exp-bg="a"]')
      const bgB = section.querySelector<HTMLElement>('[data-exp-bg="b"]')
      const counter = section.querySelector<HTMLElement>('[data-exp-counter]')
      const bar = section.querySelector<HTMLElement>('[data-exp-bar]')
      const scenes = Array.from(section.querySelectorAll<HTMLElement>('[data-exp-scene]'))
      if (!track || !wordmark || !bgA || !bgB || !counter || !bar || !scenes.length) return

      const sync = () => {
        const p = tl.progress()
        scenes.forEach((el, i) => {
          const d = Math.abs(p - (i + 0.5) / SCENES.length)
          el.classList.toggle('is-active', d <= 0.125)
          el.classList.toggle('is-near', d <= 0.22)
        })
        counter.textContent = `${String(Math.max(1, Math.min(SCENES.length, Math.round(p * SCENES.length)))).padStart(2, '0')} / ${String(SCENES.length).padStart(2, '0')}`
        bar.style.transform = `scaleX(${p})`
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: '+=420%',
          scrub: true,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: sync,
        },
        defaults: { ease: 'none', duration: 1 },
      })

      tl.to(track, { xPercent: -75 }, 0)
        .to(wordmark, { xPercent: -30 }, 0)
        .to(bgA, { xPercent: -37.5 }, 0)
        .to(bgB, { xPercent: -50 }, 0)

      sync()

      if (import.meta.env.DEV) {
        ;(window as unknown as { __expTl?: gsap.core.Timeline }).__expTl = tl
      }
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="experience"
      className={cn('relative scroll-mt-20 overflow-hidden', !rm && 'h-[100svh]')}
    >
      <div className={cn(rm ? 'static h-auto' : 'sticky top-0 h-screen overflow-hidden')}>
        <div aria-hidden className="absolute inset-0 z-0 overflow-hidden">
          <div
            data-exp-bg="a"
            className="absolute inset-y-0 left-0 w-[160vw] grid-faint opacity-15 will-change-transform [mask-image:linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]"
          />
          <div data-exp-bg="b" className="absolute inset-y-0 left-0 w-[200vw] opacity-40 will-change-transform">
            <div className="glow-crimson absolute inset-0" />
            <div className="glow-electric absolute inset-0" />
          </div>
        </div>

        <div
          aria-hidden
          data-exp-wordmark
          className="absolute inset-y-0 left-0 z-0 flex items-center whitespace-nowrap will-change-transform"
        >
          <span className="font-display text-[clamp(5rem,19vw,16rem)] uppercase leading-none tracking-[0.02em] text-ink/[0.045]">
            The Experience
          </span>
        </div>

        <div
          aria-hidden
          className="absolute left-6 top-24 z-20 font-mono text-[11px] uppercase tracking-[0.35em] text-muted md:left-10"
        >
          The Experience
        </div>
        <div
          aria-hidden
          data-exp-counter
          className="absolute right-6 top-24 z-20 font-mono text-[10px] uppercase tracking-[0.3em] text-muted/60 md:right-10"
        >
          01 / 04
        </div>

        <div data-exp-track className={cn(rm ? 'flex h-full flex-col' : 'flex h-full w-max will-change-transform')}>
          {SCENES.map((scene, i) => (
            <article
              key={scene.index}
              data-exp-scene={scene.index}
              className={cn(
                'exp-scene relative flex h-full w-screen shrink-0 items-center',
                rm && 'is-active h-[100svh] w-full',
              )}
            >
              <div className="exp-card mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 md:flex-row md:items-center md:justify-between md:px-10">
                <div className="max-w-xl">
                  <span className="exp-num block font-display text-[clamp(4.5rem,15vw,11rem)] uppercase leading-[0.85]">
                    {scene.index}
                  </span>
                  <h3 className="exp-title mt-4 font-display text-[clamp(2.6rem,7vw,6.5rem)] uppercase leading-[0.9]">
                    {scene.title}
                  </h3>
                  <p className="exp-copy mt-5 max-w-sm text-sm leading-relaxed md:text-base">{scene.copy}</p>
                </div>
                <div className="flex items-center justify-center md:w-72 lg:w-80">
                  <SceneVisual index={i} />
                </div>
              </div>
            </article>
          ))}
        </div>

        <div aria-hidden className="absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-void to-transparent" />

        <div aria-hidden className="absolute inset-x-0 bottom-0 z-20 h-[2px] bg-ink/5">
          <div
            data-exp-bar
            className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-crimson to-electric will-change-transform"
          />
        </div>
      </div>
    </section>
  )
}

function SceneVisual({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div aria-hidden className="relative h-44 w-44 md:h-64 md:w-64">
        <div
          className="exp-visual absolute inset-0 rounded-full border border-ink/20"
          style={{ animation: 'exp-spin 16s linear infinite', borderStyle: 'dashed' }}
        />
        <div className="absolute inset-5 rounded-full border border-ink/10" />
        <div
          className="exp-visual absolute inset-11 rounded-full border border-crimson/60 md:inset-14"
          style={{ animation: 'exp-breathe 4s ease-in-out infinite' }}
        />
        <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-crimson shadow-[0_0_24px_rgb(226_29_47/0.8)]" />
      </div>
    )
  }

  if (index === 1) {
    return (
      <svg aria-hidden viewBox="0 0 200 120" className="h-32 w-56 md:h-44 md:w-80">
        <path
          d="M0 60 Q25 20 50 60 T100 60 T150 60 T200 60"
          fill="none"
          stroke="rgb(245 245 242 / 0.18)"
          strokeWidth="1.5"
        />
        <path
          className="exp-visual"
          d="M0 60 Q25 20 50 60 T100 60 T150 60 T200 60"
          fill="none"
          stroke="var(--color-crimson)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="26 10"
          style={{ animation: 'exp-flow 2.4s linear infinite' }}
        />
        <path
          className="exp-visual"
          d="M0 60 Q25 20 50 60 T100 60 T150 60 T200 60"
          fill="none"
          stroke="var(--color-electric)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="26 10"
          opacity="0.5"
          transform="translate(0 14)"
          style={{ animation: 'exp-flow 2.4s linear infinite', animationDirection: 'reverse' }}
        />
      </svg>
    )
  }

  if (index === 2) {
    const nodes = [
      { x: 40, y: 40 },
      { x: 100, y: 30 },
      { x: 160, y: 80 },
      { x: 70, y: 120 },
      { x: 110, y: 130 },
    ]
    return (
      <svg aria-hidden viewBox="0 0 200 160" className="h-36 w-44 md:h-48 md:w-60">
        <g stroke="rgb(245 245 242 / 0.16)" strokeWidth="1">
          <line x1="40" y1="40" x2="100" y2="30" />
          <line x1="100" y1="30" x2="160" y2="80" />
          <line x1="40" y1="40" x2="70" y2="120" />
          <line x1="160" y1="80" x2="110" y2="130" />
          <line x1="100" y1="30" x2="110" y2="130" />
        </g>
        <path
          className="exp-visual"
          d="M40 40 L100 30 L160 80 L110 130 L70 120"
          fill="none"
          stroke="var(--color-electric)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray="12 10"
          opacity="0.8"
          style={{ animation: 'exp-flow-2 3s linear infinite' }}
        />
        {nodes.map((n) => (
          <circle key={`${n.x}-${n.y}`} cx={n.x} cy={n.y} r="3" fill="var(--color-ink)" />
        ))}
        <circle
          className="exp-visual"
          cx="40"
          cy="40"
          r="3"
          fill="var(--color-crimson)"
          style={{ animation: 'exp-blink 3s ease-in-out infinite' }}
        />
      </svg>
    )
  }

  return (
    <div aria-hidden className="relative h-44 w-44 md:h-60 md:w-60">
      <div className="absolute inset-0 flex items-center justify-center">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="exp-visual absolute left-1/2 top-1/2 -ml-12 -mt-12 h-24 w-24 rounded-full border border-crimson/60"
            style={{ animation: `exp-ripple 3.2s ease-out ${i * 1.05}s infinite` }}
          />
        ))}
        <div className="absolute h-2 w-2 rounded-full bg-crimson shadow-[0_0_24px_rgb(226_29_47/0.8)]" />
      </div>
    </div>
  )
}