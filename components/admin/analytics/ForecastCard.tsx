// components/admin/analytics/ForecastCard.tsx
'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp } from 'lucide-react'

type Props = {
  currentRevenue: number
  projectedRevenue: number
  percentComplete: number
  seasonEndDate: string
}

function fmt(n: number) {
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(n)
}

export function ForecastCard({ currentRevenue, projectedRevenue, percentComplete, seasonEndDate }: Props) {
  const endLabel = new Date(seasonEndDate).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-green-600" />
          Forecast stagione (fine {endLabel})
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-gray-400">Attuale</p>
            <p className="text-2xl font-bold text-gray-900">{fmt(currentRevenue)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Proiezione</p>
            <p className="text-2xl font-bold text-green-600">{fmt(projectedRevenue)}</p>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs text-gray-400 mb-1">
            <span>Stagione completata</span>
            <span>{percentComplete}%</span>
          </div>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 rounded-full transition-all"
              style={{ width: `${percentComplete}%` }}
            />
          </div>
        </div>
        <p className="text-xs text-gray-400">
          Proiezione lineare basata sul fatturato giornaliero medio dall&apos;inizio stagione (1 aprile).
        </p>
      </CardContent>
    </Card>
  )
}
