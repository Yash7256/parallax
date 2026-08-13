import { cn } from '@/lib/utils'

type AnimatedLinkProps = {
  href: string
  label: string
  active?: boolean
  className?: string
}

export function AnimatedLink({ href, label, active = false, className }: AnimatedLinkProps) {
  return (
    <a
      href={href}
      data-cursor="button"
      aria-current={active ? 'true' : undefined}
      className={cn(
        'group/anchor relative inline-block font-mono text-[11px] uppercase tracking-[0.25em] transition-colors duration-300 will-change-transform',
        active ? 'text-ink' : 'text-muted hover:text-ink',
        className,
      )}
    >
      <span className="inline-block transition-transform duration-300 ease-out group-hover/anchor:translate-x-1">
        {label}
      </span>
      <span
        aria-hidden
        className={cn(
          'absolute -bottom-2 left-0 block h-px w-full origin-left bg-crimson transition-transform duration-300 ease-out',
          active ? 'scale-x-100' : 'scale-x-0 group-hover/anchor:scale-x-100',
        )}
      />
    </a>
  )
}