import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge'
import { EmptyState } from '@/components/shared/EmptyState'
import { formatItalianDate } from '@/lib/utils/dates'
import { formatPrice } from '@/lib/utils/pricing'
import { Package, ChevronRight } from 'lucide-react'
import type { OrderStatus } from '@/lib/supabase/types'

export default async function OrdiniPage({
  searchParams,
}: {
  searchParams: Promise<{ nuovo?: string; orderId?: string }>
}) {
  const { nuovo, orderId } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: orders, error } = await supabase
    .from('orders')
    .select(`
      id, status, total_price, created_at,
      cities(name),
      pickup_points(name),
      pickup_dates(date),
      order_items(box_size, quantity)
    `)
    .eq('student_id', user.id)
    .order('created_at', { ascending: false })

  if (error) console.error('Errore caricamento ordini:', error.message, error.details)

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold text-gray-900">I miei ordini</h1>

      {nuovo === '1' && (
        <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
          <p className="font-semibold text-green-800">Prenotazione confermata!</p>
          <p className="mt-1 text-sm text-green-700">
            Il tuo ordine è stato creato correttamente ed è ora visibile nella lista qui sotto.
          </p>
          {orderId && (
            <Link href={`/ordini/${orderId}`} className="mt-3 inline-flex text-sm font-semibold text-green-800 hover:underline">
              Apri il dettaglio ordine
            </Link>
          )}
        </div>
      )}

      {!orders || orders.length === 0 ? (
        <EmptyState
          title="Nessun ordine"
          description="Non hai ancora effettuato prenotazioni."
          actionLabel="Prenota ora"
          actionHref="/prenota"
        />
      ) : (
        <div className="flex flex-col gap-3">
          {orders.map(order => (
            <Link key={order.id} href={`/ordini/${order.id}`}>
              <Card className={`cursor-pointer transition-shadow hover:shadow-md ${order.id === orderId ? 'ring-2 ring-green-200' : ''}`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate text-sm">
                        {order.pickup_points?.name ?? 'Punto di raccolta'}
                      </p>
                      <p className="text-xs text-gray-400 truncate">
                        {order.cities?.name} · {order.pickup_dates?.date ? formatItalianDate(order.pickup_dates.date) : '—'}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-300 shrink-0" />
                  </div>
                  <div className="flex items-center justify-between mt-2 pl-12">
                    <OrderStatusBadge status={order.status as OrderStatus} />
                    <p className="text-sm font-semibold text-gray-900">{formatPrice(order.total_price)}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
