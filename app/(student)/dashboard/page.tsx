import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { OrderStatusBadge } from '@/components/shared/OrderStatusBadge'
import { EmptyState } from '@/components/shared/EmptyState'
import { formatItalianDate } from '@/lib/utils/dates'
import { formatPrice } from '@/lib/utils/pricing'
import { ArrowRight, Package, PartyPopper, CalendarClock, Boxes } from 'lucide-react'
import type { OrderStatus } from '@/lib/supabase/types'
import { DeliveryDateSelectionCard } from './_components/DeliveryDateSelectionCard'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ benvenuto?: string }>
}) {
  const { benvenuto } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [
    { data: profile },
    { data: orders, error: ordersError },
    { data: ordersNeedingDeliveryRaw },
    { data: availableDeliveryDatesRaw },
  ] = await Promise.all([
    supabase
      .from('profiles')
      .select('full_name, city_id')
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
    // Query A: orders needing delivery date selection
    supabase
      .from('orders')
      .select('id, status')
      .eq('student_id', user.id)
      .is('delivery_date_id', null)
      .not('status', 'in', '(delivered,cancelled)'),
    // Query B: available delivery dates for student's city (will filter after getting city_id)
    supabase
      .from('delivery_dates')
      .select('id, date, notes, city_id')
      .eq('is_active', true)
      .gte('date', new Date().toISOString().slice(0, 10))
      .order('date', { ascending: true }),
  ])

  const ordersNeedingDelivery = ordersNeedingDeliveryRaw ?? []
  const studentCityId = profile?.city_id ?? null
  const availableDeliveryDates = (availableDeliveryDatesRaw ?? [])
    .filter(d => d.city_id === studentCityId)
    .map(({ id, date, notes }) => ({ id, date, notes }))

  if (ordersError) console.error('Errore caricamento ordini dashboard:', ordersError.message, ordersError.details)

  const activeOrders = (orders ?? []).filter(o =>
    !['delivered', 'cancelled'].includes(o.status)
  )

  const totalBoxes = activeOrders.reduce(
    (sum, o) => sum + (o.order_items ?? []).reduce((s, i) => s + i.quantity, 0),
    0,
  )

  const nextPickupDate = activeOrders
    .map(o => o.pickup_dates?.date)
    .filter((d): d is string => Boolean(d))
    .sort()[0]

  const firstName = profile?.full_name?.split(' ')[0] ?? 'studente'

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          Ciao, {firstName} 👋
        </h1>
        <p className="text-sm md:text-base text-gray-500 mt-1">
          Benvenuto nella tua dashboard Deposito Studenti.
        </p>
      </div>

      {benvenuto === '1' && (
        <div className="rounded-xl border border-[var(--primary)]/30 bg-[var(--surface)] p-4 md:p-5 flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-[var(--primary)] flex items-center justify-center shrink-0">
            <PartyPopper className="w-4 h-4 text-white" />
          </div>
          <div className="flex-1">
            <p className="font-semibold text-gray-900">Account creato con successo!</p>
            <p className="text-sm text-gray-600 mt-1">
              Sei pronto a prenotare il deposito delle tue scatole per l&apos;estate. Ci vuole solo un minuto.
            </p>
            <Link
              href="/prenota"
              className="inline-flex items-center gap-1 mt-3 text-sm font-semibold text-[var(--primary)] hover:underline"
            >
              Prenota ora <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          icon={Package}
          iconBg="bg-blue-50"
          iconColor="text-blue-600"
          label="Ordini attivi"
          value={activeOrders.length.toString()}
        />
        <StatCard
          icon={Boxes}
          iconBg="bg-orange-50"
          iconColor="text-orange-600"
          label="Scatole in custodia"
          value={totalBoxes.toString()}
        />
        <StatCard
          icon={CalendarClock}
          iconBg="bg-purple-50"
          iconColor="text-purple-600"
          label="Prossimo ritiro"
          value={nextPickupDate ? formatItalianDate(nextPickupDate) : '—'}
          small
        />
      </div>

      {/* Delivery date selection prompt */}
      {ordersNeedingDelivery.length > 0 && (
        availableDeliveryDates.length > 0 ? (
          <DeliveryDateSelectionCard
            orders={ordersNeedingDelivery}
            deliveryDates={availableDeliveryDates}
          />
        ) : (
          <div className="rounded-lg border border-[var(--accent)] bg-orange-50 p-4 text-sm text-orange-800">
            <p className="font-medium">Date di riconsegna non ancora disponibili</p>
            <p className="mt-1 text-orange-700">Le date di consegna per la tua città non sono ancora state pubblicate. Controlla più avanti o contattaci per informazioni.</p>
          </div>
        )
      )}

      {/* Active orders */}
      {activeOrders.length === 0 ? (
        <Card>
          <CardContent className="py-2">
            <EmptyState
              title="Nessun ordine attivo"
              description="Non hai ancora prenotato il servizio per quest'estate."
              actionLabel="Prenota ora"
              actionHref="/prenota"
            />
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Ordini attivi</h2>
            <Link href="/ordini" className="text-sm font-medium text-[var(--primary)] hover:underline">
              Vedi tutti
            </Link>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {activeOrders.map(order => (
              <Link key={order.id} href={`/ordini/${order.id}`} className="group">
                <Card className="hover:shadow-md hover:border-[var(--primary)]/30 transition-all cursor-pointer h-full">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                      <Package className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-900 truncate group-hover:text-[var(--primary)] transition-colors">
                        {order.pickup_points?.name ?? 'Punto di raccolta'}
                      </p>
                      <p className="text-sm text-gray-500 mt-0.5">
                        Ritiro: {order.pickup_dates?.date ? formatItalianDate(order.pickup_dates.date) : '—'}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <OrderStatusBadge status={order.status as OrderStatus} />
                      <p className="text-sm font-bold text-gray-900">{formatPrice(order.total_price)}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* CTAs */}
      <div className="flex flex-col sm:flex-row gap-3 mt-2">
        <Button asChild size="lg">
          <Link href="/prenota">
            Nuova prenotazione <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </Button>
        <Button variant="outline" asChild size="lg">
          <Link href="/ordini">I miei ordini</Link>
        </Button>
      </div>
    </div>
  )
}

function StatCard({
  icon: Icon,
  iconBg,
  iconColor,
  label,
  value,
  small,
}: {
  icon: React.ComponentType<{ className?: string }>
  iconBg: string
  iconColor: string
  label: string
  value: string
  small?: boolean
}) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconBg}`}>
          <Icon className={`w-5 h-5 ${iconColor}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs uppercase tracking-wide text-gray-400 font-medium">{label}</p>
          <p className={`${small ? 'text-base' : 'text-2xl'} font-bold text-gray-900 truncate mt-0.5`}>
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
