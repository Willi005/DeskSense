import { memo } from 'react'
import TactileCard from './TactileCard'
import PresenceDotRadar from './PresenceDotRadar'

function PresenceCard({ present, distance, className = '' }) {
  const unknown = present === null || present === undefined
  const statusColor = unknown ? '#71717A' : present ? '#FFFFFF' : '#71717A'
  const statusText = unknown ? 'SIN DATOS' : present ? 'PRESENCIA' : 'LIBRE'

  return (
    <TactileCard
      index="01"
      title="RADAR ULTRASÓNICO"
      statusText={statusText}
      statusDot={statusColor}
      className={`relative flex flex-col justify-between ${className}`}
    >
      <div className="tactile-well flex flex-1 items-center justify-center p-4">
        <PresenceDotRadar present={present} distance={distance} />
      </div>
    </TactileCard>
  )
}

export default memo(PresenceCard)
