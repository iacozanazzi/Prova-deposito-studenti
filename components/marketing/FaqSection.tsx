'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const faqs = [
  {
    q: 'Dove trovo le scatole?',
    a: 'Le scatole le procuri tu — puoi usare scatole di cartone standard che trovi al supermercato. Le taglie che offriamo sono indicative: cerca una scatola delle dimensioni giuste per la taglia che hai prenotato.',
  },
  {
    q: 'Quando pago?',
    a: "Paghi solo alla riconsegna, a settembre. Nessun anticipo, nessuna carta di credito richiesta al momento della prenotazione.",
  },
  {
    q: 'Cosa succede se la mia scatola si danneggia?',
    a: "Tutte le scatole sono coperte da assicurazione. In caso di danno documentato, contatta il tuo manager locale e passeremo a gestire la pratica insieme.",
  },
  {
    q: 'Posso cancellare o cambiare data?',
    a: 'Puoi cancellare gratuitamente fino a 7 giorni prima del ritiro. Dopo quella data si applicano le condizioni indicate nel contratto. Per cambiare la data di consegna a settembre puoi farlo dalla tua dashboard fino a un certo limite.',
  },
  {
    q: 'In quali città operate?',
    a: "Operiamo nelle principali città universitarie italiane: Bologna, Padova, Milano, Torino, Firenze e stiamo espandendo. Controlla la disponibilità nella tua città durante la prenotazione.",
  },
  {
    q: "Cosa posso mettere nelle scatole?",
    a: "Tutto ciò che stai normalmente in una stanza universitaria: libri, vestiti, lenzuola, pentole, piccoli elettrodomestici, zaini. Non puoi inserire liquidi, oggetti di valore elevato (gioielli, contanti), sostanze pericolose.",
  },
]

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section className="py-24 px-4 bg-white">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-12 reveal">
          <h2 className="text-3xl font-black text-foreground mb-2">Domande frequenti</h2>
          <p className="text-muted-foreground text-sm">Hai altre domande? Scrivici dalla tua dashboard.</p>
        </div>

        <div className="flex flex-col divide-y divide-border reveal">
          {faqs.map((faq, i) => (
            <div key={i}>
              <button
                className="w-full flex items-center justify-between px-0 py-5 text-left text-sm font-semibold text-foreground/80 hover:text-primary transition-colors group"
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-primary shrink-0 transition-transform duration-200 ${openIndex === i ? 'rotate-180' : ''}`}
                />
              </button>
              {openIndex === i && (
                <div className="pb-5 text-sm text-muted-foreground leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
