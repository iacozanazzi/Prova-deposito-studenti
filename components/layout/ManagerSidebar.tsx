'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { Package, LayoutDashboard, Truck, Calendar, BarChart3, ScanLine, LogOut, CreditCard } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { ROUTES } from '@/lib/utils/constants'

const NAV = [
  { href: ROUTES.gestione, label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: ROUTES.gestioneOrdini, label: 'Ordini', icon: Package },
  { href: ROUTES.gestioneRitiri, label: 'Date ritiro', icon: Truck },
  { href: ROUTES.gestioneConsegne, label: 'Date consegna', icon: Calendar },
  { href: ROUTES.gestioneRiepilogo, label: 'Riepilogo', icon: BarChart3 },
  { href: ROUTES.gestionePagamenti, label: 'Pagamenti', icon: CreditCard },
  { href: ROUTES.gestioneScanner, label: 'Scanner QR', icon: ScanLine },
]

export function ManagerSidebar({
  userName,
  cityName,
  unreadCount = 0,
}: {
  userName: string
  cityName: string
  unreadCount?: number
}) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <aside className="hidden md:flex flex-col w-64 bg-foreground min-h-screen p-4">
      {/* Logo + city */}
      <div className="px-2 py-3 mb-6">
        <Link href="/" className="flex items-center">
          <Image src="/logo.png" alt="Deposito Studenti" width={120} height={32} className="object-contain" />
        </Link>
        <p className="text-xs text-white/40 mt-1 px-0.5">Manager · {cityName}</p>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                active
                  ? 'bg-primary text-white'
                  : 'text-white/60 hover:bg-white/10 hover:text-white'
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
              {href === ROUTES.gestioneOrdini && unreadCount > 0 && (
                <span className="ml-auto bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      {/* User + logout */}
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
  )
}
