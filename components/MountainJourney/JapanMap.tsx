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

/** Normalize TopoJSON prefecture name to a bare name for tag matching */
function normalizePrefName(nam: string): string {
  return nam
    .replace(/\s*(ken|fu|to|do|prefecture)\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Deduplicate adventures: one marker per unique mountain */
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
  const [tilt, setTilt] = useState({ rx: 18, ry: -4 })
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
    setTilt({ rx: 18 - cy * 12, ry: -4 + cx * 10 })
  }, [isMobile])

  const handleMouseLeave = useCallback(() => {
    setTilt({ rx: 18, ry: -4 })
  }, [])

  const getPrefFill = useCallback((normName: string) => {
    if (selectedPrefecture === normName) return '#3d7a24'
    if (hoveredPref === normName) return '#2a5518'
    if (visitedPrefectures.has(normName)) return '#1e3d12'
    return '#1a2420'
  }, [selectedPrefecture, hoveredPref, visitedPrefectures])

  const getPrefStroke = useCallback((normName: string) => {
    if (selectedPrefecture === normName) return '#5aad35'
    if (hoveredPref === normName) return '#3d7a24'
    if (visitedPrefectures.has(normName)) return '#2a5518'
    return '#253025'
  }, [selectedPrefecture, hoveredPref, visitedPrefectures])

  const uniqueAdventures = uniqueMountainAdventures(adventures)

  return (
    <div
      ref={containerRef}
      className="relative w-full select-none"
      style={{ perspective: '1200px', cursor: 'grab' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Glow behind the map */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 60%, rgba(45,90,27,0.18) 0%, transparent 70%)',
        }}
      />

      {/* 3D-tilted map layer */}
      <div
        style={{
          transform: `rotateX(${isMobile ? 8 : tilt.rx}deg) rotateY(${isMobile ? 0 : tilt.ry}deg)`,
          transition: 'transform 0.12s ease-out',
          transformStyle: 'preserve-3d',
        }}
      >
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{ center: [137, 38.5], scale: 1900 }}
          width={800}
          height={960}
          style={{ width: '100%', height: 'auto' }}
        >
          {/* Ocean background */}
          <rect x={0} y={0} width={800} height={960} fill="#071320" />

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
                    strokeWidth={isVisited ? 0.7 : 0.5}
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
                {/* Outer pulse ring */}
                <circle
                  r={active ? 14 : 9}
                  fill="transparent"
                  stroke={active ? '#f4c842' : 'rgba(244,168,67,0.4)'}
                  strokeWidth={active ? 1.5 : 1}
                  style={{ transition: 'all 0.2s ease' }}
                />
                {/* Inner core */}
                <circle
                  r={active ? 5 : 3.5}
                  fill={active ? '#ffd966' : '#f4a843'}
                  style={{
                    filter: active ? 'drop-shadow(0 0 6px #f4a843)' : 'none',
                    transition: 'all 0.2s ease',
                  }}
                />
                {/* Peak triangle */}
                <path
                  d={`M0,${active ? -8 : -6} L${active ? -4 : -3},0 L${active ? 4 : 3},0 Z`}
                  fill={active ? '#ffd966' : '#f4a843'}
                  style={{ transition: 'all 0.2s ease' }}
                />
                {/* Label on hover/select */}
                {active && (
                  <text
                    textAnchor="middle"
                    y={-18}
                    style={{
                      fontSize: '7px',
                      fill: '#ffd966',
                      fontFamily: 'Georgia, serif',
                      fontWeight: 'bold',
                      pointerEvents: 'none',
                      filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.9))',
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
        <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-full pointer-events-none">
          <span className="text-green-400 font-medium">{hoveredPref}</span>
          {visitedPrefectures.has(hoveredPref) && (
            <span className="ml-2 text-amber-400">● visited</span>
          )}
        </div>
      )}

      {/* Reset hint */}
      {selectedPrefecture && (
        <button
          onClick={() => { onSelectPrefecture(null); onSelectMountain(null) }}
          className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white/70 hover:text-white text-xs px-3 py-1.5 rounded-full transition-colors"
        >
          ← Reset view
        </button>
      )}
    </div>
  )
}
