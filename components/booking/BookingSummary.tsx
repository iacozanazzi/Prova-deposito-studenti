'use client'

import { useBookingStore } from '@/lib/hooks/useBookingStore'
import { formatItalianDate } from '@/lib/utils/dates'
import { formatPrice } from '@/lib/utils/pricing'
import { BOX_SIZES } from '@/lib/utils/constants'
import { MapPin, Building2, Calendar, Package, Tag } from 'lucide-react'
import type { BoxSize } from '@/lib/supabase/types'

export function BookingSummary() {
  const store = useBookingStore()

  const boxEntries = (Object.entries(store.boxes) as [BoxSize, number][]).filter(([, q]) => q > 0)
  const hasBoxes = boxEntries.length > 0
  const hasAny = store.cityName || store.pickupPointName || store.pickupDate || hasBoxes

  return (
    <div className="sticky top-24 rounded-2xl border border-gray-200 bg-white p-5 flex flex-col gap-1">
      <h3 className="font-semibold text-gray-900 mb-3">Riepilogo</h3>

      {!hasAny && (
        <p className="text-sm text-gray-400 py-4">Seleziona una città per iniziare.</p>
      )}

      {store.cityName && (
        <SummaryRow icon={<MapPin className="w-4 h-4" />} label="Città" value={store.cityName} />
      )}

      {store.pickupPointName && (
        <SummaryRow
          icon={<Building2 className="w-4 h-4" />}
          label="Punto di raccolta"
          value={store.pickupPointName}
          sub={store.pickupPointAddress ?? undefined}
        />
      )}

      {store.pickupDate && (
        <SummaryRow
          icon={<Calendar className="w-4 h-4" />}
          label="Ritiro"
          value={`${formatItalianDate(store.pickupDate)} · ${store.pickupTimeSlot}`}
        />
      )}

      {hasBoxes && (
        <div className="flex gap-3 py-2.5">
          <Package className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="text-xs text-gray-500 mb-1">Scatole</p>
            {boxEntries.map(([size, qty]) => (
              <div key={size} className="flex justify-between text-sm text-gray-800">
                <span>{qty}× {BOX_SIZES[size].label}</span>
                <span className="font-medium">{formatPrice(BOX_SIZES[size].price * qty)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {store.discount && (
        <SummaryRow
          icon={<Tag className="w-4 h-4 text-green-500" />}
          label="Sconto"
          value={`${store.discount.code} — -${formatPrice(store.discountAmount)}`}
          green
        />
      )}

      {hasBoxes && (
        <div className="border-t border-gray-200 pt-3 mt-2">
          <div className="flex justify-between font-bold text-gray-900">
            <span>Totale</span>
            <span className="text-lg">{formatPrice(store.totalPrice)}</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Paghi alla riconsegna a settembre</p>
        </div>
      )}
    </div>
  )
}

function SummaryRow({ icon, label, value, sub, green }: {
  icon: React.ReactNode
  label: string
  value: string
  sub?: string
  green?: boolean
}) {
  return (
    <div className="flex gap-3 py-2.5">
      <div className={`mt-0.5 shrink-0 ${green ? 'text-green-500' : 'text-gray-400'}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className={`text-sm font-medium ${green ? 'text-green-700' : 'text-gray-800'}`}>{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
      </div>
    </div>
  )
}
