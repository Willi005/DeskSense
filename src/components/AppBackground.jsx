/**
 * Fondo ambiental estilo terminal sobrio en negro puro (#050507).
 * Proporciona un lienzo oscuro de alto contraste sin reflejos de color,
 * ideal para que resalten los emisores LED monocromáticos y alertas técnicas.
 */
export default function AppBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#050507]">
      {/* Gradiente radial técnico muy sutil de profundidad cenital */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(1200px 800px at 50% 15%, rgba(255, 255, 255, 0.02) 0%, transparent 65%),' +
            'linear-gradient(180deg, #07080B 0%, #050507 60%, #030304 100%)',
        }}
      />

      {/* Viñeta perimetral profunda */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, transparent 40%, rgba(0, 0, 0, 0.8) 100%)',
        }}
      />
    </div>
  )
}
