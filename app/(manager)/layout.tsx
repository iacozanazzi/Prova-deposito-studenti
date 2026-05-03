// app/(manager)/layout.tsx
import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { ManagerSidebar } from '@/components/layout/ManagerSidebar'
import { ManagerBottomNav } from '@/components/layout/ManagerBottomNav'
import { AdminSidebar } from '@/components/layout/AdminSidebar'
import { AdminCityBanner } from '@/components/admin/AdminCityBanner'

export default async function ManagerLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const role = headersList.get('x-user-role')

  if (role !== 'manager' && role !== 'admin') redirect('/dashboard')

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('full_name, city_id, cities(name)')
    .eq('id', user.id)
    .single()

  if (!profile) redirect('/login')

  if (role === 'admin') {
    const { data: cities } = await admin
      .from('cities')
      .select('id, name, slug')
      .eq('is_active', true)
      .order('name')

    return (
      <div className="flex min-h-screen bg-gray-50">
        <AdminSidebar userName={profile.full_name ?? ''} />
        <div className="flex flex-col flex-1">
          <AdminCityBanner cities={cities ?? []} />
          <main className="flex-1 p-6 md:p-8">{children}</main>
        </div>
      </div>
    )
  }

  // Manager
  if (!profile.city_id) redirect('/login')
  const cityName = (profile?.cities as { name: string } | null)?.name ?? 'Città'

  // Count unread messages from students in this manager's orders
  const { data: cityOrderIds } = await admin
    .from('orders')
    .select('id')
    .eq('city_id', profile.city_id)
    .neq('status', 'cancelled')

  const orderIds = (cityOrderIds ?? []).map((o) => o.id)

  const unreadResult = orderIds.length > 0
    ? await admin
        .from('messages')
        .select('id', { count: 'exact', head: true })
        .in('order_id', orderIds)
        .eq('is_read', false)
        .neq('sender_id', user.id)
    : { count: 0 }

  const unreadCount = unreadResult.count ?? 0

  return (
    <div className="flex min-h-screen bg-gray-50">
      <ManagerSidebar userName={profile.full_name ?? ''} cityName={cityName} unreadCount={unreadCount} />
      <div className="flex flex-col flex-1 min-w-0">
        <main className="flex-1 p-6 md:p-8 pb-20 md:pb-8">{children}</main>
      </div>
      <ManagerBottomNav unreadCount={unreadCount} />
    </div>
  )
}
