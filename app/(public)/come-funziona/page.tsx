import { HowItWorksSection } from '@/components/marketing/HowItWorksSection'
import { CtaSection } from '@/components/marketing/CtaSection'
import { Truck, ShieldCheck, CalendarCheck, Package } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Come funziona — Deposito Studenti',
  description: 'Scopri come funziona il servizio di deposito scatole per studenti fuorisede.',
}

const details = [
  {
    icon: CalendarCheck,
    title: 'Prenota il punto di raccolta',
    body: 'Scegli la residenza o il campus più vicino a te tra quelli disponibili nella tua città. Il manager locale ha già concordato con la portineria: lasci le scatole e noi passiamo a ritirarle.',
  },
  {
    icon: Package,
    title: 'Prepara le scatole',
    body: "Usa scatole di cartone standard della taglia corrispondente a quella prenotata. Scrivi il tuo nome all'esterno. Chiudile bene con nastro adesivo rinforzato — il trasporto è tuo rischio se sono fragili o mal chiuse.",
  },
  {
    icon: Truck,
    title: 'Ritiro e stoccaggio',
    body: "Il manager passa nel giorno concordato, fotografa ogni scatola per documentarne lo stato, e le porta nel magazzino locale. Le conserva fino a settembre in un ambiente sicuro e asciutto.",
  },
  {
    icon: ShieldCheck,
    title: 'Riconsegna a settembre',
    body: 'Quando rientri, accordati col manager per la data di riconsegna. Paghi al momento della consegna: niente carte, niente anticipi. Solo quando hai le tue cose in mano.',
  },
]

export default function ComeFunzionaPage() {
  return (
    <>
      <section className="py-20 px-4 bg-surface">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-black text-foreground mb-4">Come funziona</h1>
          <p className="text-lg text-muted-foreground">
            Deposito Studenti è progettato per essere il servizio più semplice che puoi usare a fine anno accademico.
            Zero burocrazia, zero anticipo, zero stress.
          </p>
        </div>
      </section>

      <HowItWorksSection />

      <section className="py-16 px-4 bg-white">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl font-black text-foreground mb-10 text-center reveal">Nel dettaglio</h2>
          <div className="flex flex-col gap-10">
            {details.map(({ icon: Icon, title, body }, i) => (
              <div key={i} className="flex gap-5 reveal" style={{ animationDelay: `${i * 100}ms` }}>
                <div className="shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-foreground mb-1">{title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaSection />
    </>
  )
}
