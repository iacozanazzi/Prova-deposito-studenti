# QR Label System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Generate printable QR labels for each box in an order so students and managers can physically identify packages, and give managers an in-app QR scanner to quickly look up orders.

**Architecture:** Client-side QR rendering via `qrcode.react` (SVG output, crisp at any print size). Each label contains a QR encoding the manager order URL + human-readable info. Labels are rendered in a hidden `<div>` and printed via `window.print()` with `@media print` CSS. Scanner page uses `html5-qrcode` for camera-based QR reading on manager's phone/tablet.

**Tech Stack:** qrcode.react, html5-qrcode, Next.js App Router, Tailwind v4, existing component patterns

---

## File Structure

| Action | File | Responsibility |
|--------|------|---------------|
| Create | `components/orders/BoxLabel.tsx` | Single label component (QR + order info for one box) |
| Create | `components/orders/PrintLabelsButton.tsx` | "Stampa etichette" button + hidden print container |
| Create | `app/(manager)/gestione/scanner/page.tsx` | Camera QR scanner page for managers |
| Modify | `app/(student)/ordini/[orderId]/page.tsx` | Add PrintLabelsButton to student order detail |
| Modify | `app/(manager)/gestione/ordini/[orderId]/page.tsx` | Add PrintLabelsButton to manager order detail |
| Modify | `components/layout/ManagerSidebar.tsx` | Add "Scanner QR" nav item |
| Modify | `lib/utils/constants.ts` | Add `gestioneScanner` route |
| Modify | `app/globals.css` | Add `@media print` styles for label sheet |

---

### Task 1: Install Dependencies

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install qrcode.react and html5-qrcode**

```bash
npm install qrcode.react html5-qrcode
```

- [ ] **Step 2: Verify install**

```bash
npm ls qrcode.react html5-qrcode
```

Expected: both packages listed, no ERR

- [ ] **Step 3: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: add qrcode.react and html5-qrcode dependencies"
```

---

### Task 2: Add Scanner Route Constant

**Files:**
- Modify: `lib/utils/constants.ts`

- [ ] **Step 1: Add gestioneScanner to ROUTES**

In `lib/utils/constants.ts`, add `gestioneScanner` to the `ROUTES` object after `gestioneRiepilogo`:

```typescript
export const ROUTES = {
  // ... existing routes ...
  gestioneRiepilogo: '/gestione/riepilogo',
  gestioneScanner: '/gestione/scanner',
  // Admin
  admin: '/admin',
  // ...
} as const
```

- [ ] **Step 2: Verify build**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add lib/utils/constants.ts
git commit -m "feat: add scanner route constant"
```

---

### Task 3: Add Print Styles to globals.css

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: Add @media print rules**

Append to the end of `app/globals.css`:

```css
/* ── Print: label sheet ── */
@media print {
  body * {
    visibility: hidden;
  }
  .print-labels,
  .print-labels * {
    visibility: visible;
  }
  .print-labels {
    position: absolute;
    inset: 0;
    background: white;
  }
  .label-page-break {
    page-break-after: always;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add app/globals.css
git commit -m "feat: add @media print styles for label sheet"
```

---

### Task 4: Create BoxLabel Component

**Files:**
- Create: `components/orders/BoxLabel.tsx`

This component renders a single printable label for one physical box.

- [ ] **Step 1: Create the component**

Create `components/orders/BoxLabel.tsx`:

```tsx
import { QRCodeSVG } from 'qrcode.react'
import { BOX_SIZES } from '@/lib/utils/constants'
import type { BoxSize } from '@/lib/supabase/types'

export interface LabelData {
  orderId: string
  studentName: string
  boxSize: BoxSize
  boxNumber: number
  totalBoxes: number
  pickupPointName: string
}

export function BoxLabel({ label }: { label: LabelData }) {
  const box = BOX_SIZES[label.boxSize]
  const qrUrl = `${process.env.NEXT_PUBLIC_APP_URL}/gestione/ordini/${label.orderId}`
  const shortId = label.orderId.slice(0, 8).toUpperCase()

  return (
    <div className="w-[10cm] h-[7cm] border border-gray-300 rounded-lg p-4 flex gap-4 items-center bg-white">
      {/* QR code */}
      <div className="shrink-0 flex flex-col items-center gap-1">
        <QRCodeSVG value={qrUrl} size={140} level="M" />
        <span className="text-[10px] text-gray-400 font-mono">#{shortId}</span>
      </div>

      {/* Info */}
      <div className="flex flex-col gap-1.5 flex-1 min-w-0">
        <div className="text-lg font-bold text-gray-900 truncate">
          {label.studentName}
        </div>

        <div className="text-sm font-semibold text-gray-700">
          {box.label} — {box.dimensions}
        </div>

        <div className="text-2xl font-black text-primary">
          Scatola {label.boxNumber}/{label.totalBoxes}
        </div>

        <div className="text-xs text-gray-500 truncate mt-1">
          📍 {label.pickupPointName}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify no type errors**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/orders/BoxLabel.tsx
git commit -m "feat: create BoxLabel component for printable labels"
```

---

