/**
 * Fondo ambiental estilo consola física DeerFlow AIoT.
 * Presenta un halo cálido ámbar difuso en la esquina superior izquierda
 * que ilumina sutilmente los módulos mate sobre un chasis grafito profundo (#0D0E11).
 */
export default function AppBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#0D0E11]">
      {/* Resplandor cenital/lateral cálido superior izquierdo */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(1100px 750px at 12% 8%, rgba(255, 110, 0, 0.14) 0%, rgba(217, 119, 6, 0.05) 40%, transparent 70%),' +
            'radial-gradient(900px 600px at 88% 90%, rgba(255, 110, 0, 0.04) 0%, transparent 60%),' +
            'linear-gradient(165deg, #131418 0%, #0D0E11 45%, #090A0D 100%)',
        }}
      />

      {/* Haz difuso ambiental ámbar */}
      <div className="absolute -left-20 -top-20 h-[36rem] w-[36rem] rounded-full bg-[#FF6E00]/10 blur-[120px]" />
      
      {/* Luz tenue secundaria de balance */}
      <div className="absolute -right-24 top-1/2 h-[30rem] w-[30rem] rounded-full bg-[#FFB300]/5 blur-[140px]" />

      {/* Viñeta perimetral de hardware */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(5, 6, 8, 0.75) 100%)',
        }}
      />
    </div>
  )
}
