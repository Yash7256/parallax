import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { reducedMotion } from '@/lib/anim/config'

type Point = { x: number; y: number }

function cursorPosition(el: HTMLElement, e: PointerEvent): Point {
  const r = el.getBoundingClientRect()
  return {
    x: (e.clientX - r.left) / r.width - 0.5,
    y: (e.clientY - r.top) / r.height - 0.5,
  }
}

export function useMagnetic<T extends HTMLElement>(strength = 0.25, radius = 120) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion()) return

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      const d = Math.hypot(dx, dy)
      if (d > radius) return
      const k = strength * (1 - d / radius)
      gsap.to(el, {
        x: dx * k,
        y: dy * k,
        scale: 1.02,
        duration: 0.5,
        ease: 'power3.out',
        overwrite: 'auto',
      })
    }
    const onLeave = () => {
      gsap.to(el, { x: 0, y: 0, scale: 1, duration: 0.7, ease: 'power3.out', overwrite: 'auto' })
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      gsap.set(el, { clearProps: 'transform' })
    }
  }, [strength, radius])

  return ref
}

export function useTilt<T extends HTMLElement>(max = 3) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion()) return

    let raf = 0
    const onMove = (e: PointerEvent) => {
      const n = cursorPosition(el, e)
      el.style.setProperty('--mx', `${((n.x + 0.5) * 100).toFixed(1)}%`)
      el.style.setProperty('--my', `${((n.y + 0.5) * 100).toFixed(1)}%`)
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        gsap.to(el, {
          rotateY: n.x * 2 * max,
          rotateX: -n.y * 2 * max,
          duration: 0.45,
          ease: 'power2.out',
          overwrite: 'auto',
        })
        const content = el.querySelector<HTMLElement>('[data-tilt-content]')
        if (content) {
          gsap.to(content, {
            x: n.x * 7,
            y: n.y * 7,
            duration: 0.45,
            ease: 'power2.out',
            overwrite: 'auto',
          })
        }
      })
    }
    const onLeave = () => {
      cancelAnimationFrame(raf)
      gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' })
      const content = el.querySelector<HTMLElement>('[data-tilt-content]')
      if (content) {
        gsap.to(content, { x: 0, y: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' })
      }
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      gsap.set(el, { clearProps: 'transform' })
    }
  }, [max])

  return ref
}