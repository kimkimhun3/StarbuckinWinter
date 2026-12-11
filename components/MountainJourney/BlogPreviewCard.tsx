'use client'

import Link from 'next/link'
import type { MountainAdventure } from '@/lib/mountain-resolver'
import { prefectureJa } from '@/lib/prefectures'

interface BlogPreviewCardProps {
  adventure: MountainAdventure
  compact?: boolean
}

function parseBilingualTitle(title: string): { english: string; japanese: string } {
  for (const sep of ['|', '/', ' - ']) {
    if (title.includes(sep)) {
      const parts = title.split(sep).map(s => s.trim())
      return { english: parts[0], japanese: parts[1] || '' }
    }
  }
  return { english: title, japanese: '' }
}

export default function BlogPreviewCard({ adventure, compact = false }: BlogPreviewCardProps) {
  const { post, mountains, prefectures } = adventure
  const mountain = mountains[0] ?? null
  const prefecture = prefectures[0] ? prefectureJa(prefectures[0]) : null
  const { english, japanese } = parseBilingualTitle(post.title)
  const coverImage = post.coverImage || 'https://images.unsplash.com/photo-1528164344705-47542687000d?w=800'

  const date = new Date(post.createdAt).toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group block rounded-xl overflow-hidden transition-all duration-300 hover:-translate-y-0.5"
      style={{
        background: 'rgba(255,255,255,0.8)',
        border: '1px solid rgba(0,0,0,0.07)',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
      }}
    >
      {/* Cover image */}
      <div className={`relative overflow-hidden ${compact ? 'h-28' : 'h-40'}`}>
        <img
          src={coverImage}
          alt={english}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Mountain badge */}
        {mountain?.elevation && (
          <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/50 backdrop-blur-sm text-amber-400 text-[10px] font-medium px-2 py-0.5 rounded-full">
            <svg viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M3 18L8 8l4 4 4-6 5 12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {mountain.elevation}m
          </div>
        )}

        {/* Prefecture badge */}
        {prefecture && (
          <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-sm text-green-400 text-[10px] px-2 py-0.5 rounded-full">
            {prefecture}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-3 md:p-4">
        {mountains.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-1.5">
            {mountains.map((m, i) => (
              <span key={m.id} className="flex items-center gap-2">
                {i > 0 && <span className="text-gray-300 text-xs">/</span>}
                <span className="text-amber-700 font-semibold text-sm">{m.name}</span>
                {m.nameJP && <span className="text-gray-400 text-xs">{m.nameJP}</span>}
              </span>
            ))}
          </div>
        )}

        <h3 className="text-gray-800 text-sm font-medium leading-snug line-clamp-2 group-hover:text-amber-700 transition-colors">
          {english}
        </h3>

        {japanese && !compact && (
          <p
            className="text-gray-400 text-xs mt-0.5 line-clamp-1"
            style={{ fontFamily: "'Noto Serif JP', serif" }}
          >
            {japanese}
          </p>
        )}

        {post.excerpt && !compact && (
          <p className="text-gray-500 text-xs mt-2 line-clamp-2 leading-relaxed">
            {post.excerpt}
          </p>
        )}

        <div className="flex items-center justify-between mt-3">
          <time className="text-gray-400 text-[10px]">{date}</time>
          <span className="text-amber-600 text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
            記事を読む →
          </span>
        </div>
      </div>
    </Link>
  )
}
