export const cityScroll = {
  cameraZ: 14,
  cameraY: 0.5,
  cameraTilt: 0,
  farGlow: 0,
  nearGlow: 0,
  networkOpacity: 0,
  fogDensity: 0,
}

export function resetCityScroll(): void {
  cityScroll.cameraZ = 14
  cityScroll.cameraY = 0.5
  cityScroll.cameraTilt = 0
  cityScroll.farGlow = 0
  cityScroll.nearGlow = 0
  cityScroll.networkOpacity = 0
  cityScroll.fogDensity = 0
}

if (import.meta.env.DEV) {
  ;(window as unknown as { __cityScroll?: typeof cityScroll }).__cityScroll = cityScroll
}