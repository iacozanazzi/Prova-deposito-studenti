import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import type { Database } from './types'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: use getUser() not getSession() to avoid JWT spoofing
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  let role: string | null = null
  if (user) {
    // Role stored in JWT app_metadata — no DB round-trip needed.
    // Fallback to 'student' for legacy users (before app_metadata migration).
    role = (user.app_metadata?.role as string | undefined) ?? 'student'
    request.headers.set('x-user-role', role)
    request.headers.set('x-user-id', user.id)
    const cookies = supabaseResponse.cookies.getAll()
    supabaseResponse = NextResponse.next({ request })
    cookies.forEach(({ name, value, ...options }) =>
      supabaseResponse.cookies.set(name, value, options)
    )
  }

  // ---- Route protection rules ----

  const isProtectedStudent =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/ordini') ||
    pathname.startsWith('/profilo')

  const isProtectedManager = pathname.startsWith('/gestione')

  const isProtectedAdmin = pathname.startsWith('/admin')

  const isAuthPage =
    pathname.startsWith('/login') || pathname.startsWith('/registrati')

  // Unauthenticated → redirect to login
  if (!user && (isProtectedStudent || isProtectedManager || isProtectedAdmin)) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('next', pathname)
    return NextResponse.redirect(loginUrl)
  }

  // Logged-in auth pages → redirect to role-appropriate home.
  // Only on GET: server actions POST to the same URL and would break with a redirect
  // ("An unexpected response was received from the server").
  if (user && isAuthPage && request.method === 'GET') {
    const dest = role === 'admin' || role === 'manager' ? '/gestione' : '/dashboard'
    return NextResponse.redirect(new URL(dest, request.url))
  }

  // Admin routes → only admin allowed
  if (user && isProtectedAdmin && role !== 'admin') {
    const dest = role === 'manager' ? '/gestione' : '/dashboard'
    return NextResponse.redirect(new URL(dest, request.url))
  }

  // Wrong role for route → redirect to correct home
  if (user && isProtectedStudent && (role === 'manager' || role === 'admin')) {
    return NextResponse.redirect(new URL('/gestione', request.url))
  }

  if (user && isProtectedManager && role !== 'manager' && role !== 'admin') {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return supabaseResponse
}
