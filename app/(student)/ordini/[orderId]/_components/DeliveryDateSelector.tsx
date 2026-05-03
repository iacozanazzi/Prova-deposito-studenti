'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { assignDeliveryDate, changeDeliveryDate } from '@/lib/actions/delivery'
import { formatItalianDate } from '@/lib/utils/dates'

interface DeliveryDateOption {
  id: string
  date: string
  notes: string | null
}

interface Props {
  orderId: string
  currentDeliveryDateId: string | null
  currentDeliveryDate: string | null
  availableDates: DeliveryDateOption[]
  canChange: boolean
}

export function DeliveryDateSelector({
  orderId,
  currentDeliveryDateId,
  currentDeliveryDate,
  availableDates,
  canChange,
}: Props) {
  const router = useRouter()
  const [isChanging, setIsChanging] = useState(false)
  const [selectedDateId, setSelectedDateId] = useState<string>(availableDates[0]?.id ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Case A: delivery date already set
  if (currentDeliveryDateId !== null && currentDeliveryDate !== null) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <span className="font-medium text-gray-800">{formatItalianDate(currentDeliveryDate)}</span>
          {canChange && !isChanging && (
            <Button
              variant="outline"
              size="sm"
              className="text-xs h-7 px-2"
              onClick={() => {
                setIsChanging(true)
                setError(null)
                setSelectedDateId(availableDates[0]?.id ?? '')
              }}
            >
              Cambia data
            </Button>
          )}
        </div>

        {isChanging && (
          <div className="flex flex-col gap-2 mt-1">
            {availableDates.length === 0 ? (
              <p className="text-sm text-gray-500">Nessuna data disponibile per il cambio.</p>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
                <select
                  value={selectedDateId}
                  onChange={e => {
                    setSelectedDateId(e.target.value)
                    setError(null)
                  }}
                  disabled={loading}
                  className="flex-1 h-9 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {availableDates.map(d => (
                    <option key={d.id} value={d.id}>
                      {formatItalianDate(d.date)}{d.notes ? ` — ${d.notes}` : ''}
                    </option>
                  ))}
                </select>
                <div className="flex gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setIsChanging(false)
                      setError(null)
                    }}
                    disabled={loading}
                  >
                    Annulla
                  </Button>
                  <Button
                    size="sm"
                    onClick={async () => {
                      if (!selectedDateId) {
                        setError('Seleziona una data.')
                        return
                      }
                      setLoading(true)
                      setError(null)
                      const result = await changeDeliveryDate(orderId, selectedDateId)
                      setLoading(false)
                      if (result.error) {
                        setError(result.error)
                      } else {
                        setIsChanging(false)
                        router.refresh()
                      }
                    }}
                    disabled={loading || !selectedDateId}
                  >
                    {loading ? 'Salvataggio...' : 'Conferma'}
                  </Button>
                </div>
              </div>
            )}
            {error && <p className="text-sm text-red-600">{error}</p>}
          </div>
        )}
      </div>
    )
  }

  // Case B: no delivery date, and available dates exist, and student can change
  if (availableDates.length > 0 && canChange) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
          <select
            value={selectedDateId}
            onChange={e => {
              setSelectedDateId(e.target.value)
              setError(null)
            }}
            disabled={loading}
            className="flex-1 h-9 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {availableDates.map(d => (
              <option key={d.id} value={d.id}>
                {formatItalianDate(d.date)}{d.notes ? ` — ${d.notes}` : ''}
              </option>
            ))}
          </select>
          <Button
            size="sm"
            onClick={async () => {
              if (!selectedDateId) {
                setError('Seleziona una data prima di confermare.')
                return
              }
              setLoading(true)
              setError(null)
              const result = await assignDeliveryDate(orderId, selectedDateId)
              setLoading(false)
              if (result.error) {
                setError(result.error)
              } else {
                router.refresh()
              }
            }}
            disabled={loading || !selectedDateId}
            className="shrink-0"
          >
            {loading ? 'Salvataggio...' : 'Conferma data'}
          </Button>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>
    )
  }

  // Case C: no delivery date, no available dates (or status blocks selection)
  return (
    <span className="font-medium text-gray-500">Data di riconsegna non ancora assegnata</span>
  )
}
