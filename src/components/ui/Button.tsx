import type {
  AnchorHTMLAttributes,
  ButtonHTMLAttributes,
  ReactNode,
} from 'react'
import { cn } from '@/lib/utils'
import { useMagnetic } from '@/lib/micro-interactions'

type ButtonVariant = 'primary' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

type BaseProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  children: ReactNode
  className?: string
}

type AnchorProps = BaseProps &
  AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
type NativeProps = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }

type ButtonProps = AnchorProps | NativeProps

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-crimson text-ink hover:bg-[#f53244]',
  ghost: 'border border-ink/25 text-ink hover:border-ink/60 hover:bg-ink/5',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'h-9 px-5',
  md: 'h-11 px-7',
  lg: 'h-13 px-9 text-[13px]',
}

export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', children, className } = props
  const anchorRef = useMagnetic<HTMLAnchorElement>(0.2, 120)
  const buttonRef = useMagnetic<HTMLButtonElement>(0.2, 120)
  const classes = cn(
    'group relative inline-flex items-center justify-center gap-3 overflow-hidden font-mono text-[12px] font-bold uppercase tracking-[0.22em] transition-colors duration-300 will-change-transform',
    variantClasses[variant],
    sizeClasses[size],
    className,
  )
  const arrow = (
    <span
      aria-hidden
      className="transition-transform duration-300 ease-out group-hover:translate-x-1"
    >
      →
    </span>
  )

  if (props.href !== undefined) {
    const { href, ...rest } = props
    return (
      <a ref={anchorRef} href={href} data-cursor="button" className={classes} {...rest}>
        {variant === 'primary' && (
          <span aria-hidden className="btn-sweep" />
        )}
        <span className="relative transition-transform duration-300 ease-out group-hover:translate-x-0.5">
          {children}
        </span>
        {arrow}
      </a>
    )
  }

  const { type = 'button', ...rest } = props
  return (
    <button ref={buttonRef} type={type} data-cursor="button" className={classes} {...rest}>
      {variant === 'primary' && (
        <span aria-hidden className="btn-sweep" />
      )}
      <span className="relative transition-transform duration-300 ease-out group-hover:translate-x-0.5">
        {children}
      </span>
      {arrow}
    </button>
  )
}