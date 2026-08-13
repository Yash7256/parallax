import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/typography'
import { ParallaxImage } from '@/components/media/ParallaxImage'
import { RevealImage } from '@/components/media/RevealImage'

const shows = [
  {
    index: '01',
    title: 'Night run',
    meta: 'SERIES // 06 EP',
    body: 'A courier races the transit spines after dark, chasing a signal that should not exist.',
  },
  {
    index: '02',
    title: 'Neon rain',
    meta: 'SHORT // 12 MIN',
    body: 'A blackout in district nine. In the dark, the city shows its true wiring.',
  },
  {
    index: '03',
    title: 'Afterimage',
    meta: 'FILM // 84 MIN',
    body: 'A photographer keeps capturing the same corner at the same second — until something photographs back.',
  },
]

export function ShowcaseSection() {
  return (
    <Section id="showcase" className="py-28 md:py-40">
      <Container>
        <SectionHeading
          index="03"
          label="Showcase"
          title="Three transmissions"
          meta="CURRENT FEED // 2026"
          lead="Original stories from the Redline universe — each one a different frequency of the same city."
        />
        <div className="mt-16 grid gap-x-8 gap-y-24 md:mt-24 md:grid-cols-12">
          <div className="md:col-span-8">
            <ParallaxImage
              src="/media/night-run.svg"
              alt="Night run — a courier light trail cutting across the transit grid at dusk"
              aspect="16/9"
              cursorLabel="VIEW"
            />
          </div>
          <div className="flex flex-col justify-end md:col-span-3 md:col-start-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
              {shows[0].index}
            </p>
            <h3 className="mt-5 font-display text-3xl uppercase leading-none text-ink md:text-4xl">
              {shows[0].title}
            </h3>
            <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-muted">
              {shows[0].body}
            </p>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.3em] text-crimson">
              {shows[0].meta}
            </p>
          </div>

          <div className="flex flex-col justify-end md:col-span-4 md:col-start-1 md:row-start-2 md:pt-20">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
              {shows[1].index}
            </p>
            <h3 className="mt-5 font-display text-3xl uppercase leading-none text-ink md:text-4xl">
              {shows[1].title}
            </h3>
            <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-muted">
              {shows[1].body}
            </p>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.3em] text-crimson">
              {shows[1].meta}
            </p>
          </div>
          <div className="md:col-span-6 md:col-start-6 md:row-start-2 md:mt-36">
            <RevealImage
              src="/media/neon-rain.svg"
              alt="Neon rain — vertical light falling over the district nine skyline"
              aspect="3/4"
              reveal="wipe"
              cursorLabel="VIEW"
            />
          </div>

          <div className="md:col-span-12 md:row-start-3 md:mt-10">
            <RevealImage
              src="/media/afterimage.svg"
              alt="Afterimage — a ghosted multiple exposure of the same corner, minute after minute"
              aspect="21/9"
              reveal="diagonal"
              scrollScale
              cursorLabel="VIEW"
            />
          </div>
          <div className="md:col-span-5 md:col-start-8 md:row-start-3 md:mt-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
              {shows[2].index}
            </p>
            <h3 className="mt-5 font-display text-3xl uppercase leading-none text-ink md:text-4xl">
              {shows[2].title}
            </h3>
            <p className="mt-4 max-w-[34ch] text-sm leading-relaxed text-muted">
              {shows[2].body}
            </p>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.3em] text-crimson">
              {shows[2].meta}
            </p>
          </div>
        </div>
      </Container>
    </Section>
  )
}