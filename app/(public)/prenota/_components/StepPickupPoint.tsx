'use client'

import { useEffect, useState } from 'react'
import { getPickupPoints } from '@/lib/actions/public-data'
import { useBookingStore } from '@/lib/hooks/useBookingStore'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import type { PickupPoint } from '@/lib/supabase/types'
import { Building2 } from 'lucide-react'

export function StepPickupPoint({ onNext }: { onNext: () => void }) {
  const { cityId, pickupPointId, setPickupPoint } = useBookingStore()
  const [points, setPoints] = useState<PickupPoint[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!cityId) return
    getPickupPoints(cityId).then(data => {
      setPoints(data as PickupPoint[])
      setLoading(false)
    })
  }, [cityId])

  function select(point: PickupPoint) {
    setPickupPoint(point.id, point.name, point.address)
    onNext()
  }

  if (loading) return <div className="flex justify-center py-12"><LoadingSpinner className="w-6 h-6" /></div>

  return (
    <div className="flex flex-col gap-3">
      {points.map(point => (
        <button
          key={point.id}
          onClick={() => select(point)}
          className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-colors hover:border-blue-400 ${
            pickupPointId === point.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'
          }`}
        >
          <Building2 className={`w-5 h-5 mt-0.5 shrink-0 ${pickupPointId === point.id ? 'text-blue-600' : 'text-gray-400'}`} />
          <div>
            <p className={`font-medium ${pickupPointId === point.id ? 'text-blue-700' : 'text-gray-800'}`}>
              {point.name}
            </p>
            <p className="text-sm text-gray-400 mt-0.5">{point.address}</p>
            {point.notes && <p className="text-xs text-gray-400 mt-1">{point.notes}</p>}
          </div>
        </button>
      ))}
      {points.length === 0 && (
        <p className="text-center text-gray-400 py-8">
          Nessun punto di raccolta disponibile in questa città.
        </p>
      )}
    </div>
  )
}
