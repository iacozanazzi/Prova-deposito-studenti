'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ROUTES, getDashboardRoute } from '@/lib/utils/constants'
import { useAuth } from '@/lib/hooks/useAuth'

export function PublicNavbar() {
  const [open, setOpen] = useState(false)
  const { user, role } = useAuth()

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm border-b border-border">
      <div className="max-w-6xl mx-auto px-4 h-24 flex items-center justify-between">
        {/* Logo */}
        <Link href={ROUTES.home} className="flex items-center self-center">
          <Image src="/logo.png" alt="Deposito Studenti" width={95} height={95} style={{ height: '95px', width: '95px' }} />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-foreground/60">
          <Link href={ROUTES.home} className="hover:text-foreground transition-colors duration-150">
            Home
          </Link>
          <Link href={ROUTES.comeFunziona} className="hover:text-foreground transition-colors duration-150">
            Come funziona
          </Link>
          <Link href={ROUTES.prezzi} className="hover:text-foreground transition-colors duration-150">
            Prezzi
          </Link>
          <Link href="/chi-siamo" className="hover:text-foreground transition-colors duration-150">
            Chi siamo
          </Link>
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <Link
              href={getDashboardRoute(role)}
              className="inline-flex items-center h-8 px-5 text-sm font-semibold rounded-full bg-primary text-white hover:bg-primary/90 transition-colors"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Button variant="ghost" size="sm" className="font-medium" asChild>
                <Link href={ROUTES.login}>Accedi</Link>
              </Button>
              <Link
                href={ROUTES.registrati}
                className="inline-flex items-center h-8 px-5 text-sm font-semibold rounded-full bg-primary text-white hover:bg-primary/90 transition-colors"
              >
                Prenota ora
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-md text-foreground/60 hover:text-foreground transition-colors"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-border bg-white px-6 py-6 flex flex-col gap-5">
          <Link
            href={ROUTES.home}
            className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
            onClick={() => setOpen(false)}
          >
            Home
          </Link>
          <Link
            href={ROUTES.comeFunziona}
            className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
            onClick={() => setOpen(false)}
          >
            Come funziona
          </Link>
          <Link
            href={ROUTES.prezzi}
            className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
            onClick={() => setOpen(false)}
          >
            Prezzi
          </Link>
          <Link
            href="/chi-siamo"
            className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
            onClick={() => setOpen(false)}
          >
            Chi siamo
          </Link>
          <div className="flex flex-col gap-2 pt-2 border-t border-border">
            {user ? (
              <Link
                href={getDashboardRoute(role)}
                className="inline-flex items-center justify-center h-8 px-4 text-sm font-semibold rounded-full bg-primary text-white hover:bg-primary/90 transition-colors"
                onClick={() => setOpen(false)}
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Button variant="outline" size="sm" asChild>
                  <Link href={ROUTES.login}>Accedi</Link>
                </Button>
                <Link
                  href={ROUTES.registrati}
                  className="inline-flex items-center justify-center h-8 px-4 text-sm font-semibold rounded-full bg-primary text-white hover:bg-primary/90 transition-colors"
                >
                  Prenota ora
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
