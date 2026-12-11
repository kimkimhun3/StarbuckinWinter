'use client'

import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { geoMercator, geoPath, geoCentroid, type GeoProjection } from 'd3-geo'
import { interpolateZoom } from 'd3-interpolate'
import { feature } from 'topojson-client'
import { presimplify, simplify, quantile } from 'topojson-simplify'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { Feature, MultiPolygon, Polygon } from 'geojson'
import type { MountainAdventure, JourneyMountain } from '@/lib/mountain-resolver'
import { resolvePrefecture } from '@/lib/prefectures'

interface JapanMapProps {
  adventures: MountainAdventure[]
  visitedPrefectures: Set<string>
  selectedPrefecture: string | null
  onSelectPrefecture: (name: string | null) => void
  selectedMountainId: string | null
  onSelectMountain: (id: string | null) => void
}

type PrefFeature = Feature<Polygon | MultiPolygon, { nam: string; nam_ja: string; id: number }>
type View = [number, number, number] // centre x, centre y, visible width (map units)

const W = 800
const H = 900
const HOME: View = [W / 2, H / 2, W]
const INSET = { x: 20, y: 20, w: 170, h: 150 }

const STROKE = 0.9

interface PrefGeometry {
  fine: PrefFeature[]
  // ~20% of the points: redrawn every frame while the map moves, which phones can't do with the full outline.
  coarse: PrefFeature[]
}

let topoPromise: Promise<PrefGeometry> | null = null
function loadPrefectures(): Promise<PrefGeometry> {
  topoPromise ??= fetch('/japan.topojson')
    .then(r => r.json())
    .then((topo: Topology<{ japan: GeometryCollection }>) => {
      const toFeatures = (t: Topology<{ japan: GeometryCollection }>) =>
        (feature(t, t.objects.japan) as unknown as { features: PrefFeature[] }).features
      const fine = toFeatures(topo)
      const pre = presimplify(topo)
      return { fine, coarse: toFeatures(simplify(pre, quantile(pre, 0.2))) }
    })
  return topoPromise
}

// Outlying islands (Ogasawara, Amami…) would wreck bounds and centroids, so use the main polygon.
function mainPolygon(f: PrefFeature, path: ReturnType<typeof geoPath>): Feature<Polygon> {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  let best = polys[0]
  let bestArea = -1
  for (const coords of polys) {
    const area = path.area({ type: 'Polygon', coordinates: coords })
    if (area > bestArea) { bestArea = area; best = coords }
  }
  return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: best } }
}

const MIN_K = 1
const MAX_K = 14

// Keep zoom in range and stop the map from being dragged out of the frame.
function clampView([cx, cy, w]: View): View {
  const k = Math.min(MAX_K, Math.max(MIN_K, W / w))
  const vw = W / k
  const vh = H / k
  const padX = W * 0.1
  const padY = H * 0.1
  return [
    Math.min(W - vw / 2 + padX, Math.max(vw / 2 - padX, cx)),
    Math.min(H - vh / 2 + padY, Math.max(vh / 2 - padY, cy)),
    vw,
  ]
}

function viewToTransform([cx, cy, w]: View) {
  const k = W / w
  return { k, tx: W / 2 - cx * k, ty: H / 2 - cy * k }
}

interface PrefShape {
  name: string
  ja: string
  d: string
  dCoarse: string
  isOkinawa: boolean
  target: View
  anchor: [number, number] // lng/lat used for mountains without coordinates
}

const PrefPath = memo(function PrefPath({
  shape, fill, stroke, moving, onEnter, onLeave, onClick,
}: {
  shape: PrefShape
  fill: string
  stroke: string
  moving: boolean
  onEnter: (n: string) => void
  onLeave: () => void
  onClick: (n: string) => void
}) {
  return (
    <path
      d={moving ? shape.dCoarse : shape.d}
      fill={fill}
      stroke={stroke}
      style={{ cursor: 'pointer', transition: moving ? 'none' : 'fill 0.3s ease, stroke 0.3s ease', outline: 'none' }}
      onMouseEnter={() => onEnter(shape.name)}
      onMouseLeave={onLeave}
      onClick={e => { e.stopPropagation(); onClick(shape.name) }}
    />
  )
})

