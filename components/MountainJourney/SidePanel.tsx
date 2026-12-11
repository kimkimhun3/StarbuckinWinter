'use client'

import { useMemo } from 'react'
import type { MountainAdventure } from '@/lib/mountain-resolver'
import type { Mountain } from '@/lib/mountain-db'
import BlogPreviewCard from './BlogPreviewCard'

interface SidePanelProps {
  adventures: MountainAdventure[]
  selectedPrefecture: string | null
  selectedMountainId: string | null
  onSelectPrefecture: (name: string | null) => void
  onSelectMountain: (id: string | null) => void
  visitedPrefectures: Set<string>
  topPrefecture: string | null
  /** When true, renders as full-width 4-column grid instead of sidebar list */
  fullWidth?: boolean
}

export default function SidePanel({
  adventures,
  selectedPrefecture,
  selectedMountainId,
  onSelectPrefecture,
  onSelectMountain,
  visitedPrefectures,
  topPrefecture,
  fullWidth = false,
}: SidePanelProps) {
  const filteredAdventures = useMemo(() => {
    if (selectedMountainId) {
      return adventures.filter(a => a.mountain?.id === selectedMountainId)
    }
    if (selectedPrefecture) {
      return adventures.filter(a =>
        a.post.tags.some(t =>
          t.toLowerCase().startsWith('pref.') &&
          t.slice(5).trim().toLowerCase() === selectedPrefecture.toLowerCase()
        ) ||
        a.prefecture?.toLowerCase() === selectedPrefecture.toLowerCase()
      )
    }
    return adventures
  }, [adventures, selectedPrefecture, selectedMountainId])

  const selectedMountain: Mountain | null = useMemo(() => {
    if (!selectedMountainId) return null
    return adventures.find(a => a.mountain?.id === selectedMountainId)?.mountain ?? null
  }, [adventures, selectedMountainId])

  const prefList = Array.from(visitedPrefectures).sort()
  const isFiltered = !!(selectedPrefecture || selectedMountainId)

  // ── Full-width "All Adventures" grid (shown below map when nothing selected) ──
  if (fullWidth && !isFiltered) {
    return (
      <div>
        {/* Prefecture pills */}
        {prefList.length > 0 && (
          <div className="mb-6">
            <p className="text-gray-500 text-xs uppercase tracking-widest mb-3 font-medium">訪れた都道府県</p>
            <div className="flex flex-wrap gap-2">
              {prefList.map(p => (
                <button
                  key={p}
                  onClick={() => onSelectPrefecture(p)}
                  className="text-xs px-3 py-1.5 rounded-full transition-colors font-medium"
                  style={{
                    background: 'rgba(34,197,94,0.08)',
                    color: '#16a34a',
                    border: '1px solid rgba(34,197,94,0.25)',
                  }}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {adventures.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-4">⛰️</div>
            <p className="text-gray-400 text-sm">まだ記録がありません</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {adventures.map(adv => (
              <BlogPreviewCard key={adv.post.id} adventure={adv} compact={false} />
            ))}
          </div>
        )}
      </div>
    )
  }

  // ── Sidebar list (filtered or narrow mode) ──
  return (
    <div className="flex flex-col h-full" style={{ minHeight: 0 }}>
      {/* Header */}
      <div className="mb-4">
        {selectedMountain ? (
          <>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-amber-500" />
              <span className="text-amber-600 text-xs uppercase tracking-widest font-medium">山</span>
            </div>
            <h3 className="text-gray-900 text-xl font-light">{selectedMountain.name}</h3>
            <p className="text-gray-500 text-sm" style={{ fontFamily: "'Noto Serif JP', serif" }}>
              {selectedMountain.nameJP}
            </p>
            <div className="flex flex-wrap gap-2 mt-2 text-xs">
              <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                ↑ {selectedMountain.elevation.toLocaleString()}m
              </span>
              {selectedMountain.range && (
                <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                  {selectedMountain.range}
                </span>
              )}
              {selectedMountain.prefectures.map(p => (
                <span key={p} className="bg-green-50 text-green-700 px-2 py-0.5 rounded-full border border-green-200">
                  {p}
                </span>
              ))}
            </div>
          </>
        ) : selectedPrefecture ? (
          <>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-green-600 text-xs uppercase tracking-widest font-medium">都道府県</span>
            </div>
            <h3 className="text-gray-900 text-xl font-light">{selectedPrefecture}</h3>
            <p className="text-gray-500 text-sm mt-0.5">
              {filteredAdventures.length}件の記録
            </p>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-green-600 text-xs uppercase tracking-widest font-medium">すべての記録</span>
            </div>
            <p className="text-gray-500 text-sm">
              {adventures.length}件 · 都道府県またはマーカーを選択してフィルター
            </p>
          </>
        )}
      </div>

      {/* Visited prefectures pills */}
      {!selectedPrefecture && !selectedMountainId && visitedPrefectures.size > 0 && (
        <div className="mb-4">
          <p className="text-gray-400 text-[10px] uppercase tracking-widest mb-2">訪れた都道府県</p>
          <div className="flex flex-wrap gap-1.5">
            {prefList.map(p => (
              <button
                key={p}
                onClick={() => onSelectPrefecture(p)}
                className="text-xs px-2.5 py-1 rounded-full transition-colors"
                style={{
                  background: 'rgba(34,197,94,0.08)',
                  color: '#16a34a',
                  border: '1px solid rgba(34,197,94,0.2)',
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Adventures list */}
      <div
        className="flex-1 overflow-y-auto space-y-3 pr-1"
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(0,0,0,0.1) transparent',
        }}
      >
        {filteredAdventures.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-300 text-4xl mb-3">⛰</div>
            <p className="text-gray-400 text-sm">この地域の記録はまだありません</p>
            {selectedPrefecture && (
              <button
                onClick={() => onSelectPrefecture(null)}
                className="mt-3 text-green-600 text-xs hover:text-green-700 transition-colors"
              >
                すべての記録を表示
              </button>
            )}
          </div>
        ) : (
          filteredAdventures.map(adv => (
            <BlogPreviewCard key={adv.post.id} adventure={adv} compact={filteredAdventures.length > 4} />
          ))
        )}
      </div>

      {/* Back button when filtered */}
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
