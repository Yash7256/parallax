import Lenis from 'lenis'

let lenisSingleton: Lenis | null = null

export function setLenisInstance(lenis: Lenis | null): void {
  lenisSingleton = lenis
}

export function useLenis(): Lenis | null {
  return lenisSingleton
}