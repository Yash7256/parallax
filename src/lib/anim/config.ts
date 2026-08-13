import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const EASE = {
  out: 'power4.out',
  inOut: 'power2.inOut',
  expo: 'expo.out',
  linear: 'none',
} as const

export const DURATION = {
  quick: 0.5,
  base: 1,
  long: 1.4,
} as const

export const SCROLL = {
  enter: 'top 85%',
  center: 'center center',
  exit: 'bottom top',
} as const

export function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}