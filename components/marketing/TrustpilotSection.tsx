import Link from 'next/link'
import { ArrowUpRight, Star } from 'lucide-react'
import {
  TRUSTPILOT_REVIEW_COUNT,
  TRUSTPILOT_REVIEWS,
  TRUSTPILOT_SCORE,
  TRUSTPILOT_URL,
} from '@/lib/utils/trustpilot'
import { TrustpilotSlider } from './TrustpilotSlider'

export function TrustpilotSection() {
  return (
    <section className="bg-surface px-4 py-24">
      <div className="mx-auto flex max-w-5xl flex-col gap-10">
        <div className="reveal text-center">
          <div className="mb-4 flex items-baseline justify-center gap-4">
            <span className="text-5xl font-black tracking-tight text-foreground">
              {TRUSTPILOT_SCORE.toLocaleString('it-IT')}
            </span>
            <div className="flex flex-col items-start gap-1">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-amber-400 text-amber-400"
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-muted-foreground">
                su Trustpilot
              </span>
            </div>
          </div>
        </div>

        {/* Slider — mobile swipe, desktop frecce */}
        <div className="px-0 md:px-14">
          <TrustpilotSlider reviews={TRUSTPILOT_REVIEWS} />
        </div>

        <div className="reveal text-center">
          <Link
            href={TRUSTPILOT_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
          >
            Leggi tutte le recensioni su Trustpilot
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
