'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { MapPin, ArrowRight, Loader2 } from 'lucide-react'

const CITIES = [
  { label: 'Venezia', value: 'venezia' },
  { label: 'Parma',   value: 'parma'   },
  { label: 'Milano',  value: 'milano'  },
  { label: 'Bologna', value: 'bologna' },
  { label: 'Padova',  value: 'padova'  },
]

export function BookingWidget() {
  const [city, setCity] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  function handleSubmit() {
    if (!city) return
    setLoading(true)
    router.push(`/prenota?city=${city}`)
  }

  return (
    <div className="w-full bg-white rounded-2xl shadow-xl p-5 flex flex-col gap-4">
      {/* Città */}
      <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-5 py-4">
        <MapPin className="w-5 h-5 text-muted-foreground shrink-0" />
        <select
          value={city}
          onChange={e => setCity(e.target.value)}
          className="flex-1 bg-transparent text-base text-foreground outline-none cursor-pointer"
        >
          <option value="" disabled>Seleziona la tua città</option>
          {CITIES.map(c => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      {/* CTA */}
      <button
        onClick={handleSubmit}
        disabled={!city || loading}
        style={{ backgroundColor: 'var(--accent)' }}
        className="flex items-center justify-center gap-2 h-14 rounded-xl text-base font-bold text-white transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? (
          <><Loader2 className="w-5 h-5 animate-spin" /> Caricamento...</>
        ) : (
          <>Trova deposito <ArrowRight className="w-5 h-5" /></>
        )}
      </button>
    </div>
  )
}
