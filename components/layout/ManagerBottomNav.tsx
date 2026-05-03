'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Package, BarChart3, ScanLine, Truck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ROUTES } from '@/lib/utils/constants'

// 5 most mobile-relevant routes (Consegne dropped — least used on mobile)
const NAV = [
  { href: ROUTES.gestione, label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: ROUTES.gestioneOrdini, label: 'Ordini', icon: Package },
  { href: ROUTES.gestioneRitiri, label: 'Ritiri', icon: Truck },
  { href: ROUTES.gestioneScanner, label: 'Scanner', icon: ScanLine },
  { href: ROUTES.gestioneRiepilogo, label: 'Riepilogo', icon: BarChart3 },
]

export function ManagerBottomNav({ unreadCount = 0 }: { unreadCount?: number }) {
  const pathname = usePathname()

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-foreground border-t border-white/10 flex pb-[env(safe-area-inset-bottom)]">
      {NAV.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex flex-col items-center justify-center flex-1 py-2 gap-1 text-xs font-medium transition-colors relative',
              active ? 'text-white' : 'text-white/50',
            )}
          >
            <div className="relative">
              <Icon className="w-5 h-5" />
              {href === ROUTES.gestioneOrdini && unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </div>
            <span>{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
