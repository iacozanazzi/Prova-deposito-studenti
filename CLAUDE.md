# Deposito Studenti — CLAUDE.md

## Progetto
Web app per deposito estivo scatole studenti universitari italiani fuorisede.
Studenti prenotano online → lasciano scatole in portineria → ritirano a settembre.
Pagamento cash alla riconsegna (no Stripe).

**Owner:** Iacopo + Niccolò
**Stack:** Next.js 15 App Router · TypeScript · Supabase (auth + DB + RLS) · Tailwind v4 · Base UI (shadcn fork) · Vercel
**Supabase project:** `zlvrdxvwdlgvknlpuyhp`

---

## Route groups
| Group | Path | Guard |
|---|---|---|
| `(public)` | `/`, `/come-funziona`, `/prezzi`, `/prenota` | nessuno |
| `(auth)` | `/login`, `/registrati`, `/recupera-password` | redirect se autenticato |
| `(student)` | `/dashboard`, `/ordini`, `/profilo` | role=student |
| `(manager)` | `/gestione/**` | role=manager |

Middleware: `middleware.ts` → chiama `lib/supabase/middleware.ts` → `updateSession()` → imposta header `x-user-role`.

**Nota:** `/recupera-password` è in `(auth)` ma il middleware non la protegge ancora (non è in `isAuthPage`). Utenti già loggati possono visitarla — non è un problema critico.

---

## DB — tabelle principali
- `profiles` (id→auth.users, role, full_name, phone, city_id)
- `cities` (id, name, slug, is_active)
- `pickup_points` (city_id, name, address, notes, is_active)
- `pickup_dates` (pickup_point_id, date, time_slot_start/end, max_capacity, booked_count)
- `delivery_dates` (city_id, date, notes)
- `orders` (student_id, city_id, pickup_point_id, pickup_date_id, delivery_date_id, discount_code_id, status, total_price, manager_earnings, discount_amount, **paid_at, payment_method, payment_notes, paid_by**)
- `order_items` (order_id, box_size, quantity, unit_price, unit_manager_earnings)
- `messages` (order_id, sender_id, body, is_read)
- `order_status_history` (audit trail, solo trigger)
- `discount_codes` (code, discount_type, discount_value, max_uses, used_count)

**RPC atomica:** `create_order()` — inserisce order+items, incrementa booked_count, usato_count.

**Trigger `handle_new_user()`** — crea riga `profiles` all'signup, copia `full_name` E `phone` da `raw_user_meta_data`. Aggiornato in `supabase/seed.sql` — rieseguire se necessario.

