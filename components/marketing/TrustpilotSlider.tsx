'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { ChevronLeft, ChevronRight, Star } from 'lucide-react'

type Review = {
  author: string
  rating: number
  title: string
  date: string
  summary: string
}

const INTERVAL = 5000

export function TrustpilotSlider({ reviews }: { reviews: readonly Review[] }) {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const goTo = useCallback((idx: number) => {
    setCurrent((idx + reviews.length) % reviews.length)
    setPaused(true)
  }, [reviews.length])

  // Auto-advance — resets after manual interaction
  useEffect(() => {
    if (paused) {
      timerRef.current = setTimeout(() => setPaused(false), INTERVAL * 1.5)
      return () => { if (timerRef.current) clearTimeout(timerRef.current) }
    }
    timerRef.current = setTimeout(() => {
      setCurrent(c => (c + 1) % reviews.length)
    }, INTERVAL)
    return () => { if (timerRef.current) clearTimeout(timerRef.current) }
  }, [current, paused, reviews.length])

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return
    const dx = e.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(dx) < 30) return
    goTo(dx < 0 ? current + 1 : current - 1)
  }

  const review = reviews[current]

  return (
    <div
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Arrow: prev */}
      <button
        aria-label="Recensione precedente"
        onClick={() => goTo(current - 1)}
        className="hidden md:flex absolute -left-14 top-1/2 -translate-y-1/2 z-10 w-10 h-10 items-center justify-center rounded-full border border-border bg-white shadow-sm hover:bg-surface hover:border-primary/30 transition-colors"
      >
        <ChevronLeft className="w-5 h-5 text-foreground/60" />
      </button>

      {/* Card */}
      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          key={current}
          className="animate-fade-in border border-border bg-white rounded-3xl p-5 md:p-8 flex flex-col gap-4 md:gap-5 shadow-sm mx-auto max-w-2xl h-[260px] md:h-[300px]"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex gap-0.5">
              {[...Array(review.rating)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Trustpilot
            </span>
          </div>

          <div className="flex flex-col gap-2 md:gap-3 flex-1 min-h-0 overflow-hidden">
            <h3 className="text-base md:text-lg font-bold text-foreground shrink-0">{review.title}</h3>
            <p className="text-sm md:text-base leading-6 md:leading-7 text-foreground/75 line-clamp-3 md:line-clamp-4">{review.summary}</p>
          </div>

          <div className="shrink-0 border-t border-border pt-3 md:pt-4 text-sm flex items-center justify-between">
            <div>
              <p className="font-semibold text-foreground">{review.author}</p>
              <p className="text-muted-foreground">{review.date}</p>
            </div>
            <span className="text-xs text-muted-foreground">
              {current + 1} / {reviews.length}
            </span>
          </div>
        </div>
      </div>

      {/* Arrow: next */}
      <button
        aria-label="Recensione successiva"
        onClick={() => goTo(current + 1)}
        className="hidden md:flex absolute -right-14 top-1/2 -translate-y-1/2 z-10 w-10 h-10 items-center justify-center rounded-full border border-border bg-white shadow-sm hover:bg-surface hover:border-primary/30 transition-colors"
      >
        <ChevronRight className="w-5 h-5 text-foreground/60" />
      </button>

      {/* Dots */}
      <div className="flex justify-center gap-2 mt-4">
        {reviews.map((_, i) => (
          <button
            key={i}
            aria-label={`Recensione ${i + 1}`}
            onClick={() => goTo(i)}
            className={[
              'h-2 rounded-full transition-all duration-300',
              i === current
                ? 'w-5 bg-primary'
                : 'w-2 bg-border hover:bg-muted-foreground',
            ].join(' ')}
          />
        ))}
      </div>
    </div>
  )
}
