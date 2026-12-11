'use client'

import { useEffect, useRef, useState } from 'react'

interface StatItem {
  value: number
  label: string
  suffix?: string
  icon: React.ReactNode
}

function AnimatedCounter({ target, duration = 1800 }: { target: number; duration?: number }) {
  const [value, setValue] = useState(0)
  const startRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    if (target === 0) return
    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts
      const elapsed = ts - startRef.current
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out cubic
      const ease = 1 - Math.pow(1 - progress, 3)
      setValue(Math.round(ease * target))
      if (progress < 1) rafRef.current = requestAnimationFrame(animate)
    }
    rafRef.current = requestAnimationFrame(animate)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [target, duration])

  return <span>{value}</span>
}

export default function StatsBar({
  totalMountains,
  totalPrefectures,
  totalPosts,
  explorationProgress,
}: {
  totalMountains: number
  totalPrefectures: number
  totalPosts: number
  explorationProgress: number
}) {
  const [inView, setInView] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setInView(true) },
      { threshold: 0.3 }
    )
    if (ref.current) obs.observe(ref.current)
    return () => obs.disconnect()
  }, [])

  const stats: StatItem[] = [
    {
      value: totalMountains,
      label: 'Mountains Climbed',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M3 18L8 8l4 4 4-6 5 12" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      value: totalPrefectures,
      label: 'Prefectures Visited',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z" />
          <circle cx="12" cy="9" r="2.5" />
        </svg>
      ),
    },
    {
      value: totalPosts,
      label: 'Adventure Posts',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      value: explorationProgress,
      label: 'Japan Explored',
      suffix: '%',
      icon: (
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" strokeLinecap="round" />
        </svg>
      ),
    },
  ]

  return (
    <div ref={ref} className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
      {stats.map((stat, i) => (
        <div
          key={i}
          className="flex flex-col items-center text-center p-4 md:p-5 rounded-xl"
          style={{
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.08)',
            opacity: inView ? 1 : 0,
            transform: inView ? 'translateY(0)' : 'translateY(16px)',
            transition: `opacity 0.5s ease ${i * 0.1}s, transform 0.5s ease ${i * 0.1}s`,
          }}
        >
          <div className="text-amber-400/80 mb-2">{stat.icon}</div>
          <div className="text-3xl md:text-4xl font-light text-white tabular-nums">
            {inView ? <AnimatedCounter target={stat.value} /> : '0'}
            {stat.suffix && <span className="text-xl">{stat.suffix}</span>}
          </div>
          <div className="text-xs text-white/40 mt-1 uppercase tracking-widest">{stat.label}</div>
        </div>
      ))}
    </div>
  )
}
