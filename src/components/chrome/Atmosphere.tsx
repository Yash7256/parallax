export function Atmosphere() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[70]">
      <div className="grain absolute inset-0 opacity-[0.05] mix-blend-overlay" />
      <div className="vignette absolute inset-0" />
    </div>
  )
}