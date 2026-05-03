import { ORDER_STATUS_CONFIG } from '@/lib/utils/constants'
import { formatItalianDateTime } from '@/lib/utils/dates'
import { Check } from 'lucide-react'
import type { OrderStatusHistory, OrderStatus } from '@/lib/supabase/types'

const STATUS_ORDER: OrderStatus[] = [
  'booked', 'picked_up', 'in_storage', 'out_for_delivery', 'delivered'
]

interface OrderStatusTimelineProps {
  currentStatus: OrderStatus
  history: OrderStatusHistory[]
}

export function OrderStatusTimeline({ currentStatus, history }: OrderStatusTimelineProps) {
  if (currentStatus === 'cancelled') {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-500 p-3 bg-gray-50 rounded-lg">
        <div className="w-3 h-3 rounded-full bg-gray-300" />
        Ordine annullato
      </div>
    )
  }

  const currentIndex = STATUS_ORDER.indexOf(currentStatus)

  return (
    <div className="flex flex-col gap-0">
      {STATUS_ORDER.map((status, i) => {
        const done = i <= currentIndex
        const active = i === currentIndex
        const config = ORDER_STATUS_CONFIG[status]
        const historyEntry = history.find(h => h.new_status === status)

        return (
          <div key={status} className="flex gap-3">
            {/* Dot + line */}
            <div className="flex flex-col items-center">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                  done ? 'bg-blue-600' : 'bg-gray-200'
                } ${active ? 'ring-4 ring-blue-100' : ''}`}
              >
                {done ? <Check className="w-3.5 h-3.5 text-white" /> : null}
              </div>
              {i < STATUS_ORDER.length - 1 && (
                <div className={`w-0.5 flex-1 min-h-[24px] my-1 ${done && i < currentIndex ? 'bg-blue-600' : 'bg-gray-200'}`} />
              )}
            </div>

            {/* Content */}
            <div className="pb-4 flex-1">
              <p className={`text-sm font-medium ${done ? 'text-gray-900' : 'text-gray-400'}`}>
                {config.label}
              </p>
              {historyEntry && (
                <p className="text-xs text-gray-400">
                  {formatItalianDateTime(historyEntry.changed_at)}
                </p>
              )}
              {!historyEntry && done && (
                <p className="text-xs text-gray-400">In attesa</p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
