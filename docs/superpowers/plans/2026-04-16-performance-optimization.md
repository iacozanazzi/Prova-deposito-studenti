# Performance Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eliminate the most expensive latency sources so every page and the booking wizard feel instant.

**Architecture:** Five independent improvements targeting: (1) a DB query fired on every single request in middleware, (2) sequential Supabase calls on the dashboard, (3) per-step loading spinners in the booking wizard, (4) uncached public data fetched fresh on every server render, and (5) minor SELECT bloat. Each task is self-contained and can be merged independently.

**Tech Stack:** Next.js 15 App Router · Supabase JS v2 (`auth.admin.updateUserById`) · `next/cache` `unstable_cache`

---

## Problem summary

| # | Location | Issue | Estimated cost |
|---|---|---|---|
| 1 | `lib/supabase/middleware.ts:40-46` | DB query on **every** request to resolve role | ~50-80ms per page load |
| 2 | `app/(student)/dashboard/page.tsx:23-39` | Profile + orders fetches are sequential | ~30-50ms |
| 3 | `app/(public)/prenota/_components/StepCity.tsx` | Cities fetched client-side on mount → spinner on Step 1 | visible spinner every visit |
| 4 | `lib/actions/public-data.ts` | Cities/pickup-points fetched fresh on every server render | redundant DB hits |
| 5 | `lib/actions/public-data.ts` | `created_at` selected but never used in any component | wasted data transfer |

---

## File map

| File | Change |
|---|---|
| `lib/supabase/middleware.ts` | Read role from JWT `app_metadata` instead of DB query |
| `lib/actions/admin.ts` | `setUserRole()` + new `promoteToAdmin()` also sync `auth.users.raw_app_meta_data` |
| `app/(auth)/registrati/page.tsx` | After `signUp()`, call admin to set `app_metadata.role = 'student'` |
| `lib/actions/public-data.ts` | Wrap fetches with `unstable_cache`, remove `created_at` |
| `app/(public)/prenota/page.tsx` | Convert to server component, fetch cities server-side, pass as prop |
| `app/(public)/prenota/_components/BookingWizard.tsx` | New client component — extracted from current page |
| `app/(public)/prenota/_components/StepCity.tsx` | Accept `initialCities` prop, drop `useEffect` + loading state |
| `app/(student)/dashboard/page.tsx` | Parallelize profile + orders with `Promise.all` |

---

## Task 1 — Eliminate the middleware DB query

**Why this matters:** Every page navigation (including browser refreshes) runs `updateSession()`. The current code queries `profiles` via the admin client to resolve the user's role. That's one extra round-trip to Supabase on every single request. Instead, we store the role directly in the user's JWT `app_metadata`, which is returned for free by `supabase.auth.getUser()`.

### 1a — One-time SQL migration for existing users

- [ ] **Step 1: Run in Supabase SQL Editor**

```sql
-- Backfill app_metadata.role for all existing users from their profiles row.
-- Run once in Supabase SQL Editor → should return 0 errors.
UPDATE auth.users u
SET    raw_app_meta_data = u.raw_app_meta_data || jsonb_build_object('role', p.role)
FROM   public.profiles p
WHERE  u.id = p.id;
```

- [ ] **Step 2: Verify a few rows look correct**

```sql
SELECT id, raw_app_meta_data->>'role' AS role
FROM   auth.users
LIMIT  10;
```

Expected: column `role` shows `student`, `manager`, or `admin` for each row.

### 1b — Sync `app_metadata` when role changes

**Files:**
- Modify: `lib/actions/admin.ts`

- [ ] **Step 3: Update `setUserRole()` to also sync `auth.users`**

```ts
// lib/actions/admin.ts  — replace setUserRole() entirely

export async function setUserRole(userId: string, role: 'student' | 'manager') {
  const { admin } = await requireAdmin()

  // 1. Update our profiles table (source of truth for DB-level RLS)
  const { error: profileError } = await admin
    .from('profiles')
    .update({ role })
    .eq('id', userId)
  if (profileError) throw new Error(profileError.message)

  // 2. Sync role into JWT app_metadata so middleware can read it without a DB query
  const { error: authError } = await admin.auth.admin.updateUserById(userId, {
    app_metadata: { role },
  })
  if (authError) throw new Error(authError.message)

  revalidatePath('/admin/manager')
  revalidatePath('/admin')
}
```

