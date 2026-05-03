'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Package, LayoutDashboard, MapPin, Users, Tag, LogOut, BarChart2, Building2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { ROUTES } from '@/lib/utils/constants'

const NAV = [
  { href: ROUTES.admin, label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: ROUTES.adminCitta, label: 'Città', icon: MapPin },
  { href: ROUTES.adminManager, label: 'Manager', icon: Users },
  { href: ROUTES.adminSconti, label: 'Sconti', icon: Tag },
  { href: ROUTES.adminAnalytics, label: 'Analytics', icon: BarChart2 },
  { href: ROUTES.gestione, label: 'Gestione città', icon: Building2 },
]

export function AdminSidebar({ userName }: { userName: string }) {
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
      {/* Logo */}
      <div className="px-2 py-3 mb-6">
        <Link href="/" className="flex items-center gap-2 font-bold text-white">
          <Package className="w-5 h-5 text-primary" />
          Deposito Studenti
        </Link>
        <p className="text-xs text-white/40 mt-1 px-0.5">Admin</p>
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
