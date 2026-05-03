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
import { Package, Calendar, CheckCircle, Euro, AlertCircle } from 'lucide-react'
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

  const [
    todayPickupsResult,
    activeCountResult,
    deliveredCountResult,
    recentResult,
    earningsResult,
    missedPickupsResult,
  ] = await Promise.all([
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
    // Season earnings (non-cancelled)
    admin
      .from('orders')
      .select('manager_earnings')
      .eq('city_id', cityId)
      .neq('status', 'cancelled'),
    // Missed pickups: booked orders whose pickup date is in the past
    admin
      .from('orders')
      .select('id, profiles!orders_student_id_fkey(full_name), pickup_points(name), pickup_dates(date)')
      .eq('city_id', cityId)
      .eq('status', 'booked')
      .order('created_at', { ascending: true })
      .limit(20),
  ])

  const todayPickups = todayPickupsResult.data ?? []
  const activeCount = activeCountResult.count ?? 0
  const deliveredCount = deliveredCountResult.count ?? 0
  const recent = recentResult.data ?? []

  const seasonEarnings = (earningsResult.data ?? []).reduce(
    (sum, o) => sum + (o.manager_earnings ?? 0),
    0,
  )
  const missedPickups = (missedPickupsResult.data ?? []).filter(
    (o): o is typeof o & { pickup_dates: { date: string } } =>
      !!o.pickup_dates?.date && o.pickup_dates.date < today,
  )

  const cityParam = city ? `?city=${city}` : ''

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard manager</h1>
        <p className="text-gray-500 text-sm mt-1">Panoramica della città</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Package} label="Ordini attivi" value={activeCount} color="blue" />
        <StatCard icon={CheckCircle} label="Consegnati" value={deliveredCount} color="green" />
        <StatCard icon={Calendar} label="Ritiri oggi" value={todayPickups.length} color="orange" />
        <StatCard icon={Euro} label="Guadagno stagione" value={formatPrice(seasonEarnings)} color="green" />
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

      {missedPickups.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-red-800 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              {missedPickups.length} {missedPickups.length === 1 ? 'ritiro non completato' : 'ritiri non completati'}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <p className="text-xs text-red-600 mb-2">
              Ordini in stato &quot;Prenotato&quot; con data ritiro già passata.
            </p>
            {missedPickups.map((order) => (
              <Link
                key={order.id}
                href={`/gestione/ordini/${order.id}${cityParam}`}
                className="flex items-center gap-3 p-3 bg-white rounded-lg hover:shadow-sm transition-shadow"
              >
                <div className="flex-1">
                  <p className="font-medium text-sm text-gray-900">{order.profiles?.full_name}</p>
                  <p className="text-xs text-gray-400">
                    {order.pickup_points?.name} · {order.pickup_dates?.date ? formatItalianDate(order.pickup_dates.date) : '—'}
                  </p>
                </div>
                <OrderStatusBadge status="booked" />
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
  icon: React.ElementType; label: string; value: number | string; color: 'blue' | 'green' | 'orange'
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

