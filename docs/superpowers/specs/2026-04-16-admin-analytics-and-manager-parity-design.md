# Spec: Admin Analytics Dashboard + Admin Manager Parity

**Data:** 2026-04-16
**Stato:** Approvato

---

## Panoramica

Due funzionalità strettamente correlate al pannello admin:

1. **Analytics Dashboard** — pagina `/admin/analytics` con KPI, grafici revenue/città, distribuzione box, forecast fine stagione.
2. **Admin Manager Parity** — admin accede a tutte le pagine `/gestione/*` con selettore città in cima; layout usa `AdminSidebar` invece di `ManagerSidebar`.

---

## Feature 1: Analytics Dashboard

### Route
`app/(admin)/admin/analytics/page.tsx` — server component, nessun fetch client-side.

### Layout pagina

```
┌─────────────────────────────────────────────────┐
│  KPI Cards (4 colonne)                          │
│  Revenue totale │ N° ordini │ Box tot │ Avg ord  │
├──────────────────────┬──────────────────────────┤
│  Revenue per città   │  Ordini per status       │
│  (bar chart)         │  (donut chart)           │
├──────────────────────┴──────────────────────────┤
│  Box size distribution (bar chart orizzontale)  │
├─────────────────────────────────────────────────┤
│  Forecast fine stagione                         │
│  [Barra progresso] Revenue att. → Proiezione    │
└─────────────────────────────────────────────────┘
```

### Data fetching

Unica funzione `getAnalyticsData()` in `lib/actions/admin.ts`.
Usa `createAdminClient()` (bypass RLS). Quattro query in `Promise.all`:

```typescript
const [revenueByCity, ordersByStatus, boxDistribution, kpis] = await Promise.all([
  // 1. Revenue per città (stagione corrente, esclusi cancelled)
  admin.from('orders')
    .select('city_id, total_price, cities(name)')
    .neq('status', 'cancelled')
    .gte('created_at', `${currentYear}-01-01`)
    .lte('created_at', `${currentYear}-12-31`),

  // 2. Conteggio ordini per status
  admin.from('orders')
    .select('status')
    .gte('created_at', `${currentYear}-01-01`)
    .lte('created_at', `${currentYear}-12-31`),

  // 3. Distribuzione box (via order_items)
  admin.from('order_items')
    .select('box_size, quantity, orders!inner(created_at)')
    .gte('orders.created_at', `${currentYear}-01-01`)
    .lte('orders.created_at', `${currentYear}-12-31`),

  // 4. KPI aggregati (total revenue, n° ordini, avg order)
  admin.from('orders')
    .select('total_price, status, manager_earnings')
    .gte('created_at', `${currentYear}-01-01`)
    .lte('created_at', `${currentYear}-12-31`),
])
```

Aggregazione avviene in JS (non SQL RPC) per semplicità — volumi stagionali ridotti, performance non critica.

### Forecast logic

```typescript
const SEASON_START = new Date(`${currentYear}-04-01`)
const SEASON_END   = new Date(`${currentYear}-09-30`)
const today        = new Date()

const daysElapsed   = Math.max(1, differenceInDays(today, SEASON_START))
const daysTotal     = differenceInDays(SEASON_END, SEASON_START)
const dailyRevenue  = totalRevenue / daysElapsed
const projectedRevenue = dailyRevenue * daysTotal
```

Mostrato come barra progresso + numero: "€X,XXX attuale → €Y,YYY proiettato".

### Chart library

**Recharts** — già comune in Next.js ecosystem, nessun SSR issue se wrappato in `'use client'`.
Ogni chart è un client component isolato (es. `RevenueByCity.tsx`, `OrdersByStatus.tsx`) che riceve dati serializzati come prop dal server component parent.
Colori: `#1A5FDB` (primary) per dati principali, `#F26522` (accent) per highlight, palette grigio per valori multipli.

### Componenti nuovi

```
app/(admin)/admin/analytics/page.tsx          — server, fetch + layout
components/admin/analytics/KpiCards.tsx       — 4 card statiche
components/admin/analytics/RevenueByCity.tsx  — 'use client', BarChart
components/admin/analytics/OrdersByStatus.tsx — 'use client', PieChart
components/admin/analytics/BoxDistribution.tsx — 'use client', BarChart
components/admin/analytics/ForecastCard.tsx   — 'use client', progress bar
```

### Link nel sidebar admin

`AdminSidebar` aggiunge voce "Analytics" → `/admin/analytics`.

---

## Feature 2: Admin Manager Parity

### Obiettivo
Admin può gestire ordini, ritiri, consegne, scanner per qualsiasi città senza cambiare account.

