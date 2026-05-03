'use client'

import dynamic from 'next/dynamic'

const RevenueByCity = dynamic(
  () => import('./RevenueByCity').then(m => m.RevenueByCity),
  { ssr: false }
)
const OrdersByStatus = dynamic(
  () => import('./OrdersByStatus').then(m => m.OrdersByStatus),
  { ssr: false }
)
const BoxDistribution = dynamic(
  () => import('./BoxDistribution').then(m => m.BoxDistribution),
  { ssr: false }
)
const ForecastCard = dynamic(
  () => import('./ForecastCard').then(m => m.ForecastCard),
  { ssr: false }
)

type Props = {
  revenueByCity: { cityName: string; revenue: number }[]
  ordersByStatus: { status: string; label: string; count: number }[]
  boxDistribution: { size: string; label: string; count: number }[]
  forecast: {
    currentRevenue: number
    projectedRevenue: number
    percentComplete: number
    seasonEndDate: string
  }
}

export function AnalyticsCharts({ revenueByCity, ordersByStatus, boxDistribution, forecast }: Props) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <RevenueByCity data={revenueByCity} />
        <OrdersByStatus data={ordersByStatus} />
      </div>

      <BoxDistribution data={boxDistribution} />

      <ForecastCard {...forecast} />
    </>
  )
}