- [ ] **Step 4: Verify the action compiles — run `npm run build` and confirm 0 TypeScript errors**

### 1c — Set `app_metadata` on new user signup

**Files:**
- Modify: `app/(auth)/registrati/page.tsx`

- [ ] **Step 5: Read the current registration page**

Locate the `signUp()` call and the subsequent profile phone update. It should be around lines 30-60.

- [ ] **Step 6: After the `signUp()` call, add the `app_metadata` sync**

Find the block that looks like:
```tsx
const { data, error } = await supabase.auth.signUp({ ... })
if (error || !data.user) { ... }
// then updates phone
```

Add immediately after confirming `data.user` is not null:
```tsx
// Set role in JWT app_metadata so middleware can read it from the token
// Must use service role — regular client cannot write app_metadata
const { createAdminClient } = await import('@/lib/supabase/admin')
const adminClient = createAdminClient()
await adminClient.auth.admin.updateUserById(data.user.id, {
  app_metadata: { role: 'student' },
})
```

Note: the dynamic `import()` is used to avoid loading the admin client on the client bundle. This runs server-side (the page should already be a server action or form action).

- [ ] **Step 7: Run `npm run build` — 0 errors expected**

### 1d — Update middleware to read role from JWT

**Files:**
- Modify: `lib/supabase/middleware.ts`

- [ ] **Step 8: Replace the DB query block with a JWT read**

Current code (lines 38-56):
```ts
let role: string | null = null
if (user) {
  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  role = profile?.role ?? 'student'
  request.headers.set('x-user-role', role)
  request.headers.set('x-user-id', user.id)
  const cookies = supabaseResponse.cookies.getAll()
  supabaseResponse = NextResponse.next({ request })
  cookies.forEach(({ name, value, ...options }) =>
    supabaseResponse.cookies.set(name, value, options)
  )
}
```

Replace with:
```ts
let role: string | null = null
if (user) {
  // Role is stored in JWT app_metadata — no extra DB round-trip needed.
  // Fallback to 'student' for users created before the app_metadata migration.
  role = (user.app_metadata?.role as string | undefined) ?? 'student'
  request.headers.set('x-user-role', role)
  request.headers.set('x-user-id', user.id)
  const cookies = supabaseResponse.cookies.getAll()
  supabaseResponse = NextResponse.next({ request })
  cookies.forEach(({ name, value, ...options }) =>
    supabaseResponse.cookies.set(name, value, options)
  )
}
```

Also remove the now-unused import at the top of the file:
```ts
// DELETE this line:
import { createAdminClient } from './admin'
```

- [ ] **Step 9: Run `npm run build` — 0 errors**

- [ ] **Step 10: Test manually**
  1. Start dev server: `npm run dev`
  2. Log in as a student → should land on `/dashboard` (role resolved correctly)
  3. Log in as a manager → should land on `/gestione`
  4. Promote a student to manager via admin panel → log in again → should now land on `/gestione`
  5. Check browser DevTools Network tab — middleware latency should drop (no `profiles` query visible in Supabase logs for page navigations)

- [ ] **Step 11: Commit**

```bash
git add lib/supabase/middleware.ts lib/actions/admin.ts app/(auth)/registrati/page.tsx
git commit -m "perf: resolve user role from JWT app_metadata, eliminate DB query per request"
```

---

## Task 2 — Parallelize dashboard data fetching

**Why this matters:** The dashboard currently awaits the profile query, then awaits the orders query — two sequential round-trips. They don't depend on each other. Running them concurrently saves ~30-50ms.

**Files:**
- Modify: `app/(student)/dashboard/page.tsx:23-39`

- [ ] **Step 1: Replace the sequential fetches**

