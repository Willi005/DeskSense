import { memo } from 'react'
import TactileCard from './TactileCard'
import GlyphRadar from './GlyphRadar'

function PresenceCard({ present, distance, className = '' }) {
  const unknown = present === null || present === undefined
  const statusColor = unknown ? '#71717A' : present ? '#E52E2E' : '#71717A'
  const statusText = unknown ? 'STANDBY' : present ? 'PRESENCIA' : 'LIBRE'

  return (
    <TactileCard
      index="01"
      title="RADAR GLYPH"
      statusText={statusText}
      statusDot={statusColor}
      className={`relative flex flex-col justify-between ${className}`}
    >
      <div className="tactile-well flex flex-1 items-center justify-center p-3">
        <GlyphRadar present={present} distance={distance} />
      </div>
    </TactileCard>
  )
}

export default memo(PresenceCard)
