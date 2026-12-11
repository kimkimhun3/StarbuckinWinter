'use client'

import { useEffect, useRef, useState, useMemo, useCallback } from 'react'
import dynamic from 'next/dynamic'
import type { MountainAdventure } from '@/lib/mountain-resolver'
import StatsBar from './StatsBar'
import SidePanel from './SidePanel'

const JapanMap = dynamic(() => import('./JapanMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full aspect-[4/5] flex items-center justify-center">
      <div className="text-gray-400 text-sm animate-pulse">地図を読み込み中…</div>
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

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setInView(true) },
      { threshold: 0.05 }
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

  const isFiltered = !!(selectedPrefecture || selectedMountainId)

  return (
    <section
      ref={sectionRef}
      id="mountain-journey"
      className="relative overflow-hidden bg-[#F5F1E8]"
    >
      {/* Top divider */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-300/40 to-transparent" />

      <div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24"
        style={{
          opacity: inView ? 1 : 0,
          transform: inView ? 'translateY(0)' : 'translateY(28px)',
          transition: 'opacity 0.8s ease, transform 0.8s ease',
        }}
      >
        {/* Section Header */}
        <div className="text-center mb-10 md:mb-14">
          <div className="flex items-center justify-center gap-4 mb-5">
            <div className="h-px w-16 md:w-24 bg-gradient-to-r from-transparent to-amber-400/50" />
            <span className="text-amber-600 text-xs uppercase tracking-[0.3em] font-medium">
              やまのたび
            </span>
            <div className="h-px w-16 md:w-24 bg-gradient-to-l from-transparent to-amber-400/50" />
          </div>

          <h2
            className="text-4xl md:text-5xl lg:text-6xl font-light text-gray-900 mb-3"
            style={{ fontFamily: "'Noto Serif JP', 'Yu Mincho', serif" }}
          >
            山を巡る旅
          </h2>

          <p className="text-gray-500 text-sm md:text-base tracking-wide">
            Exploring Japan, one mountain at a time.
          </p>

          {stats.topPrefecture && (
            <p className="text-gray-400 text-xs mt-3">
              最多の冒険: <span className="text-green-600 font-medium">{stats.topPrefecture}</span>
            </p>
          )}
        </div>

        {/* Stats */}
        <div className="mb-10 md:mb-14">
          {!loading ? (
            <StatsBar
              totalMountains={stats.totalMountains}
              totalPrefectures={stats.totalPrefectures}
              totalPosts={stats.totalPosts}
              explorationProgress={stats.explorationProgress}
            />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[0,1,2,3].map(i => (
                <div key={i} className="h-24 rounded-xl animate-pulse bg-white/60" />
              ))}
            </div>
          )}
        </div>

        {/* Map + Filtered Side Panel */}
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 xl:gap-8" style={{ minHeight: '560px' }}>
          {/* Japan Map — 3 of 5 columns */}
          <div
            className="xl:col-span-3"
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? 'translateX(0)' : 'translateX(-20px)',
              transition: 'opacity 0.9s ease 0.2s, transform 0.9s ease 0.2s',
            }}
          >
            <div
              className="rounded-2xl overflow-hidden"
              style={{ border: '1px solid rgba(0,0,0,0.07)', background: 'rgba(255,255,255,0.5)' }}
            >
              {!loading ? (
                <JapanMap
                  adventures={adventures}
                  visitedPrefectures={visitedPrefectures}
                  selectedPrefecture={selectedPrefecture}
                  onSelectPrefecture={handleSelectPrefecture}
                  selectedMountainId={selectedMountainId}
                  onSelectMountain={handleSelectMountain}
                />
              ) : (
                <div className="w-full aspect-[4/5] flex items-center justify-center rounded-2xl bg-white/40">
                  <div className="text-center">
                    <div className="inline-block w-8 h-8 border-2 border-amber-400/30 border-t-amber-500 rounded-full animate-spin mb-3" />
                    <p className="text-gray-400 text-xs">地図データを読み込み中…</p>
                  </div>
                </div>
              )}
            </div>

            {/* Map legend */}
            <div className="flex items-center gap-5 mt-3 px-1">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm bg-green-700/70" />
                <span className="text-gray-400 text-[10px] tracking-wider">訪問済み</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-sm" style={{ background: '#1a2420' }} />
                <span className="text-gray-400 text-[10px] tracking-wider">未訪問</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-amber-500" style={{ boxShadow: '0 0 5px rgba(245,158,11,0.5)' }} />
                <span className="text-gray-400 text-[10px] tracking-wider">山</span>
              </div>
            </div>
          </div>

          {/* Side Panel — 2 of 5 columns (shown when filtered or in narrow mode) */}
          <div
            className="xl:col-span-2 flex flex-col"
            style={{
              opacity: inView ? 1 : 0,
              transform: inView ? 'translateX(0)' : 'translateX(20px)',
              transition: 'opacity 0.9s ease 0.3s, transform 0.9s ease 0.3s',
              maxHeight: '680px',
            }}
          >
            <div
              className="flex-1 rounded-2xl p-4 md:p-5 overflow-hidden flex flex-col"
              style={{
                background: 'rgba(255,255,255,0.65)',
                border: '1px solid rgba(0,0,0,0.07)',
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
                    <div key={i} className="h-32 rounded-xl animate-pulse bg-white/60" />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-width All Adventures grid (always shown below the map) */}
        {!loading && (
          <div
            className="mt-10 md:mt-14"
            style={{
              opacity: inView ? 1 : 0,
              transition: 'opacity 0.9s ease 0.5s',
            }}
          >
            {/* Section sub-header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-gray-900 text-xl font-light" style={{ fontFamily: "'Noto Serif JP', serif" }}>
                  {isFiltered
                    ? (selectedPrefecture ? `${selectedPrefecture}の記録` : '山の記録')
                    : 'すべての記録'}
                </h3>
                <p className="text-gray-400 text-sm mt-0.5">
                  {isFiltered
                    ? adventures.filter(a =>
                        selectedMountainId
                          ? a.mountain?.id === selectedMountainId
                          : a.post.tags.some(t =>
                              t.toLowerCase().startsWith('pref.') &&
                              t.slice(5).trim().toLowerCase() === selectedPrefecture?.toLowerCase()
                            )
                      ).length
                    : adventures.length}件の投稿
                </p>
              </div>
              {isFiltered && (
                <button
                  onClick={() => { handleSelectPrefecture(null); handleSelectMountain(null) }}
                  className="text-gray-400 hover:text-gray-700 text-sm transition-colors"
                >
                  ← すべて表示
                </button>
              )}
            </div>

            <SidePanel
              adventures={adventures}
              selectedPrefecture={selectedPrefecture}
              selectedMountainId={selectedMountainId}
              onSelectPrefecture={handleSelectPrefecture}
              onSelectMountain={handleSelectMountain}
              visitedPrefectures={visitedPrefectures}
              topPrefecture={stats.topPrefecture}
              fullWidth={true}
            />
          </div>
        )}

        {/* Empty state */}
        {!loading && adventures.length === 0 && (
          <div className="text-center mt-12 py-12 rounded-2xl border border-dashed border-gray-200">
            <div className="text-6xl mb-4">⛰️</div>
            <h3 className="text-gray-500 text-lg font-light mb-2">まだ記録がありません</h3>
            <p className="text-gray-400 text-sm max-w-md mx-auto">
              <code className="text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">Yama</code> タグと <code className="text-green-600 bg-green-50 px-1.5 py-0.5 rounded">Pref.X</code> タグをつけて投稿すると自動的に地図に表示されます。
            </p>
          </div>
        )}

        {/* Bottom decorative line */}
        <div className="mt-16 flex items-center gap-6 opacity-30">
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
          <span className="text-amber-600 text-xs tracking-widest">山</span>
          <div className="flex-1 h-px bg-gradient-to-r from-transparent via-amber-400 to-transparent" />
        </div>
      </div>

      {/* Bottom divider */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-amber-300/40 to-transparent" />
    </section>
  )
}
