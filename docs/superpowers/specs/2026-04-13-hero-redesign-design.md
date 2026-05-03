# Hero Redesign — Design Spec
**Date:** 2026-04-13  
**Status:** Approved

## Context

La hero attuale ha due CTA separati (Prenota ora + Come funziona) e richiede uno scroll per capire il servizio. Il competitor depositostudenti.com converte meglio con un widget di prenotazione inline above the fold: città + periodo + bottone arancione. L'obiettivo è replicare questa struttura mantenendo il brand.

Scope: **solo `HeroSection.tsx`**. Tutto sotto rimane invariato.

---

## Design

### Layout generale
- Sfondo: `bg-gradient-to-b from-white to-[--surface]`
- Padding verticale ridotto rispetto all'attuale (py-20 md:py-32)
- Layout centrato, max-w-xl, text-center
- Blob decorativi rimossi (troppo rumore per il nuovo stile minimal)

### Elementi above the fold (dall'alto verso il basso)

1. **Label piccola** — `"Deposito Studenti"` in testo muted piccolo (come competitor)
2. **H1** — `"Le tue scatole al sicuro"` (breve, leggibile)
3. **Subtitle** — `"A partire da €24 a scatola. Prenota in meno di 2 minuti."`
4. **Widget di prenotazione** (card bianca, rounded-2xl, shadow-lg):
   - Row 1: icona MapPin + `<select>` città (Venezia, Parma, Milano, Bologna, Padova)
   - Row 2: icona Calendar + testo statico `"Giugno → Settembre"`
   - Row 3: bottone arancione full-width `"Trova deposito →"`
5. **Trustpilot** — stelle (4.9) + `"4.9 stelle su Trustpilot"`

### Routing CTA
- Click "Trova deposito" → `router.push('/registrati?city=' + selectedCity)`
- `selectedCity` = slug lowercase (venezia, parma, milano, bologna, padova)
- Città di default: nessuna selezionata ("Seleziona la tua città")
- Se nessuna città selezionata: bottone disabilitato o si apre il select

---

## Componenti

### `HeroSection.tsx` (server component, invariato come wrapper)
Rimane server component. Renderizza `BookingWidget` (client).

### `BookingWidget.tsx` (nuovo, client component)
Percorso: `components/marketing/BookingWidget.tsx`
- `'use client'`
- `useState<string>('')` per città selezionata
- `useRouter()` da `next/navigation` per redirect
- Card bianca con i 3 row descritti sopra
- Bottone arancione: `bg-[--accent] text-white hover:bg-[--accent]/90`

---

## Città disponibili

```ts
const CITIES = [
  { label: 'Venezia', value: 'venezia' },
  { label: 'Parma',   value: 'parma'   },
  { label: 'Milano',  value: 'milano'  },
  { label: 'Bologna', value: 'bologna' },
  { label: 'Padova',  value: 'padova'  },
]
```

---

## File modificati
- `components/marketing/HeroSection.tsx` — redesign completo
- `components/marketing/BookingWidget.tsx` — nuovo file

## File invariati
- Tutte le altre sezioni marketing
- Layout, navbar, footer
- Routing e auth

---

## Verifica
1. `npm run dev` → homepage visibile
2. Hero above fold mostra: label + H1 + subtitle + widget + trustpilot
3. Select città funziona, bottone si attiva
4. Click → redirect a `/registrati?city=venezia` (o altra città)
5. `npm run build` → 0 errori