export default function JapanMap({
  adventures,
  visitedPrefectures,
  selectedPrefecture,
  onSelectPrefecture,
  selectedMountainId,
  onSelectMountain,
}: JapanMapProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [geometry, setGeometry] = useState<PrefGeometry | null>(null)
  const features = geometry?.fine ?? null
  const [hoveredPref, setHoveredPref] = useState<string | null>(null)
  const [hoveredMtId, setHoveredMtId] = useState<string | null>(null)
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 })
  const [isMobile, setIsMobile] = useState(false)
  const [coarsePointer, setCoarsePointer] = useState(false)
  const [moving, setMoving] = useState(false)
  const movingRef = useRef(false)
  const cameraRef = useRef<SVGGElement>(null)
  const markerEls = useRef(new Map<string, SVGGElement>())
  const wheelTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [view, setView] = useState<View>(HOME)
  const viewRef = useRef<View>(HOME)
  const animRef = useRef<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const pointers = useRef(new Map<number, { x: number; y: number; type: string }>())
  const gesture = useRef<{ x: number; y: number; dist: number; view: View } | null>(null)
  const moved = useRef(false)
  const [dragging, setDragging] = useState(false)
  const [hint, setHint] = useState(false)
  const hintTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    loadPrefectures().then(setGeometry).catch(() => setGeometry({ fine: [], coarse: [] }))
  }, [])

  useEffect(() => {
    setCoarsePointer(window.matchMedia?.('(pointer: coarse)').matches ?? false)
    const update = () => setIsMobile(window.innerWidth < 768)
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  // Main islands fill the frame; Okinawa gets its own inset (top-left, over the Sea of Japan).
  const { mainProj, insetProj } = useMemo(() => {
    const mainProj = geoMercator().fitExtent(
      [[24, 24], [W - 24, H - 24]],
      { type: 'MultiPoint', coordinates: [[129.3, 31.0], [145.9, 45.55]] }
    )
    const insetProj = geoMercator().fitExtent(
      [[INSET.x + 10, INSET.y + 22], [INSET.x + INSET.w - 10, INSET.y + INSET.h - 10]],
      { type: 'MultiPoint', coordinates: [[126.6, 26.05], [128.35, 26.9]] }
    )
    return { mainProj, insetProj }
  }, [])

  const shapes = useMemo<PrefShape[]>(() => {
    if (!geometry) return []
    const { fine, coarse } = geometry
    return fine.map((f, i) => {
      const pref = resolvePrefecture(f.properties.nam)
      const name = pref?.en ?? f.properties.nam
      const isOkinawa = name === 'Okinawa'
      const proj: GeoProjection = isOkinawa ? insetProj : mainProj
      const path = geoPath(proj)
      const main = mainPolygon(f, path)
      const [[x0, y0], [x1, y1]] = path.bounds(main)
      const w = Math.max(W / 7, Math.max(x1 - x0, (y1 - y0) * (W / H)) * 1.7)
      return {
        name,
        ja: pref?.ja ?? f.properties.nam_ja,
        d: path(f) ?? '',
        dCoarse: path(coarse[i] ?? f) ?? '',
        isOkinawa,
        target: [(x0 + x1) / 2, (y0 + y1) / 2, w] as View,
        anchor: geoCentroid(main) as [number, number],
      }
    })
  }, [geometry, mainProj, insetProj])

  const shapeByName = useMemo(() => new Map(shapes.map(s => [s.name, s])), [shapes])

  // One marker per unique mountain; unknown coordinates fall back to the prefecture centre.
  const markers = useMemo(() => {
    const unique = new Map<string, JourneyMountain>()
    for (const a of adventures) for (const m of a.mountains) if (!unique.has(m.id)) unique.set(m.id, m)

    const fallbackCount = new Map<string, number>()
    const out: Array<{ mountain: JourneyMountain; x: number; y: number }> = []
    for (const m of unique.values()) {
      const prefShape = shapeByName.get(m.prefectures[0] ?? '')
      const proj = prefShape?.isOkinawa ? insetProj : mainProj
      let lngLat: [number, number] | null = m.lat != null && m.lng != null ? [m.lng, m.lat] : null
      let offset: [number, number] = [0, 0]
      if (!lngLat && prefShape) {
        lngLat = prefShape.anchor
        const n = fallbackCount.get(prefShape.name) ?? 0
        fallbackCount.set(prefShape.name, n + 1)
        if (n > 0) {
          const angle = n * 2.4
          offset = [Math.cos(angle) * 7 * Math.sqrt(n), Math.sin(angle) * 7 * Math.sqrt(n)]
        }
      }
      if (!lngLat) continue
      const p = proj(lngLat)
      if (!p) continue
      out.push({ mountain: m, x: p[0] + offset[0], y: p[1] + offset[1] })
    }
    return out
  }, [adventures, shapeByName, mainProj, insetProj])
  const markersRef = useRef(markers)
  markersRef.current = markers

  // Per-frame updates go straight to the DOM; React only re-renders when motion starts and ends.
  const applyView = useCallback((v: View) => {
    viewRef.current = v
    const { k, tx, ty } = viewToTransform(v)
    const cam = cameraRef.current
    if (cam) {
      cam.setAttribute('transform', `translate(${tx},${ty}) scale(${k})`)
      cam.setAttribute('stroke-width', String(STROKE / k))
    }
    for (const m of markersRef.current) {
      markerEls.current.get(m.mountain.id)?.setAttribute('transform', `translate(${m.x * k + tx},${m.y * k + ty})`)
    }
  }, [])

  const beginMotion = useCallback(() => {
    if (movingRef.current) return
    movingRef.current = true
    setMoving(true)
  }, [])

  const endMotion = useCallback(() => {
    movingRef.current = false
    setMoving(false)
    setView(viewRef.current)
  }, [])

  const flyTo = useCallback((target: View) => {
    if (animRef.current) cancelAnimationFrame(animRef.current)
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      applyView(target)
      endMotion()
      return
    }
    const interp = interpolateZoom(viewRef.current, target)
    const touch = window.matchMedia?.('(pointer: coarse)').matches
    const duration = Math.min(touch ? 1200 : 1800, Math.max(650, interp.duration * (touch ? 0.7 : 0.9)))
    const t0 = performance.now()
    beginMotion()
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / duration)
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      applyView(interp(eased) as View)
      if (t < 1) {
        animRef.current = requestAnimationFrame(step)
      } else {
        animRef.current = null
        endMotion()
      }
    }
    animRef.current = requestAnimationFrame(step)
  }, [applyView, beginMotion, endMotion])

  useEffect(() => () => {
    if (animRef.current) cancelAnimationFrame(animRef.current)
    if (wheelTimer.current) clearTimeout(wheelTimer.current)
  }, [])

  const setViewNow = useCallback((v: View) => {
    if (animRef.current) cancelAnimationFrame(animRef.current)
    animRef.current = null
    beginMotion()
    applyView(v)
  }, [applyView, beginMotion])

  const toViewBox = useCallback((clientX: number, clientY: number) => {
    const rect = svgRef.current!.getBoundingClientRect()
    return { vx: ((clientX - rect.left) * W) / rect.width, vy: ((clientY - rect.top) * H) / rect.height, scale: W / rect.width }
  }, [])

  // Zoom so the map point under (vx, vy) stays under the cursor.
  const zoomAround = useCallback((base: View, vx: number, vy: number, k2: number): View => {
    const k = W / base[2]
    const nk = Math.min(MAX_K, Math.max(MIN_K, k2))
    const mx = base[0] + (vx - W / 2) / k
    const my = base[1] + (vy - H / 2) / k
    return clampView([mx - (vx - W / 2) / nk, my - (vy - H / 2) / nk, W / nk])
  }, [])

  const interactive = !!(selectedPrefecture || selectedMountainId) || W / view[2] > 1.05
  const interactiveRef = useRef(interactive)
  interactiveRef.current = interactive

  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const onWheel = (e: WheelEvent) => {
      if (!interactiveRef.current && !e.ctrlKey && !e.metaKey) {
        setHint(true)
        if (hintTimer.current) clearTimeout(hintTimer.current)
        hintTimer.current = setTimeout(() => setHint(false), 1600)
        return
      }
      e.preventDefault()
      const { vx, vy } = toViewBox(e.clientX, e.clientY)
      const delta = e.deltaY * (e.deltaMode === 1 ? 33 : 1)
      const base = viewRef.current
      setViewNow(zoomAround(base, vx, vy, (W / base[2]) * Math.exp(-delta * 0.002)))
      if (wheelTimer.current) clearTimeout(wheelTimer.current)
      wheelTimer.current = setTimeout(endMotion, 160)
    }
    svg.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      svg.removeEventListener('wheel', onWheel)
      if (hintTimer.current) clearTimeout(hintTimer.current)
    }
  }, [toViewBox, zoomAround, setViewNow, endMotion])

  const startGesture = () => {
    const pts = [...pointers.current.values()]
    if (!pts.length) { gesture.current = null; return }
    const x = pts.reduce((s, p) => s + p.x, 0) / pts.length
    const y = pts.reduce((s, p) => s + p.y, 0) / pts.length
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0
    gesture.current = { x, y, dist, view: viewRef.current }
  }

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    // On touch screens, leave one-finger swipes to page scrolling until the map is active.
    if (e.pointerType === 'touch' && !interactiveRef.current) return
    if (e.button !== 0 && e.pointerType === 'mouse') return
    if (pointers.current.size === 0) moved.current = false
    if (animRef.current) { cancelAnimationFrame(animRef.current); animRef.current = null; endMotion() }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType })
    startGesture()
  }

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!pointers.current.has(e.pointerId) || !gesture.current) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY, type: e.pointerType })
    const pts = [...pointers.current.values()]
    const x = pts.reduce((s, p) => s + p.x, 0) / pts.length
    const y = pts.reduce((s, p) => s + p.y, 0) / pts.length
    const g = gesture.current
    if (!moved.current) {
      if (Math.hypot(x - g.x, y - g.y) < 4 && pts.length < 2) return
      moved.current = true
      setDragging(true)
      setTilt({ rx: 0, ry: 0 })
      // Capture only once it's a real drag, so plain clicks still reach prefectures/markers.
      svgRef.current?.setPointerCapture(e.pointerId)
    }
    const { scale } = toViewBox(x, y)
    const k0 = W / g.view[2]
    let next: View = clampView([g.view[0] - ((x - g.x) * scale) / k0, g.view[1] - ((y - g.y) * scale) / k0, g.view[2]])
    if (pts.length > 1 && g.dist > 0) {
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)
      const { vx, vy } = toViewBox(x, y)
      next = zoomAround(next, vx, vy, k0 * (dist / g.dist))
    }
    setViewNow(next)
  }

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!pointers.current.delete(e.pointerId)) return
    startGesture()
    if (pointers.current.size === 0) {
      setDragging(false)
      if (movingRef.current && !animRef.current) endMotion()
    }
  }

  const zoomBy = (factor: number) => {
    const v = viewRef.current
    flyTo(zoomAround(v, W / 2, H / 2, (W / v[2]) * factor))
  }

  // Camera follows the selection: mountain → prefecture → whole country.
  useEffect(() => {
    if (!shapes.length) return
    const marker = selectedMountainId ? markers.find(m => m.mountain.id === selectedMountainId) : null
    if (marker) {
      flyTo([marker.x, marker.y, W / 9])
    } else if (selectedPrefecture && shapeByName.has(selectedPrefecture)) {
      flyTo(shapeByName.get(selectedPrefecture)!.target)
    } else {
      flyTo(HOME)
    }
  }, [selectedPrefecture, selectedMountainId, shapes.length, shapeByName, markers, flyTo])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isMobile || pointers.current.size > 0 || W / viewRef.current[2] > 1.05) return
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const cx = (e.clientX - rect.left) / rect.width - 0.5
    const cy = (e.clientY - rect.top) / rect.height - 0.5
    setTilt({ rx: -cy * 4, ry: cx * 4 })
  }, [isMobile])

  const handleEnter = useCallback((n: string) => { if (!coarsePointer) setHoveredPref(n) }, [coarsePointer])
  const handleLeave = useCallback(() => setHoveredPref(null), [])
  const handlePrefClick = useCallback((n: string) => {
    onSelectMountain(null)
    onSelectPrefecture(selectedPrefecture === n ? null : n)
  }, [onSelectPrefecture, onSelectMountain, selectedPrefecture])

  const resetAll = useCallback(() => {
    onSelectPrefecture(null)
    onSelectMountain(null)
    flyTo(HOME)
  }, [onSelectPrefecture, onSelectMountain, flyTo])

  const fillFor = (name: string) => {
    if (selectedPrefecture === name) return '#4a9f38'
    if (hoveredPref === name) return visitedPrefectures.has(name) ? '#6abb54' : '#bdb7aa'
    if (visitedPrefectures.has(name)) return '#8cc97a'
    return '#d9d4c9'
  }
  const strokeFor = (name: string) => {
    if (selectedPrefecture === name) return '#2d7020'
    if (visitedPrefectures.has(name)) return '#5a9e48'
    return '#b3ada0'
  }

  // viewRef, not `view`: a re-render mid-animation must not snap the camera back.
  const { k, tx, ty } = viewToTransform(viewRef.current)
  const zoomedIn = k > 1.8
  const hoveredShape = hoveredPref ? shapeByName.get(hoveredPref) : null
  const selectedShape = selectedPrefecture ? shapeByName.get(selectedPrefecture) : null

  return (
    <div
      ref={containerRef}
      className="relative w-full select-none"
      style={coarsePointer ? undefined : { perspective: '1800px' }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
    >
      <div
        style={coarsePointer ? undefined : {
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: 'transform 0.15s ease-out',
        }}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="block w-full h-auto"
          role="img"
          aria-label="日本地図"
          style={{ cursor: dragging ? 'grabbing' : 'grab', touchAction: interactive ? 'none' : 'pan-y' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClickCapture={e => {
            // A drag ends with a click; swallow it so panning never selects/deselects.
            if (moved.current) {
              e.stopPropagation()
              moved.current = false
            }
          }}
        >
          <defs>
            <radialGradient id="mj-ocean" cx="55%" cy="45%" r="75%">
              <stop offset="0%" stopColor="#e4f0f7" />
              <stop offset="100%" stopColor="#c9dfec" />
            </radialGradient>
            <filter id="mj-relief" filterUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}>
              <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#3b4a3a" floodOpacity="0.22" />
            </filter>
          </defs>

          <rect x={0} y={0} width={W} height={H} fill="url(#mj-ocean)" onClick={resetAll} />

          {/* Relief shadow only at rest on desktop; it is the most expensive thing to repaint. */}
          <g filter={moving || coarsePointer ? undefined : 'url(#mj-relief)'}>
          {/* Camera */}
          <g ref={cameraRef} transform={`translate(${tx},${ty}) scale(${k})`} strokeWidth={STROKE / k}>
            {/* Okinawa inset frame */}
            <rect
              x={INSET.x} y={INSET.y} width={INSET.w} height={INSET.h} rx={8}
              fill="rgba(255,255,255,0.35)" stroke="rgba(0,0,0,0.12)"
            />
            <text x={INSET.x + 10} y={INSET.y + 16} fontSize={10} fill="#8a8578">沖縄県</text>

            <g>
              {shapes.map(s => (
                <PrefPath
                  key={s.name}
                  shape={s}
                  fill={fillFor(s.name)}
                  stroke={strokeFor(s.name)}
                  moving={moving}
                  onEnter={handleEnter}
                  onLeave={handleLeave}
                  onClick={handlePrefClick}
                />
              ))}
            </g>
          </g>
          </g>

          {/* Markers stay a constant on-screen size while the camera zooms */}
          {markers.map(({ mountain: mt, x, y }) => {
            const sx = x * k + tx
            const sy = y * k + ty
            const isSelected = selectedMountainId === mt.id
            const active = isSelected || hoveredMtId === mt.id
            const s = active ? 1.35 : 1
            return (
              <g
                key={mt.id}
                ref={el => { if (el) markerEls.current.set(mt.id, el); else markerEls.current.delete(mt.id) }}
                transform={`translate(${sx},${sy})`}
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setHoveredMtId(mt.id)}
                onMouseLeave={() => setHoveredMtId(null)}
                onClick={e => {
                  e.stopPropagation()
                  onSelectMountain(isSelected ? null : mt.id)
                }}
              >
                <circle r={14} fill="transparent" />
                {isSelected && (
                  <circle r={10} fill="none" stroke="#d97706" strokeWidth={1.5}>
                    <animate attributeName="r" from="6" to="18" dur="1.6s" repeatCount="indefinite" />
                    <animate attributeName="opacity" from="0.8" to="0" dur="1.6s" repeatCount="indefinite" />
                  </circle>
                )}
                <g transform={`scale(${s})`} style={{ transition: 'transform 0.15s ease' }}>
                  <path d="M0,-11 L-6.5,0 L6.5,0 Z" fill={active ? '#b45309' : '#d97706'} stroke="#fff" strokeWidth={1.2} strokeLinejoin="round" />
                  <path d="M0,-11 L-2.4,-7 L-0.6,-7.6 L0.8,-6.6 L2.4,-7 Z" fill="#fff" opacity={0.9} />
                </g>
                {(active || zoomedIn) && (
                  <g transform="translate(0,-17)" pointerEvents="none">
                    <text
                      textAnchor="middle"
                      fontSize={11}
                      fontWeight={600}
                      fill="#78350f"
                      stroke="#fffdf7"
                      strokeWidth={3}
                      paintOrder="stroke"
                    >
                      {mt.nameJP ? `${mt.name}（${mt.nameJP}）` : mt.name}
                    </text>
                  </g>
                )}
              </g>
            )
          })}
        </svg>
      </div>

      {!features && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm animate-pulse">
          地図を読み込み中…
        </div>
      )}

      {/* Selected prefecture chip */}
      {selectedShape && (
        <div
          className="absolute top-3 left-3 px-3 py-1.5 rounded-full text-sm pointer-events-none"
          style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
        >
          <span className="text-gray-900 font-medium">{selectedShape.ja}</span>
          <span className="text-gray-400 ml-1.5 text-xs">{selectedShape.name}</span>
        </div>
      )}

      {/* Hover tooltip */}
      {hoveredShape && hoveredShape.name !== selectedPrefecture && (
        <div
          className="absolute bottom-3 left-3 text-xs px-3 py-1.5 rounded-full pointer-events-none"
          style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(0,0,0,0.08)', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
        >
          <span className="text-gray-800 font-medium">{hoveredShape.ja}</span>
          {visitedPrefectures.has(hoveredShape.name) && <span className="ml-2 text-green-600">● 訪問済み</span>}
        </div>
      )}

      {/* Zoom controls */}
      <div
        className="absolute bottom-3 right-3 flex flex-col overflow-hidden rounded-lg"
        style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(0,0,0,0.1)', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
      >
        <button
          onClick={() => zoomBy(1.8)}
          aria-label="ズームイン"
          className="w-9 h-9 flex items-center justify-center text-gray-700 text-lg hover:bg-gray-100 transition-colors"
        >
          +
        </button>
        <div className="h-px bg-gray-200" />
        <button
          onClick={() => zoomBy(1 / 1.8)}
          aria-label="ズームアウト"
          className="w-9 h-9 flex items-center justify-center text-gray-700 text-lg hover:bg-gray-100 transition-colors"
        >
          −
        </button>
      </div>

      {hint && (
        <div className="absolute inset-x-0 top-1/2 flex justify-center pointer-events-none">
          <div className="px-4 py-2 rounded-full text-xs text-white" style={{ background: 'rgba(31,41,55,0.75)' }}>
            {isMobile ? '県や山をタップすると地図を操作できます' : 'Ctrl（⌘）+ スクロールでズーム・ドラッグで移動'}
          </div>
        </div>
      )}

      {(selectedPrefecture || selectedMountainId || W / view[2] > 1.02 || Math.abs(view[0] - W / 2) > 1 || Math.abs(view[1] - H / 2) > 1) && (
        <button
          onClick={resetAll}
          className="absolute top-3 right-3 text-xs px-3 py-1.5 rounded-full transition-colors hover:bg-white"
          style={{ background: 'rgba(255,255,255,0.9)', border: '1px solid rgba(0,0,0,0.1)', color: '#374151' }}
        >
          ← 全体を表示
        </button>
      )}
    </div>
  )
}
