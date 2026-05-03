// components/admin/analytics/KpiCards.tsx
import { formatPrice } from '@/lib/utils/pricing'
import { TrendingUp, Package, Box, Euro } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

type Kpis = {
  totalRevenue: number
  totalOrders: number
  totalBoxes: number
  avgOrderValue: number
}

export function KpiCards({ kpis }: { kpis: Kpis }) {
  const cards = [
    { label: 'Fatturato totale', value: formatPrice(kpis.totalRevenue), icon: Euro, color: 'bg-blue-50 text-blue-600' },
    { label: 'Ordini', value: kpis.totalOrders.toString(), icon: Package, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Scatole totali', value: kpis.totalBoxes.toString(), icon: Box, color: 'bg-orange-50 text-orange-600' },
    { label: 'Valore medio ordine', value: formatPrice(kpis.avgOrderValue), icon: TrendingUp, color: 'bg-green-50 text-green-600' },
  ]

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {cards.map(({ label, value, icon: Icon, color }) => (
        <Card key={label}>
          <CardContent className="p-4 flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-400">{label}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
