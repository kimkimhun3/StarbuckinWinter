import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { buildAdventures, calculateStats } from '@/lib/mountain-resolver'

// Cache for 5 minutes — revalidated whenever the page is rebuilt
export const revalidate = 300

export async function GET() {
  try {
    // Fetch all published posts (then filter by Yama tag in JS for case-insensitive match)
    const allPosts = await prisma.post.findMany({
      where: { published: true },
      select: {
        id: true,
        title: true,
        slug: true,
        content: true,
        excerpt: true,
        coverImage: true,
        tags: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    // Filter to posts with the "Yama" tag (case-insensitive)
    const yamaPosts = allPosts.filter((p: { tags: string[] }) =>
      p.tags.some((t: string) => t.toLowerCase() === 'yama')
    )

    const adventures = buildAdventures(yamaPosts)
    const stats = calculateStats(adventures)

    return NextResponse.json({ adventures, stats })
  } catch (error) {
    console.error('Mountain journey API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
