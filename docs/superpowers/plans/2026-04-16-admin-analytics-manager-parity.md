# Admin Analytics + Manager Parity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add analytics dashboard at `/admin/analytics` and allow admin to manage all manager pages with a city selector.

**Architecture:** Admin parity works by allowing `role=admin` in manager layout, rendering `AdminSidebar` + a city banner with dropdown instead of `ManagerSidebar`. A `resolveCityId()` helper reads city from `?city=` slug for admin or from `profile.city_id` for manager. Analytics are computed server-side with `Promise.all` queries using `adminClient`, then passed as props to `'use client'` Recharts chart components.

**Tech Stack:** Next.js 15 App Router, Supabase (adminClient for bypassing RLS), Recharts v2, date-fns v4, Tailwind v4.

---

## File Map

### New files
- `lib/utils/city-resolver.ts` — `resolveCityId()` helper
- `components/admin/AdminCityBanner.tsx` — city selector + back-link banner for admin in manager pages
- `app/(manager)/gestione/ritiri/_components/RititiClient.tsx` — client form extracted from ritiri page
- `app/(manager)/gestione/consegne/_components/ConsegneClient.tsx` — client form extracted from consegne page
- `components/admin/analytics/KpiCards.tsx` — 4 KPI stat cards (server-renderable)
- `components/admin/analytics/RevenueByCity.tsx` — Recharts BarChart ('use client')
- `components/admin/analytics/OrdersByStatus.tsx` — Recharts PieChart ('use client')
- `components/admin/analytics/BoxDistribution.tsx` — Recharts BarChart horizontal ('use client')
- `components/admin/analytics/ForecastCard.tsx` — progress bar card ('use client')
- `app/(admin)/admin/analytics/page.tsx` — server component, analytics page

### Modified files
- `lib/actions/pickup-dates.ts` — allow admin role in createPickupDate, deletePickupDate, createDeliveryDate
- `app/(manager)/layout.tsx` — allow admin, conditional sidebar + banner
- `app/(manager)/gestione/page.tsx` — use resolveCityId, accept searchParams.city
- `app/(manager)/gestione/ordini/page.tsx` — use resolveCityId, accept searchParams.city
- `app/(manager)/gestione/ordini/[orderId]/page.tsx` — allow admin role
- `app/(manager)/gestione/ritiri/page.tsx` — convert to server component
- `app/(manager)/gestione/consegne/page.tsx` — convert to server component
- `app/(manager)/gestione/riepilogo/page.tsx` — allow admin, use resolveCityId
- `lib/utils/constants.ts` — add ROUTES.adminAnalytics
- `components/layout/AdminSidebar.tsx` — add Analytics nav item
- `lib/actions/admin.ts` — add getAnalyticsData()

---

## Task 1: Install recharts

**Files:** `package.json`

- [ ] **Step 1: Install**

```bash
npm install recharts
```

Expected: recharts added to dependencies. `npm ls recharts` shows version ~2.x.

- [ ] **Step 2: Verify TypeScript types work**

```bash
npx tsc --noEmit
```

Expected: 0 errors (recharts ships its own types).

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install recharts for analytics charts"
```

---

## Task 2: `resolveCityId` helper

**Files:**
- Create: `lib/utils/city-resolver.ts`

- [ ] **Step 1: Create the helper**

```typescript
// lib/utils/city-resolver.ts
import { createAdminClient } from '@/lib/supabase/admin'

/**
 * Resolves the city_id to use for manager-page queries.
 * - For manager: reads city_id from their profile (citySlug ignored).
 * - For admin: resolves city_id from the ?city= slug param.
 * Returns null if city cannot be resolved.
 */
export async function resolveCityId(
  userId: string,
  role: string,
  citySlug?: string
): Promise<string | null> {
  const admin = createAdminClient()

  if (role === 'admin') {
    if (!citySlug) return null
    const { data } = await admin
      .from('cities')
      .select('id')
      .eq('slug', citySlug)
      .eq('is_active', true)
      .single()
    return data?.id ?? null
  }

  // manager
  const { data } = await admin
    .from('profiles')
    .select('city_id')
    .eq('id', userId)
    .single()
  return data?.city_id ?? null
}
```

- [ ] **Step 2: Verify build**

```bash
npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add lib/utils/city-resolver.ts
git commit -m "feat: add resolveCityId helper for admin manager parity"
```

---

## Task 3: Update pickup-dates actions to allow admin

**Files:**
- Modify: `lib/actions/pickup-dates.ts`

- [ ] **Step 1: Update all four actions**

Replace the entire content of `lib/actions/pickup-dates.ts`:

```typescript
'use server'

import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { revalidatePath } from 'next/cache'

async function requireManagerOrAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non autenticato')

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('role, city_id')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'manager' && profile?.role !== 'admin')
    throw new Error('Permesso negato')

  return { role: profile.role, cityId: profile.city_id }
}

