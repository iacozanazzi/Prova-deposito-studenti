'use client'

import { ArrowRight } from 'lucide-react'
import { useAuth } from '@/lib/hooks/useAuth'

export function CtaSection() {
  const { user } = useAuth()

  return (
    <section className="py-16 md:py-28 px-4 bg-primary">
      <div className="max-w-2xl mx-auto text-center flex flex-col items-center gap-4 md:gap-6">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white tracking-tight text-balance">
          Prenota entro aprile, pensa solo agli esami
        </h2>
        <p className="text-white/70 text-base max-w-md leading-relaxed">
          I posti sono limitati per città. Non aspettare l&apos;ultimo momento.
        </p>
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="inline-flex items-center gap-2 h-11 sm:h-12 px-6 sm:px-8 bg-white text-primary hover:bg-white/90 font-semibold rounded-full text-sm shadow-xl shadow-black/20 transition-colors cursor-pointer"
        >
          {user ? 'Prenota ora' : 'Prenota ora — è gratis'} <ArrowRight className="w-4 h-4" />
        </button>
        <p className="text-white/50 text-xs tracking-wide">Nessun anticipo · Paghi solo a settembre</p>
      </div>
    </section>
  )
}
