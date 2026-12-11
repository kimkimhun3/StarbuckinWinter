'use client'

import { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import dynamic from 'next/dynamic'
import type { MountainAdventure } from '@/lib/mountain-resolver'
import StatsBar from './StatsBar'
import SidePanel from './SidePanel'

// Dynamically import the map (uses react-simple-maps which needs browser)
const JapanMap = dynamic(() => import('./JapanMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full aspect-[4/5] flex items-center justify-center">
      <div className="text-white/20 text-sm animate-pulse">Loading map…</div>
    </div>
  ),
})

interface Stats {
  totalMountains: number
  totalPrefectures: number
  totalPosts: number
  visitedPrefectures: string[]
  explorationProgress: number
  topPrefecture: string | null
}

// ── Atmospheric canvas background ──────────────────────────────────
function AtmosphereCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf: number
    let t = 0

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio
      canvas.height = canvas.offsetHeight * window.devicePixelRatio
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio)
    }
    resize()
    window.addEventListener('resize', resize)

    // Particle field
    const W = () => canvas.width / window.devicePixelRatio
    const H = () => canvas.height / window.devicePixelRatio
    const PARTICLE_COUNT = 120
    const particles = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: Math.random() * 1,
      y: Math.random() * 1,
      r: Math.random() * 1.2 + 0.3,
      speed: Math.random() * 0.00006 + 0.00002,
      opacity: Math.random() * 0.5 + 0.1,
    }))

    const draw = () => {
      t += 0.5
      const w = W(), h = H()
      ctx.clearRect(0, 0, w, h)

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, h)
      sky.addColorStop(0, '#060c18')
      sky.addColorStop(0.5, '#0a1420')
      sky.addColorStop(0.8, '#0d1a0c')
      sky.addColorStop(1, '#071008')
      ctx.fillStyle = sky
      ctx.fillRect(0, 0, w, h)

      // Atmospheric glow (aurora-like)
      const glow = ctx.createRadialGradient(w * 0.5, h * 0.4, 0, w * 0.5, h * 0.4, w * 0.6)
      glow.addColorStop(0, 'rgba(30,80,20,0.07)')
      glow.addColorStop(0.4, 'rgba(10,40,80,0.05)')
      glow.addColorStop(1, 'transparent')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, w, h)

      // Faint mountain silhouette
      ctx.fillStyle = 'rgba(10,20,8,0.9)'
      ctx.beginPath()
      ctx.moveTo(0, h)
      let sx = 0
      while (sx <= w) {
        const y = h * 0.78 - Math.sin(sx / w * Math.PI * 3 + 0.5) * h * 0.12 - Math.sin(sx / w * Math.PI * 7) * h * 0.04
        if (sx === 0) ctx.lineTo(sx, y); else ctx.lineTo(sx, y)
        sx += 4
      }
      ctx.lineTo(w, h)
      ctx.closePath()
      ctx.fill()

      // Stars / particles
      for (const p of particles) {
        p.y -= p.speed
        if (p.y < 0) { p.y = 1; p.x = Math.random() }
        const px = p.x * w, py = p.y * h
        // Twinkle
        const twinkle = 0.6 + 0.4 * Math.sin(t * 0.05 + px * 0.1)
        ctx.beginPath()
        ctx.arc(px, py, p.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(220,230,255,${p.opacity * twinkle})`
        ctx.fill()
      }

      // Animated ocean at bottom
      const oceanY = h * 0.82
      const ocean = ctx.createLinearGradient(0, oceanY, 0, h)
      ocean.addColorStop(0, 'rgba(7,19,32,0.0)')
      ocean.addColorStop(0.3, 'rgba(5,15,28,0.8)')
      ocean.addColorStop(1, 'rgba(3,10,20,0.95)')
      ctx.fillStyle = ocean
      ctx.beginPath()
      ctx.moveTo(0, h)
      for (let x = 0; x <= w; x += 3) {
        const wave = Math.sin(x / 60 + t * 0.02) * 3 + Math.sin(x / 30 + t * 0.015) * 1.5
        if (x === 0) ctx.lineTo(x, oceanY + wave)
        else ctx.lineTo(x, oceanY + wave)
      }
      ctx.lineTo(w, h)
      ctx.closePath()
      ctx.fill()

      raf = requestAnimationFrame(draw)
    }

    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ display: 'block', pointerEvents: 'none' }}
    />
  )
}

// ── Main Section ────────────────────────────────────────────────────
export default function MountainJourneySection() {
  const [adventures, setAdventures] = useState<MountainAdventure[]>([])
  const [stats, setStats] = useState<Stats>({
    totalMountains: 0,
    totalPrefectures: 0,
    totalPosts: 0,
    visitedPrefectures: [],
    explorationProgress: 0,
    topPrefecture: null,
  })
  const [selectedPrefecture, setSelectedPrefecture] = useState<string | null>(null)
  const [selectedMountainId, setSelectedMountainId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [inView, setInView] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  // Fetch mountain journey data
  useEffect(() => {
    fetch('/api/mountain-journey')
      .then(r => r.json())
      .then(data => {
        setAdventures(data.adventures || [])
        if (data.stats) setStats(data.stats)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [])

  // Scroll-triggered entrance
  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setInView(true) },
      { threshold: 0.1 }
    )
    if (sectionRef.current) obs.observe(sectionRef.current)
    return () => obs.disconnect()
  }, [])

  const visitedPrefectures = useMemo(
    () => new Set(stats.visitedPrefectures),
    [stats.visitedPrefectures]
  )

  const handleSelectPrefecture = useCallback((name: string | null) => {
    setSelectedPrefecture(name)
    if (name !== null) setSelectedMountainId(null)
  }, [])

  const handleSelectMountain = useCallback((id: string | null) => {
    setSelectedMountainId(id)
  }, [])

  return (
    <section
      ref={sectionRef}
      id="mountain-journey"
      className="relative overflow-hidden"
      style={{ background: '#060d0a', minHeight: '100vh' }}
    >
      {/* Atmospheric canvas background */}
      <AtmosphereCanvas />

      {/* Content */}
      <div
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24"
        style={{
          opacity: inView ? 1 : 0,
          transform: inView ? 'translateY(0)' : 'translateY(32px)',
          transition: 'opacity 0.8s ease, transform 0.8s ease',
        }}
      >
        {/* Section Header */}
        <div className="text-center mb-10 md:mb-14">
          {/* Pre-title ornament */}
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="h-px w-16 md:w-24 bg-gradient-to-r from-transparent to-amber-400/40" />
            <span className="text-amber-400/60 text-xs uppercase tracking-[0.3em] font-medium">
              地図
            </span>
            <div className="h-px w-16 md:w-24 bg-gradient-to-l from-transparent to-amber-400/40" />
          </div>

          <h2
            className="text-4xl md:text-5xl lg:text-6xl font-light text-white mb-3"
            style={{ textShadow: '0 2px 20px rgba(0,0,0,0.5)' }}
          >
            My Mountain Journey
          </h2>

          <p
            className="text-amber-400/60 text-sm md:text-base tracking-widest"
            style={{ fontFamily: "'Noto Serif JP', 'Yu Mincho', serif" }}
          >
            山を巡る旅 — Exploring Japan, one mountain at a time.
          </p>

          {stats.topPrefecture && (
            <p className="text-white/25 text-xs mt-3">
              Most adventures in <span className="text-green-400/70">{stats.topPrefecture}</span>
            </p>
          )}
        </div>

        {/* Stats */}
        <div className="mb-10 md:mb-14">
          {!loading && (
            <StatsBar
              totalMountains={stats.totalMountains}
              totalPrefectures={stats.totalPrefectures}
              totalPosts={stats.totalPosts}
              explorationProgress={stats.explorationProgress}
            />
          )}
          {loading && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[0,1,2,3].map(i => (
                <div key={i} className="h-24 rounded-xl animate-pulse" style={{ background: 'rgba(255,255,255,0.03)' }} />
              ))}
            </div>
          )}
        </div>

        {/* Map + Panel layout */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 xl:gap-8" style={{ minHeight: '600px' }}>
          {/* Japan Map — 3 of 5 columns */}
          <div
            className="xl:col-span-3"
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? 'translateX(0)' : 'translateX(-24px)',
              transition: 'opacity 0.9s ease 0.2s, transform 0.9s ease 0.2s',
            }}
          >
            <div className="rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
              {!loading && (
                <JapanMap
                  adventures={adventures}
                  visitedPrefectures={visitedPrefectures}
                  selectedPrefecture={selectedPrefecture}
                  onSelectPrefecture={handleSelectPrefecture}
                  selectedMountainId={selectedMountainId}
                  onSelectMountain={handleSelectMountain}
                />
              )}
              {loading && (
                <div className="w-full aspect-[4/5] flex items-center justify-center rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
                  <div className="text-center">
                    <div className="inline-block w-8 h-8 border-2 border-green-500/30 border-t-green-500 rounded-full animate-spin mb-3" />
                    <p className="text-white/20 text-xs">Loading mountain data…</p>
                  </div>
                </div>
              )}
            </div>

            {/* Map legend */}
            <div className="flex items-center gap-4 mt-3 px-1">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm" style={{ background: '#1e3d12' }} />
                <span className="text-white/30 text-[10px] uppercase tracking-wider">Visited</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm" style={{ background: '#1a2420' }} />
                <span className="text-white/30 text-[10px] uppercase tracking-wider">Unexplored</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-amber-400" style={{ boxShadow: '0 0 6px #f4a843' }} />
                <span className="text-white/30 text-[10px] uppercase tracking-wider">Mountain</span>
              </div>
            </div>
          </div>

          {/* Side Panel — 2 of 5 columns */}
          <div
            className="xl:col-span-2 flex flex-col"
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? 'translateX(0)' : 'translateX(24px)',
              transition: 'opacity 0.9s ease 0.3s, transform 0.9s ease 0.3s',
              maxHeight: '700px',
            }}
          >
            <div
              className="flex-1 rounded-2xl p-4 md:p-5 overflow-hidden flex flex-col"
              style={{
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              {!loading ? (
                <SidePanel
                  adventures={adventures}
                  selectedPrefecture={selectedPrefecture}
                  selectedMountainId={selectedMountainId}
                  onSelectPrefecture={handleSelectPrefecture}
                  onSelectMountain={handleSelectMountain}
                  visitedPrefectures={visitedPrefectures}
                  topPrefecture={stats.topPrefecture}
                />
              ) : (
                <div className="space-y-3 flex-1">
                  {[0,1,2].map(i => (
                    <div key={i} className="h-32 rounded-xl animate-pulse" style={{ background: 'rgba(255,255,255,0.03)' }} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Empty state — if no Yama posts exist yet */}
        {!loading && adventures.length === 0 && (
          <div className="text-center mt-12 py-12 rounded-2xl" style={{ border: '1px dashed rgba(255,255,255,0.08)' }}>
            <div className="text-6xl mb-4" style={{ filter: 'grayscale(0.5)' }}>⛰️</div>
            <h3 className="text-white/50 text-lg font-light mb-2">No mountain adventures yet</h3>
            <p className="text-white/25 text-sm max-w-md mx-auto">
              Publish a blog post with the <code className="text-amber-400/60 bg-white/5 px-1.5 py-0.5 rounded">Yama</code> tag and a prefecture tag to have it automatically appear on this map.
            </p>
          </div>
        )}

        {/* Bottom decorative line */}
        <div className="mt-16 flex items-center gap-6 opacity-20">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-green-500 to-transparent" />
          <span className="text-white text-xs tracking-widest uppercase">山</span>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-green-500 to-transparent" />
        </div>
      </div>
    </section>
  )
}
