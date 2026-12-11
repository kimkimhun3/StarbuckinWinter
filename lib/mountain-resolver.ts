// Builds the mountain journey purely from post tags:
//   "Mt.Myogi"  → mountain   (coordinates looked up in the static DB)
//   "Pref.Gunma" → prefecture
// Mountains missing from the DB are still returned (lat/lng null) and the
// map places them at their prefecture's centre.

import { MOUNTAINS, type Mountain } from './mountain-db'
import { resolvePrefecture } from './prefectures'

export interface JourneyMountain {
  id: string
  name: string
  nameJP: string | null
  elevation: number | null
  range: string | null
  prefectures: string[]
  lat: number | null
  lng: number | null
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
  mountains: JourneyMountain[]
  prefectures: string[]
}

// "Mt. Myogi-san" → "myogi", "Yarigatake" → "yari", "Asamayama" → "asama"
function mountainKey(raw: string): string {
  const base = raw
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/^(mt\.?|mount)\s*/, '')
    .replace(/[\s\-_.'’]/g, '')
    .replace(/ou/g, 'o')
  const stripped = base.replace(/(gatake|gadake|dake|take|yama|san|zan)$/, '')
  return stripped || base
}

const MOUNTAIN_INDEX = new Map<string, Mountain[]>()
for (const m of MOUNTAINS) {
  const keys = new Set([m.id, m.name, ...m.altNames].map(mountainKey))
  for (const k of keys) {
    const list = MOUNTAIN_INDEX.get(k) ?? []
    list.push(m)
    MOUNTAIN_INDEX.set(k, list)
  }
}

function isMountainTag(tag: string): boolean {
  return /^(mt\.|mount\s)/i.test(tag.trim())
}

function isPrefectureTag(tag: string): boolean {
  return /^pref\./i.test(tag.trim())
}

function displayName(tag: string): string {
  return tag.trim().replace(/^(mt\.|mount\s)\s*/i, 'Mt. ')
}

export function extractPrefectures(tags: string[]): string[] {
  const out: string[] = []
  for (const t of tags) {
    if (!isPrefectureTag(t)) continue
    const p = resolvePrefecture(t)
    const name = p?.en ?? t.trim().slice(5).trim()
    if (name && !out.includes(name)) out.push(name)
  }
  return out
}

function resolveMountainTag(tag: string, postPrefs: string[]): JourneyMountain {
  const key = mountainKey(tag)
  const candidates = MOUNTAIN_INDEX.get(key) ?? []
  // Only trust a DB hit that agrees with the post's prefecture tags.
  const match = postPrefs.length
    ? candidates.find(m => m.prefectures.some(p => postPrefs.includes(p)))
    : candidates[0]

  return {
    id: match?.id ?? `tag-${key}`,
    name: displayName(tag),
    nameJP: match?.nameJP ?? null,
    elevation: match?.elevation ?? null,
    range: match?.range ?? null,
    prefectures: postPrefs.length ? postPrefs : match?.prefectures ?? [],
    lat: match?.lat ?? null,
    lng: match?.lng ?? null,
  }
}

export function buildAdventures(posts: Array<{
  id: string
  title: string
  slug: string
  coverImage: string | null
  excerpt: string | null
  createdAt: Date | string
  tags: string[]
}>): MountainAdventure[] {
  return posts.map(post => {
    const prefectures = extractPrefectures(post.tags)
    const mountains: JourneyMountain[] = []
    for (const tag of post.tags) {
      if (!isMountainTag(tag)) continue
      const m = resolveMountainTag(tag, prefectures)
      if (!mountains.some(x => x.id === m.id)) mountains.push(m)
    }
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
      mountains,
      prefectures,
    }
  })
}

export function calculateStats(adventures: MountainAdventure[]) {
  const mountainIds = new Set(adventures.flatMap(a => a.mountains.map(m => m.id)))
  const prefCount = new Map<string, number>()
  for (const a of adventures) {
    for (const p of a.prefectures) prefCount.set(p, (prefCount.get(p) ?? 0) + 1)
  }
  const topPrefecture = [...prefCount.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null

  return {
    totalMountains: mountainIds.size,
    totalPrefectures: prefCount.size,
    totalPosts: adventures.length,
    visitedPrefectures: [...prefCount.keys()],
    explorationProgress: Math.round((prefCount.size / 47) * 100),
    topPrefecture,
  }
}
