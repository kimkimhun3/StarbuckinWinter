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
}

export default function SidePanel({
  adventures,
  selectedPrefecture,
  selectedMountainId,
  onSelectPrefecture,
  onSelectMountain,
  visitedPrefectures,
  topPrefecture,
}: SidePanelProps) {
  // Filter by selected prefecture (or selected mountain)
  const filteredAdventures = useMemo(() => {
    if (selectedMountainId) {
      return adventures.filter(a => a.mountain?.id === selectedMountainId)
    }
    if (selectedPrefecture) {
      return adventures.filter(a =>
        a.post.tags.some(t =>
          t.toLowerCase().replace(/\s*(ken|fu|to|do)\s*/gi, '').trim() ===
          selectedPrefecture.toLowerCase()
        ) ||
        a.prefecture?.toLowerCase() === selectedPrefecture.toLowerCase()
      )
    }
    return adventures
  }, [adventures, selectedPrefecture, selectedMountainId])

  // Get selected mountain details
  const selectedMountain: Mountain | null = useMemo(() => {
    if (!selectedMountainId) return null
    return adventures.find(a => a.mountain?.id === selectedMountainId)?.mountain ?? null
  }, [adventures, selectedMountainId])

  const prefList = Array.from(visitedPrefectures).sort()

  return (
    <div className="flex flex-col h-full" style={{ minHeight: 0 }}>
      {/* Header */}
      <div className="mb-4">
        {selectedMountain ? (
          <>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-amber-400" style={{ boxShadow: '0 0 8px #f4a843' }} />
              <span className="text-amber-400 text-xs uppercase tracking-widest font-medium">Mountain</span>
            </div>
            <h3 className="text-white text-xl font-light">{selectedMountain.name}</h3>
            <p className="text-white/40 text-sm" style={{ fontFamily: "'Noto Serif JP', serif" }}>
              {selectedMountain.nameJP}
            </p>
            <div className="flex flex-wrap gap-2 mt-2 text-xs">
              <span className="bg-white/5 text-white/60 px-2 py-0.5 rounded-full">
                ↑ {selectedMountain.elevation.toLocaleString()}m
              </span>
              {selectedMountain.range && (
                <span className="bg-white/5 text-white/60 px-2 py-0.5 rounded-full">
                  {selectedMountain.range}
                </span>
              )}
              {selectedMountain.prefectures.map(p => (
                <span key={p} className="bg-green-900/40 text-green-400 px-2 py-0.5 rounded-full">
                  {p}
                </span>
              ))}
            </div>
          </>
        ) : selectedPrefecture ? (
          <>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-green-400" style={{ boxShadow: '0 0 8px #4ade80' }} />
              <span className="text-green-400 text-xs uppercase tracking-widest font-medium">Prefecture</span>
            </div>
            <h3 className="text-white text-xl font-light">{selectedPrefecture}</h3>
            <p className="text-white/40 text-sm mt-0.5">
              {filteredAdventures.length} adventure{filteredAdventures.length !== 1 ? 's' : ''} here
            </p>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-green-400 text-xs uppercase tracking-widest font-medium">All Adventures</span>
            </div>
            <p className="text-white/40 text-sm">
              {adventures.length} Yama post{adventures.length !== 1 ? 's' : ''} · Click a prefecture or marker to filter
            </p>
          </>
        )}
      </div>

      {/* Visited prefectures pills */}
      {!selectedPrefecture && !selectedMountainId && visitedPrefectures.size > 0 && (
        <div className="mb-4">
          <p className="text-white/30 text-[10px] uppercase tracking-widest mb-2">Explored prefectures</p>
          <div className="flex flex-wrap gap-1.5">
            {prefList.map(p => (
              <button
                key={p}
                onClick={() => onSelectPrefecture(p)}
                className="text-xs px-2.5 py-1 rounded-full transition-colors"
                style={{
                  background: 'rgba(74,222,128,0.1)',
                  color: 'rgba(74,222,128,0.8)',
                  border: '1px solid rgba(74,222,128,0.2)',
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
          scrollbarColor: 'rgba(255,255,255,0.1) transparent',
        }}
      >
        {filteredAdventures.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-white/20 text-4xl mb-3">⛰</div>
            <p className="text-white/30 text-sm">No Yama posts yet for this area.</p>
            {selectedPrefecture && (
              <button
                onClick={() => onSelectPrefecture(null)}
                className="mt-3 text-green-400 text-xs hover:text-green-300 transition-colors"
              >
                Show all adventures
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
      {(selectedPrefecture || selectedMountainId) && (
        <button
          onClick={() => { onSelectPrefecture(null); onSelectMountain(null) }}
          className="mt-3 text-white/30 hover:text-white/70 text-xs text-left transition-colors"
        >
          ← Show all adventures
        </button>
      )}
    </div>
  )
}
