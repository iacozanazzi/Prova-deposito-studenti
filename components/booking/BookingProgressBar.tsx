import { Check } from 'lucide-react'

const STEPS = [
  { label: 'Città' },
  { label: 'Punto di raccolta' },
  { label: 'Data ritiro' },
  { label: 'Scatole' },
  { label: 'Conferma' },
]

export function BookingProgressBar({ currentStep }: { currentStep: number }) {
  return (
    <nav aria-label="Progresso prenotazione" className="w-full">
      <ol className="flex items-center w-full">
        {STEPS.map((step, i) => {
          const stepNum = i + 1
          const done = stepNum < currentStep
          const active = stepNum === currentStep

          return (
            <li key={i} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                    done
                      ? 'bg-blue-600 text-white'
                      : active
                      ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {done ? <Check className="w-4 h-4" /> : stepNum}
                </div>
                <span
                  className={`text-xs font-medium hidden sm:block ${
                    active ? 'text-blue-600' : done ? 'text-gray-600' : 'text-gray-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 ${done ? 'bg-blue-600' : 'bg-gray-200'}`} />
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
