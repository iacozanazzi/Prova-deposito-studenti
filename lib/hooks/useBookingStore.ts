import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface BookingDiscount {
  id: string
  code: string
  type: 'percent' | 'fixed'
  value: number
}

export interface BookingState {
  step: number
  cityId: string | null
  cityName: string | null
  pickupPointId: string | null
  pickupPointName: string | null
  pickupPointAddress: string | null
  pickupDateId: string | null
  pickupDate: string | null
  pickupTimeSlot: string | null
  boxes: { small: number; medium: number; large: number }
  discount: BookingDiscount | null
  discountAmount: number
  subtotal: number
  totalPrice: number
  managerEarnings: number
  studentNotes: string
}

export interface BookingActions {
  setStep: (step: number) => void
  setCity: (id: string, name: string) => void
  setPickupPoint: (id: string, name: string, address: string) => void
  setPickupDate: (id: string, date: string, timeSlot: string) => void
  setBoxes: (boxes: { small: number; medium: number; large: number }) => void
  setPricing: (subtotal: number, discountAmount: number, totalPrice: number, managerEarnings: number) => void
  setDiscount: (discount: BookingDiscount | null) => void
  setStudentNotes: (notes: string) => void
  reset: () => void
}

const INITIAL: BookingState = {
  step: 1,
  cityId: null,
  cityName: null,
  pickupPointId: null,
  pickupPointName: null,
  pickupPointAddress: null,
  pickupDateId: null,
  pickupDate: null,
  pickupTimeSlot: null,
  boxes: { small: 0, medium: 0, large: 0 },
  discount: null,
  discountAmount: 0,
  subtotal: 0,
  totalPrice: 0,
  managerEarnings: 0,
  studentNotes: '',
}

export const useBookingStore = create<BookingState & BookingActions>()(
  persist(
    (set) => ({
      ...INITIAL,
      setStep: (step) => set({ step }),
      setCity: (cityId, cityName) =>
        set({ cityId, cityName, pickupPointId: null, pickupPointName: null, pickupPointAddress: null, pickupDateId: null, pickupDate: null, pickupTimeSlot: null }),
      setPickupPoint: (pickupPointId, pickupPointName, pickupPointAddress) =>
        set({ pickupPointId, pickupPointName, pickupPointAddress, pickupDateId: null, pickupDate: null, pickupTimeSlot: null }),
      setPickupDate: (pickupDateId, pickupDate, pickupTimeSlot) =>
        set({ pickupDateId, pickupDate, pickupTimeSlot }),
      setBoxes: (boxes) => set({ boxes }),
      setPricing: (subtotal, discountAmount, totalPrice, managerEarnings) =>
        set({ subtotal, discountAmount, totalPrice, managerEarnings }),
      setDiscount: (discount) => set({ discount }),
      setStudentNotes: (studentNotes) => set({ studentNotes }),
      reset: () => set(INITIAL),
    }),
    {
      name: 'ds-booking',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
)
