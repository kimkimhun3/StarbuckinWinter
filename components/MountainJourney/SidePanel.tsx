'use client'

import { useMemo } from 'react'
import type { MountainAdventure, JourneyMountain } from '@/lib/mountain-resolver'
import { prefectureJa } from '@/lib/prefectures'
import BlogPreviewCard from './BlogPreviewCard'

interface SidePanelProps {
  adventures: MountainAdventure[]
  selectedPrefecture: string | null
  selectedMountainId: string | null
  onSelectPrefecture: (name: string | null) => void
  onSelectMountain: (id: string | null) => void
  visitedPrefectures: Set<string>
}

export default function SidePanel({
  adventures,
  selectedPrefecture,
  selectedMountainId,
  onSelectPrefecture,
  onSelectMountain,
  visitedPrefectures,
}: SidePanelProps) {
  const filteredAdventures = useMemo(() => {
    if (selectedMountainId) {
      return adventures.filter(a => a.mountains.some(m => m.id === selectedMountainId))
    }
    if (selectedPrefecture) {
      return adventures.filter(a => a.prefectures.includes(selectedPrefecture))
    }
    return adventures
  }, [adventures, selectedPrefecture, selectedMountainId])

  const selectedMountain: JourneyMountain | null = useMemo(() => {
    if (!selectedMountainId) return null
    for (const a of adventures) {
      const m = a.mountains.find(x => x.id === selectedMountainId)
      if (m) return m
    }
    return null
  }, [adventures, selectedMountainId])

  const prefectureMountains = useMemo(() => {
    if (!selectedPrefecture) return []
    const seen = new Map<string, JourneyMountain>()
    for (const a of filteredAdventures) for (const m of a.mountains) seen.set(m.id, m)
    return [...seen.values()]
  }, [filteredAdventures, selectedPrefecture])

  const prefList = Array.from(visitedPrefectures).sort()
  const isFiltered = !!(selectedPrefecture || selectedMountainId)

  return (
    <div className="flex flex-col h-full" style={{ minHeight: 0 }}>
      <div className="mb-4">
        {selectedMountain ? (
          <>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-amber-600 text-xs tracking-widest font-medium">山</span>
            </div>
            <h3 className="text-gray-900 text-xl font-light">{selectedMountain.name}</h3>
            {selectedMountain.nameJP && (
              <p className="text-gray-500 text-sm" style={{ fontFamily: "'Noto Serif JP', serif" }}>
                {selectedMountain.nameJP}
              </p>
            )}
            <div className="flex flex-wrap gap-2 mt-2 text-xs">
              {selectedMountain.elevation && (
                <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                  標高 {selectedMountain.elevation.toLocaleString()}m
                </span>
              )}
              {selectedMountain.prefectures.map(p => (
                <button
                  key={p}
                  onClick={() => { onSelectMountain(null); onSelectPrefecture(p) }}
                  className="bg-green-50 text-green-700 px-2 py-0.5 rounded-full border border-green-200 hover:bg-green-100 transition-colors"
                >
                  {prefectureJa(p)}
                </button>
              ))}
            </div>
          </>
        ) : selectedPrefecture ? (
          <>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-green-600 text-xs tracking-widest font-medium">都道府県</span>
            </div>
            <h3 className="text-gray-900 text-xl font-light">
              {prefectureJa(selectedPrefecture)}
              <span className="text-gray-400 text-sm ml-2">{selectedPrefecture}</span>
            </h3>
            <p className="text-gray-500 text-sm mt-0.5">{filteredAdventures.length}件の記録</p>
            {prefectureMountains.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {prefectureMountains.map(m => (
                  <button
                    key={m.id}
                    onClick={() => onSelectMountain(m.id)}
                    className="text-xs px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors"
                  >
                    ▲ {m.name}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-green-600 text-xs tracking-widest font-medium">すべての記録</span>
            </div>
            <p className="text-gray-500 text-sm">
              {adventures.length}件 · 都道府県または山のマーカーを選択
            </p>
          </>
        )}
      </div>

      {!isFiltered && prefList.length > 0 && (
        <div className="mb-4">
          <p className="text-gray-400 text-[10px] tracking-widest mb-2">訪れた都道府県</p>
          <div className="flex flex-wrap gap-1.5">
            {prefList.map(p => (
              <button
                key={p}
                onClick={() => onSelectPrefecture(p)}
                className="text-xs px-2.5 py-1 rounded-full transition-colors hover:bg-green-100"
                style={{
                  background: 'rgba(34,197,94,0.08)',
                  color: '#16a34a',
                  border: '1px solid rgba(34,197,94,0.2)',
                }}
              >
                {prefectureJa(p)}
              </button>
            ))}
          </div>
        </div>
      )}

      <div
        className="flex-1 overflow-y-auto pr-1"
        style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(0,0,0,0.1) transparent' }}
      >
        {filteredAdventures.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-300 text-4xl mb-3">⛰</div>
            <p className="text-gray-400 text-sm">この地域の記録はまだありません</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredAdventures.map(adv => (
              <BlogPreviewCard key={adv.post.id} adventure={adv} compact />
            ))}
          </div>
        )}
      </div>

      {isFiltered && (
        <button
          onClick={() => { onSelectPrefecture(null); onSelectMountain(null) }}
          className="mt-3 text-gray-400 hover:text-gray-700 text-xs text-left transition-colors"
        >
          ← すべての記録を表示
        </button>
      )}
    </div>
  )
}
