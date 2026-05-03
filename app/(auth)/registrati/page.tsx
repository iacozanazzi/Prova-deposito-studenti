'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { setInitialRole } from '@/lib/actions/auth'
import { toast } from 'sonner'

function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" style={{ color: 'oklch(0.47 0.03 264)', flexShrink: 0 }}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  )
}

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" style={{ color: 'oklch(0.47 0.03 264)', flexShrink: 0 }}>
      <rect x="3" y="5" width="18" height="14" rx="2"/>
      <path d="M3 7l9 6 9-6"/>
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" style={{ color: 'oklch(0.47 0.03 264)', flexShrink: 0 }}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.33 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>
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

const fieldWrapStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 10,
  padding: '10px 12px',
  border: '1.5px solid oklch(0.89 0.02 264)', borderRadius: 12,
  background: '#fff',
  overflow: 'hidden',
}

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 12, fontWeight: 600,
  color: 'oklch(0.1 0.03 264)', marginBottom: 4,
}

const inputStyle: React.CSSProperties = {
  flex: 1, minWidth: 0, border: 0, outline: 'none', background: 'transparent',
  fontFamily: 'inherit', fontSize: 14, color: 'oklch(0.1 0.03 264)',
}

function RegisterForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get('next')
  const [nome, setNome] = useState('')
  const [cognome, setCognome] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    const trimmedNome = nome.trim()
    const trimmedCognome = cognome.trim()
    if (!trimmedNome || !trimmedCognome) {
      toast.error('Inserisci nome e cognome.')
      return
    }
    const trimmedPhone = phone.trim()
    if (!trimmedPhone) {
      toast.error('Inserisci il tuo numero di telefono.')
      return
    }
    if (password.length < 8) {
      toast.error('La password deve essere di almeno 8 caratteri.')
      return
    }
    setLoading(true)
    const fullName = `${trimmedNome} ${trimmedCognome}`

    const supabase = createClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, phone: trimmedPhone },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      toast.error(error.message)
      setLoading(false)
      return
    }

    if (data.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ phone: trimmedPhone })
        .eq('id', data.user.id)
      if (profileError) {
        console.warn('Phone update warning:', profileError.message)
      }

      await setInitialRole(data.user.id)
    }

    toast.success('Account creato!')
    router.push(next ? next : '/dashboard?benvenuto=1')
    router.refresh()
  }

  return (
    <form onSubmit={handleRegister}>
      {/* Nome + Cognome affiancati */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 10, marginBottom: 10 }}>
        <div style={{ minWidth: 0 }}>
          <label style={labelStyle}>Nome</label>
          <div style={fieldWrapStyle}>
            <UserIcon />
            <input
              type="text"
              placeholder="Mario"
              value={nome}
              onChange={e => setNome(e.target.value)}
              required
              autoComplete="given-name"
              size={1}
              style={inputStyle}
            />
          </div>
        </div>
        <div style={{ minWidth: 0 }}>
          <label style={labelStyle}>Cognome</label>
          <div style={fieldWrapStyle}>
            <UserIcon />
            <input
              type="text"
              placeholder="Rossi"
              value={cognome}
              onChange={e => setCognome(e.target.value)}
              required
              autoComplete="family-name"
              size={1}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Email */}
      <div style={{ marginBottom: 10 }}>
        <label style={labelStyle}>Email</label>
        <div style={fieldWrapStyle}>
          <MailIcon />
          <input
            type="email"
            placeholder="nome@email.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            autoComplete="email"
            style={inputStyle}
          />
        </div>
      </div>

      {/* Telefono */}
      <div style={{ marginBottom: 10 }}>
        <label style={labelStyle}>Telefono</label>
        <div style={fieldWrapStyle}>
          <PhoneIcon />
          <input
            type="tel"
            placeholder="+39 333 1234567"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            required
            autoComplete="tel"
            style={inputStyle}
          />
        </div>
      </div>

      {/* Password */}
      <div style={{ marginBottom: 14 }}>
        <label style={labelStyle}>Password</label>
        <div style={fieldWrapStyle}>
          <LockIcon />
          <input
            type={showPass ? 'text' : 'password'}
            placeholder="Min. 8 caratteri"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            style={inputStyle}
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
          width: '100%', padding: '13px 18px',
          background: loading ? 'oklch(0.60 0.19 40)' : 'oklch(0.65 0.18 40)',
          color: '#fff', border: 0, borderRadius: 14,
          fontFamily: 'inherit', fontSize: 15, fontWeight: 800,
          cursor: loading ? 'not-allowed' : 'pointer',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          boxShadow: '0 12px 26px -10px oklch(0.65 0.18 40 / 0.6)',
          transition: 'opacity .15s',
        }}>
        {loading ? 'Registrazione…' : (
          <>
            Crea account
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6"/>
            </svg>
          </>
        )}
      </button>

      <div style={{ marginTop: 14, textAlign: 'center', fontSize: 13, color: 'oklch(0.47 0.03 264)' }}>
        Hai già un account?{' '}
        <Link
          href={next ? `/login?next=${encodeURIComponent(next)}` : '/login'}
          style={{ color: 'oklch(0.44 0.18 264)', textDecoration: 'none', fontWeight: 700 }}>
          Accedi
        </Link>
      </div>

      <div style={{ marginTop: 8, textAlign: 'center', fontSize: 11, color: 'oklch(0.60 0.03 264)', lineHeight: 1.5 }}>
        Registrandoti accetti i nostri{' '}
        <Link href="/termini" style={{ color: 'oklch(0.47 0.03 264)', textDecoration: 'underline' }}>
          termini
        </Link>
        {' '}e la{' '}
        <Link href="/privacy" style={{ color: 'oklch(0.47 0.03 264)', textDecoration: 'underline' }}>
          privacy
        </Link>.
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
        background: 'oklch(0.94 0.06 60)',
        color: 'oklch(0.65 0.18 40)',
        padding: '5px 11px', borderRadius: 999,
        fontSize: 11, fontWeight: 800, letterSpacing: '0.06em',
        textTransform: 'uppercase',
        marginBottom: 10,
      }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'oklch(0.65 0.18 40)' }} />
        Nuovo account
      </div>

      <h1 className="text-[24px] lg:text-[28px]" style={{
        margin: '0 0 16px', fontWeight: 900,
        letterSpacing: '-0.035em', lineHeight: 1.1,
        color: 'oklch(0.1 0.03 264)',
      }}>
        Ciao! <span style={{ color: 'oklch(0.44 0.18 264)' }}>Inizia in 2 minuti.</span>
      </h1>

      <Suspense fallback={
        <div style={{ height: 160, display: 'flex', alignItems: 'center',
          justifyContent: 'center', color: 'oklch(0.47 0.03 264)', fontSize: 14 }}>
          Caricamento…
        </div>
      }>
        <RegisterForm />
      </Suspense>
    </>
  )
}

export default function RegistratiPage() {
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
        <div className="w-full max-w-[420px]" style={{ ...cardStyles, padding: '22px 20px 20px' }}>
          <CardContent />
        </div>
      </div>

      {/* Desktop: absolute card */}
      <div className="hidden lg:block absolute" style={{
        right: 160, top: '50%', transform: 'translateY(-50%)',
        width: 420, ...cardStyles, padding: '26px 32px 22px',
      }}>
        <CardContent />
      </div>
    </div>
  )
}
