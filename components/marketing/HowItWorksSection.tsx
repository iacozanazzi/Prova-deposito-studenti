import { ClipboardList, Truck, Home } from 'lucide-react'

const steps = [
  {
    icon: ClipboardList,
    number: '01',
    title: 'Prenota online',
    description:
      'Scegli la tua città, il punto di raccolta più vicino, la data di ritiro e le scatole di cui hai bisogno. Tutto online, in 3 minuti.',
  },
  {
    icon: Truck,
    number: '02',
    title: 'Consegna e dimentica',
    description:
      'Lascia le scatole in portineria nel giorno concordato. Noi passiamo a ritirarle entro 24-48 ore e le custodiamo fino a settembre.',
  },
  {
    icon: Home,
    number: '03',
    title: 'Ritiro a settembre',
    description:
      'Quando rientri, ti riconsegniamo tutto direttamente. Paghi solo alla riconsegna — nessun anticipo, zero stress.',
  },
]

export function HowItWorksSection() {
  return (
    <section className="py-16 md:py-24 px-4 bg-surface" id="come-funziona">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10 md:mb-16 reveal">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-black text-foreground mb-3">
            Semplice come mandare un messaggio
          </h2>
          <p className="text-muted-foreground text-base max-w-lg mx-auto">
            Tre passi e le tue cose sono al sicuro per tutta l&apos;estate.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 md:gap-10">
          {steps.map(({ icon: Icon, number, title, description }, i) => (
            <div
              key={number}
              className="flex flex-col gap-4 md:gap-5 reveal"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="flex items-center gap-4">
                <span className="text-4xl md:text-5xl font-black text-accent leading-none">{number}</span>
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
              </div>
              <h3 className="text-lg font-bold text-foreground leading-snug">{title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