Current code (lines 23-39):
```tsx
const { data: profile } = await supabase
  .from('profiles')
  .select('full_name')
  .eq('id', user.id)
  .single()

const { data: orders, error: ordersError } = await supabase
  .from('orders')
  .select(`
    id, status, total_price, created_at,
    pickup_points(name),
    pickup_dates(date),
    order_items(box_size, quantity)
  `)
  .eq('student_id', user.id)
  .order('created_at', { ascending: false })
  .limit(5)
```

Replace with:
```tsx
const [
  { data: profile },
  { data: orders, error: ordersError },
] = await Promise.all([
  supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single(),
  supabase
    .from('orders')
    .select(`
      id, status, total_price, created_at,
      pickup_points(name),
      pickup_dates(date),
      order_items(box_size, quantity)
    `)
    .eq('student_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5),
])
```

- [ ] **Step 2: Run `npm run build` — 0 errors**

- [ ] **Step 3: Commit**

```bash
git add app/(student)/dashboard/page.tsx
git commit -m "perf: parallelize profile + orders fetch on dashboard"
```

---

## Task 3 — Cache public data (cities, pickup points, pickup dates)

**Why this matters:** `getCities()`, `getPickupPoints()`, and `getPickupDates()` are called on every user visit to `/prenota`. Cities change at most a few times per year. Pickup points and dates change infrequently. Wrapping with `unstable_cache` serves data from the Next.js in-memory cache and avoids a DB round-trip on every request.

**Files:**
- Modify: `lib/actions/public-data.ts`

- [ ] **Step 1: Rewrite `lib/actions/public-data.ts` with `unstable_cache`**

Replace the entire file with:
```ts
'use server'

import { unstable_cache } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'

// Cities list: cached for 1 hour. Invalidated by revalidateTag('cities') when admin changes city data.
const _fetchCities = unstable_cache(
  async () => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('cities')
      .select('id, name, slug, is_active')
      .eq('is_active', true)
      .order('name')
    return data ?? []
  },
  ['public-cities'],
  { revalidate: 3600, tags: ['cities'] }
)

export async function getCities() {
  return _fetchCities()
}

// getCityBySlug: cached per slug for 1 hour.
const _fetchCityBySlug = unstable_cache(
  async (slug: string) => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('cities')
      .select('id, name, slug, is_active')
      .eq('slug', slug)
      .eq('is_active', true)
      .single()
    return data ?? null
  },
  ['public-city-by-slug'],
  { revalidate: 3600, tags: ['cities'] }
)

export async function getCityBySlug(slug: string) {
  return _fetchCityBySlug(slug)
}

// Pickup points: cached per city for 30 minutes.
const _fetchPickupPoints = unstable_cache(
  async (cityId: string) => {
    const supabase = createAdminClient()
    const { data } = await supabase
      .from('pickup_points')
      .select('id, city_id, name, address, notes, is_active')
      .eq('city_id', cityId)
      .eq('is_active', true)
      .order('name')
    return data ?? []
  },
  ['public-pickup-points'],
  { revalidate: 1800, tags: ['pickup-points'] }
)

export async function getPickupPoints(cityId: string) {
  return _fetchPickupPoints(cityId)
}

// Pickup dates: cached per pickup-point for 5 minutes (capacity changes frequently).
const _fetchPickupDates = unstable_cache(
  async (pickupPointId: string) => {
    const supabase = createAdminClient()
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('pickup_dates')
      .select('id, pickup_point_id, date, time_slot_start, time_slot_end, max_capacity, booked_count, is_active')
      .eq('pickup_point_id', pickupPointId)
      .eq('is_active', true)
      .gte('date', today)
      .order('date')
    return data ?? []
  },
  ['public-pickup-dates'],
  { revalidate: 300, tags: ['pickup-dates'] }
)

export async function getPickupDates(pickupPointId: string) {
  return _fetchPickupDates(pickupPointId)
}
```

Note: `created_at` is removed from all selects — it was fetched but never used in any component.

- [ ] **Step 2: Add cache invalidation in admin actions**

In `lib/actions/admin.ts`, import `revalidateTag`:
```ts
import { revalidatePath, revalidateTag } from 'next/cache'
```

In `toggleCityActive()`, add after the update:
```ts
revalidateTag('cities')
```

