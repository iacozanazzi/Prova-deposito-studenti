'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { useBookingStore } from '@/lib/hooks/useBookingStore'
import { getCityBySlug } from '@/lib/actions/public-data'
import { BookingProgressBar } from '@/components/booking/BookingProgressBar'
import { BookingSummary } from '@/components/booking/BookingSummary'
import { StepCity } from './StepCity'
import { StepPickupPoint } from './StepPickupPoint'
import { StepPickupDate } from './StepPickupDate'
import { StepBoxes } from './StepBoxes'
import { StepConfirm } from './StepConfirm'
import { LoadingSpinner } from '@/components/shared/LoadingSpinner'
import { ChevronLeft } from 'lucide-react'
import type { City } from '@/lib/supabase/types'

const STEP_TITLES = ['', 'Scegli la città', 'Punto di raccolta', 'Data di ritiro', 'Scatole e prezzi', 'Riepilogo']

function CityPreloader({ onDone }: { onDone: () => void }) {
  const searchParams = useSearchParams()
  const { cityId, setCity, setStep } = useBookingStore()

  useEffect(() => {
    const citySlug = searchParams.get('city')
    if (citySlug && !cityId) {
      getCityBySlug(citySlug).then(data => {
        if (data) {
          setCity(data.id, data.name)
          setStep(2)
        }
        onDone()
      })
    } else {
      onDone()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return null
}

export function BookingWizard({ initialCities }: { initialCities: City[] }) {
  const { step, setStep } = useBookingStore()
  const [ready, setReady] = useState(false)

  function next() { setStep(step + 1) }
  function back() { if (step > 1) setStep(step - 1) }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 md:py-12">
      <Suspense fallback={null}>
        <CityPreloader onDone={() => setReady(true)} />
      </Suspense>
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Prenota il servizio</h1>
        <p className="text-sm md:text-base text-gray-500 mt-1">
          {step <= 5 ? `Passo ${step} di 5 · ` : ''}Segui i passaggi per completare la prenotazione.
        </p>
      </div>

      {!ready ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner className="w-6 h-6" />
        </div>
      ) : (
        <>
          <BookingProgressBar currentStep={step} />

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 mt-8">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 md:p-7">
              <div className="flex items-center gap-3 mb-6">
                {step > 1 && (
                  <button
                    onClick={back}
                    className="text-gray-400 hover:text-gray-700 transition-colors"
                    aria-label="Torna indietro"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                )}
                <h2 className="text-lg font-semibold text-gray-900">{STEP_TITLES[step]}</h2>
              </div>

              {step === 1 && <StepCity initialCities={initialCities} onNext={next} />}
              {step === 2 && <StepPickupPoint onNext={next} />}
              {step === 3 && <StepPickupDate onNext={next} />}
              {step === 4 && <StepBoxes onNext={next} />}
              {step === 5 && <StepConfirm />}
            </div>

            <div className="hidden lg:block lg:sticky lg:top-8 lg:self-start">
              <BookingSummary />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
