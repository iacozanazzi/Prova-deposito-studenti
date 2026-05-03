import { Badge } from '@/components/ui/badge'
import { ORDER_STATUS_CONFIG } from '@/lib/utils/constants'
import type { OrderStatus } from '@/lib/supabase/types'

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const config = ORDER_STATUS_CONFIG[status]
  return (
    <Badge className={`${config.bgColor} ${config.color} border-0 font-medium`}>
      {config.label}
    </Badge>
  )
}
