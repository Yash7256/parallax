type CursorMode = 'default' | 'link' | 'button' | 'magnetic' | 'label'

type CursorTarget = {
  mode: CursorMode
  el: Element
  label?: string
}

const INTERACTIVE = 'a[href], button, [role="button"], [data-cursor], [data-cursor-label]'

const MODE_TARGETS: Record<CursorMode, { ring: number; magnetic: number; bright: boolean }> = {
  default: { ring: 1, magnetic: 0, bright: false },
  link: { ring: 1.5, magnetic: 0.14, bright: true },
  button: { ring: 1.9, magnetic: 0.32, bright: true },
  magnetic: { ring: 1.7, magnetic: 0.45, bright: true },
  label: { ring: 2.2, magnetic: 0.2, bright: true },
}

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export class CursorController {
  private root: HTMLDivElement | null = null
  private dot: HTMLDivElement | null = null
  private ring: HTMLDivElement | null = null
  private label: HTMLSpanElement | null = null

  private target: CursorTarget | null = null
  private mouseX = 0
  private mouseY = 0
  private ringX = 0
  private ringY = 0
  private dotX = 0
  private dotY = 0
  private scale = 1
  private dotScale = 1
  private alpha = 0
  private pressed = false
  private visible = false
  private last = 0
  private rafId = 0
  private enabled = false
  private destroyed = false

  mount(): void {
    if (!window.matchMedia('(pointer: fine)').matches) return

    this.enabled = true
    this.destroyed = false
    document.documentElement.classList.add('has-custom-cursor')

    this.root = document.createElement('div')
    this.root.className = 'custom-cursor'
    this.dot = document.createElement('div')
    this.dot.className = 'cursor-dot'
    this.ring = document.createElement('div')
    this.ring.className = 'cursor-ring'
    this.label = document.createElement('span')
    this.label.className = 'cursor-label'
    this.ring.appendChild(this.label)
    this.root.append(this.dot, this.ring)
    document.body.appendChild(this.root)

    document.addEventListener('pointerover', this.onPointerOver)
    document.addEventListener('pointerout', this.onPointerOut)
    document.addEventListener('pointermove', this.onPointerMove)
    document.addEventListener('pointerdown', this.onPointerDown)
    document.addEventListener('pointerup', this.onPointerUp)
    document.documentElement.addEventListener('mouseleave', this.onMouseLeave)
    document.documentElement.addEventListener('mouseenter', this.onMouseEnter)

    this.last = performance.now()
    this.rafId = requestAnimationFrame(this.tick)
  }

  destroy(): void {
    this.destroyed = true
    cancelAnimationFrame(this.rafId)
    if (!this.enabled) return
    this.enabled = false

    document.removeEventListener('pointerover', this.onPointerOver)
    document.removeEventListener('pointerout', this.onPointerOut)
    document.removeEventListener('pointermove', this.onPointerMove)
    document.removeEventListener('pointerdown', this.onPointerDown)
    document.removeEventListener('pointerup', this.onPointerUp)
    document.documentElement.removeEventListener('mouseleave', this.onMouseLeave)
    document.documentElement.removeEventListener('mouseenter', this.onMouseEnter)

    this.resetElement()
    this.root?.remove()
    this.root = this.dot = this.ring = this.label = null
    document.documentElement.classList.remove('has-custom-cursor')
  }

  private onPointerMove = (e: PointerEvent): void => {
    this.mouseX = e.clientX
    this.mouseY = e.clientY
    this.setVisible(true)
  }

  private onPointerDown = (): void => {
    this.pressed = true
  }

  private onPointerUp = (): void => {
    this.pressed = false
  }

  private onPointerOver = (e: PointerEvent): void => {
    const el = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null
    if (!el) {
      this.clearTarget()
      return
    }
    const data = el.getAttribute('data-cursor')
    let mode: CursorMode
    if (data === 'button') mode = 'button'
    else if (data === 'magnetic') mode = 'magnetic'
    else if (el.hasAttribute('data-cursor-label')) mode = 'label'
    else if (el.matches('button, [role="button"]')) mode = 'button'
    else mode = 'link'

    const next: CursorTarget = {
      mode,
      el,
      label: el.getAttribute('data-cursor-label') ?? undefined,
    }
    if (this.target?.el === el) {
      this.target = next
      return
    }
    this.target = next
    this.applyMode()
  }

  private onPointerOut = (e: PointerEvent): void => {
    if (
      this.target &&
      e.relatedTarget instanceof Element &&
      this.target.el.contains(e.relatedTarget)
    ) {
      return
    }
    this.clearTarget()
  }

  private onMouseLeave = (): void => {
    this.setVisible(false)
  }

  private onMouseEnter = (): void => {
    this.setVisible(true)
  }

  private clearTarget(): void {
    if (!this.target) return
    this.target = null
    this.applyMode()
  }

  private resetElement(): void {
    if (this.target && this.target.el instanceof HTMLElement) {
      this.target.el.style.removeProperty('--mx')
      this.target.el.style.removeProperty('--my')
    }
  }

  private applyMode(): void {
    this.resetElement()
    if (!this.root) return

    const mode = this.target?.mode ?? 'default'
    const conf = MODE_TARGETS[mode]
    this.root.classList.toggle('is-bright', conf.bright)
    this.root.classList.toggle('has-label', mode === 'label')
    if (this.label) {
      this.label.textContent = this.target?.label ?? ''
    }
  }

  private setVisible(visible: boolean): void {
    if (this.visible === visible) return
    this.visible = visible
    this.root?.classList.toggle('is-visible', visible)
  }

  private tick = (now: number): void => {
    if (this.destroyed) return
    const dt = Math.min(now - this.last, 100)
    this.last = now

    const instant = prefersReducedMotion()
    const smooth = instant ? 1 : 1 - Math.exp(-dt * 0.014)
    const dotSmooth = instant ? 1 : 1 - Math.exp(-dt * 0.35)

    let tx = this.mouseX
    let ty = this.mouseY
    let scaleTarget = 1
    let dotScaleTarget = 1

    if (this.target) {
      const conf = MODE_TARGETS[this.target.mode]
      scaleTarget = conf.ring
      if (this.pressed) {
        scaleTarget *= 0.85
        dotScaleTarget = 0.55
      }
      if (conf.magnetic > 0) {
        const rect = this.target.el.getBoundingClientRect()
        const cx = rect.left + rect.width / 2
        const cy = rect.top + rect.height / 2
        tx += (cx - tx) * conf.magnetic
        ty += (cy - ty) * conf.magnetic
        if (this.target.mode === 'button') {
          const bx = (this.mouseX - cx) * 0.08
          const by = (this.mouseY - cy) * 0.08
          const el = this.target.el as HTMLElement
          el.style.setProperty('--mx', `${bx.toFixed(1)}px`)
          el.style.setProperty('--my', `${by.toFixed(1)}px`)
        }
      }
    }

    this.ringX += (tx - this.ringX) * smooth
    this.ringY += (ty - this.ringY) * smooth
    this.dotX += (this.mouseX - this.dotX) * dotSmooth
    this.dotY += (this.mouseY - this.dotY) * dotSmooth
    this.scale += (scaleTarget - this.scale) * smooth
    this.dotScale += (dotScaleTarget - this.dotScale) * smooth
    this.alpha += ((this.visible ? 1 : 0) - this.alpha) * smooth

    if (this.ring) {
      this.ring.style.transform = `translate3d(${this.ringX.toFixed(2)}px, ${this.ringY.toFixed(2)}px, 0) scale(${this.scale.toFixed(3)})`
      this.ring.style.opacity = this.alpha.toFixed(3)
    }
    if (this.dot) {
      this.dot.style.transform = `translate3d(${this.dotX.toFixed(2)}px, ${this.dotY.toFixed(2)}px, 0) scale(${this.dotScale.toFixed(3)})`
      this.dot.style.opacity = this.alpha.toFixed(3)
    }

    this.rafId = requestAnimationFrame(this.tick)
  }
}