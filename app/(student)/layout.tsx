import { createAdminClient } from '@/lib/supabase/admin'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { StudentSidebar } from '@/components/layout/StudentSidebar'

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const headersList = await headers()
  const role = headersList.get('x-user-role')
  if (role === 'manager') redirect('/gestione')

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single()

  return (
    <div className="flex min-h-screen bg-gray-50 overflow-x-hidden">
      <StudentSidebar userName={profile?.full_name ?? ''} />
      <main className="flex-1 min-w-0 p-4 pt-9 pb-24 md:p-8 md:pb-8 md:pt-8">{children}</main>
    </div>
  )
}