**FK delete behavior:**
- `orders.student_id → profiles(id)` — `ON DELETE CASCADE` (ordini eliminati con l'utente)
- `messages.sender_id → profiles(id)` — `ON DELETE CASCADE`
- `order_status_history.changed_by → profiles(id)` — `ON DELETE SET NULL` (audit trail preservato)
- `orders.paid_by → profiles(id)` — `ON DELETE SET NULL` (audit pagamento preservato)

**⚠️ Migration pendente:** `supabase/migrations/20260416_payment_tracking.sql` — eseguire nel SQL Editor di Supabase prima di andare in produzione. Aggiunge `paid_at`, `payment_method`, `payment_notes`, `paid_by` a `orders`. Dopo: rigenerare tipi con `npx supabase gen types typescript --project-id zlvrdxvwdlgvknlpuyhp` e re-aggiungere alias manuali in fondo a `lib/supabase/types.ts`.

---

## Prezzi scatole
| Taglia | Dimensioni | Prezzo studente | Guadagno manager |
|---|---|---|---|
| Small | 40×30×30 | €24 | €12 |
| Medium ★ | 60×40×40 | €39 | €27 |
| Large | 80×50×40 | €54 | €42 |

Costanti in `lib/utils/constants.ts` → `BOX_SIZES`.

---

## Status ordine
`booked → picked_up → in_storage → out_for_delivery → delivered`
Cancellabile da studente solo da `booked`. Manager gestisce tutte le altre transizioni.
Config colori/label in `BOX_SIZES` e `ORDER_STATUS_CONFIG` (constants.ts).

---

## File critici
```
lib/supabase/client.ts          # browser client
lib/supabase/server.ts          # server client (cookie)
lib/supabase/admin.ts           # service role client (bypass RLS)
lib/supabase/middleware.ts      # updateSession()
lib/supabase/types.ts           # tipi generati + alias manuali in fondo
lib/utils/constants.ts          # BOX_SIZES, ORDER_STATUS_CONFIG, ROUTES
lib/utils/pricing.ts            # calculatePricing(), formatPrice()
lib/utils/dates.ts              # formatItalianDate()
lib/hooks/useBookingStore.ts    # Zustand store booking (sessionStorage key: ds-booking)
lib/actions/booking.ts          # createOrder() server action → RPC
lib/actions/orders.ts           # updateOrderStatus(), cancelOrder(), markOrderPaid(), unmarkOrderPaid()
lib/actions/delivery.ts         # assignDeliveryDate(), changeDeliveryDate() (studente)
lib/actions/messages.ts         # sendMessage()
lib/actions/pickup-dates.ts     # CRUD pickup+delivery dates
lib/actions/profile.ts          # updateProfile(), sendPasswordResetEmail()
lib/actions/admin.ts            # createCity, assignManagerCity, promoteToManager, ecc.
lib/actions/public-data.ts      # getCities, getPickupPoints, getPickupDates (usa adminClient)
```

---

## Auth flow

**Email confirmation:** DISATTIVATA in Supabase → `signUp()` ritorna `data.user` e `data.session` immediatamente.

**Registrazione** (`app/(auth)/registrati/page.tsx`):
- `signUp()` → usa `data.user.id` direttamente per aggiornare phone nel profilo
- Nessun double `signInWithPassword()` — rimosso
- Redirect a `/dashboard?benvenuto=1` (mostra welcome banner)

**Login** (`app/(auth)/login/page.tsx`):
- Legge `profile.role` dopo login → redirect a `/gestione` (manager) o `/dashboard` (student)
- Usa `router.push()` + `router.refresh()`, NON `window.location.href`
- Link "Password dimenticata?" → `/recupera-password`

**Reset password** (`app/(auth)/recupera-password/page.tsx`):
- `supabase.auth.resetPasswordForEmail()` con `redirectTo: /auth/callback?next=/profilo`
- Risposta sempre generica (non rivela se email esiste)

**Callback** (`app/auth/callback/route.ts`):
- Scambia code → session, poi redirect a `next` param (default `/dashboard`)

---

## Design system
**Font:** Outfit (Google Fonts, weight 400–900) — importato via `next/font/google` in `app/layout.tsx`

**Colori brand** (CSS variables in `app/globals.css`):
| Token | Valore | Uso |
|---|---|---|
| `--primary` | `oklch(0.44 0.18 264)` ≈ `#1A5FDB` | Blu logo — bottoni, link attivi, sidebar active, CTA bg |
| `--accent` | `oklch(0.65 0.18 40)` ≈ `#F26522` | Arancione logo — badge, step numbers, "Più scelto" |
| `--surface` | `oklch(0.97 0.02 264)` ≈ `#F0F4FF` | Sfondo sezioni alternate (blu chiarissimo) |
| `--foreground` | `oklch(0.1 0.03 264)` ≈ `#0A0F1E` | Testo + sfondo sidebar/footer (dark navy) |

**Scroll reveal:** classe `.reveal` + `.visible` in globals.css. `RevealObserver` (`components/layout/RevealObserver.tsx`) monta `IntersectionObserver` via `useEffect`. Importato in `app/(public)/layout.tsx`.

**Bottoni CTA con Link:** `Button asChild` con `<Link>` ha bug hover (`[a]:hover:bg-primary/80` sovrascrive colore custom). Per bottoni con colore non-standard su sfondo colorato usare `<Link className="inline-flex ...">` diretto invece di `Button asChild`.

---

## Componenti UI
- `components/ui/button.tsx` — Base UI, supporta `asChild` via `cloneElement`. Variant `outline` ha `border-primary text-primary hover:bg-surface`.
- `components/ui/alert-dialog.tsx` — Base UI, `AlertDialogTrigger` NON supporta `asChild`
- `components/shared/ConfirmDialog.tsx` — usa AlertDialog senza `asChild` sul trigger
- `components/layout/` — PublicNavbar, PublicFooter, StudentSidebar, ManagerSidebar, RevealObserver
- `components/marketing/` — HeroSection, HowItWorksSection, PricingCards, TrustpilotSection, FaqSection, CtaSection
- `components/orders/` — OrderStatusBadge, OrderStatusTimeline, MessageThread
- `components/manager/` — StatusUpdateButton, MarkPaidDialog, UnmarkPaidButton
- `app/(student)/profilo/_components/ProfileForm.tsx` — form client per modifica nome/telefono + reset password

**Sidebars (student + manager):** sfondo `bg-foreground` (dark navy), link bianchi, active `bg-primary text-white`.
**Footer:** sfondo `bg-foreground`, testo `text-white/50`.

---

## Profilo studente
- **Editabile:** nome e telefono tramite `updateProfile()` in `lib/actions/profile.ts`
- **Read-only:** email (da auth), data creazione account
- **Cambia password:** bottone in pagina profilo → invia reset email a indirizzo corrente
- RLS garantisce che ogni studente modifichi solo il proprio profilo

---

## Convenzioni
- Server components: usano `lib/supabase/server.ts` → `createClient()` (async)
- Client components: usano `lib/supabase/client.ts` → `createClient()` (sync)
- Server actions che bypassano RLS usano `createAdminClient()` da `lib/supabase/admin.ts`
- `params` e `searchParams` nelle page dinamiche sono `Promise<{...}>` → fare `await`
- TypeScript strict: `ignoreBuildErrors` rimosso, tipi da Supabase reali
- Tailwind v4: classi standard, utility `.text-display` e `.reveal`/`.reveal.visible` in globals.css
- Caveman mode attivo di default in questa sessione
- Server actions che mutano dati e poi fanno `redirect()` devono chiamare `revalidatePath(...)` prima del redirect (es. `createOrder` invalida `/ordini` e `/dashboard`)

---

## Seed data
`supabase/seed.sql` — eseguire nel SQL Editor di Supabase dopo `schema.sql`:
- 10 pickup points (2 per città: Bologna, Padova, Milano, Torino, Firenze)
- Slot ritiro: 4 date tra giugno e luglio 2026, mattina (09-13) e pomeriggio (14-18)
- Date consegna: 7 e 14 settembre 2026 per ogni città
- Aggiornamento trigger `handle_new_user()` (aggiunge phone)
- Istruzioni commentate per promuovere utenti a manager e assegnare città

**Creare manager di test:**
1. Registrare 5 account via `/registrati` (uno per città)
2. Eseguire nel SQL Editor gli UPDATE commentati in fondo a `seed.sql`

---

## RLS — Pattern e bug noti

**Ricorsione infinita in policy `profiles`:** NON fare subquery su `profiles` dentro una policy su `profiles` — causa `infinite recursion detected`. Usare invece le funzioni helper `security definer`:
- `public.get_my_role()` → restituisce `role` dell'utente corrente senza triggerare RLS
- `public.get_my_city_id()` → restituisce `city_id` dell'utente corrente senza triggerare RLS

Definite in `schema.sql` nella sezione HELPER FUNCTIONS. Già applicate alle policy `profiles: manager read students` e `profiles: admin all`.

---

## Stato build
`npx tsc --noEmit` → OK, 0 errori.
`npm run build` → fallisce nel worktree senza `.env.local` (prerendering Supabase). OK in ambiente con env configurato.
Supabase types generati con: `npx supabase gen types typescript --project-id zlvrdxvwdlgvknlpuyhp`
Alias manuali aggiunti in fondo a `lib/supabase/types.ts`: City, Profile, Order, OrderItem, Message, OrderStatusHistory, PickupPoint, PickupDate, DeliveryDate, OrderStatus, BoxSize, DiscountType, **PaymentMethod**.

**Nota tipi:** colonne `paid_at`, `payment_method`, `payment_notes`, `paid_by` aggiunte manualmente al `orders.Row` in `types.ts` in attesa che la migration venga applicata al DB. Dopo aver eseguito la migration e rigenerato i tipi, ri-aggiungere le stesse colonne + alias manuali.

## Fase riconsegna — flusso
- Manager crea date consegna in `/gestione/consegne` (già esisteva)
- Studente sceglie data da `/dashboard` (card "Scegli data di riconsegna") o da `/ordini/[id]`
- Manager cambia status a `out_for_delivery` → `delivered`
- Manager segna pagato in `/gestione/ordini/[id]` → card "Pagamento" → "Segna come pagato" (modalità + note)
- Admin vede riepilogo incassato in `/gestione/riepilogo` + dettaglio in `/gestione/admin/pagamenti` (CSV export)

**PaymentMethod enum:** `'cash' | 'bank_transfer' | 'paypal' | 'satispay' | 'other'`
**PAYMENT_METHOD_CONFIG** in `lib/utils/constants.ts` → label italiana per ogni metodo.

---

## .env.local (da compilare)
```
NEXT_PUBLIC_SUPABASE_URL=https://zlvrdxvwdlgvknlpuyhp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
SUPABASE_SERVICE_ROLE_KEY=<service role key>
NEXT_PUBLIC_APP_URL=http://localhost:3000
```