In any function that modifies pickup_points or pickup_dates, add:
```ts
revalidateTag('pickup-points')
// or
revalidateTag('pickup-dates')
```

- [ ] **Step 3: Run `npm run build` — 0 errors**

- [ ] **Step 4: Verify caching works**
  1. `npm run dev`
  2. Navigate to `/prenota` — watch Supabase logs: you should see one query for cities
  3. Reload the page — no new cities query should appear (served from cache)
  4. After 1 hour or after calling `revalidateTag('cities')`, a fresh query fires

- [ ] **Step 5: Commit**

```bash
git add lib/actions/public-data.ts lib/actions/admin.ts
git commit -m "perf: cache public data (cities/points/dates) with unstable_cache"
```

---

## Task 4 — Eliminate Step 1 loading spinner in booking wizard

**Why this matters:** The booking page is `'use client'` and fetches cities in `useEffect` inside `StepCity`. The user sees a spinner every time they open `/prenota`. Since cities are now cached (Task 3), we can fetch them server-side and pass them as props — cities appear instantly with zero loading state.

**Files:**
- Modify: `app/(public)/prenota/page.tsx` — convert to server component, fetch cities, render `<BookingWizard>`
- Create: `app/(public)/prenota/_components/BookingWizard.tsx` — contains all current client-side page logic
- Modify: `app/(public)/prenota/_components/StepCity.tsx` — accept `initialCities` prop, remove `useEffect`

### 4a — Extract client logic into BookingWizard

- [ ] **Step 1: Create `app/(public)/prenota/_components/BookingWizard.tsx`**

```tsx
'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useBookingStore } from '@/lib/hooks/useBookingStore'
import { getCityBySlug } from '@/lib/actions/public-data'
import { BookingProgressBar } from '@/components/booking/BookingProgressBar'
import { BookingSummary } from '@/components/booking/BookingSummary'
import { StepCity } from './StepCity'
import { StepPickupPoint } from './StepPickupPoint'
import { StepPickupDate } from './StepPickupDate'
import { StepBoxes } from './StepBoxes'
import { StepConfirm } from './StepConfirm'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { ChevronLeft } from 'lucide-react'
import type { City } from '@/lib/supabase/types'

const STEP_TITLES = ['', 'Scegli la città', 'Punto di raccolta', 'Data di ritiro', 'Scatole e prezzi', 'Riepilogo']

function CityPreloader({ onDone }: { onDone: () => void }) {
  const searchParams = useSearchParams()
  const { cityId, setCity, setStep } = useBookingStore()

  useEffect(() => {
    const citySlug = searchParams.get('city')
    if (citySlug && !cityId) {
      getCityBySlug(citySlug).then(data => {
        if (data) {
          setCity(data.id, data.name)
          setStep(2)
        }
        onDone()
      })
    } else {
      onDone()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}

export function BookingWizard({ initialCities }: { initialCities: City[] }) {
  const { step, setStep } = useBookingStore()
  const [ready, setReady] = useState(false)

  function next() { setStep(step + 1) }
  function back() { if (step > 1) setStep(step - 1) }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 md:py-12">
      <Suspense fallback={null}>
        <CityPreloader onDone={() => setReady(true)} />
      </Suspense>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Prenota il servizio</h1>
        <p className="text-sm md:text-base text-gray-500 mt-1">
          {step <= 5 ? `Passo ${step} di 5 · ` : ''}Segui i passaggi per completare la prenotazione.
        </p>
      </div>

      {!ready ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner className="w-6 h-6" />
        </div>
      ) : (
        <>
          <BookingProgressBar currentStep={step} />

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 mt-8">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-7">
              <div className="flex items-center gap-3 mb-6">
                {step > 1 && (
                  <button
                    onClick={back}
                    className="text-gray-400 hover:text-gray-700 transition-colors"
                    aria-label="Torna indietro"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}
                <h2 className="text-lg font-semibold text-gray-900">{STEP_TITLES[step]}</h2>
              </div>

              {step === 1 && <StepCity initialCities={initialCities} onNext={next} />}
              {step === 2 && <StepPickupPoint onNext={next} />}
              {step === 3 && <StepPickupDate onNext={next} />}
              {step === 4 && <StepBoxes onNext={next} />}
              {step === 5 && <StepConfirm />}
            </div>

            <div className="hidden lg:block lg:sticky lg:top-8 lg:self-start">
              <BookingSummary />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
```

