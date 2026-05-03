'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" style={{ color: 'oklch(0.47 0.03 264)', flexShrink: 0 }}>
      <rect x="3" y="5" width="18" height="14" rx="2"/>
      <path d="M3 7l9 6 9-6"/>
    </svg>
  )
}

function LockIcon({ style }: { style?: React.CSSProperties }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round"
      style={{ color: 'oklch(0.47 0.03 264)', flexShrink: 0, ...style }}>
      <rect x="4" y="10" width="16" height="11" rx="2"/>
      <path d="M8 10V7a4 4 0 0 1 8 0v3"/>
    </svg>
  )
}

function CalIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"
      strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2"/>
      <path d="M16 2v4M8 2v4M3 10h18"/>
    </svg>
  )
}

function FloatingTag({ style, color, icon, title, sub }: {
  style?: React.CSSProperties
  color: 'blue' | 'orange'
  icon: React.ReactNode
  title: string
  sub: string
}) {
  const bg = color === 'blue' ? 'oklch(0.93 0.06 264)' : 'oklch(0.94 0.06 60)'
  const fg = color === 'blue' ? 'oklch(0.44 0.18 264)' : 'oklch(0.65 0.18 40)'
  return (
    <div style={{
      position: 'absolute',
      background: '#fff',
      border: '1px solid oklch(0.91 0.02 264)',
      borderRadius: 14,
      padding: '10px 14px',
      boxShadow: '0 20px 40px -20px rgba(0,0,0,0.18), 0 4px 10px -6px rgba(0,0,0,0.06)',
      display: 'flex', alignItems: 'center', gap: 10,
      ...style,
    }}>
      <div style={{
        width: 34, height: 34, borderRadius: 10,
        background: bg, color: fg,
        display: 'grid', placeItems: 'center', flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: 'oklch(0.1 0.03 264)', whiteSpace: 'nowrap' }}>
          {title}
        </div>
        <div style={{ fontSize: 11, fontWeight: 500, color: 'oklch(0.47 0.03 264)', marginTop: 1 }}>
          {sub}
        </div>
      </div>
    </div>
  )
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get('next') || '/dashboard'
  const callbackError = searchParams.get('error')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const supabase = createClient()
    const { error, data } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      toast.error('Credenziali non valide. Riprova.')
      setLoading(false)
      return
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single()

    const r = profile?.role
    const dest = r === 'admin' || r === 'manager' ? '/gestione' : next
    router.push(dest)
    router.refresh()
  }

  return (
    <form onSubmit={handleLogin}>
      {callbackError && (
        <div style={{
          marginBottom: 16,
          borderRadius: 10, background: 'oklch(0.97 0.02 20)',
          border: '1px solid oklch(0.85 0.06 20)',
          padding: '10px 14px', fontSize: 13, color: 'oklch(0.35 0.12 20)',
        }}>
          Sessione scaduta o link non valido. Accedi di nuovo.
        </div>
      )}

      {/* Email */}
      <div style={{ marginBottom: 14 }}>
        <label style={{ display: 'block', fontSize: 13, fontWeight: 600,
          color: 'oklch(0.1 0.03 264)', marginBottom: 6 }}>
          Email
        </label>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 14px',
          border: '1.5px solid oklch(0.89 0.02 264)', borderRadius: 12,
          background: '#fff',
        }}>
          <MailIcon />
          <input
            type="email"
            placeholder="nome@email.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoComplete="email"
            style={{
              flex: 1, border: 0, outline: 'none', background: 'transparent',
              fontFamily: 'inherit', fontSize: 14, color: 'oklch(0.1 0.03 264)',
            }}
          />
        </div>
      </div>

      {/* Password */}
      <div style={{ marginBottom: 22 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: 'oklch(0.1 0.03 264)' }}>
            Password
          </label>
          <Link href="/recupera-password"
            style={{ fontSize: 12, fontWeight: 600, color: 'oklch(0.44 0.18 264)', textDecoration: 'none' }}>
            Password dimenticata?
          </Link>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 14px',
          border: '1.5px solid oklch(0.89 0.02 264)', borderRadius: 12,
          background: '#fff',
        }}>
          <LockIcon />
          <input
            type={showPass ? 'text' : 'password'}
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            style={{
              flex: 1, border: 0, outline: 'none', background: 'transparent',
              fontFamily: 'inherit', fontSize: 14, color: 'oklch(0.1 0.03 264)',
            }}
          />
          <button
            type="button"
            onClick={() => setShowPass(v => !v)}
            style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer',
              color: 'oklch(0.47 0.03 264)', fontSize: 11, fontWeight: 600 }}>
            {showPass ? 'Nascondi' : 'Mostra'}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        style={{
          width: '100%', padding: '15px 18px',
          background: loading ? 'oklch(0.60 0.19 40)' : 'oklch(0.65 0.18 40)',
          color: '#fff', border: 0, borderRadius: 14,
          fontFamily: 'inherit', fontSize: 15, fontWeight: 800,
          cursor: loading ? 'not-allowed' : 'pointer',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          boxShadow: '0 12px 26px -10px oklch(0.65 0.18 40 / 0.6)',
          transition: 'opacity .15s',
        }}>
        {loading ? 'Accesso in corso…' : (
          <>
            Entra
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6"/>
            </svg>
          </>
        )}
      </button>

      <div style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'oklch(0.47 0.03 264)' }}>
        Prima volta qui?{' '}
        <Link
          href={next !== '/dashboard' ? `/registrati?next=${encodeURIComponent(next)}` : '/registrati'}
          style={{ color: 'oklch(0.44 0.18 264)', textDecoration: 'none', fontWeight: 700 }}>
          Registrati
        </Link>
      </div>
    </form>
  )
}

