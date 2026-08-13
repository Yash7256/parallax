import { useEffect, useRef, useState } from 'react'
import type { DependencyList, RefObject } from 'react'
import gsap from 'gsap'

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return reduced
}

export function useGsapContext(
  callback: () => void,
  deps: DependencyList = [],
): RefObject<HTMLDivElement | null> {
  const scope = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const ctx = gsap.context(callback, scope)
    return () => ctx.revert()
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return scope
}