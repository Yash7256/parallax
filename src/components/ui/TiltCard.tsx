import { cn } from '@/lib/utils'
import { useTilt } from '@/lib/micro-interactions'

type TiltCardProps = {
  index: string
  title: string
  body: string
  meta: string
  className?: string
}

export function TiltCard({ index, title, body, meta, className }: TiltCardProps) {
  const ref = useTilt<HTMLDivElement>(3)

  return (
    <div
      ref={ref}
      data-tilt-card
      data-cursor="button"
      className={cn(
        'group relative border border-ink/10 bg-panel p-7 transition-colors duration-300 will-change-transform hover:border-ink/25',
        className,
      )}
      style={{ transformStyle: 'preserve-3d' }}
    >
      <div
        aria-hidden
        className="tilt-highlight pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      />
      <div data-tilt-content className="relative">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-crimson">
          {index} —
        </p>
        <h3 className="mt-4 font-display text-2xl uppercase leading-none text-ink">
          {title}
        </h3>
        <p className="mt-3 text-xs leading-relaxed text-muted md:text-sm">{body}</p>
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.3em] text-muted/70">
          {meta}
        </p>
      </div>
    </div>
  )
}