function CardContent() {
  return (
    <>
      {/* Badge */}
      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        background: 'oklch(0.93 0.06 264)',
        color: 'oklch(0.44 0.18 264)',
        padding: '5px 11px', borderRadius: 999,
        fontSize: 11, fontWeight: 800, letterSpacing: '0.06em',
        textTransform: 'uppercase',
        marginBottom: 14,
      }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'oklch(0.44 0.18 264)' }} />
        Accedi al deposito
      </div>

      <h1 className="text-[28px] lg:text-[34px]" style={{
        margin: '0 0 24px', fontWeight: 900,
        letterSpacing: '-0.035em', lineHeight: 1.03,
        color: 'oklch(0.1 0.03 264)',
      }}>
        Bentornato!<br />
        <span style={{ color: 'oklch(0.44 0.18 264)' }}>Le scatole ti aspettano.</span>
      </h1>

      <Suspense fallback={
        <div style={{ height: 160, display: 'flex', alignItems: 'center',
          justifyContent: 'center', color: 'oklch(0.47 0.03 264)', fontSize: 14 }}>
          Caricamento…
        </div>
      }>
        <LoginForm />
      </Suspense>
    </>
  )
}

export default function LoginPage() {
  const cardStyles: React.CSSProperties = {
    background: '#fff',
    borderRadius: 24,
    border: '1px solid oklch(0.91 0.02 264)',
    boxShadow: `
      0 1px 0 rgba(255,255,255,0.9) inset,
      0 50px 80px -30px rgba(26,95,219,0.26),
      0 15px 30px -15px rgba(26,95,219,0.12)
    `,
  }

  return (
    <div
      className="relative overflow-x-hidden"
      style={{
        minHeight: '100dvh',
        background: `
          radial-gradient(1200px 700px at 85% -5%, oklch(0.94 0.09 60 / 0.9), transparent 55%),
          radial-gradient(1000px 700px at 5% 110%, oklch(0.91 0.09 264 / 0.9), transparent 55%),
          linear-gradient(180deg, #fff 0%, oklch(0.96 0.02 60) 100%)
        `,
      }}
    >
      {/* Dot grid */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'radial-gradient(oklch(0.44 0.18 264 / 0.08) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
        maskImage: 'radial-gradient(ellipse 80% 70% at 50% 50%, #000 30%, transparent 80%)',
      }} />

      {/* Top bar */}
      <div className="absolute top-7 left-0 right-0 flex justify-between items-center px-5 lg:px-9 z-10">
        <Link href="/" className="flex items-center">
          <Image src="/logo.png" alt="Deposito Studenti" width={52} height={52}
            style={{ objectFit: 'contain' }} />
        </Link>
        <nav className="hidden md:flex items-center gap-6" style={{ fontSize: 13 }}>
          <Link href="/come-funziona" style={{ color: 'oklch(0.47 0.03 264)', textDecoration: 'none' }}>
            Come funziona
          </Link>
          <Link href="/prezzi" style={{ color: 'oklch(0.47 0.03 264)', textDecoration: 'none' }}>
            Prezzi
          </Link>
          <Link href="/prenota" style={{
            color: 'oklch(0.44 0.18 264)', textDecoration: 'none', fontWeight: 700,
            padding: '8px 16px', borderRadius: 999,
            border: '1.5px solid oklch(0.44 0.18 264)',
          }}>
            Prenota
          </Link>
        </nav>
      </div>

      {/* Boxes image — desktop only */}
      <div className="hidden lg:block absolute pointer-events-none" style={{
        left: 40, top: '50%', transform: 'translateY(-50%)', width: 780,
      }}>
        <Image src="/boxes.png" alt="" width={780} height={585}
          style={{ width: '100%', height: 'auto',
            filter: 'drop-shadow(0 30px 50px rgba(0,0,0,0.18))' }} />
      </div>

      {/* Floating tags — desktop only */}
      <div className="hidden lg:block">
        <FloatingTag
          style={{ top: 120, left: 120 }}
          color="blue"
          icon={<LockIcon style={{ color: 'oklch(0.44 0.18 264)' }} />}
          title="Al sicuro"
          sub="magazzino vigilato 24/7"
        />
        <FloatingTag
          style={{ bottom: 120, left: 240 }}
          color="orange"
          icon={<CalIcon />}
          title="Giugno → Settembre"
          sub="tutta l'estate inclusa"
        />
      </div>

      {/* Mobile: centered card */}
      <div className="flex lg:hidden items-center justify-center min-h-dvh px-4 pt-24 pb-10">
        <div className="w-full max-w-[420px]" style={{ ...cardStyles, padding: '28px 24px 24px' }}>
          <CardContent />
        </div>
      </div>

      {/* Desktop: absolute card */}
      <div className="hidden lg:block absolute" style={{
        right: 160, top: '50%', transform: 'translateY(-50%)',
        width: 420, ...cardStyles, padding: '40px 40px 32px',
      }}>
        <CardContent />
      </div>
    </div>
  )
}
