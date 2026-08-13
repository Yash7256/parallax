export const endScroll = {
  darken: 0,
  slow: 0,
  dim: 0,
}

export function resetEndScroll(): void {
  endScroll.darken = 0
  endScroll.slow = 0
  endScroll.dim = 0
}

if (import.meta.env.DEV) {
  ;(window as unknown as { __endScroll?: typeof endScroll }).__endScroll = endScroll
}