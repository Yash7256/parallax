import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type TextTag = 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div'

type EyebrowProps = {
  index?: string
  children: ReactNode
  className?: string
}

export function Eyebrow({ index, children, className }: EyebrowProps) {
  return (
    <p
      className={cn(
        'flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.3em] text-muted',
        className,
      )}
    >
      {index && <span className="text-crimson">{index}</span>}
      {index && (
        <span aria-hidden className="text-ink/30">
          //
        </span>
      )}
      <span>{children}</span>
    </p>
  )
}

type DisplayProps = {
  as?: TextTag
  children: ReactNode
  className?: string
}

export function Display({ as: Tag = 'h2', children, className }: DisplayProps) {
  return (
    <Tag
      className={cn(
        'font-display uppercase leading-[0.95] tracking-[0.01em]',
        className,
      )}
    >
      {children}
    </Tag>
  )
}

type SectionHeadingProps = {
  index?: string
  label: string
  title: ReactNode
  meta?: string
  lead?: string
  className?: string
}

export function SectionHeading({
  index,
  label,
  title,
  meta,
  lead,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('grid gap-y-10 md:grid-cols-12 md:gap-x-8', className)}>
      <div className="md:col-span-7">
        <Eyebrow index={index}>{label}</Eyebrow>
        <Display className="mt-6 text-[clamp(2.5rem,6vw,4.5rem)]">
          {title}
        </Display>
      </div>
      {(meta || lead) && (
        <div className="flex flex-col justify-end md:col-span-4 md:col-start-9">
          {meta && (
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-muted">
              {meta}
            </p>
          )}
          {lead && (
            <p className="mt-4 max-w-[46ch] text-base leading-relaxed text-muted md:text-lg">
              {lead}
            </p>
          )}
        </div>
      )}
    </div>
  )
}