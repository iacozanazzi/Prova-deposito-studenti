'use client'

import { useBookingStore } from '@/lib/hooks/useBookingStore'
import { MapPin } from 'lucide-react'
import type { City } from '@/lib/supabase/types'

export function StepCity({ initialCities, onNext }: { initialCities: City[]; onNext: () => void }) {
  const { cityId, setCity } = useBookingStore()

  function select(city: City) {
    setCity(city.id, city.name)
    onNext()
  }

  return (
    <div className="flex flex-col gap-3">
      {initialCities.map(city => (
        <button
          key={city.id}
          onClick={() => select(city)}
          className={`flex items-center gap-3 p-4 rounded-xl border-2 text-left transition-colors hover:border-blue-400 ${
            cityId === city.id ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white'
          }`}
        >
          <MapPin className={`w-5 h-5 ${cityId === city.id ? 'text-blue-600' : 'text-gray-400'}`} />
          <span className={`font-medium ${cityId === city.id ? 'text-blue-700' : 'text-gray-800'}`}>
            {city.name}
          </span>
        </button>
      ))}
      {initialCities.length === 0 && (
        <p className="text-center text-gray-400 py-8">
          Nessuna città disponibile al momento. Torna presto!
        </p>
      )}
    </div>
  )
}
