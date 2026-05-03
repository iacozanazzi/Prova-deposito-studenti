import { PricingCards } from '@/components/marketing/PricingCards'
import { CtaSection } from '@/components/marketing/CtaSection'
import { FaqSection } from '@/components/marketing/FaqSection'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Prezzi — Deposito Studenti',
  description: 'Scopri i prezzi del servizio di deposito scatole: Small €24, Medium €39, Large €54. Paghi solo alla riconsegna.',
}

export default function PrezziPage() {
  return (
    <>
      <section className="py-16 px-4 bg-surface">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">Prezzi</h1>
          <p className="text-lg text-foreground/60">
            Nessun anticipo, nessuna sorpresa. Scegli la taglia, prenota, paga a settembre quando hai le tue cose in mano.
          </p>
        </div>
      </section>
      <PricingCards />
      <FaqSection />
      <CtaSection />
    </>
  )
}
