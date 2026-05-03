import type { Metadata } from 'next'
import { HeroSection } from '@/components/marketing/HeroSection'

export const metadata: Metadata = {
  title: 'Deposito Studenti — Deposita le scatole, ritira a settembre',
  description: 'Servizio di deposito estivo per studenti universitari fuorisede. Lasci le scatole in portineria a giugno, le ritrovi a casa a settembre. Paghi alla riconsegna.',
}
import { HowItWorksSection } from '@/components/marketing/HowItWorksSection'
import { PricingCards } from '@/components/marketing/PricingCards'
import { TrustpilotSection } from '@/components/marketing/TrustpilotSection'
import { FaqSection } from '@/components/marketing/FaqSection'
import { CtaSection } from '@/components/marketing/CtaSection'

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HowItWorksSection />
      <PricingCards />
      <TrustpilotSection />
      <FaqSection />
      <CtaSection />
    </>
  )
}
