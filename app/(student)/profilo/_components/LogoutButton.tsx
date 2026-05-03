'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function LogoutButton() {
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <Button
      variant="outline"
      onClick={handleLogout}
      className="w-full gap-2 text-red-600 border-red-200 hover:bg-red-50"
    >
      <LogOut className="w-4 h-4" />
      Esci dall&apos;account
    </Button>
  )
}
