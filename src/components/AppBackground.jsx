/**
 * Fondo ambiental Nothing (R) Hardware.
 * Chasis negro absoluto (#000000) con trazas de circuitos impresos (PCB)
 * y cintas conductoras sutiles que aportan profundidad de hardware transparente.
 */
export default function AppBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#000000]">
      {/* Trazas vectoriales de PCB impreso sutiles */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.035]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="pcb-grid" width="160" height="160" patternUnits="userSpaceOnUse">
            {/* Pistas de bus a 45 grados y horizontales */}
            <path
              d="M0 40 L60 40 L80 60 L140 60 M40 0 L40 30 L55 45 M120 160 L120 120 L100 100 L20 100"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1"
            />
            {/* Puntos de soldadura / via pads */}
            <circle cx="60" cy="40" r="2" fill="#FFFFFF" />
            <circle cx="140" cy="60" r="2" fill="#FFFFFF" />
            <circle cx="40" cy="30" r="1.5" fill="#FFFFFF" />
            <circle cx="100" cy="100" r="2" fill="#FFFFFF" />
            <circle cx="20" cy="100" r="1.5" fill="#FFFFFF" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#pcb-grid)" />
      </svg>

      {/* Viñeta perimetral de hardware */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(0, 0, 0, 0.85) 100%)',
        }}
      />
    </div>
  )
}