### Middleware (già corretto)
`lib/supabase/middleware.ts` riga 97 già permette admin su `/gestione`:
```typescript
if (user && isProtectedManager && role !== 'manager' && role !== 'admin') {
  return NextResponse.redirect(new URL('/dashboard', request.url))
}
```
Nessuna modifica necessaria.

### Manager Layout
`app/(manager)/layout.tsx` — cambiamento principale:

```typescript
// Prima:
if (role !== 'manager') redirect('/dashboard')

// Dopo:
if (role !== 'manager' && role !== 'admin') redirect('/dashboard')
```

Se `role === 'admin'`:
- Fetch lista cities attive (per il selettore)
- Renderizza `AdminSidebar` invece di `ManagerSidebar`
- Passa `selectedCityId` (da query param `?city=`) al children via context

Se `role === 'manager'`:
- Comportamento invariato.

### Stato "nessuna città selezionata"

Quando admin entra su `/gestione` senza `?city=`, il layout mostra solo il selettore città con il messaggio "Seleziona una città per gestirla" al posto del contenuto. Nessun redirect automatico — admin sceglie la città prima di operare.

### AdminCitySelector (componente client)

```
components/admin/AdminCitySelector.tsx
```

Client component con `useSearchParams()` + `useRouter()`.
Dropdown che mostra tutte le città attive.
Al cambio → `router.push('/gestione/ordini?city=<slug>')`.
Visibile solo quando `role === 'admin'`.

Posizionato come banner in `(manager)/layout.tsx` sopra `<main>`:

```tsx
{isAdmin && (
  <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 flex items-center gap-4">
    <span className="text-sm font-medium text-amber-800">Gestione città:</span>
    <AdminCitySelector cities={cities} />
    <Link href="/admin" className="ml-auto text-sm text-amber-700 hover:underline">
      ← Torna al pannello admin
    </Link>
  </div>
)}
```

### Manager pages — lettura city_id

Ogni pagina manager legge `city_id` in questo modo:

```typescript
// Se admin: legge ?city= da searchParams → risolve city_id
// Se manager: legge da profile.city_id (invariato)
async function resolveCityId(userId: string, role: string, citySlug?: string) {
  const admin = createAdminClient()
  if (role === 'admin' && citySlug) {
    const { data } = await admin.from('cities').select('id').eq('slug', citySlug).single()
    return data?.id ?? null
  }
  const { data } = await admin.from('profiles').select('city_id').eq('id', userId).single()
  return data?.city_id ?? null
}
```

Questa helper viene aggiunta in `lib/utils/city-resolver.ts` e usata in ogni pagina manager che filtra per città.

### Pagine manager da aggiornare

| Pagina | Cosa cambia |
|--------|------------|
| `gestione/ordini/page.tsx` | Legge `?city=` da searchParams, usa `resolveCityId()` |
| `gestione/ordini/[orderId]/page.tsx` | Verifica ordine appartiene a city selezionata |
| `gestione/ritiri/page.tsx` | Legge `?city=`, filtra pickup_points/pickup_dates per city |
| `gestione/consegne/page.tsx` | Legge `?city=`, filtra delivery_dates per city |
| `gestione/riepilogo/page.tsx` | Legge `?city=`, aggrega per city |
| `gestione/scanner/page.tsx` | Invariato (QR scanner non filtra per city lato server) |
| `gestione/page.tsx` (dashboard) | Legge `?city=`, mostra stats per city |

### Server actions — parity

Le actions esistenti (`updateOrderStatus`, ecc.) usano `get_my_city_id()` via RLS per verificare ownership. Per admin che chiama queste actions, non serve ownership check — `requireAdmin()` già garantisce l'autorizzazione.

Pattern: ogni action che ha un city check aggiunge:
```typescript
const role = profile?.role
if (role !== 'admin' && profile?.city_id !== order.city_id) throw new Error('Non autorizzato')
```

---

## Dipendenze

- `recharts` — da installare (`npm install recharts`)
- `date-fns` — già installata (v4.1.0), usata per `differenceInDays`

---

## Fuori scope

- Export PDF analytics
- Confronto anno su anno
- Notifiche in-app per soglie revenue
- Admin che crea ordini manualmente

---

## Ordine di implementazione consigliato

1. `resolveCityId` helper + aggiornamento layout manager (sblocca parity)
2. Aggiornamento pagine manager per leggere `?city=`
3. `AdminCitySelector` componente
4. `getAnalyticsData()` action
5. Pagina analytics + componenti chart
6. Link sidebar admin + install recharts
