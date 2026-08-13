import { Container } from '@/components/ui/Container'
import { AnimatedLink } from '@/components/ui/AnimatedLink'

const index = [
  { label: 'City', href: '#city' },
  { label: 'Network', href: '#network' },
  { label: 'Experience', href: '#experience' },
  { label: 'Showcase', href: '#showcase' },
  { label: 'Media', href: '#media' },
  { label: 'Connect', href: '#connect' },
]

const socials = ['X', 'Instagram', 'Vimeo']

export function Footer() {
  return (
    <footer className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap font-display uppercase leading-none text-ink/[0.045] [mask-image:linear-gradient(to_bottom,black,transparent)] text-[clamp(4rem,17vw,15rem)]"
      >
        REDLINE
      </div>
      <Container className="relative pb-10 pt-28 md:pt-36">
        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4"
        >
          {index.map((link) => (
            <AnimatedLink key={link.href} href={link.href} label={link.label} />
          ))}
        </nav>
        <div className="mt-12 flex flex-col items-center gap-5">
          <a
            href="mailto:hello@redline.city"
            data-cursor="button"
            className="font-mono text-[11px] uppercase tracking-[0.25em] text-ink/70 transition-colors duration-300 hover:text-crimson"
          >
            hello@redline.city
          </a>
          <ul className="flex gap-8 font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
            {socials.map((social) => (
              <li key={social}>
                <span
                  data-cursor="button"
                  className="cursor-pointer transition-colors duration-300 hover:text-ink"
                >
                  {social}
                  <span aria-hidden className="ml-1 inline-block text-crimson">
                    ↗
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-16 flex flex-col gap-3 border-t border-ink/10 pt-6 text-center font-mono text-[10px] uppercase tracking-[0.25em] text-muted md:flex-row md:items-center md:justify-between md:text-left">
          <p>© 2026 Redline // All frequencies reserved</p>
          <p>An original universe // No affiliations</p>
          <p>Made in the dark</p>
        </div>
      </Container>
    </footer>
  )
}