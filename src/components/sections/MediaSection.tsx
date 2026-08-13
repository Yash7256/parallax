import { Container } from '@/components/ui/Container'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/typography'
import { HoverMedia } from '@/components/media/HoverMedia'

const tapes = [
  {
    index: '01',
    title: 'Lowride',
    meta: 'SOUND // 03:38',
    body: 'Low horizon, long shadows. A sound engineered for night drives through the transit grid.',
  },
  {
    index: '02',
    title: 'City signals',
    meta: 'DOC // 18:00',
    body: 'Towers translating the city\'s pulse into data — a documentary from the top of the spine.',
  },
  {
    index: '03',
    title: 'Transit spines',
    meta: 'REEL // 01:12',
    body: 'The elevated rails that stitch the districts together, shot at line speed.',
  },
]

export function MediaSection() {
  return (
    <Section id="media" className="py-28 md:py-40">
      <Container>
        <SectionHeading
          index="04"
          label="Media"
          title="Pick a frequency"
          meta="ARCHIVE // TRANSMITTING"
          lead="Reels, sound and documentary signals. Everything below was recorded on the line."
        />
        <div className="mt-16 grid gap-x-8 gap-y-24 md:mt-24 md:grid-cols-12">
          <div className="md:col-span-8">
            <HoverMedia
              kind="video"
              src="/media/lowride.svg"
              alt="Lowride — a low car silhouette with a crimson taillight glow on a dark highway"
              aspect="21/9"
              chip={tapes[0].meta}
              cursorLabel="PLAY"
            />
            <div className="mt-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
                {tapes[0].index}
              </p>
              <h3 className="mt-3 font-display text-2xl uppercase leading-none text-ink md:text-3xl">
                {tapes[0].title}
              </h3>
              <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-muted">
                {tapes[0].body}
              </p>
            </div>
          </div>

          <div className="md:col-span-4 md:mt-32">
            <HoverMedia
              kind="video"
              src="/media/city-signals.svg"
              alt="City signals — transmission towers radiating signal arcs over the sector"
              aspect="3/4"
              chip={tapes[1].meta}
              cursorLabel="PLAY"
            />
            <div className="mt-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
                {tapes[1].index}
              </p>
              <h3 className="mt-3 font-display text-2xl uppercase leading-none text-ink md:text-3xl">
                {tapes[1].title}
              </h3>
              <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-muted">
                {tapes[1].body}
              </p>
            </div>
          </div>

          <div className="md:col-span-5 md:col-start-2 md:mt-10">
            <HoverMedia
              src="/media/transit-spines.svg"
              alt="Transit spines — an elevated train crossing the rail beams with signal lights blinking"
              aspect="4/3"
              chip={tapes[2].meta}
              cursorLabel="VIEW"
            />
            <div className="mt-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-muted">
                {tapes[2].index}
              </p>
              <h3 className="mt-3 font-display text-2xl uppercase leading-none text-ink md:text-3xl">
                {tapes[2].title}
              </h3>
              <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-muted">
                {tapes[2].body}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-end md:col-span-4 md:col-start-9 md:mt-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-crimson">
              TRANSMIT LOG
            </p>
            <p className="mt-4 max-w-[40ch] text-base leading-relaxed text-muted md:text-lg">
              Three tapes, one night shift. Each frequency was captured in the field and
              trimmed in the studio — nothing staged, nothing cut for comfort.
            </p>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.3em] text-muted/70">
              03 TAPES // 22:50
            </p>
          </div>
        </div>
      </Container>
    </Section>
  )
}