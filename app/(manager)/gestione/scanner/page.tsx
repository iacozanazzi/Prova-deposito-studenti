'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Camera, AlertCircle, Hash } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

const QR_READER_ID = 'qr-reader'

export default function ScannerPage() {
  const router = useRouter()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const scannerRef = useRef<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const [manualCode, setManualCode] = useState('')
  const [manualError, setManualError] = useState<string | null>(null)
  const [manualLoading, setManualLoading] = useState(false)

  function handleScanResult(decodedText: string) {
    const match = decodedText.match(/\/gestione\/ordini\/([a-f0-9-]{36})/i)
    if (match) {
      scannerRef.current?.stop().catch(() => {})
      router.push(`/gestione/ordini/${match[1]}`)
    }
  }

  async function startScanner() {
    setError(null)
    try {
      const { Html5Qrcode } = await import('html5-qrcode')
      const scanner = new Html5Qrcode(QR_READER_ID)
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        handleScanResult,
        () => {}
      )
      setScanning(true)
    } catch (err) {
      setError(
        err instanceof Error && err.message.toLowerCase().includes('permission')
          ? "Permesso fotocamera negato. Consenti l'accesso dalla barra del browser."
          : "Impossibile avviare la fotocamera. Verifica che il dispositivo abbia una fotocamera."
      )
    }
  }

  async function stopScanner() {
    try {
      await scannerRef.current?.stop()
    } catch {
      // ignore
    }
    setScanning(false)
  }

  async function handleManualLookup() {
    const code = manualCode.trim().toLowerCase()
    if (code.length < 4) {
      setManualError('Inserisci almeno 4 caratteri del codice.')
      return
    }
    setManualError(null)
    setManualLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase
      .from('orders')
      .select('id')
      .ilike('id', `${code}%`)
      .maybeSingle()
    setManualLoading(false)
    if (error || !data) {
      setManualError('Nessun ordine trovato con questo codice.')
      return
    }
    router.push(`/gestione/ordini/${data.id}`)
  }

  useEffect(() => {
    return () => {
      scannerRef.current?.stop().catch(() => {})
    }
  }, [])

  return (
    <div className="flex flex-col gap-6 max-w-md mx-auto">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Scanner QR</h1>
        <p className="text-sm text-gray-500 mt-1">
          Scansiona l&apos;etichetta di una scatola per aprire l&apos;ordine.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 flex flex-col gap-4">
          <div
            id={QR_READER_ID}
            className="w-full aspect-square rounded-lg overflow-hidden bg-gray-100"
          />

          {error && (
            <div className="flex items-start gap-2 text-sm text-red-600 bg-red-50 rounded-lg p-3">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!scanning ? (
            <Button onClick={startScanner} className="gap-2">
              <Camera className="w-4 h-4" />
              Avvia fotocamera
            </Button>
          ) : (
            <Button variant="outline" onClick={stopScanner}>
              Ferma scansione
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Manual fallback */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2 text-gray-600">
            <Hash className="w-4 h-4" />
            Inserisci codice manualmente
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-xs text-gray-400">
            Il codice è stampato sotto il QR sull&apos;etichetta (es. <span className="font-mono">A1B2C3D4</span>).
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualCode}
              onChange={e => setManualCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleManualLookup()}
              placeholder="Es. A1B2C3D4"
              maxLength={8}
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <Button
              onClick={handleManualLookup}
              disabled={manualLoading || manualCode.trim().length < 4}
            >
              {manualLoading ? '...' : 'Vai'}
            </Button>
          </div>
          {manualError && (
            <p className="text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              {manualError}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
