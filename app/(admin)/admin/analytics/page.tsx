// app/(admin)/admin/analytics/page.tsx
import { getAnalyticsData } from '@/lib/actions/admin'
import { KpiCards } from '@/components/admin/analytics/KpiCards'
import { AnalyticsCharts } from '@/components/admin/analytics/AnalyticsCharts'

export default async function AnalyticsPage() {
  const data = await getAnalyticsData()

  return (
    <div className="flex flex-col gap-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-400 text-sm mt-1">Stagione {new Date().getFullYear()} · dati in tempo reale</p>
      </div>

      <KpiCards kpis={data.kpis} />

      <AnalyticsCharts
        revenueByCity={data.revenueByCity}
        ordersByStatus={data.ordersByStatus}
        boxDistribution={data.boxDistribution}
        forecast={data.forecast}
      />
    </div>
  )
}
