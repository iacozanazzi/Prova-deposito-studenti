# Hero Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sostituire la hero section con un widget di prenotazione inline (città + periodo fisso + CTA arancione), stile minimale come il competitor depositostudenti.com.

**Architecture:** `HeroSection.tsx` viene riscritto come server component minimalista che monta `BookingWidget` (nuovo client component). Il widget gestisce la selezione città e il redirect a `/registrati?city=<slug>`. Tutto il resto della pagina rimane invariato.

**Tech Stack:** Next.js 15 App Router, React `useState` + `useRouter`, Tailwind v4, lucide-react

---

## File Map

| File | Azione |
|---|---|
| `components/marketing/BookingWidget.tsx` | **Crea** — client component con select città + periodo + CTA |
| `components/marketing/HeroSection.tsx` | **Modifica** — redesign completo, usa BookingWidget |

---

### Task 1: Crea `BookingWidget.tsx`

**Files:**
- Create: `components/marketing/BookingWidget.tsx`

- [ ] **Step 1: Crea il file**

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MapPin, Calendar, ArrowRight } from 'lucide-react'

const CITIES = [
  { label: 'Venezia', value: 'venezia' },
  { label: 'Parma',   value: 'parma'   },
  { label: 'Milano',  value: 'milano'  },
  { label: 'Bologna', value: 'bologna' },
  { label: 'Padova',  value: 'padova'  },
]

export function BookingWidget() {
  const [city, setCity] = useState('')
  const router = useRouter()

  function handleSubmit() {
    if (!city) return
    router.push(`/registrati?city=${city}`)
  }

  return (
    <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-4 flex flex-col gap-3">
      {/* Città */}
      <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3">
        <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
        <select
          value={city}
          onChange={e => setCity(e.target.value)}
          className="flex-1 bg-transparent text-sm text-foreground outline-none cursor-pointer"
        >
          <option value="" disabled>Seleziona la tua città</option>
          {CITIES.map(c => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      {/* Periodo fisso */}
      <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-3">
        <Calendar className="w-4 h-4 text-muted-foreground shrink-0" />
        <span className="text-sm text-muted-foreground">Giugno → Settembre</span>
      </div>

      {/* CTA */}
      <button
        onClick={handleSubmit}
        disabled={!city}
        className="flex items-center justify-center gap-2 h-12 rounded-xl text-sm font-semibold text-white transition-colors bg-[--accent] hover:bg-[--accent]/90 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Trova deposito <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Verifica che il file esista e non abbia errori di sintassi**

```bash
npx tsc --noEmit 2>&1 | head -20
```

Atteso: nessun errore relativo a `BookingWidget.tsx` (potrebbero esserci altri errori pre-esistenti, ignorali se non riguardano i file modificati).

---

### Task 2: Riscrivi `HeroSection.tsx`

**Files:**
- Modify: `components/marketing/HeroSection.tsx`

- [ ] **Step 1: Sostituisci l'intero contenuto del file**

```tsx
import { Star } from 'lucide-react'
import { BookingWidget } from './BookingWidget'

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-white to-[--surface] py-20 md:py-32 px-4">
      <div className="max-w-xl mx-auto text-center flex flex-col items-center gap-6">
        {/* Label */}
        <p className="text-sm text-muted-foreground tracking-wide">
          Deposito Studenti
        </p>

        {/* Headline */}
        <h1 className="text-display font-black text-foreground text-balance leading-tight">
          Le tue scatole al sicuro
        </h1>

        {/* Subtitle */}
        <p className="text-base text-muted-foreground">
          A partire da €24 a scatola. Prenota in meno di 2 minuti.
        </p>

        {/* Booking widget */}
        <BookingWidget />

        {/* Trustpilot */}
        <div className="flex items-center gap-2 mt-2">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`w-4 h-4 ${i < 5 ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
              />
            ))}
          </div>
          <span className="text-sm text-muted-foreground">4.9 stelle su Trustpilot</span>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Avvia il dev server e controlla visivamente**

```bash
npm run dev
```

Apri `http://localhost:3000`. Verifica above the fold:
- Label piccola "Deposito Studenti"
- H1 grande "Le tue scatole al sicuro"
- Subtitle con prezzo e tempo
- Card bianca con select città + periodo + bottone arancione
- Stelle Trustpilot sotto
- Nessun blob decorativo
- Sfondo gradiente bianco → azzurro

- [ ] **Step 3: Testa il flusso**

1. Seleziona "Milano" nel dropdown
2. Clicca "Trova deposito"
3. Verifica redirect a `/registrati?city=milano`
4. Verifica che senza città selezionata il bottone sia disabilitato (opacità ridotta, cursor not-allowed)

- [ ] **Step 4: Verifica build**

```bash
npm run build
```

Atteso: `✓ Compiled successfully`, 0 errori, route `/ ` presente nell'output.

- [ ] **Step 5: Commit**

```bash
git add components/marketing/BookingWidget.tsx components/marketing/HeroSection.tsx
git commit -m "feat: hero redesign con widget prenotazione inline

Sostituisce hero attuale con layout minimalista stile competitor.
Widget inline: select città (Venezia/Parma/Milano/Bologna/Padova),
periodo fisso Giugno→Settembre, CTA arancione → /registrati?city=slug."
```

---

## Verifica finale

| Check | Come |
|---|---|
| Visual above fold | Dev server, viewport 1280px |
| Mobile | DevTools 375px — widget full width, testo leggibile |
| CTA redirect | Select città → click → URL corretto |
| Bottone disabilitato | Nessuna città → bottone opaco, non cliccabile |
| Build pulita | `npm run build` → 0 errori |
| Sezioni sotto invariate | Scroll: HowItWorks, Pricing, Trustpilot, FAQ, CTA — tutti presenti |
