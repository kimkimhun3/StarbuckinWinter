'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
} from 'react-simple-maps'
import type { MountainAdventure } from '@/lib/mountain-resolver'
import type { Mountain } from '@/lib/mountain-db'

interface JapanMapProps {
  adventures: MountainAdventure[]
  visitedPrefectures: Set<string>
  selectedPrefecture: string | null
  onSelectPrefecture: (name: string | null) => void
  selectedMountainId: string | null
  onSelectMountain: (id: string | null) => void
}

const GEO_URL = '/japan.topojson'

/**
 * Strip trailing admin suffix (Ken, Fu, To, Do) that follows a space.
 * Only matches at the END so "Fukushima" and "Tochigi" are not mangled.
 */
function normalizePrefName(nam: string): string {
  return nam
    .replace(/\s+(Ken|Fu|To|Do|Prefecture)$/i, '')
    .trim()
}

function uniqueMountainAdventures(adventures: MountainAdventure[]): MountainAdventure[] {
  const seen = new Map<string, MountainAdventure>()
  for (const a of adventures) {
    if (!a.mountain) continue
    if (!seen.has(a.mountain.id)) seen.set(a.mountain.id, a)
  }
  return Array.from(seen.values())
}

export default function JapanMap({
  adventures,
  visitedPrefectures,
  selectedPrefecture,
  onSelectPrefecture,
  selectedMountainId,
  onSelectMountain,
}: JapanMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [hoveredPref, setHoveredPref] = useState<string | null>(null)
  const [hoveredMtId, setHoveredMtId] = useState<string | null>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    setIsMobile(window.innerWidth < 768)
    const handler = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isMobile) return
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const cx = (e.clientX - rect.left) / rect.width - 0.5
    const cy = (e.clientY - rect.top) / rect.height - 0.5
    // Subtle tilt only — max ±4 degrees so the map stays readable
    setTilt({ rx: -cy * 4, ry: cx * 4 })
  }, [isMobile])

  const handleMouseLeave = useCallback(() => {
    setTilt({ rx: 0, ry: 0 })
  }, [])

  const getPrefFill = useCallback((normName: string) => {
    if (selectedPrefecture === normName) return '#4a9f38'
    if (hoveredPref === normName) return '#6abb54'
    if (visitedPrefectures.has(normName)) return '#8cc97a'
    return '#cdc8bd'
  }, [selectedPrefecture, hoveredPref, visitedPrefectures])

  const getPrefStroke = useCallback((normName: string) => {
    if (selectedPrefecture === normName) return '#2d7020'
    if (hoveredPref === normName) return '#4a9f38'
    if (visitedPrefectures.has(normName)) return '#5a9e48'
    return '#b8b3a8'
  }, [selectedPrefecture, hoveredPref, visitedPrefectures])

  const uniqueAdventures = uniqueMountainAdventures(adventures)

  return (
    <div
      ref={containerRef}
      className="relative w-full select-none"
      style={{ perspective: '1800px', cursor: 'default' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* 3D-tilted map layer — subtle tilt only */}
      <div
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 0.15s ease-out',
          transformStyle: 'preserve-3d',
        }}
      >
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ center: [136.5, 36.5], scale: 2400 }}
          width={800}
          height={900}
          style={{ width: '100%', height: 'auto' }}
        >
          {/* Light ocean background */}
          <rect x={0} y={0} width={800} height={900} fill="#d4e8f4" />

          <Geographies geography={GEO_URL}>
            {({ geographies }) =>
              geographies.map(geo => {
                const rawName: string = geo.properties?.nam || ''
                const normName = normalizePrefName(rawName)
                const isVisited = visitedPrefectures.has(normName)
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={getPrefFill(normName)}
                    stroke={getPrefStroke(normName)}
                    strokeWidth={isVisited ? 0.8 : 0.5}
                    style={{ outline: 'none', cursor: 'pointer' }}
                    onMouseEnter={() => setHoveredPref(normName)}
                    onMouseLeave={() => setHoveredPref(null)}
                    onClick={() =>
                      onSelectPrefecture(selectedPrefecture === normName ? null : normName)
                    }
                  />
                )
              })
            }
          </Geographies>

          {/* Mountain markers */}
          {uniqueAdventures.map(adv => {
            const mt = adv.mountain!
            const isSelected = selectedMountainId === mt.id
            const isHovered = hoveredMtId === mt.id
            const active = isSelected || isHovered

            return (
              <Marker
                key={mt.id}
                coordinates={[mt.lng, mt.lat]}
                onClick={() => onSelectMountain(isSelected ? null : mt.id)}
                onMouseEnter={() => setHoveredMtId(mt.id)}
                onMouseLeave={() => setHoveredMtId(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* Glow ring when active */}
                {active && (
                  <circle
                    r={12}
                    fill="rgba(217,119,6,0.15)"
                    stroke="rgba(217,119,6,0.4)"
                    strokeWidth={1}
                  />
                )}
                {/* Peak triangle */}
                <path
                  d={`M0,${active ? -9 : -7} L${active ? -5 : -4},0 L${active ? 5 : 4},0 Z`}
                  fill={active ? '#b45309' : '#d97706'}
                  style={{ transition: 'all 0.15s ease' }}
                />
                {/* Base dot */}
                <circle
                  r={active ? 2.5 : 2}
                  fill={active ? '#92400e' : '#b45309'}
                  cy={1}
                />
                {/* Label on hover/select */}
                {active && (
                  <text
                    textAnchor="middle"
                    y={-14}
                    style={{
                      fontSize: '7.5px',
                      fill: '#78350f',
                      fontFamily: 'Georgia, serif',
                      fontWeight: 'bold',
                      pointerEvents: 'none',
                    }}
                  >
                    {mt.name}
                  </text>
                )}
              </Marker>
            )
          })}
        </ComposableMap>
      </div>

      {/* Prefecture tooltip */}
      {hoveredPref && !selectedPrefecture && (
        <div
          className="absolute bottom-3 left-3 text-xs px-3 py-1.5 rounded-full pointer-events-none"
          style={{
            background: 'rgba(255,255,255,0.9)',
            border: '1px solid rgba(0,0,0,0.1)',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
          }}
        >
          <span className="text-gray-800 font-medium">{hoveredPref}</span>
          {visitedPrefectures.has(hoveredPref) && (
            <span className="ml-2 text-green-600">● 訪問済み</span>
          )}
        </div>
      )}

      {/* Reset hint */}
      {selectedPrefecture && (
        <button
          onClick={() => { onSelectPrefecture(null); onSelectMountain(null) }}
          className="absolute top-3 right-3 text-xs px-3 py-1.5 rounded-full transition-colors"
          style={{
            background: 'rgba(255,255,255,0.9)',
            border: '1px solid rgba(0,0,0,0.1)',
            color: '#374151',
          }}
        >
          ← リセット
        </button>
      )}
    </div>
  )
}
