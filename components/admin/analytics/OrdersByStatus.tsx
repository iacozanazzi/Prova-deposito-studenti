// components/admin/analytics/OrdersByStatus.tsx
'use client'

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const STATUS_COLORS: Record<string, string> = {
  booked: '#1A5FDB',
  picked_up: '#F59E0B',
  in_storage: '#F26522',
  out_for_delivery: '#8B5CF6',
  delivered: '#10B981',
  cancelled: '#9CA3AF',
}

type Props = {
  data: { status: string; label: string; count: number }[]
}

export function OrdersByStatus({ data }: Props) {
  const filtered = data.filter(d => d.count > 0)

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base">Ordini per status</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={filtered}
              dataKey="count"
              nameKey="label"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={2}
            >
              {filtered.map((entry, i) => (
                <Cell key={i} fill={STATUS_COLORS[entry.status] ?? '#6B7280'} />
              ))}
            </Pie>
            <Tooltip formatter={(v, name) => [v, name]} />
            <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
