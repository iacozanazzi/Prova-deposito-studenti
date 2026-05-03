'use client'

import Link from 'next/link'
import Image from 'next/image'
import { ROUTES, getDashboardRoute } from '@/lib/utils/constants'
import { useAuth } from '@/lib/hooks/useAuth'

export function PublicFooter() {
  const { user, role } = useAuth()
  return (
    <footer className="bg-foreground mt-auto">
      <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">

        {/* Brand */}
        <div className="flex flex-col gap-3">
          <Link href={ROUTES.home}>
            <Image src="/logo.png" alt="Deposito Studenti" width={80} height={80} style={{ height: '80px', width: '80px' }} />
          </Link>
          <p className="text-sm text-white/50 leading-relaxed">
            Il deposito scatole per studenti fuorisede. Ritiriamo a giugno, riconsegniamo a settembre.
          </p>
        </div>

        {/* Servizio */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-1">Servizio</p>
          <Link href={ROUTES.comeFunziona} className="text-sm text-white/60 hover:text-white transition-colors">Come funziona</Link>
          <Link href={ROUTES.prezzi} className="text-sm text-white/60 hover:text-white transition-colors">Prezzi</Link>
          <Link href="/" className="text-sm text-white/60 hover:text-white transition-colors">Prenota ora</Link>
          <Link href="/termini" className="text-sm text-white/60 hover:text-white transition-colors">Termini di servizio</Link>
          {user && (
            <Link href={getDashboardRoute(role)} className="text-sm text-white/60 hover:text-white transition-colors">Dashboard</Link>
          )}
        </div>

        {/* Chi siamo */}
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-1">Chi siamo</p>
          <p className="text-sm text-white/50 leading-relaxed">
            Due studenti fuorisede che hanno trasformato un problema reale in un servizio concreto.
          </p>
          <Link href="/chi-siamo" className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors mt-1">
            Scopri il team →
          </Link>
        </div>

      </div>

      <div className="border-t border-white/10 px-6 py-4">
        <p className="text-center text-xs text-white/30">© {new Date().getFullYear()} Deposito Studenti. Tutti i diritti riservati.</p>
      </div>
    </footer>
  )
}
