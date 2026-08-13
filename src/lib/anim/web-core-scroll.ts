export const coreScroll = {
  cameraZ: 12,
  rotationSpeed: 0.12,
  compress: 0,
  expand: 0,
  fragmentOffset: 0,
}

export function resetCoreScroll(): void {
  coreScroll.cameraZ = 12
  coreScroll.rotationSpeed = 0.12
  coreScroll.compress = 0
  coreScroll.expand = 0
  coreScroll.fragmentOffset = 0
}

if (import.meta.env.DEV) {
  ;(window as unknown as { __coreScroll?: typeof coreScroll }).__coreScroll = coreScroll
}