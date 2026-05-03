'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { assignDeliveryDate } from '@/lib/actions/delivery'
import { formatItalianDate } from '@/lib/utils/dates'

interface DeliveryDateOption {
  id: string
  date: string
  notes: string | null
}

interface OrderNeedingDelivery {
  id: string
  status: string
}

interface Props {
  orders: OrderNeedingDelivery[]
  deliveryDates: DeliveryDateOption[]
}

export function DeliveryDateSelectionCard({ orders, deliveryDates }: Props) {
  const router = useRouter()
  const [pendingOrders, setPendingOrders] = useState<Set<string>>(new Set())

  // Track selected date per order
  const [selectedDates, setSelectedDates] = useState<Record<string, string>>(
    () => Object.fromEntries(orders.map(o => [o.id, deliveryDates[0]?.id ?? '']))
  )
  // Track errors and confirmed orders
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [confirmed, setConfirmed] = useState<Record<string, boolean>>({})

  function handleSelectChange(orderId: string, dateId: string) {
    setSelectedDates(prev => ({ ...prev, [orderId]: dateId }))
    setErrors(prev => ({ ...prev, [orderId]: '' }))
  }

  async function handleConfirm(orderId: string) {
    const dateId = selectedDates[orderId]
    if (!dateId) {
      setErrors(prev => ({ ...prev, [orderId]: 'Seleziona una data prima di confermare.' }))
      return
    }

    setPendingOrders(prev => new Set(prev).add(orderId))
    const result = await assignDeliveryDate(orderId, dateId)
    setPendingOrders(prev => { const s = new Set(prev); s.delete(orderId); return s })

    if (result.error) {
      setErrors(prev => ({ ...prev, [orderId]: result.error! }))
    } else {
      setConfirmed(prev => ({ ...prev, [orderId]: true }))
      router.refresh()
    }
  }

  // Only show orders that haven't been confirmed yet
  const unconfirmedOrders = orders.filter(o => !confirmed[o.id])
  if (unconfirmedOrders.length === 0) return null

  return (
    <div className="rounded-xl border-2 border-[var(--accent)] bg-orange-50/60 p-4 md:p-5">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-9 h-9 rounded-xl bg-[var(--accent)] flex items-center justify-center shrink-0">
          <CalendarCheck className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="font-semibold text-gray-900">Scegli la data di riconsegna</p>
          <p className="text-sm text-gray-600 mt-0.5">
            Seleziona quando vuoi ritirare le tue scatole a settembre
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {unconfirmedOrders.map((order, index) => (
          <div key={order.id} className="flex flex-col gap-2">
            {unconfirmedOrders.length > 1 && (
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Ordine {index + 1}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
              <select
                value={selectedDates[order.id] ?? ''}
                onChange={e => handleSelectChange(order.id, e.target.value)}
                disabled={pendingOrders.has(order.id)}
                className="flex-1 h-9 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deliveryDates.map(d => (
                  <option key={d.id} value={d.id}>
                    {formatItalianDate(d.date)}{d.notes ? ` — ${d.notes}` : ''}
                  </option>
                ))}
              </select>

              <Button
                onClick={() => handleConfirm(order.id)}
                disabled={pendingOrders.has(order.id) || !selectedDates[order.id]}
                size="sm"
                className="bg-[var(--accent)] hover:bg-[var(--accent)]/90 text-white shrink-0"
              >
                {pendingOrders.has(order.id) ? 'Salvataggio...' : 'Conferma data'}
              </Button>
            </div>

            {errors[order.id] && (
              <p className="text-sm text-red-600">{errors[order.id]}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