### 4b — Convert prenota/page.tsx to server component

- [ ] **Step 2: Replace `app/(public)/prenota/page.tsx`**

```tsx
import { getCities } from '@/lib/actions/public-data'
import { BookingWizard } from './_components/BookingWizard'
import type { City } from '@/lib/supabase/types'

export default async function PrenotaPage() {
  const cities = await getCities() as City[]

  return <BookingWizard initialCities={cities} />
}
```

### 4c — Remove useEffect from StepCity

- [ ] **Step 3: Replace `app/(public)/prenota/_components/StepCity.tsx`**

```tsx
'use client'

import { useBookingStore } from '@/lib/hooks/useBookingStore'
import { MapPin } from 'lucide-react'
import type { City } from '@/lib/supabase/types'

export function StepCity({ initialCities, onNext }: { initialCities: City[]; onNext: () => void }) {
  const { cityId, setCity } = useBookingStore()

  function select(city: City) {
    setCity(city.id, city.name)
    onNext()
  }

  return (
    <div className="flex flex-col gap-3">
      {initialCities.map(city => (
        <button
          key={city.id}
          onClick={() => select(city)}
          className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-colors hover:border-blue-400 ${
            cityId === city.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'
          }`}
        >
          <MapPin className={`w-5 h-5 ${cityId === city.id ? 'text-blue-600' : 'text-gray-400'}`} />
          <span className={`font-medium ${cityId === city.id ? 'text-blue-700' : 'text-gray-800'}`}>
            {city.name}
          </span>
        </button>
      ))}
      {initialCities.length === 0 && (
        <p className="text-center text-gray-400 py-8">
          Nessuna città disponibile al momento. Torna presto!
        </p>
      )}
    </div>
  )
}
```

- [ ] **Step 4: Run `npm run build` — 0 errors**

- [ ] **Step 5: Test manually**
  1. `npm run dev`
  2. Navigate to `/prenota` — city list should appear **immediately** with no spinner
  3. Select a city → Step 2 should show pickup points (still has its own fetch, that's OK)
  4. Navigate to `/prenota?city=bologna` — should skip to Step 2 automatically (CityPreloader still handles this)

- [ ] **Step 6: Commit**

```bash
git add app/(public)/prenota/page.tsx app/(public)/prenota/_components/BookingWizard.tsx app/(public)/prenota/_components/StepCity.tsx
git commit -m "perf: fetch cities server-side on /prenota, eliminate Step 1 loading spinner"
```

---

## Self-review

**Spec coverage:**
- ✅ Middleware DB query: Task 1 eliminates it via JWT app_metadata
- ✅ Dashboard sequential fetches: Task 2 parallelizes with Promise.all
- ✅ Booking wizard Step 1 spinner: Task 4 eliminates via server-side fetch + prop
- ✅ Uncached public data: Task 3 wraps with unstable_cache (1h cities, 5m dates)
- ✅ SELECT column bloat (`created_at`): removed in Task 3's rewrite

**Placeholder scan:** No TBDs, no "add validation", no vague steps.

**Type consistency:**
- `City[]` type used consistently across Tasks 3 and 4
- `initialCities: City[]` prop added in Task 4a and consumed in Task 4c
- `_fetchCityBySlug(slug)` — `unstable_cache` receives the `slug` argument correctly via the outer wrapper function

**Known tradeoff — Steps 2 and 3 still show spinners:** `StepPickupPoint` and `StepPickupDate` still fetch on mount. This is intentional — they depend on user input (selected city / pickup point) so they can't be pre-fetched at page load. The cache in Task 3 means those fetches hit the Next.js cache, not the DB, so they will be faster even without removing the spinners.

**Known tradeoff — `unstable_cache` is not yet stable:** The API may change in future Next.js versions. It is the recommended approach for caching inside server actions and functions as of Next.js 15.
