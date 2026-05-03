import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatPrice } from '@/lib/utils/pricing'
import { BOX_SIZES, ORDER_STATUS_CONFIG, PAYMENT_METHOD_CONFIG } from '@/lib/utils/constants'
import { TrendingUp, Package, Euro, Clock } from 'lucide-react'
import type { BoxSize, OrderStatus, PaymentMethod } from '@/lib/supabase/types'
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
    .select('status, total_price, manager_earnings, paid_at, payment_method, order_items(box_size, quantity)')
    .eq('city_id', cityId)
    .neq('status', 'cancelled')

  const allOrders = orders ?? []

  const totalRevenue = allOrders.reduce((s, o) => s + o.total_price, 0)
  const totalEarnings = allOrders.reduce((s, o) => s + o.manager_earnings, 0)
  const deliveredEarnings = allOrders
    .filter(o => o.status === 'delivered')
    .reduce((s, o) => s + o.manager_earnings, 0)
  const pendingEarnings = totalEarnings - deliveredEarnings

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

  // Payment stats
  const paidOrders = allOrders.filter(o => o.paid_at !== null)
  const unpaidDeliveredOrders = allOrders.filter(o => o.status === 'delivered' && !o.paid_at)

  const totalIncassato = paidOrders.reduce((sum, o) => sum + o.total_price, 0)
  const totalDaIncassare = unpaidDeliveredOrders.reduce((sum, o) => sum + o.total_price, 0)

  const methodBreakdown = (Object.entries(PAYMENT_METHOD_CONFIG) as [PaymentMethod, { label: string }][]).map(([method, config]) => ({
    method,
    label: config.label,
    count: paidOrders.filter(o => o.payment_method === method).length,
    total: paidOrders.filter(o => o.payment_method === method).reduce((s, o) => s + o.total_price, 0),
  })).filter(m => m.count > 0)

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
        <Card className="col-span-2">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-50 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
            <div className="flex-1">
              <p className="text-2xl font-bold text-gray-900">{formatPrice(pendingEarnings)}</p>
              <p className="text-xs text-gray-400">Da incassare (ordini in corso)</p>
            </div>
            <p className="text-xs text-gray-400 text-right max-w-[140px]">
              Pagamento cash alla riconsegna
            </p>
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
              <span className="text-gray-600">
                {ORDER_STATUS_CONFIG[status as OrderStatus]?.label ?? status}
              </span>
              <span className="font-semibold text-gray-900">{count}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Sezione Pagamenti */}
      <div className="mt-2">
        <h2 className="text-lg font-semibold mb-4">Pagamenti</h2>
        <div className="grid grid-cols-2 gap-4">
          {/* Card Incassato */}
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">Incassato</p>
            <p className="text-2xl font-bold text-green-600">{formatPrice(totalIncassato)}</p>
            <p className="text-xs text-muted-foreground mt-1">{paidOrders.length} ordini pagati</p>
          </div>
          {/* Card Da Incassare */}
          <div className="rounded-lg border p-4">
            <p className="text-sm text-muted-foreground">Da incassare</p>
            <p className="text-2xl font-bold text-amber-600">{formatPrice(totalDaIncassare)}</p>
            <p className="text-xs text-muted-foreground mt-1">{unpaidDeliveredOrders.length} ordini consegnati non pagati</p>
          </div>
        </div>

        {/* Breakdown per modalità */}
        {methodBreakdown.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-medium mb-2">Per modalità di pagamento</h3>
            <div className="rounded-lg border divide-y">
              {methodBreakdown.map(m => (
                <div key={m.method} className="flex items-center justify-between p-3">
                  <span className="text-sm">{m.label}</span>
                  <div className="flex gap-4 text-sm">
                    <span className="text-muted-foreground">{m.count} ordini</span>
                    <span className="font-medium">{formatPrice(m.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-400 text-center">
        Brand fee (€12/scatola) già dedotta dal guadagno lordo visualizzato.
      </p>
    </div>
  )
}
