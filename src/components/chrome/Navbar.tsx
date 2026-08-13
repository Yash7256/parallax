import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { AnimatedLink } from '@/components/ui/AnimatedLink'
import { Container } from '@/components/ui/Container'
import { reducedMotion } from '@/lib/anim/config'

const links = [
  { label: 'City', href: '#city' },
  { label: 'Network', href: '#network' },
  { label: 'Experience', href: '#experience' },
  { label: 'Showcase', href: '#showcase' },
  { label: 'Media', href: '#media' },
]

export function Navbar() {
  const headerRef = useRef<HTMLElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState('top')

  useEffect(() => {
    const header = headerRef.current
    if (!header) return

    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      const p = max > 0 ? scrollY / max : 0
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p})`
      }
      header.classList.toggle('nav-scrolled', scrollY > 24)
    }
    updateProgress()
    addEventListener('scroll', updateProgress, { passive: true })
    addEventListener('resize', updateProgress)

    const ids = links.map((l) => l.href.slice(1))
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((s): s is HTMLElement => Boolean(s))
    if (!reducedMotion()) {
      const io = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .map((e) => ({
              top: e.boundingClientRect.top,
              index: ids.indexOf(e.target.id),
            }))
          if (!visible.length) return
          visible.sort((a, b) => a.top - b.top)
          setActive(ids[visible[0].index] ?? 'top')
        },
        { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
      )
      sections.forEach((s) => io.observe(s))
      return () => {
        io.disconnect()
        removeEventListener('scroll', updateProgress)
        removeEventListener('resize', updateProgress)
      }
    }
    return () => {
      removeEventListener('scroll', updateProgress)
      removeEventListener('resize', updateProgress)
    }
  }, [])

  return (
    <header
      ref={headerRef}
      className="fixed inset-x-0 top-0 z-50 border-b border-ink/10 bg-void/85 backdrop-blur-md transition-[background-color,border-color,box-shadow] duration-500"
    >
      <Container className="flex h-16 items-center justify-between md:h-20">
        <a
          href="#top"
          data-cursor="button"
          className="font-mono text-sm font-bold uppercase tracking-[0.3em] text-ink"
        >
          RED<span className="text-crimson">/</span>LINE
        </a>
        <nav className="hidden items-center gap-9 lg:flex" aria-label="Primary">
          {links.map((link) => (
            <AnimatedLink
              key={link.href}
              href={link.href}
              label={link.label}
              active={active === link.href.slice(1)}
            />
          ))}
        </nav>
        <Button href="#connect" variant="ghost" size="sm">
          Enter
        </Button>
      </Container>
      <span
        ref={barRef}
        aria-hidden
        className="absolute inset-x-0 bottom-0 block h-px origin-left bg-crimson/80"
      />
    </header>
  )
}