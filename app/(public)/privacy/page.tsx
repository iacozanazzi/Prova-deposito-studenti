import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy — Deposito Studenti',
  description: 'Informativa sul trattamento dei dati personali di Deposito Studenti.',
}

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Privacy Policy</h1>
        <p className="text-sm text-gray-400 mt-2">Ultima modifica: aprile 2026</p>
      </div>

      <Section title="1. Titolare del trattamento">
        <p>Deposito Studenti, gestito da Iacopo Zanazzi e Niccolò Venier. Contatto: <a href="mailto:info@depositostudenti.it" className="text-primary underline">info@depositostudenti.it</a></p>
      </Section>

      <Section title="2. Dati raccolti">
        <ul className="list-disc pl-5 flex flex-col gap-1">
          <li><strong>Account:</strong> nome, cognome, email, numero di telefono (opzionale)</li>
          <li><strong>Prenotazione:</strong> città, punto di raccolta, date, tipologia e numero di scatole, note</li>
          <li><strong>Tecnici:</strong> indirizzo IP, log di accesso (gestiti da Supabase/Vercel)</li>
        </ul>
      </Section>

      <Section title="3. Finalità del trattamento">
        <ul className="list-disc pl-5 flex flex-col gap-1">
          <li>Gestione delle prenotazioni e del servizio di deposito</li>
          <li>Comunicazioni relative all'ordine (aggiornamenti stato, messaggi)</li>
          <li>Adempimenti di legge</li>
        </ul>
      </Section>

      <Section title="4. Base giuridica">
        <p>Esecuzione del contratto (art. 6.1.b GDPR) per i dati necessari al servizio. Consenso (art. 6.1.a GDPR) per comunicazioni promozionali, se applicabile.</p>
      </Section>

      <Section title="5. Conservazione">
        <p>I dati sono conservati per il tempo necessario all'erogazione del servizio e agli obblighi di legge, e comunque non oltre 3 anni dall'ultima interazione.</p>
      </Section>

      <Section title="6. Terze parti">
        <ul className="list-disc pl-5 flex flex-col gap-1">
          <li><strong>Supabase</strong> — database e autenticazione (UE/USA, clausole standard)</li>
          <li><strong>Vercel</strong> — hosting (UE/USA, clausole standard)</li>
          <li><strong>Resend</strong> — invio email transazionali (USA, clausole standard)</li>
        </ul>
        <p className="mt-2">Nessun dato è venduto o ceduto a terzi per finalità di marketing.</p>
      </Section>

      <Section title="7. Diritti dell'interessato">
        <p>Hai diritto di accesso, rettifica, cancellazione, portabilità e opposizione al trattamento. Scrivi a <a href="mailto:info@depositostudenti.it" className="text-primary underline">info@depositostudenti.it</a> per esercitare i tuoi diritti.</p>
      </Section>

      <Section title="8. Cookie">
        <p>Utilizziamo solo cookie tecnici necessari al funzionamento dell'autenticazione. Nessun cookie di profilazione o tracciamento di terze parti.</p>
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
