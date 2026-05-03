import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Chi siamo — Deposito Studenti',
  description: 'Scopri chi c\'è dietro Deposito Studenti: Niccolò e Iacopo, due studenti universitari che hanno trasformato un problema reale in un servizio.',
}

export default function ChiSiamoPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-16 flex flex-col gap-12">
      <div className="flex flex-col gap-4 reveal">
        <h1 className="text-4xl md:text-5xl font-black text-foreground">Chi siamo</h1>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Deposito Studenti nasce da un problema reale vissuto da noi in prima persona.
          Due studenti fuorisede, un&apos;idea semplice, un servizio concreto.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Niccolò */}
        <div className="reveal flex flex-col gap-4 rounded-3xl border border-border bg-white p-8 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-foreground">Niccolò Venier</h2>
            <p className="text-sm font-semibold text-accent mt-1">Co-founder</p>
          </div>
          <div className="flex flex-col gap-1 text-sm text-muted-foreground">
            <p>Master in Management CEMS · Bocconi</p>
            <p>Intern KPMG & Digital Marketing</p>
          </div>
          <p className="text-sm text-foreground/70 leading-relaxed">
            L&apos;anno scorso dovevo liberare la mia stanza per l&apos;estate e mi sono messo a cercare un deposito per le mie cose.
            Non ho trovato alternative a questo prezzo. Lì è nata l&apos;idea di depositostudenti.com.
          </p>
          <Link
            href="https://www.linkedin.com/in/niccolo-venier/?locale=it"
            target="_blank"
            rel="noreferrer"
            className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors mt-auto"
          >
            LinkedIn →
          </Link>
        </div>

        {/* Iacopo */}
        <div className="reveal flex flex-col gap-4 rounded-3xl border border-border bg-white p-8 shadow-sm">
          <div>
            <h2 className="text-xl font-bold text-foreground">Iacopo Zanazzi</h2>
            <p className="text-sm font-semibold text-accent mt-1">Co-founder</p>
          </div>
          <div className="flex flex-col gap-1 text-sm text-muted-foreground">
            <p>Marketing Management · Ca&apos;Foscari</p>
            <p>Marketeer Team Leader · Red Bull</p>
          </div>
          <p className="text-sm text-foreground/70 leading-relaxed">
            Abbiamo pensato di creare questo servizio per dare la possibilità a studenti come me e te di avere un deposito
            ad un prezzo accessibile e lo abbiamo reso il più comodo possibile.
          </p>
          <Link
            href="https://www.linkedin.com/in/iacopo-zanazzi-7730821a6/"
            target="_blank"
            rel="noreferrer"
            className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors mt-auto"
          >
            LinkedIn →
          </Link>
        </div>
      </div>
    </div>
  )
}
