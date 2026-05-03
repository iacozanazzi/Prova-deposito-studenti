import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatItalianDate } from '@/lib/utils/dates'
import { Mail, Calendar } from 'lucide-react'
import { ProfileEditForm } from './_components/ProfileEditForm'
import { PasswordResetCard } from './_components/PasswordResetCard'
import { LogoutButton } from './_components/LogoutButton'

export default async function ProfiloPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Profilo</h1>
        <p className="text-sm md:text-base text-gray-500 mt-1">
          Gestisci i tuoi dati personali e le impostazioni dell&apos;account.
        </p>
      </div>

      {/* 2-column grid on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        {/* LEFT: Edit form */}
        <div className="flex flex-col gap-6 min-w-0">
          <ProfileEditForm
            initialName={profile?.full_name ?? ''}
            initialPhone={profile?.phone ?? ''}
          />
        </div>

        {/* RIGHT: Account info + security (sticky) */}
        <div className="lg:sticky lg:top-8 lg:self-start flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Informazioni account</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0 mt-0.5">
                  <Mail className="w-4 h-4 text-blue-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs uppercase tracking-wide text-gray-400 font-medium">Email</p>
                  <p className="text-gray-900 font-medium truncate mt-0.5">{user.email ?? '—'}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center shrink-0 mt-0.5">
                  <Calendar className="w-4 h-4 text-purple-600" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs uppercase tracking-wide text-gray-400 font-medium">Registrato il</p>
                  <p className="text-gray-900 font-medium mt-0.5">
                    {profile ? formatItalianDate(profile.created_at.split('T')[0]) : '—'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <PasswordResetCard />

          <LogoutButton />
        </div>
      </div>
    </div>
  )
}