### Task 5: Create PrintLabelsButton Component

**Files:**
- Create: `components/orders/PrintLabelsButton.tsx`

This is a client component that renders a "Stampa etichette" button and a hidden container with all labels for the order. Clicking triggers `window.print()`.

- [ ] **Step 1: Create the component**

Create `components/orders/PrintLabelsButton.tsx`:

```tsx
'use client'

import { useRef } from 'react'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { BoxLabel, type LabelData } from './BoxLabel'
import type { BoxSize } from '@/lib/supabase/types'

interface PrintLabelsButtonProps {
  orderId: string
  studentName: string
  pickupPointName: string
  items: { boxSize: BoxSize; quantity: number }[]
}

function buildLabels(props: PrintLabelsButtonProps): LabelData[] {
  const labels: LabelData[] = []
  const totalBoxes = props.items.reduce((sum, item) => sum + item.quantity, 0)
  let boxNumber = 1

  for (const item of props.items) {
    for (let i = 0; i < item.quantity; i++) {
      labels.push({
        orderId: props.orderId,
        studentName: props.studentName,
        boxSize: item.boxSize,
        boxNumber: boxNumber++,
        totalBoxes,
        pickupPointName: props.pickupPointName,
      })
    }
  }

  return labels
}

export function PrintLabelsButton(props: PrintLabelsButtonProps) {
  const labels = buildLabels(props)
  const containerRef = useRef<HTMLDivElement>(null)

  return (
    <>
      <Button
        variant="outline"
        className="gap-2"
        onClick={() => window.print()}
      >
        <Printer className="w-4 h-4" />
        Stampa etichette ({labels.length})
      </Button>

      {/* Hidden print container — only visible when printing via @media print rules */}
      <div ref={containerRef} className="print-labels hidden print:block">
        <div className="flex flex-col items-center gap-6 p-8">
          {labels.map((label, i) => (
            <div key={i} className={i < labels.length - 1 ? 'label-page-break' : ''}>
              <BoxLabel label={label} />
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
```

