import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Termini di servizio — Deposito Studenti',
  description: 'Termini e condizioni del servizio Deposito Studenti.',
}

export default function TerminiPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Termini di servizio</h1>
        <p className="text-sm text-gray-400 mt-2">Ultima modifica: aprile 2026</p>
      </div>

      <Section title="1. Il servizio">
        <p>Deposito Studenti è un servizio di deposito temporaneo di scatole per studenti universitari fuorisede. Lo studente prenota online, lascia le scatole presso il punto di raccolta concordato, e le riceve a domicilio a settembre.</p>
      </Section>

      <Section title="2. Prenotazione">
        <p>La prenotazione è confermata al completamento del flusso online. Lo studente riceve conferma via email. Il posto è garantito fino alla data di ritiro indicata.</p>
      </Section>

      <Section title="3. Pagamento">
        <p>Il pagamento avviene al momento della riconsegna. I prezzi sono indicati in fase di prenotazione e non cambiano dopo la conferma.</p>
      </Section>

      <Section title="4. Contenuto delle scatole">
        <p>È vietato depositare: oggetti di valore (denaro, gioielli, documenti), materiali pericolosi, sostanze illegali, alimenti deperibili. Deposito Studenti non è responsabile per danni a contenuti fragili o mal imballati.</p>
      </Section>

      <Section title="5. Imballaggio">
        <p>Le scatole devono essere chiuse con nastro adesivo rinforzato e riportare nome e cognome all'esterno. Scatole danneggiate o non conformi possono essere rifiutate al ritiro.</p>
      </Section>

      <Section title="6. Cancellazione">
        <p>Lo studente può annullare la prenotazione finché lo stato è "Prenotato". Dopo il ritiro delle scatole non è possibile annullare. Non sono previsti rimborsi su prenotazioni già eseguite.</p>
      </Section>

      <Section title="7. Responsabilità">
        <p>Deposito Studenti si impegna a conservare le scatole con cura. Non siamo responsabili per danni derivanti da forza maggiore, imballaggio inadeguato o contenuti fragili non dichiarati. Il valore massimo risarcibile per scatola è pari al prezzo pagato per il servizio.</p>
      </Section>

      <Section title="8. Privacy">
        <p>I dati personali raccolti sono utilizzati esclusivamente per la gestione del servizio. Consulta la nostra <a href="/privacy" className="text-primary underline">Privacy Policy</a> per i dettagli.</p>
      </Section>

      <Section title="9. Modifiche">
        <p>Ci riserviamo il diritto di modificare questi termini. Le modifiche saranno comunicate via email e pubblicate su questa pagina.</p>
      </Section>

      <Section title="10. Contatti">
        <p>Per qualsiasi domanda: <a href="mailto:info@depositostudenti.it" className="text-primary underline">info@depositostudenti.it</a></p>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
      <div className="text-sm text-gray-600 leading-relaxed">{children}</div>
    </section>
  )
}
