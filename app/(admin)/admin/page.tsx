import { createAdminClient } from '@/lib/supabase/admin'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge'
import { formatPrice } from '@/lib/utils/pricing'
import { formatItalianDateShort } from '@/lib/utils/dates'
import { Package, TrendingUp, DollarSign, MapPin } from 'lucide-react'
import type { OrderStatus } from '@/lib/supabase/types'

export default async function AdminOverviewPage() {
  const admin = createAdminClient()

  // All non-cancelled orders with city info
  const { data: orders } = await admin
    .from('orders')
    .select('id, status, total_price, manager_earnings, city_id, created_at, cities(name), profiles!orders_student_id_fkey(full_name)')
    .neq('status', 'cancelled')
    .order('created_at', { ascending: false })

  // Active cities
  const { data: cities } = await admin
    .from('cities')
    .select('id, name, slug, is_active')
    .eq('is_active', true)

  // Managers with city
  const { data: managers } = await admin
    .from('profiles')
    .select('id, full_name, city_id, cities(name)')
    .eq('role', 'manager')

  // Compute stats
  const allOrders = orders ?? []
  const totalOrders = allOrders.length
  const totalRevenue = allOrders.reduce((sum, o) => sum + Number(o.total_price), 0)
  const totalEarnings = allOrders.reduce((sum, o) => sum + Number(o.manager_earnings), 0)
  const activeCities = cities?.length ?? 0

  // Per-city stats
  const cityStats = (cities ?? []).map(city => {
    const cityOrders = allOrders.filter(o => o.city_id === city.id)
    const manager = (managers ?? []).find(m => m.city_id === city.id)
    return {
      cityId: city.id,
      cityName: city.name,
      managerName: manager?.full_name ?? '—',
      orderCount: cityOrders.length,
      revenue: cityOrders.reduce((sum, o) => sum + Number(o.total_price), 0),
      earnings: cityOrders.reduce((sum, o) => sum + Number(o.manager_earnings), 0),
      delivered: cityOrders.filter(o => o.status === 'delivered').length,
    }
  })

  // Recent 10 orders
  const recentOrders = allOrders.slice(0, 10)

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Panoramica piattaforma</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Package} label="Ordini totali" value={totalOrders} color="blue" />
        <StatCard icon={TrendingUp} label="Ricavi totali" value={formatPrice(totalRevenue)} color="green" />
        <StatCard icon={DollarSign} label="Guadagni manager" value={formatPrice(totalEarnings)} color="orange" />
        <StatCard icon={MapPin} label="Città attive" value={activeCities} color="purple" />
      </div>

      {/* Manager/City table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Prestazioni per città</CardTitle>
        </CardHeader>
        <CardContent>
          {cityStats.length === 0 ? (
            <p className="text-sm text-gray-400">Nessuna città attiva</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-gray-500">
                    <th className="pb-2 font-medium">Città</th>
                    <th className="pb-2 font-medium">Manager</th>
                    <th className="pb-2 font-medium text-right">Ordini</th>
                    <th className="pb-2 font-medium text-right">Ricavi</th>
                    <th className="pb-2 font-medium text-right">Guadagni</th>
                    <th className="pb-2 font-medium text-right">Consegnati</th>
                  </tr>
                </thead>
                <tbody>
                  {cityStats.map(row => (
                    <tr key={row.cityId} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 font-medium text-gray-900">{row.cityName}</td>
                      <td className="py-3 text-gray-600">{row.managerName}</td>
                      <td className="py-3 text-right text-gray-900">{row.orderCount}</td>
                      <td className="py-3 text-right text-gray-900">{formatPrice(row.revenue)}</td>
                      <td className="py-3 text-right text-gray-900">{formatPrice(row.earnings)}</td>
                      <td className="py-3 text-right text-gray-900">{row.delivered}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent orders */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Ordini recenti</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {recentOrders.length === 0 ? (
            <p className="text-sm text-gray-400">Nessun ordine</p>
          ) : (
            recentOrders.map(order => (
              <div
                key={order.id}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm text-gray-900">
                    {(order.profiles as { full_name: string } | null)?.full_name ?? 'Studente'}
                  </p>
                  <p className="text-xs text-gray-400">
                    {(order.cities as { name: string } | null)?.name ?? '—'} · {formatItalianDateShort(order.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <OrderStatusBadge status={order.status as OrderStatus} />
                  <span className="text-sm font-semibold text-gray-900">{formatPrice(Number(order.total_price))}</span>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType
  label: string
  value: number | string
  color: 'blue' | 'green' | 'orange' | 'purple'
}) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    orange: 'bg-orange-50 text-orange-600',
    purple: 'bg-purple-50 text-purple-600',
  }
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