- [ ] **Step 2: Verify no type errors**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/orders/PrintLabelsButton.tsx
git commit -m "feat: create PrintLabelsButton with hidden print container"
```

---

### Task 6: Add PrintLabelsButton to Student Order Detail

**Files:**
- Modify: `app/(student)/ordini/[orderId]/page.tsx`

Add the print button in the order header area, next to the status badge.

- [ ] **Step 1: Add import**

Add at the top of `app/(student)/ordini/[orderId]/page.tsx`, after existing imports:

```typescript
import { PrintLabelsButton } from '@/components/orders/PrintLabelsButton'
```

- [ ] **Step 2: Get student name from auth**

After the `const { data: { user } } = await supabase.auth.getUser()` line, the user's name is available in `user.user_metadata.full_name`. We also need it for the labels. Add after the `if (!user) redirect('/login')` line:

```typescript
const studentName = (user.user_metadata?.full_name as string) ?? 'Studente'
```

- [ ] **Step 3: Add the button below the header**

Find the closing `</div>` of the header block (after `OrderStatusBadge`). After the `{isNew && (...)}` banner block, add:

```tsx
{/* Print labels */}
{order.status !== 'cancelled' && (
  <div className="flex justify-end">
    <PrintLabelsButton
      orderId={order.id}
      studentName={studentName}
      pickupPointName={pickupPoint?.name ?? ''}
      items={orderItems.map(item => ({
        boxSize: item.box_size as BoxSize,
        quantity: item.quantity,
      }))}
    />
  </div>
)}
```

- [ ] **Step 4: Verify build**

```bash
npm run build
```

Expected: build succeeds

- [ ] **Step 5: Manual verification**

Open a student order detail page in browser. Verify:
- "Stampa etichette (N)" button visible for non-cancelled orders
- Clicking opens print dialog with labels (one per box)
- Each label has QR code, student name, box size, box number

- [ ] **Step 6: Commit**

```bash
git add app/(student)/ordini/[orderId]/page.tsx
git commit -m "feat: add print labels button to student order detail"
```

---

### Task 7: Add PrintLabelsButton to Manager Order Detail

**Files:**
- Modify: `app/(manager)/gestione/ordini/[orderId]/page.tsx`

- [ ] **Step 1: Add import**

Add at the top of `app/(manager)/gestione/ordini/[orderId]/page.tsx`:

```typescript
import { PrintLabelsButton } from '@/components/orders/PrintLabelsButton'
```

- [ ] **Step 2: Add the button after the StatusUpdateButton**

Find the line:

```tsx
<StatusUpdateButton orderId={order.id} currentStatus={order.status as OrderStatus} />
```

Add immediately after it:

```tsx
{/* Print labels */}
{order.status !== 'cancelled' && (
  <PrintLabelsButton
    orderId={order.id}
    studentName={order.profiles?.full_name ?? 'Studente'}
    pickupPointName={order.pickup_points?.name ?? ''}
    items={(order.order_items ?? []).map((item: { box_size: string; quantity: number }) => ({
      boxSize: item.box_size as BoxSize,
      quantity: item.quantity,
    }))}
  />
)}
```

- [ ] **Step 3: Add BoxSize import**

Ensure `BoxSize` is imported. The existing import line is:

```typescript
import type { OrderStatus, BoxSize } from '@/lib/supabase/types'
```

If `BoxSize` is not already there, add it.

- [ ] **Step 4: Verify build**

```bash
npm run build
```

Expected: build succeeds

- [ ] **Step 5: Commit**

```bash
git add app/(manager)/gestione/ordini/[orderId]/page.tsx
git commit -m "feat: add print labels button to manager order detail"
```

---

### Task 8: Create QR Scanner Page

**Files:**
- Create: `app/(manager)/gestione/scanner/page.tsx`

Client component that uses the phone/tablet camera to scan QR codes and redirect to the scanned order.

- [ ] **Step 1: Create the scanner page**

Create `app/(manager)/gestione/scanner/page.tsx`:

```tsx
'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Html5Qrcode } from 'html5-qrcode'
import { Camera, AlertCircle } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function ScannerPage() {
  const router = useRouter()
  const scannerRef = useRef<Html5Qrcode | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [scanning, setScanning] = useState(false)
  const containerIdRef = useRef('qr-reader')

  function handleScanResult(decodedText: string) {
    // Extract orderId from URL like /gestione/ordini/{uuid}
    const match = decodedText.match(/\/gestione\/ordini\/([a-f0-9-]{36})/i)
    if (match) {
      // Stop scanner before navigating
      scannerRef.current?.stop().catch(() => {})
      router.push(`/gestione/ordini/${match[1]}`)
    }
  }

  async function startScanner() {
    setError(null)
    try {
      const scanner = new Html5Qrcode(containerIdRef.current)
      scannerRef.current = scanner
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        handleScanResult,
        () => {} // ignore scan failures (no QR in frame)
      )
      setScanning(true)
    } catch (err) {
      setError(
        err instanceof Error && err.message.includes('Permission')
          ? 'Permesso fotocamera negato. Consenti l\'accesso dalla barra del browser.'
          : 'Impossibile avviare la fotocamera. Verifica che il dispositivo abbia una fotocamera.'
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
          {/* Camera viewport */}
          <div
            id={containerIdRef.current}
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

      <p className="text-xs text-gray-400 text-center">
        Inquadra il codice QR sull&apos;etichetta. Verrai reindirizzato automaticamente all&apos;ordine.
      </p>
    </div>
  )
}
```

- [ ] **Step 2: Verify no type errors**

```bash
npx tsc --noEmit
```

Expected: no errors (html5-qrcode ships its own types)

- [ ] **Step 3: Commit**

```bash
git add app/(manager)/gestione/scanner/page.tsx
git commit -m "feat: create QR scanner page for managers"
```

---

### Task 9: Add Scanner to Manager Sidebar

**Files:**
- Modify: `components/layout/ManagerSidebar.tsx`

- [ ] **Step 1: Add ScanLine icon import**

In `components/layout/ManagerSidebar.tsx`, update the lucide import:

```typescript
import { Package, LayoutDashboard, Truck, Calendar, BarChart3, ScanLine, LogOut } from 'lucide-react'
```

- [ ] **Step 2: Add scanner nav item**

Add to the `NAV` array after the `Riepilogo` entry:

```typescript
const NAV = [
  { href: ROUTES.gestione, label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: ROUTES.gestioneOrdini, label: 'Ordini', icon: Package },
  { href: ROUTES.gestioneRitiri, label: 'Date ritiro', icon: Truck },
  { href: ROUTES.gestioneConsegne, label: 'Date consegna', icon: Calendar },
  { href: ROUTES.gestioneRiepilogo, label: 'Riepilogo', icon: BarChart3 },
  { href: ROUTES.gestioneScanner, label: 'Scanner QR', icon: ScanLine },
]
```

- [ ] **Step 3: Verify build**

```bash
npm run build
```

Expected: build succeeds, new `/gestione/scanner` route included

- [ ] **Step 4: Manual verification**

Open manager dashboard. Verify:
- "Scanner QR" appears in sidebar with scan icon
- Clicking opens the scanner page
- Camera starts when "Avvia fotocamera" is clicked (test on phone or with laptop webcam)
- Scanning a printed label QR navigates to the correct order

- [ ] **Step 5: Commit**

```bash
git add components/layout/ManagerSidebar.tsx
git commit -m "feat: add QR scanner link to manager sidebar"
```

---

## Summary of user-visible changes

1. **Student order detail** — new "Stampa etichette (N)" button. Clicking opens browser print dialog with one label per physical box. Each label has: QR code (links to manager order page), order ID, student name, box size + dimensions, box number (e.g., "Scatola 2 di 3"), pickup point name.

2. **Manager order detail** — same "Stampa etichette" button, same labels.

3. **Manager sidebar** — new "Scanner QR" nav item. Opens dedicated page with camera viewfinder. Scanning a box label QR auto-navigates to that order's detail page.

4. **Physical workflow:** Student prints labels at home → attaches to boxes → leaves at pickup point. Manager scans QR on box → sees order + student info → updates status.
