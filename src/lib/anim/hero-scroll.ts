export const heroScroll = {
  cameraZ: 9,
  cameraTilt: 0,
  networkSpin: 0.02,
  disperse: 0,
  edgeFade: 0,
  particleSpin: 0.008,
  particleDrift: 0.02,
}

export function resetHeroScroll(): void {
  heroScroll.cameraZ = 9
  heroScroll.cameraTilt = 0
  heroScroll.networkSpin = 0.02
  heroScroll.disperse = 0
  heroScroll.edgeFade = 0
  heroScroll.particleSpin = 0.008
  heroScroll.particleDrift = 0.02
}

if (import.meta.env.DEV) {
  ;(window as unknown as { __heroScroll?: typeof heroScroll }).__heroScroll = heroScroll
}