export async function createPickupDate(data: {
  pickupPointId: string
  date: string
  timeSlotStart: string
  timeSlotEnd: string
  maxCapacity: number
}) {
  const { role, cityId } = await requireManagerOrAdmin()
  const admin = createAdminClient()

  // Verify pickup point belongs to the right city
  const { data: point } = await admin
    .from('pickup_points')
    .select('city_id')
    .eq('id', data.pickupPointId)
    .single()

  if (!point) throw new Error('Punto di raccolta non trovato')
  // For manager: must own the city. For admin: no restriction.
  if (role === 'manager' && point.city_id !== cityId)
    throw new Error('Permesso negato')

  const { error } = await admin.from('pickup_dates').insert({
    pickup_point_id: data.pickupPointId,
    date: data.date,
    time_slot_start: data.timeSlotStart,
    time_slot_end: data.timeSlotEnd,
    max_capacity: data.maxCapacity,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/gestione/ritiri')
}

export async function deletePickupDate(id: string) {
  await requireManagerOrAdmin()
  const admin = createAdminClient()
  const { error } = await admin.from('pickup_dates').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/gestione/ritiri')
}

export async function createDeliveryDate(data: {
  cityId: string
  date: string
  notes: string
}) {
  const { role, cityId: callerCityId } = await requireManagerOrAdmin()
  const admin = createAdminClient()

  // Manager can only create for their own city
  if (role === 'manager' && callerCityId !== data.cityId)
    throw new Error('Permesso negato')

  const { error } = await admin.from('delivery_dates').insert({
    city_id: data.cityId,
    date: data.date,
    notes: data.notes || null,
  })

  if (error) throw new Error(error.message)
  revalidatePath('/gestione/consegne')
}

export async function deleteDeliveryDate(id: string) {
  await requireManagerOrAdmin()
  const admin = createAdminClient()
  const { error } = await admin.from('delivery_dates').delete().eq('id', id)
  if (error) throw new Error(error.message)
  revalidatePath('/gestione/consegne')
}
```

- [ ] **Step 2: Verify build**

```bash
npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add lib/actions/pickup-dates.ts
git commit -m "feat: allow admin role in pickup/delivery date actions"
```

---

## Task 4: `AdminCityBanner` component

**Files:**
- Create: `components/admin/AdminCityBanner.tsx`

- [ ] **Step 1: Create the component**

```typescript
// components/admin/AdminCityBanner.tsx
'use client'

import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, Building2 } from 'lucide-react'

type City = { id: string; name: string; slug: string }

export function AdminCityBanner({ cities }: { cities: City[] }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentCity = searchParams.get('city') ?? ''

  function handleCityChange(slug: string) {
    if (!slug) return
    // Preserve path (ordini, ritiri, ecc.) but replace city param
    router.push(`${pathname}?city=${slug}`)
  }

  return (
    <div className="bg-amber-50 border-b border-amber-200 px-6 py-3 flex items-center gap-4">
      <Building2 className="w-4 h-4 text-amber-700 shrink-0" />
      <span className="text-sm font-medium text-amber-800 shrink-0">Gestione città:</span>
      <select
        value={currentCity}
        onChange={e => handleCityChange(e.target.value)}
        className="text-sm border border-amber-300 rounded-md px-2 py-1 bg-white text-amber-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
      >
        <option value="">— Seleziona città —</option>
        {cities.map(c => (
          <option key={c.id} value={c.slug}>{c.name}</option>
        ))}
      </select>
      <Link
        href="/admin"
        className="ml-auto flex items-center gap-1 text-sm text-amber-700 hover:text-amber-900 hover:underline"
      >
        <ChevronLeft className="w-3.5 h-3.5" />
        Pannello admin
      </Link>
    </div>
  )
}
```

- [ ] **Step 2: Verify build**

```bash
npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add components/admin/AdminCityBanner.tsx
git commit -m "feat: add AdminCityBanner component for admin manager parity"
```

---

## Task 5: Update `(manager)/layout.tsx`

**Files:**
- Modify: `app/(manager)/layout.tsx`

- [ ] **Step 1: Replace layout**

```typescript
// app/(manager)/layout.tsx
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { ManagerSidebar } from '@/components/layout/ManagerSidebar'
import { AdminSidebar } from '@/components/layout/AdminSidebar'
import { AdminCityBanner } from '@/components/admin/AdminCityBanner'

export default async function ManagerLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const role = headersList.get('x-user-role')

  if (role !== 'manager' && role !== 'admin') redirect('/dashboard')

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('full_name, city_id, cities(name)')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')

  if (role === 'admin') {
    const { data: cities } = await admin
      .from('cities')
      .select('id, name, slug')
      .eq('is_active', true)
      .order('name')

    return (
      <div className="flex min-h-screen bg-gray-50">
        <AdminSidebar userName={profile.full_name ?? ''} />
        <div className="flex flex-col flex-1">
          <AdminCityBanner cities={cities ?? []} />
          <main className="flex-1 p-6 md:p-8">{children}</main>
        </div>
      </div>
    )
  }

  // Manager
  if (!profile.city_id) redirect('/login')
  const cityName = (profile?.cities as { name: string } | null)?.name ?? 'Città'

  return (
    <div className="flex min-h-screen bg-gray-50">
      <ManagerSidebar userName={profile.full_name ?? ''} cityName={cityName} />
      <main className="flex-1 p-6 md:p-8">{children}</main>
    </div>
  )
}
```

- [ ] **Step 2: Verify build**

```bash
npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add app/\(manager\)/layout.tsx
git commit -m "feat: allow admin role in manager layout with city selector"
```

---

## Task 6: Update `gestione/page.tsx` (manager dashboard)

**Files:**
- Modify: `app/(manager)/gestione/page.tsx`

- [ ] **Step 1: Update page to accept `?city=` and use `resolveCityId`**

Replace the entire file:

```typescript
// app/(manager)/gestione/page.tsx
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge'
import { formatItalianDate } from '@/lib/utils/dates'
import { formatPrice } from '@/lib/utils/pricing'
import { Package, Calendar, CheckCircle } from 'lucide-react'
import { resolveCityId } from '@/lib/utils/city-resolver'
import type { OrderStatus } from '@/lib/supabase/types'

