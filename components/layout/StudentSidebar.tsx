'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { Package, LayoutDashboard, PlusCircle, User, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { ROUTES } from '@/lib/utils/constants'

const NAV = [
  { href: ROUTES.dashboard, label: 'Dashboard', icon: LayoutDashboard },
  { href: ROUTES.prenota, label: 'Prenota', icon: PlusCircle },
  { href: ROUTES.ordini, label: 'Ordini', icon: Package },
  { href: ROUTES.profilo, label: 'Profilo', icon: User },
]

export function StudentSidebar({ userName }: { userName: string }) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + '/')

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-60 bg-foreground min-h-screen p-4">
        <Link href="/" className="flex items-center px-2 py-3 mb-6">
          <Image src="/logo.png" alt="Deposito Studenti" width={120} height={32} className="object-contain" />
        </Link>

        <nav className="flex flex-col gap-1 flex-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive(href)
                  ? 'bg-primary text-white'
                  : 'text-white/60 hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="border-t border-white/10 pt-4 mt-4">
          <p className="text-xs text-white/30 px-3 mb-2 truncate">{userName}</p>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/50 hover:bg-white/10 hover:text-white w-full transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Esci
          </button>
        </div>
      </aside>

      {/* Mobile top bar — minimal, white */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 flex items-center justify-center px-4 py-1">
        <Link href="/">
          <Image src="/logo.png" alt="Deposito Studenti" width={80} height={20} className="object-contain" />
        </Link>
      </header>

      {/* Mobile bottom nav — white */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 flex items-center">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex flex-col items-center justify-center gap-1 flex-1 py-3 text-xs font-medium transition-colors',
              isActive(href)
                ? 'text-primary'
                : 'text-gray-400'
            )}
          >
            <Icon className="w-5 h-5" />
            {label}
          </Link>
        ))}
      </nav>
    </>
  )
}
