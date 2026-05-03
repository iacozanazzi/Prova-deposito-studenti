'use client'

import { Check } from 'lucide-react'
import { BOX_SIZES } from '@/lib/utils/constants'
import { formatPrice } from '@/lib/utils/pricing'

export function PricingCards() {
  return (
    <section className="py-16 md:py-24 px-4 bg-white" id="prezzi">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10 md:mb-14 reveal">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-foreground mb-3">
            Prezzi chiari, nessuna sorpresa
          </h2>
          <p className="text-muted-foreground text-base">
            Scegli la taglia giusta, paga solo alla riconsegna.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4 md:gap-5 items-start">
          {(Object.entries(BOX_SIZES) as [keyof typeof BOX_SIZES, (typeof BOX_SIZES)[keyof typeof BOX_SIZES]][]).map(
            ([key, box], i) =>
              box.popular ? (
                <div
                  key={key}
                  className="relative rounded-2xl border-2 border-primary bg-white p-5 md:p-7 flex flex-col gap-5 md:gap-6 shadow-xl shadow-primary/10 reveal hover:-translate-y-1 transition-transform duration-300"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <span className="absolute top-5 right-5 text-xs font-bold bg-accent text-white px-2.5 py-1 rounded-full">
                    Più scelto ★
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{box.label}</p>
                    <p className="text-3xl md:text-4xl font-black text-primary tracking-tight mt-3">{formatPrice(box.price)}</p>
                    <p className="text-xs text-muted-foreground mt-1">a stagione · paghi alla riconsegna</p>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground bg-surface rounded-lg px-3 py-2 w-fit">{box.dimensions}</p>
                  <ul className="flex flex-col gap-2.5 text-sm text-foreground/80">
                    {[box.description, 'Ritiro e riconsegna inclusi', 'Assicurazione inclusa', 'Nessun anticipo'].map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="inline-flex items-center justify-center w-full mt-auto h-9 px-4 text-sm font-semibold rounded-full bg-primary text-white hover:bg-primary/90 transition-colors cursor-pointer"
                  >
                    Prenota questa taglia
                  </button>
                </div>
              ) : (
                <div
                  key={key}
                  className="rounded-2xl border border-border p-5 md:p-7 flex flex-col gap-5 md:gap-6 hover:border-primary/40 hover:shadow-lg transition-all duration-300 reveal hover:-translate-y-1"
                  style={{ animationDelay: `${i * 100}ms` }}
                >
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">{box.label}</p>
                    <p className="text-3xl md:text-4xl font-black text-foreground tracking-tight mt-3">{formatPrice(box.price)}</p>
                    <p className="text-xs text-muted-foreground mt-1">a stagione · paghi alla riconsegna</p>
                  </div>
                  <p className="text-xs font-mono text-muted-foreground bg-surface rounded-lg px-3 py-2 w-fit">{box.dimensions}</p>
                  <ul className="flex flex-col gap-2.5 text-sm text-foreground/70">
                    {[box.description, 'Ritiro e riconsegna inclusi', 'Assicurazione inclusa', 'Nessun anticipo'].map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="inline-flex items-center justify-center w-full mt-auto h-9 px-4 text-sm font-semibold rounded-full border-2 border-primary text-primary hover:bg-surface transition-colors cursor-pointer"
                  >
                    Prenota questa taglia
                  </button>
                </div>
              )
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-8 tracking-wide">
          Puoi prenotare più scatole di taglie diverse nello stesso ordine.
        </p>
      </div>
    </section>
  )
}
