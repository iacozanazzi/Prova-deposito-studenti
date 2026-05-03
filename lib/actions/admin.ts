'use server'

import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath, revalidateTag } from 'next/cache'

// --- Helper: verify caller is admin ---
async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Non autenticato')

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') throw new Error('Non autorizzato')
  return { admin, userId: user.id }
}

// =====================
// CITIES
// =====================

export async function createCity(name: string, slug: string) {
  const { admin } = await requireAdmin()

  const { error } = await admin
    .from('cities')
    .insert({ name: name.trim(), slug: slug.trim().toLowerCase() })

  if (error) throw new Error(error.message)
  revalidateTag('cities')
  revalidatePath('/admin/citta')
}

export async function toggleCityActive(id: string, isActive: boolean) {
  const { admin } = await requireAdmin()

  const { error } = await admin
    .from('cities')
    .update({ is_active: isActive })
    .eq('id', id)

  if (error) throw new Error(error.message)
  revalidateTag('cities')
  revalidatePath('/admin/citta')
  revalidatePath('/admin')
}

// =====================
// MANAGERS
// =====================

export async function assignManagerCity(managerId: string, cityId: string | null) {
  const { admin } = await requireAdmin()

  const { error } = await admin
    .from('profiles')
    .update({ city_id: cityId })
    .eq('id', managerId)

  if (error) throw new Error(error.message)
  revalidatePath('/admin/manager')
  revalidatePath('/admin')
}

export async function setUserRole(userId: string, role: 'student' | 'manager') {
  const { admin } = await requireAdmin()

  // Note: DB and Auth updates are not atomic. If updateUserById fails after
  // the profiles update succeeds, roles will diverge until the admin retries.
  const { error: profileError } = await admin
    .from('profiles')
    .update({ role })
    .eq('id', userId)
  if (profileError) throw new Error(profileError.message)

  const { error: authError } = await admin.auth.admin.updateUserById(userId, {
    app_metadata: { role },
  })
  if (authError) throw new Error(authError.message)

  revalidatePath('/admin/manager')
  revalidatePath('/admin')
}

// =====================
// DISCOUNT CODES
// =====================

export async function createDiscountCode(data: {
  code: string
  discountType: 'percent' | 'fixed'
  discountValue: number
  maxUses: number | null
  validFrom: string | null
  validUntil: string | null
}) {
  const { admin } = await requireAdmin()

  const { error } = await admin
    .from('discount_codes')
    .insert({
      code: data.code.trim().toUpperCase(),
      discount_type: data.discountType,
      discount_value: data.discountValue,
      max_uses: data.maxUses,
      valid_from: data.validFrom || null,
      valid_until: data.validUntil || null,
    })

  if (error) throw new Error(error.message)
  revalidatePath('/admin/sconti')
}

export async function toggleDiscountActive(id: string, isActive: boolean) {
  const { admin } = await requireAdmin()

  const { error } = await admin
    .from('discount_codes')
    .update({ is_active: isActive })
    .eq('id', id)

  if (error) throw new Error(error.message)
  revalidatePath('/admin/sconti')
}

// =====================
// PROMOTE USER
// =====================

export async function promoteToManager(email: string) {
  const { admin } = await requireAdmin()

  // Look up user via auth admin API
  const { data, error: listErr } = await admin.auth.admin.listUsers()
  if (listErr) throw new Error(listErr.message)

  const user = data.users.find(u => u.email === email.trim().toLowerCase())
  if (!user) throw new Error('Utente non trovato con questa email')

  const { error } = await admin
    .from('profiles')
    .update({ role: 'manager' })
    .eq('id', user.id)

  if (error) throw new Error(error.message)

  const { error: authError } = await admin.auth.admin.updateUserById(user.id, {
    app_metadata: { role: 'manager' },
  })
  if (authError) throw new Error(authError.message)

  revalidatePath('/admin/manager')
  revalidatePath('/admin')
}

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
