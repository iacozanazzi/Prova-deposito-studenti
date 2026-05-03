import type { Metadata } from 'next'
import { Outfit } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/sonner'

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
  weight: ['400', '600', '800'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Deposito Studenti — Custodisci le tue cose durante l\'estate',
  description:
    'Il servizio di deposito scatole pensato per gli studenti fuorisede. Prenota online, consegna in portineria, ritiriamo noi. Da €24 a scatola.',
  keywords: ['deposito studenti', 'storage studenti', 'custodire scatole', 'fuorisede'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="it" className={`${outfit.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  )
}
