'use client'

import { useEffect, useState } from 'react'
import { getPickupDates } from '@/lib/actions/public-data'
import { useBookingStore } from '@/lib/hooks/useBookingStore'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { formatItalianDate, formatTimeSlot } from '@/lib/utils/dates'
import type { PickupDate } from '@/lib/supabase/types'
import { Calendar, Users } from 'lucide-react'

export function StepPickupDate({ onNext }: { onNext: () => void }) {
  const { pickupPointId, pickupDateId, setPickupDate } = useBookingStore()
  const [dates, setDates] = useState<PickupDate[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!pickupPointId) return
    getPickupDates(pickupPointId).then(data => {
      setDates(data as PickupDate[])
      setLoading(false)
    })
  }, [pickupPointId])

  function select(pd: PickupDate) {
    if (pd.booked_count >= pd.max_capacity) return
    setPickupDate(pd.id, pd.date, formatTimeSlot(pd.time_slot_start, pd.time_slot_end))
    onNext()
  }

  if (loading) return <div className="flex justify-center py-12"><LoadingSpinner className="w-6 h-6" /></div>

  return (
    <div className="flex flex-col gap-3">
      {dates.map(pd => {
        const full = pd.booked_count >= pd.max_capacity
        const isSelected = pickupDateId === pd.id
        return (
          <button
            key={pd.id}
            onClick={() => select(pd)}
            disabled={full}
            className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-colors ${
              full
                ? 'border-gray-100 bg-gray-50 opacity-50 cursor-not-allowed'
                : isSelected
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 bg-white hover:border-blue-400'
            }`}
          >
            <Calendar className={`w-5 h-5 shrink-0 ${isSelected ? 'text-blue-600' : 'text-gray-400'}`} />
            <div className="flex-1">
              <p className={`font-medium ${isSelected ? 'text-blue-700' : 'text-gray-800'}`}>
                {formatItalianDate(pd.date)}
              </p>
              <p className="text-sm text-gray-400">
                {formatTimeSlot(pd.time_slot_start, pd.time_slot_end)}
              </p>
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <Users className="w-3 h-3" />
              {full ? (
                <span className="text-red-500 font-medium">Al completo</span>
              ) : (
                <span>{pd.max_capacity - pd.booked_count} posti</span>
              )}
            </div>
          </button>
        )
      })}
      {dates.length === 0 && (
        <p className="text-center text-gray-400 py-8">
          Nessuna data disponibile per questo punto di raccolta.
        </p>
      )}
    </div>
  )
}