export default async function GestionePage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>
}) {
  const { city } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const role = headersList.get('x-user-role') ?? ''

  const cityId = await resolveCityId(user.id, role, city)

  if (!cityId) {
    if (role === 'admin') {
      return (
        <div className="flex flex-col gap-6 max-w-4xl">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard manager</h1>
          <p className="text-gray-500">Seleziona una città dalla barra in alto per gestirla.</p>
        </div>
      )
    }
    redirect('/login')
  }

  const admin = createAdminClient()
  const today = new Date().toISOString().split('T')[0]

  const [todayPickupsResult, activeCountResult, deliveredCountResult, recentResult] =
    await Promise.all([
      admin
        .from('orders')
        .select(`id, status, profiles!orders_student_id_fkey(full_name), pickup_points(name), pickup_dates(date), order_items(box_size, quantity)`)
        .eq('city_id', cityId)
        .eq('status', 'booked')
        .eq('pickup_dates.date', today),
      admin
        .from('orders')
        .select('id', { count: 'exact', head: true })
        .eq('city_id', cityId)
        .in('status', ['booked', 'picked_up', 'in_storage', 'out_for_delivery']),
      admin
        .from('orders')
        .select('id', { count: 'exact', head: true })
        .eq('city_id', cityId)
        .eq('status', 'delivered'),
      admin
        .from('orders')
        .select(`id, status, total_price, created_at, profiles!orders_student_id_fkey(full_name), pickup_dates(date)`)
        .eq('city_id', cityId)
        .order('created_at', { ascending: false })
        .limit(8),
    ])

  const todayPickups = todayPickupsResult.data ?? []
  const activeCount = activeCountResult.count ?? 0
  const deliveredCount = deliveredCountResult.count ?? 0
  const recent = recentResult.data ?? []

  const cityParam = city ? `?city=${city}` : ''

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard manager</h1>
        <p className="text-gray-500 text-sm mt-1">Panoramica della città</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <StatCard icon={Package} label="Ordini attivi" value={activeCount} color="blue" />
        <StatCard icon={CheckCircle} label="Consegnati" value={deliveredCount} color="green" />
        <StatCard icon={Calendar} label="Ritiri oggi" value={todayPickups.length} color="orange" />
      </div>

      {todayPickups.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-orange-800">Ritiri di oggi</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            {todayPickups.map(order => (
              <Link
                key={order.id}
                href={`/gestione/ordini/${order.id}${cityParam}`}
                className="flex items-center gap-3 p-3 bg-white rounded-lg hover:shadow-sm transition-shadow"
              >
                <div className="flex-1">
                  <p className="font-medium text-sm text-gray-900">{order.profiles?.full_name}</p>
                  <p className="text-xs text-gray-400">{order.pickup_points?.name}</p>
                </div>
                <OrderStatusBadge status={order.status as OrderStatus} />
              </Link>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <CardTitle className="text-base">Ordini recenti</CardTitle>
          <Link href={`/gestione/ordini${cityParam}`} className="text-sm text-blue-600 hover:underline">
            Vedi tutti
          </Link>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {recent.map(order => (
            <Link
              key={order.id}
              href={`/gestione/ordini/${order.id}${cityParam}`}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-gray-900">{order.profiles?.full_name}</p>
                <p className="text-xs text-gray-400">
                  {order.pickup_dates?.date ? formatItalianDate(order.pickup_dates.date) : 'Data da definire'}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <OrderStatusBadge status={order.status as OrderStatus} />
                <span className="text-sm font-semibold text-gray-900">{formatPrice(order.total_price)}</span>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({
  icon: Icon, label, value, color,
}: {
  icon: React.ElementType; label: string; value: number; color: 'blue' | 'green' | 'orange'
}) {
  const colors = { blue: 'bg-blue-50 text-blue-600', green: 'bg-green-50 text-green-600', orange: 'bg-orange-50 text-orange-600' }
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-400">{label}</p>
        </div>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Verify build**

```bash
npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add app/\(manager\)/gestione/page.tsx
git commit -m "feat: admin can view manager dashboard with city selector"
```

---

## Task 7: Update `gestione/ordini/page.tsx`

**Files:**
- Modify: `app/(manager)/gestione/ordini/page.tsx`

- [ ] **Step 1: Update page**

Replace entire file:

```typescript
// app/(manager)/gestione/ordini/page.tsx
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import Link from 'next/link'
import { OrdersBulkList } from '@/components/manager/OrdersBulkList'
import { ExportCsvButton } from '@/components/manager/ExportCsvButton'
import { resolveCityId } from '@/lib/utils/city-resolver'

export default async function OrdiniManagerPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; city?: string }>
}) {
  const { status, city } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const role = headersList.get('x-user-role') ?? ''

  const cityId = await resolveCityId(user.id, role, city)

  if (!cityId) {
    if (role === 'admin') {
      return (
        <div className="flex flex-col gap-6 max-w-4xl">
          <h1 className="text-2xl font-bold text-gray-900">Tutti gli ordini</h1>
          <p className="text-gray-500">Seleziona una città dalla barra in alto per gestirla.</p>
        </div>
      )
    }
    redirect('/login')
  }

  const admin = createAdminClient()
  const cityParam = city ? `&city=${city}` : ''

  let query = admin
    .from('orders')
    .select(`
      id, status, total_price, created_at, manager_earnings,
      profiles!orders_student_id_fkey(full_name, phone),
      pickup_points(name),
      pickup_dates(date)
    `)
    .eq('city_id', cityId)
    .order('created_at', { ascending: false })

  if (status) query = query.eq('status', status)

  const { data: orders } = await query

  const statuses = [
    { value: '', label: 'Tutti' },
    { value: 'booked', label: 'Prenotati' },
    { value: 'picked_up', label: 'Ritirati' },
    { value: 'in_storage', label: 'In deposito' },
    { value: 'out_for_delivery', label: 'In consegna' },
    { value: 'delivered', label: 'Consegnati' },
    { value: 'cancelled', label: 'Annullati' },
  ]

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Tutti gli ordini</h1>
        <ExportCsvButton />
      </div>

      <div className="flex flex-wrap gap-2">
        {statuses.map(({ value, label }) => (
          <Link
            key={value}
            href={value ? `/gestione/ordini?status=${value}${cityParam}` : `/gestione/ordini${city ? `?city=${city}` : ''}`}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              (status ?? '') === value
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400'
            }`}
          >
            {label}
          </Link>
        ))}
      </div>

      <OrdersBulkList orders={orders ?? []} />
    </div>
  )
}
```

- [ ] **Step 2: Verify build**

```bash
npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add app/\(manager\)/gestione/ordini/page.tsx
git commit -m "feat: admin can view manager orders list with city selector"
```

---

## Task 8: Update `gestione/ordini/[orderId]/page.tsx`

**Files:**
- Modify: `app/(manager)/gestione/ordini/[orderId]/page.tsx`

- [ ] **Step 1: Read the current file**

Read `app/(manager)/gestione/ordini/[orderId]/page.tsx` lines 25-35 to find the role check.

- [ ] **Step 2: Replace role check to allow admin**

Find this block:
```typescript
  const { data: profile } = await supabase
    .from('profiles')
    .select('city_id, role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'manager') redirect('/dashboard')
```

Replace with:
```typescript
  const headersList = await headers()
  const role = headersList.get('x-user-role') ?? ''
  if (role !== 'manager' && role !== 'admin') redirect('/dashboard')
```

Also add `import { headers } from 'next/headers'` at the top if not present.

- [ ] **Step 3: Verify build**

```bash
npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add "app/(manager)/gestione/ordini/[orderId]/page.tsx"
git commit -m "feat: allow admin to view manager order detail"
```

---

## Task 9: Refactor `gestione/ritiri/page.tsx` to server+client

**Files:**
- Modify: `app/(manager)/gestione/ritiri/page.tsx` (convert to server component)
- Create: `app/(manager)/gestione/ritiri/_components/RititiClient.tsx`

- [ ] **Step 1: Create the client component**

```typescript
// app/(manager)/gestione/ritiri/_components/RititiClient.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createPickupDate, deletePickupDate } from '@/lib/actions/pickup-dates'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { formatItalianDate, formatTimeSlot } from '@/lib/utils/dates'
import { toast } from 'sonner'
import { Trash2, Plus, Users } from 'lucide-react'
import type { PickupPoint, PickupDate } from '@/lib/supabase/types'

type PickupDateWithPoint = PickupDate & { pickup_points: { name: string } }

export function RititiClient({
  initialPoints,
  initialDates,
}: {
  initialPoints: PickupPoint[]
  initialDates: PickupDateWithPoint[]
}) {
  const router = useRouter()
  const [form, setForm] = useState({
    pickupPointId: initialPoints[0]?.id ?? '',
    date: '',
    timeSlotStart: '09:00',
    timeSlotEnd: '13:00',
    maxCapacity: 20,
  })
  const [saving, setSaving] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await createPickupDate(form)
      toast.success('Data aggiunta')
      setForm(f => ({ ...f, date: '' }))
      router.refresh()
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await deletePickupDate(id)
      toast.success('Data eliminata')
      router.refresh()
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Date di ritiro</h1>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Plus className="w-4 h-4" /> Aggiungi data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Punto di raccolta</Label>
              <Select value={form.pickupPointId} onValueChange={v => setForm(f => ({ ...f, pickupPointId: v ?? '' }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleziona punto" />
                </SelectTrigger>
                <SelectContent>
                  {initialPoints.map(p => (
                    <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="flex flex-col gap-1.5">
                <Label>Data</Label>
                <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required min={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Dalle</Label>
                <Input type="time" value={form.timeSlotStart} onChange={e => setForm(f => ({ ...f, timeSlotStart: e.target.value }))} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Alle</Label>
                <Input type="time" value={form.timeSlotEnd} onChange={e => setForm(f => ({ ...f, timeSlotEnd: e.target.value }))} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Capacità massima</Label>
              <Input type="number" min={1} max={100} value={form.maxCapacity} onChange={e => setForm(f => ({ ...f, maxCapacity: parseInt(e.target.value) || 20 }))} />
            </div>
            <Button type="submit" disabled={saving || !form.pickupPointId || !form.date}>
              {saving ? 'Salvataggio...' : 'Aggiungi data'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        {initialDates.length === 0 ? (
          <p className="text-sm text-gray-400">Nessuna data configurata.</p>
        ) : (
          initialDates.map(d => (
            <div key={d.id} className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200">
              <div className="flex-1">
                <p className="font-medium text-gray-900">{formatItalianDate(d.date)}</p>
                <p className="text-sm text-gray-400">
                  {d.pickup_points?.name} · {formatTimeSlot(d.time_slot_start, d.time_slot_end)}
                </p>
              </div>
              <div className="flex items-center gap-1 text-xs text-gray-400">
                <Users className="w-3 h-3" />
                {d.booked_count}/{d.max_capacity}
              </div>
              {d.booked_count === 0 && (
                <ConfirmDialog
                  trigger={
                    <button className="text-gray-300 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  }
                  title="Elimina data"
                  description="Sei sicuro di voler eliminare questa data di ritiro?"
                  confirmLabel="Elimina"
                  destructive
                  onConfirm={() => handleDelete(d.id)}
                />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Convert page to server component**

Replace entire `app/(manager)/gestione/ritiri/page.tsx`:

```typescript
// app/(manager)/gestione/ritiri/page.tsx
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { resolveCityId } from '@/lib/utils/city-resolver'
import { RititiClient } from './_components/RititiClient'
import type { PickupDate, PickupPoint } from '@/lib/supabase/types'

type PickupDateWithPoint = PickupDate & { pickup_points: { name: string } }

export default async function RititiPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>
}) {
  const { city } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const role = headersList.get('x-user-role') ?? ''

  const cityId = await resolveCityId(user.id, role, city)

  if (!cityId) {
    if (role === 'admin') {
      return (
        <div className="flex flex-col gap-6 max-w-2xl">
          <h1 className="text-2xl font-bold text-gray-900">Date di ritiro</h1>
          <p className="text-gray-500">Seleziona una città dalla barra in alto per gestirla.</p>
        </div>
      )
    }
    redirect('/login')
  }

  const admin = createAdminClient()

  const { data: points } = await admin
    .from('pickup_points')
    .select('*')
    .eq('city_id', cityId)
    .eq('is_active', true)
    .order('name')

  const pointIds = (points ?? []).map(p => p.id)
  const { data: dates } = pointIds.length > 0
    ? await admin
        .from('pickup_dates')
        .select('*, pickup_points(name)')
        .in('pickup_point_id', pointIds)
        .order('date')
    : { data: [] }

  return (
    <RititiClient
      initialPoints={(points ?? []) as PickupPoint[]}
      initialDates={(dates ?? []) as PickupDateWithPoint[]}
    />
  )
}
```

- [ ] **Step 3: Verify build**

```bash
npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add "app/(manager)/gestione/ritiri/page.tsx" "app/(manager)/gestione/ritiri/_components/RititiClient.tsx"
git commit -m "feat: refactor ritiri page to server+client, admin support"
```

---

## Task 10: Refactor `gestione/consegne/page.tsx` to server+client

**Files:**
- Modify: `app/(manager)/gestione/consegne/page.tsx`
- Create: `app/(manager)/gestione/consegne/_components/ConsegneClient.tsx`

- [ ] **Step 1: Create client component**

```typescript
// app/(manager)/gestione/consegne/_components/ConsegneClient.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createDeliveryDate, deleteDeliveryDate } from '@/lib/actions/pickup-dates'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { formatItalianDate } from '@/lib/utils/dates'
import { toast } from 'sonner'
import { Trash2, Plus } from 'lucide-react'
import type { DeliveryDate } from '@/lib/supabase/types'

export function ConsegneClient({
  cityId,
  initialDates,
}: {
  cityId: string
  initialDates: DeliveryDate[]
}) {
  const router = useRouter()
  const [form, setForm] = useState({ date: '', notes: '' })
  const [saving, setSaving] = useState(false)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await createDeliveryDate({ cityId, date: form.date, notes: form.notes })
      toast.success('Data aggiunta')
      setForm({ date: '', notes: '' })
      router.refresh()
    } catch (err) {
      toast.error((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteDeliveryDate(id)
      toast.success('Data eliminata')
      router.refresh()
    } catch (err) {
      toast.error((err as Error).message)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Date di consegna</h1>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Plus className="w-4 h-4" /> Aggiungi data
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label>Data consegna</Label>
              <Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Note <span className="text-gray-400 font-normal">(orari, istruzioni)</span></Label>
              <Textarea
                placeholder="Es: Mattina 9-13, Pomeriggio 15-19. Porta in portineria."
                value={form.notes}
                onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                rows={2}
              />
            </div>
            <Button type="submit" disabled={saving || !form.date}>
              {saving ? 'Salvataggio...' : 'Aggiungi data'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="flex flex-col gap-3">
        {initialDates.length === 0 ? (
          <p className="text-sm text-gray-400">Nessuna data di consegna configurata.</p>
        ) : (
          initialDates.map(d => (
            <div key={d.id} className="flex items-start gap-3 p-4 bg-white rounded-xl border border-gray-200">
              <div className="flex-1">
                <p className="font-medium text-gray-900">{formatItalianDate(d.date)}</p>
                {d.notes && <p className="text-sm text-gray-400 mt-0.5">{d.notes}</p>}
              </div>
              <ConfirmDialog
                trigger={
                  <button className="text-gray-300 hover:text-red-500 transition-colors mt-0.5">
                    <Trash2 className="w-4 h-4" />
                  </button>
                }
                title="Elimina data"
                description="Elimina questa data di consegna?"
                confirmLabel="Elimina"
                destructive
                onConfirm={() => handleDelete(d.id)}
              />
            </div>
          ))
        )}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Convert page to server component**

Replace entire `app/(manager)/gestione/consegne/page.tsx`:

```typescript
// app/(manager)/gestione/consegne/page.tsx
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { resolveCityId } from '@/lib/utils/city-resolver'
import { ConsegneClient } from './_components/ConsegneClient'

export default async function ConsegnePage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>
}) {
  const { city } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const role = headersList.get('x-user-role') ?? ''

  const cityId = await resolveCityId(user.id, role, city)

  if (!cityId) {
    if (role === 'admin') {
      return (
        <div className="flex flex-col gap-6 max-w-2xl">
          <h1 className="text-2xl font-bold text-gray-900">Date di consegna</h1>
          <p className="text-gray-500">Seleziona una città dalla barra in alto per gestirla.</p>
        </div>
      )
    }
    redirect('/login')
  }

  const admin = createAdminClient()
  const { data: dates } = await admin
    .from('delivery_dates')
    .select('*')
    .eq('city_id', cityId)
    .order('date')

  return <ConsegneClient cityId={cityId} initialDates={dates ?? []} />
}
```

- [ ] **Step 3: Verify build**

```bash
npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add "app/(manager)/gestione/consegne/page.tsx" "app/(manager)/gestione/consegne/_components/ConsegneClient.tsx"
git commit -m "feat: refactor consegne page to server+client, admin support"
```

---

## Task 11: Update `gestione/riepilogo/page.tsx`

**Files:**
- Modify: `app/(manager)/gestione/riepilogo/page.tsx`

- [ ] **Step 1: Update page — allow admin, use resolveCityId**

Find and replace the auth + redirect block at the top (lines 10-21) with:

```typescript
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const role = headersList.get('x-user-role') ?? ''

  const cityId = await resolveCityId(user.id, role, searchParams && (await searchParams as { city?: string }).city)
```

Wait — riepilogo currently doesn't accept searchParams. We need to add that. Full replacement:

Replace entire `app/(manager)/gestione/riepilogo/page.tsx`:

```typescript
// app/(manager)/gestione/riepilogo/page.tsx
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatPrice } from '@/lib/utils/pricing'
import { BOX_SIZES } from '@/lib/utils/constants'
import { TrendingUp, Package, Euro } from 'lucide-react'
import type { BoxSize } from '@/lib/supabase/types'
import { ExportCsvButton } from '@/components/manager/ExportCsvButton'
import { resolveCityId } from '@/lib/utils/city-resolver'

export default async function RiepilogoPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string }>
}) {
  const { city } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const role = headersList.get('x-user-role') ?? ''

  const cityId = await resolveCityId(user.id, role, city)

  if (!cityId) {
    if (role === 'admin') {
      return (
        <div className="flex flex-col gap-6 max-w-2xl">
          <h1 className="text-2xl font-bold text-gray-900">Riepilogo stagione</h1>
          <p className="text-gray-500">Seleziona una città dalla barra in alto per gestirla.</p>
        </div>
      )
    }
    redirect('/login')
  }

  const admin = createAdminClient()
  const { data: orders } = await admin
    .from('orders')
    .select('status, total_price, manager_earnings, order_items(box_size, quantity)')
    .eq('city_id', cityId)
    .neq('status', 'cancelled')

  const allOrders = orders ?? []

  const totalRevenue = allOrders.reduce((s, o) => s + o.total_price, 0)
  const totalEarnings = allOrders.reduce((s, o) => s + o.manager_earnings, 0)
  const deliveredEarnings = allOrders
    .filter(o => o.status === 'delivered')
    .reduce((s, o) => s + o.manager_earnings, 0)

  const boxCounts: Record<BoxSize, number> = { small: 0, medium: 0, large: 0 }
  for (const order of allOrders) {
    for (const item of (order.order_items ?? []) as { box_size: BoxSize; quantity: number }[]) {
      boxCounts[item.box_size] += item.quantity
    }
  }

  const statusCounts = allOrders.reduce((acc: Record<string, number>, o) => {
    acc[o.status] = (acc[o.status] ?? 0) + 1
    return acc
  }, {})

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Riepilogo stagione</h1>
          <p className="text-gray-400 text-sm">Dati aggiornati in tempo reale</p>
        </div>
        <ExportCsvButton />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <Package className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{allOrders.length}</p>
              <p className="text-xs text-gray-400">Ordini totali</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{formatPrice(totalEarnings)}</p>
              <p className="text-xs text-gray-400">Guadagno lordo totale</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center">
              <Euro className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{formatPrice(totalRevenue)}</p>
              <p className="text-xs text-gray-400">Fatturato totale</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center">
              <Euro className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{formatPrice(deliveredEarnings)}</p>
              <p className="text-xs text-gray-400">Già incassato</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Scatole per taglia</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {(Object.entries(boxCounts) as [BoxSize, number][]).map(([size, count]) => (
            <div key={size} className="flex items-center gap-3">
              <div className="w-20 shrink-0">
                <span className="text-sm font-medium text-gray-700">{BOX_SIZES[size].label}</span>
              </div>
              <div className="flex-1 bg-gray-100 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{
                    width: `${allOrders.length > 0 ? Math.min((count / Math.max(...Object.values(boxCounts), 1)) * 100, 100) : 0}%`,
                  }}
                />
              </div>
              <span className="text-sm font-semibold text-gray-900 w-8 text-right">{count}</span>
              <span className="text-xs text-green-600 w-20 text-right">{formatPrice(BOX_SIZES[size].managerEarnings * count)}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Stato ordini</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2 text-sm">
          {Object.entries(statusCounts).map(([status, count]) => (
            <div key={status} className="flex justify-between">
              <span className="text-gray-600 capitalize">{status.replace(/_/g, ' ')}</span>
              <span className="font-semibold text-gray-900">{count}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      <p className="text-xs text-gray-400 text-center">
        Brand fee (€12/scatola) già dedotta dal guadagno lordo visualizzato.
      </p>
    </div>
  )
}
```

- [ ] **Step 2: Verify build**

```bash
npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add "app/(manager)/gestione/riepilogo/page.tsx"
git commit -m "feat: allow admin to view riepilogo with city selector"
```

---

## Task 12: Add analytics route + update AdminSidebar

**Files:**
- Modify: `lib/utils/constants.ts`
- Modify: `components/layout/AdminSidebar.tsx`

- [ ] **Step 1: Add route to constants**

In `lib/utils/constants.ts`, find:
```typescript
  admin: '/admin',
  adminCitta: '/admin/citta',
  adminManager: '/admin/manager',
  adminSconti: '/admin/sconti',
```

Replace with:
```typescript
  admin: '/admin',
  adminCitta: '/admin/citta',
  adminManager: '/admin/manager',
  adminSconti: '/admin/sconti',
  adminAnalytics: '/admin/analytics',
```

- [ ] **Step 2: Add Analytics to AdminSidebar NAV**

In `components/layout/AdminSidebar.tsx`, find:
```typescript
import { Package, LayoutDashboard, MapPin, Users, Tag, LogOut } from 'lucide-react'
```

Replace with:
```typescript
import { Package, LayoutDashboard, MapPin, Users, Tag, LogOut, BarChart2 } from 'lucide-react'
```

Then find:
```typescript
const NAV = [
  { href: ROUTES.admin, label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: ROUTES.adminCitta, label: 'Città', icon: MapPin },
  { href: ROUTES.adminManager, label: 'Manager', icon: Users },
  { href: ROUTES.adminSconti, label: 'Sconti', icon: Tag },
]
```

Replace with:
```typescript
const NAV = [
  { href: ROUTES.admin, label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: ROUTES.adminCitta, label: 'Città', icon: MapPin },
  { href: ROUTES.adminManager, label: 'Manager', icon: Users },
  { href: ROUTES.adminSconti, label: 'Sconti', icon: Tag },
  { href: ROUTES.adminAnalytics, label: 'Analytics', icon: BarChart2 },
]
```

- [ ] **Step 3: Verify build**

```bash
npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 4: Commit**

```bash
git add lib/utils/constants.ts components/layout/AdminSidebar.tsx
git commit -m "feat: add analytics route and sidebar link"
```

---

## Task 13: `getAnalyticsData()` server action

**Files:**
- Modify: `lib/actions/admin.ts`

- [ ] **Step 1: Append the function at the end of `lib/actions/admin.ts`**

```typescript
// =====================
// ANALYTICS
// =====================

export type AnalyticsData = {
  kpis: {
    totalRevenue: number
    totalOrders: number
    totalBoxes: number
    avgOrderValue: number
  }
  revenueByCity: { cityName: string; revenue: number }[]
  ordersByStatus: { status: string; label: string; count: number }[]
  boxDistribution: { size: string; label: string; count: number }[]
  forecast: {
    currentRevenue: number
    projectedRevenue: number
    percentComplete: number
    seasonEndDate: string
  }
}

export async function getAnalyticsData(): Promise<AnalyticsData> {
  const { admin } = await requireAdmin()

  const currentYear = new Date().getFullYear()
  const yearStart = `${currentYear}-01-01`
  const yearEnd = `${currentYear}-12-31`

  const [ordersResult, itemsResult] = await Promise.all([
    admin
      .from('orders')
      .select('id, status, total_price, manager_earnings, city_id, created_at, cities(name)')
      .gte('created_at', yearStart)
      .lte('created_at', yearEnd),
    admin
      .from('order_items')
      .select('box_size, quantity, order_id'),
  ])

  const orders = ordersResult.data ?? []
  const items = itemsResult.data ?? []

  // Build set of non-cancelled order IDs for box distribution
  const activeOrderIds = new Set(
    orders.filter(o => o.status !== 'cancelled').map(o => o.id)
  )

  const activeOrders = orders.filter(o => o.status !== 'cancelled')

  // KPIs
  const totalRevenue = activeOrders.reduce((s, o) => s + o.total_price, 0)
  const totalOrders = activeOrders.length
  const totalBoxes = items
    .filter(i => activeOrderIds.has(i.order_id))
    .reduce((s, i) => s + i.quantity, 0)
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

  // Revenue by city
  const cityRevenueMap: Record<string, { name: string; revenue: number }> = {}
  for (const o of activeOrders) {
    const cityName = (o.cities as { name: string } | null)?.name ?? 'Sconosciuta'
    if (!cityRevenueMap[o.city_id]) cityRevenueMap[o.city_id] = { name: cityName, revenue: 0 }
    cityRevenueMap[o.city_id].revenue += o.total_price
  }
  const revenueByCity = Object.values(cityRevenueMap)
    .map(c => ({ cityName: c.name, revenue: c.revenue }))
    .sort((a, b) => b.revenue - a.revenue)

  // Orders by status (include cancelled)
  const statusLabels: Record<string, string> = {
    booked: 'Prenotati',
    picked_up: 'Ritirati',
    in_storage: 'In deposito',
    out_for_delivery: 'In consegna',
    delivered: 'Consegnati',
    cancelled: 'Annullati',
  }
  const statusCountMap: Record<string, number> = {}
  for (const o of orders) {
    statusCountMap[o.status] = (statusCountMap[o.status] ?? 0) + 1
  }
  const ordersByStatus = Object.entries(statusCountMap).map(([status, count]) => ({
    status,
    label: statusLabels[status] ?? status,
    count,
  }))

  // Box distribution
  const boxLabels: Record<string, string> = { small: 'Small', medium: 'Medium', large: 'Large' }
  const boxCountMap: Record<string, number> = { small: 0, medium: 0, large: 0 }
  for (const item of items) {
    if (activeOrderIds.has(item.order_id)) {
      boxCountMap[item.box_size] = (boxCountMap[item.box_size] ?? 0) + item.quantity
    }
  }
  const boxDistribution = Object.entries(boxCountMap).map(([size, count]) => ({
    size,
    label: boxLabels[size] ?? size,
    count,
  }))

  // Forecast: season Apr 1 – Sep 30
  const today = new Date()
  const seasonStart = new Date(`${currentYear}-04-01`)
  const seasonEnd = new Date(`${currentYear}-09-30`)
  const daysElapsed = Math.max(1, Math.floor((today.getTime() - seasonStart.getTime()) / 86400000))
  const daysTotal = Math.floor((seasonEnd.getTime() - seasonStart.getTime()) / 86400000)
  const dailyRevenue = totalRevenue / daysElapsed
  const projectedRevenue = Math.round(dailyRevenue * daysTotal)
  const percentComplete = Math.min(100, Math.round((daysElapsed / daysTotal) * 100))

  return {
    kpis: { totalRevenue, totalOrders, totalBoxes, avgOrderValue },
    revenueByCity,
    ordersByStatus,
    boxDistribution,
    forecast: {
      currentRevenue: totalRevenue,
      projectedRevenue,
      percentComplete,
      seasonEndDate: `${currentYear}-09-30`,
    },
  }
}
```

- [ ] **Step 2: Verify build**

```bash
npx tsc --noEmit
```

Expected: 0 errors.

- [ ] **Step 3: Commit**

```bash
git add lib/actions/admin.ts
git commit -m "feat: add getAnalyticsData server action"
```

---

## Task 14: `KpiCards` component

**Files:**
- Create: `components/admin/analytics/KpiCards.tsx`

- [ ] **Step 1: Create component**

```typescript
// components/admin/analytics/KpiCards.tsx
import { formatPrice } from '@/lib/utils/pricing'
import { TrendingUp, Package, Box, Euro } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

type Kpis = {
  totalRevenue: number
  totalOrders: number
  totalBoxes: number
  avgOrderValue: number
}

export function KpiCards({ kpis }: { kpis: Kpis }) {
  const cards = [
    { label: 'Fatturato totale', value: formatPrice(kpis.totalRevenue), icon: Euro, color: 'bg-blue-50 text-blue-600' },
    { label: 'Ordini', value: kpis.totalOrders.toString(), icon: Package, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Scatole totali', value: kpis.totalBoxes.toString(), icon: Box, color: 'bg-orange-50 text-orange-600' },
    { label: 'Valore medio ordine', value: formatPrice(kpis.avgOrderValue), icon: TrendingUp, color: 'bg-green-50 text-green-600' },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, color }) => (
        <Card key={label}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-400">{label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/admin/analytics/KpiCards.tsx
git commit -m "feat: add KpiCards analytics component"
```

---

## Task 15: `RevenueByCity` chart component

**Files:**
- Create: `components/admin/analytics/RevenueByCity.tsx`

- [ ] **Step 1: Create component**

```typescript
// components/admin/analytics/RevenueByCity.tsx
'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type Props = {
  data: { cityName: string; revenue: number }[]
}

export function RevenueByCity({ data }: Props) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Fatturato per città</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 4 }}>
            <XAxis dataKey="cityName" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} tickFormatter={v => `€${v}`} />
            <Tooltip formatter={(v: number) => [`€${v.toFixed(2)}`, 'Fatturato']} />
            <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
              {data.map((_, i) => (
                <Cell key={i} fill={i === 0 ? '#F26522' : '#1A5FDB'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/admin/analytics/RevenueByCity.tsx
git commit -m "feat: add RevenueByCity chart component"
```

---

## Task 16: `OrdersByStatus` chart component

**Files:**
- Create: `components/admin/analytics/OrdersByStatus.tsx`

- [ ] **Step 1: Create component**

```typescript
// components/admin/analytics/OrdersByStatus.tsx
'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const STATUS_COLORS: Record<string, string> = {
  booked: '#1A5FDB',
  picked_up: '#F59E0B',
  in_storage: '#F26522',
  out_for_delivery: '#8B5CF6',
  delivered: '#10B981',
  cancelled: '#9CA3AF',
}

type Props = {
  data: { status: string; label: string; count: number }[]
}

export function OrdersByStatus({ data }: Props) {
  const filtered = data.filter(d => d.count > 0)

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Ordini per status</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={filtered}
              dataKey="count"
              nameKey="label"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={2}
            >
              {filtered.map((entry, i) => (
                <Cell key={i} fill={STATUS_COLORS[entry.status] ?? '#6B7280'} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number, name: string) => [v, name]} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/admin/analytics/OrdersByStatus.tsx
git commit -m "feat: add OrdersByStatus chart component"
```

---

## Task 17: `BoxDistribution` chart component

**Files:**
- Create: `components/admin/analytics/BoxDistribution.tsx`

- [ ] **Step 1: Create component**

```typescript
// components/admin/analytics/BoxDistribution.tsx
'use client'

import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const BOX_COLORS: Record<string, string> = {
  small: '#93C5FD',
  medium: '#1A5FDB',
  large: '#1E3A8A',
}

type Props = {
  data: { size: string; label: string; count: number }[]
}

export function BoxDistribution({ data }: Props) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Distribuzione scatole</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 24, left: 8, bottom: 4 }}>
            <XAxis type="number" tick={{ fontSize: 12 }} />
            <YAxis type="category" dataKey="label" tick={{ fontSize: 12 }} width={56} />
            <Tooltip formatter={(v: number) => [v, 'Scatole']} />
            <Bar dataKey="count" radius={[0, 4, 4, 0]}>
              {data.map((entry, i) => (
                <Cell key={i} fill={BOX_COLORS[entry.size] ?? '#1A5FDB'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/admin/analytics/BoxDistribution.tsx
git commit -m "feat: add BoxDistribution chart component"
```

---

## Task 18: `ForecastCard` component

**Files:**
- Create: `components/admin/analytics/ForecastCard.tsx`

- [ ] **Step 1: Create component**

```typescript
// components/admin/analytics/ForecastCard.tsx
'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp } from 'lucide-react'

type Props = {
  currentRevenue: number
  projectedRevenue: number
  percentComplete: number
  seasonEndDate: string
}

function fmt(n: number) {
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(n)
}

export function ForecastCard({ currentRevenue, projectedRevenue, percentComplete, seasonEndDate }: Props) {
  const endLabel = new Date(seasonEndDate).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-green-600" />
          Forecast stagione (fine {endLabel})
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-gray-400">Attuale</p>
            <p className="text-2xl font-bold text-gray-900">{fmt(currentRevenue)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Proiezione</p>
            <p className="text-2xl font-bold text-green-600">{fmt(projectedRevenue)}</p>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Stagione completata</span>
            <span>{percentComplete}%</span>
          </div>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all"
              style={{ width: `${percentComplete}%` }}
            />
          </div>
        </div>
        <p className="text-xs text-gray-400">
          Proiezione lineare basata sul fatturato giornaliero medio dall'inizio stagione (1 aprile).
        </p>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/admin/analytics/ForecastCard.tsx
git commit -m "feat: add ForecastCard component"
```

---

## Task 19: Analytics page

**Files:**
- Create: `app/(admin)/admin/analytics/page.tsx`

- [ ] **Step 1: Create the page**

```typescript
// app/(admin)/admin/analytics/page.tsx
import { getAnalyticsData } from '@/lib/actions/admin'
import { KpiCards } from '@/components/admin/analytics/KpiCards'
import { RevenueByCity } from '@/components/admin/analytics/RevenueByCity'
import { OrdersByStatus } from '@/components/admin/analytics/OrdersByStatus'
import { BoxDistribution } from '@/components/admin/analytics/BoxDistribution'
import { ForecastCard } from '@/components/admin/analytics/ForecastCard'

export default async function AnalyticsPage() {
  const data = await getAnalyticsData()

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-400 text-sm mt-1">Stagione {new Date().getFullYear()} · dati in tempo reale</p>
      </div>

      <KpiCards kpis={data.kpis} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <RevenueByCity data={data.revenueByCity} />
        <OrdersByStatus data={data.ordersByStatus} />
      </div>

      <BoxDistribution data={data.boxDistribution} />

      <ForecastCard {...data.forecast} />
    </div>
  )
}
```

- [ ] **Step 2: Full build check**

```bash
npm run build
```

Expected: Build succeeds, 0 errors. New route `/admin/analytics` listed in output.

- [ ] **Step 3: Commit**

```bash
git add "app/(admin)/admin/analytics/page.tsx"
git commit -m "feat: add admin analytics dashboard"
```

---

## Self-review

**Spec coverage check:**
- ✅ Admin accede a /gestione/* con selettore città (Tasks 4, 5, 6-11)
- ✅ AdminSidebar mostrata per admin in gestione (Task 5)
- ✅ AdminCityBanner con dropdown + back link (Task 4)
- ✅ Stato "nessuna città selezionata" (Tasks 6-11, tutti mostrano messaggio)
- ✅ KPI cards 4 colonne (Task 14)
- ✅ Revenue per città bar chart (Task 15)
- ✅ Ordini per status donut chart (Task 16)
- ✅ Box size distribution (Task 17)
- ✅ Forecast fine stagione (Task 18)
- ✅ Link Analytics in AdminSidebar (Task 12)
- ✅ Actions pickup-dates aggiornate per admin (Task 3)

**Type consistency:**
- `AnalyticsData` definito in Task 13, usato in Task 19 ✅
- `resolveCityId(userId, role, citySlug?)` — firma coerente in tutti i task ✅
- `RititiClient({ initialPoints, initialDates })` — firma coerente ✅
- `ConsegneClient({ cityId, initialDates })` — firma coerente ✅

**No placeholders:** Tutti i task hanno codice completo ✅
