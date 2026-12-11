// Mountain location resolver: matches a blog post to a mountain in the static DB.
// Rule-based — no external AI API required.

import { MOUNTAINS, MOUNTAIN_BY_ALT_NAME, type Mountain } from './mountain-db'

export interface MountainMatch {
  mountain: Mountain
  confidence: number  // higher is better
  matchedTerm: string
}

export interface MountainAdventure {
  post: {
    id: string
    title: string
    slug: string
    coverImage: string | null
    excerpt: string | null
    createdAt: string
    tags: string[]
  }
  mountain: Mountain | null
  prefecture: string | null
  confidence: number
}

/** Split "English Title | 日本語タイトル" into parts */
function splitBilingualTitle(title: string): string[] {
  for (const sep of ['|', '/', ' - ']) {
    if (title.includes(sep)) return title.split(sep).map(s => s.trim())
  }
  return [title]
}

/** Normalize text for name matching */
function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[・。、！？「」『』【】〔〕〈〉《》（）()[\]{},.!?;:'"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Extract prefecture from post tags — tags use "Pref.Nagano" format */
export function extractPrefecture(tags: string[]): string | null {
  for (const tag of tags) {
    if (tag.toLowerCase().startsWith('pref.')) {
      return tag.slice(5).trim() // strip "Pref." prefix
    }
  }
  return null
}

/** Extract mountain name from post tags — tags use "Mt.Hakuba" format */
export function extractMountainTag(tags: string[]): string | null {
  for (const tag of tags) {
    if (tag.toLowerCase().startsWith('mt.')) {
      return tag.slice(3).trim() // strip "Mt." prefix
    }
  }
  return null
}

/**
 * Find the best-matching mountain for a post.
 * Priority: title match → excerpt match → content match.
 * Prefecture tag is used to break ties and boost scores.
 */
export function resolvePostMountain(post: {
  title: string
  excerpt: string | null
  content: string
  tags: string[]
}): MountainMatch | null {
  const titleParts = splitBilingualTitle(post.title)
  const titleText = normalize(titleParts.join(' '))
  const excerptText = normalize(post.excerpt || '')
  const contentText = normalize(post.content.slice(0, 1500))

  // All prefecture tags in the post (bare names, lowercase) from "Pref.X" tags
  const prefTags = post.tags
    .filter(t => t.toLowerCase().startsWith('pref.'))
    .map(t => t.slice(5).toLowerCase())

  const candidates: Array<{ mountain: Mountain; score: number; matchedTerm: string }> = []

  for (const mountain of MOUNTAINS) {
    let bestScore = 0
    let bestTerm = ''

    const terms = [
      mountain.nameJP,
      mountain.name.toLowerCase(),
      ...mountain.altNames,
    ]

    for (const term of terms) {
      const lterm = term.toLowerCase()
      let score = 0

      // Title match (highest weight — this is the strongest signal)
      if (titleText.includes(lterm)) {
        // Extra boost if entire title part matches the mountain
        const exactTitle = titleParts.some(p => normalize(p) === lterm)
        score = exactTitle ? 20 : 12
      }
      // Excerpt match
      else if (excerptText && excerptText.includes(lterm)) {
        score = 7
      }
      // Content match (lowest confidence)
      else if (contentText.includes(lterm)) {
        score = 3
      }

      if (score > bestScore) {
        bestScore = score
        bestTerm = term
      }
    }

    if (bestScore > 0) {
      // Boost when prefecture tag matches mountain's known prefectures
      const prefMatch = mountain.prefectures.some(p =>
        prefTags.some(tag =>
          p.toLowerCase().includes(tag) || tag.includes(p.toLowerCase())
        )
      )
      if (prefMatch) bestScore += 5

      candidates.push({ mountain, score: bestScore, matchedTerm: bestTerm })
    }
  }

  if (candidates.length === 0) return null

  candidates.sort((a, b) => b.score - a.score)
  const best = candidates[0]
  return { mountain: best.mountain, confidence: best.score, matchedTerm: best.matchedTerm }
}

/** Build enriched adventure list from a set of Yama-tagged posts */
export function buildAdventures(posts: Array<{
  id: string
  title: string
  slug: string
  coverImage: string | null
  excerpt: string | null
  content: string
  createdAt: Date | string
  tags: string[]
}>): MountainAdventure[] {
  return posts.map(post => {
    const match = resolvePostMountain(post)
    const prefecture = extractPrefecture(post.tags)
    return {
      post: {
        id: post.id,
        title: post.title,
        slug: post.slug,
        coverImage: post.coverImage,
        excerpt: post.excerpt,
        createdAt: typeof post.createdAt === 'string' ? post.createdAt : post.createdAt.toISOString(),
        tags: post.tags,
      },
      mountain: match?.mountain ?? null,
      prefecture,
      confidence: match?.confidence ?? 0,
    }
  })
}

/** Calculate summary statistics */
export function calculateStats(adventures: MountainAdventure[]) {
  // Count unique mountains from "Mt." tags (most reliable source)
  const mountainTagSet = new Set(
    adventures.flatMap(a =>
      a.post.tags
        .filter(t => t.toLowerCase().startsWith('mt.'))
        .map(t => t.toLowerCase())
    )
  )

  // Count unique prefectures from "Pref." tags only
  const prefSet = new Set(
    adventures.flatMap(a =>
      a.post.tags
        .filter(t => t.toLowerCase().startsWith('pref.'))
        .map(t => t.slice(5).trim()) // bare name e.g. "Nagano"
    )
  )

  // Count by prefecture for topPrefecture
  const prefCount: Record<string, number> = {}
  for (const a of adventures) {
    if (a.prefecture) {
      prefCount[a.prefecture] = (prefCount[a.prefecture] || 0) + 1
    }
  }

  const topPrefecture = Object.entries(prefCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null

  return {
    totalMountains: mountainTagSet.size,
    totalPrefectures: prefSet.size,
    totalPosts: adventures.length,
    visitedPrefectures: Array.from(prefSet),
    explorationProgress: Math.round((prefSet.size / 47) * 100),
    topPrefecture,
  }
}
