import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format } from "date-fns";
import { ArrowLeft, CalendarIcon, Package, Minus, Plus, MapPin } from "lucide-react";

interface PackageType {
  id: string;
  name: string;
  dimensions: string;
  price: number;
  description_en?: string;
  description_it?: string;
  volume_en?: string;
  volume_it?: string;
}

interface City {
  id: string;
  name: string;
}

interface Duration {
  id: string;
  label: string;
}

interface Location {
  id: string;
  name: string;
  extra: number;
  image?: string;
}

interface FormData {
  nome: string;
  cognome: string;
  email: string;
  telefono: string;
}

interface DetailsStepProps {
  formData: FormData;
  onFormChange: (field: keyof FormData, value: string) => void;
  cities: City[];
  durations: Duration[];
  selectedCity: string;
  selectedDuration: string;
  selectedDate?: Date;
  selectedLocation: string;
  getSelectedPackages: () => PackageType[];
  quantities: Record<string, number>;
  getDurationMultiplier: () => number;
  getLocationsForCity: (cityId: string) => Location[];
  getTotalPrice: () => number;
  language: string;
  // For the image preview and quantity editing
  packages?: PackageType[];
  onUpdateQuantity?: (packageId: string, change: number) => void;
  // For date display (passed from parent)
  dateMode?: "flexible" | "specific";
  startDate?: string;
  endDate?: string;
  specificStartDate?: Date;
  specificEndDate?: Date;
  onOpenDateModal?: () => void;
  onGoBack?: () => void;
}

const DetailsStep = ({
  formData,
  onFormChange,
  cities,
  durations,
  selectedCity,
  selectedDuration,
  selectedDate,
  selectedLocation,
  getSelectedPackages,
  quantities,
  getDurationMultiplier,
  getLocationsForCity,
  getTotalPrice,
  language,
  packages = [],
  onUpdateQuantity,
  dateMode = "flexible",
  startDate = "june",
  endDate = "september",
  specificStartDate,
  specificEndDate,
  onOpenDateModal,
  onGoBack,
}: DetailsStepProps) => {
  const city = cities.find((c) => c.id === selectedCity);
  const locationData = getLocationsForCity(selectedCity).find((l) => l.id === selectedLocation);

  const monthNames: Record<string, { en: string; it: string }> = {
    january: { en: "January", it: "Gennaio" },
    february: { en: "February", it: "Febbraio" },
    march: { en: "March", it: "Marzo" },
    april: { en: "April", it: "Aprile" },
    may: { en: "May", it: "Maggio" },
    june: { en: "June", it: "Giugno" },
    july: { en: "July", it: "Luglio" },
    august: { en: "August", it: "Agosto" },
    september: { en: "September", it: "Settembre" },
    october: { en: "October", it: "Ottobre" },
    november: { en: "November", it: "Novembre" },
    december: { en: "December", it: "Dicembre" },
  };

  const getDateLabel = () => {
    if (dateMode === "specific") {
      if (specificStartDate && specificEndDate) {
        return `${format(specificStartDate, "d MMM")} – ${format(specificEndDate, "d MMM yyyy")}`;
      }
    }
    const lang = language === "it" ? "it" : "en";
    const start = monthNames[startDate]?.[lang] ?? startDate;
    const end = monthNames[endDate]?.[lang] ?? endDate;
    return `${start} – ${end}`;
  };

  const packagesToShow = packages.length > 0 ? packages : getSelectedPackages();
  const totalQty = Object.values(quantities).reduce((a, b) => a + b, 0);

  const previewImage = locationData?.image || "/public/duomo.jpg";

  return (
    <div className="w-full max-w-lg mx-auto font-sans pb-8">
      {/* ── HERO: Preview image ── */}
      <div className="relative max-w-fit mx-auto rounded-2xl overflow-hidden mb-0 bg-gradient-to-br from-slate-800 to-slate-900 shadow-xl"
           style={{ maxHeight: 200 }}>
        {/* Back arrow */}
        {onGoBack && (
          <button
            onClick={onGoBack}
            className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white text-sm font-medium px-3 py-1.5 rounded-full transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            {language === "en" ? "Back" : "Indietro"}
          </button>
        )}

        {/* Image */}
        <img
          src={previewImage}
          alt="Selected boxes"
          className="object-contain"
          style={{ maxHeight: 280, minHeight: 180 }}
        />

        {/* Gradient overlay at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-slate-900/60 to-transparent" />

        {/* Location badge - top right */}
        <div className="absolute top-4 right-4">
          <div className="flex items-center gap-1.5 bg-white/95 text-slate-800 text-sm font-medium px-3 py-1.5 rounded-full shadow-sm">
            <MapPin className="w-3 h-3 text-orange-500" />
            {city?.name}{locationData ? ` · ${locationData.name}` : ""}
          </div>
        </div>
      </div>

      {/* ── DATE PILL (centered on image border) ── */}
      <div className="flex justify-center -mt-5 relative z-10">
        <button
          onClick={onOpenDateModal}
          className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 rounded-full border border-gray-200 bg-white shadow-md"
        >
          <CalendarIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <span>{getDateLabel()}</span>
        </button>
      </div>

      {/* ── SUMMARY TEXT ── */}
      <div className="mt-4 mb-4 px-1 pb-4 border-b border-gray-200">
        <h2 className="text-lg font-bold text-slate-800 mb-1">
          {language === "en" ? "Review your order" : "Rivedi il tuo ordine"}
        </h2>
        <p className="text-sm text-slate-500">
          {language === "en"
            ? "Adjust quantities and fill in your details to complete the booking."
            : "Modifica le quantità e inserisci i tuoi dati per completare la prenotazione."}
        </p>
      </div>

      {/* ── BOX QUANTITIES ── */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm mb-0">
        <div className="px-5 py-3 border-b border-gray-100 bg-gray-50/60">
          <span className="text-xs font-semibold uppercase tracking-widest text-slate-500">
            {language === "en" ? "Boxes" : "Scatole"}
          </span>
        </div>
        <div className="flex gap-4 px-5 py-5 divide-x divide-gray-200">
          {packagesToShow.map((pkg, idx) => {
            const qty = quantities[pkg.id] || 0;
            const pricePerUnit = Math.ceil(pkg.price * getDurationMultiplier());
            const shortLabel = pkg.name === "Small" ? "S" : pkg.name === "Medium" ? "M" : "L";
            return (
              <div key={pkg.id} className={`flex-1 flex flex-col items-center text-center ${idx > 0 ? 'pl-4' : ''}`}>
                {/* Label */}
                <p className="text-sm font-bold text-slate-800 mb-1">
                  {shortLabel}
                </p>

                {/* Price per unit */}
                <span className="text-xs font-medium text-orange-500 mb-3">
                  {pricePerUnit}€
                </span>

                {/* Stepper */}
                {onUpdateQuantity ? (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onUpdateQuantity(pkg.id, -1)}
                      disabled={qty === 0}
                      className="w-6 h-6 rounded-full border border-gray-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 disabled:opacity-30 transition-all text-xs"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-5 text-center text-sm font-bold text-slate-800">{qty}</span>
                    <button
                      onClick={() => onUpdateQuantity(pkg.id, 1)}
                      className="w-6 h-6 rounded-full bg-orange-500 hover:bg-orange-600 flex items-center justify-center text-white transition-all text-xs"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <span className="text-sm font-bold text-slate-800">{qty}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Subtotals & total */}
        <div className="border-t border-gray-100 px-5 py-4 space-y-2 bg-gray-50/40">
          {packagesToShow.map((pkg) => {
            const qty = quantities[pkg.id] || 0;
            if (qty === 0) return null;
            return (
              <div key={pkg.id} className="flex justify-between text-sm text-slate-600">
                <span>{pkg.name} ×{qty}</span>
                <span>{Math.ceil(pkg.price * getDurationMultiplier() * qty)}€</span>
              </div>
            );
          })}
          {locationData?.extra ? (
            <div className="flex justify-between text-sm text-slate-600">
              <span>{locationData.name}</span>
              <span>+{locationData.extra}€</span>
            </div>
          ) : null}
          <div className="flex justify-between font-bold text-base text-slate-900 pt-2 border-t border-gray-200">
            <span>{language === "en" ? "Total" : "Totale"}</span>
            <span className="text-orange-500">{getTotalPrice()}€</span>
          </div>
        </div>
      </div>

      {/* ── CONTACT FORM ── */}
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm mt-8">
        <div className="px-5 py-3 border-b border-gray-100 bg-gray-50/60">
          <span className="text-xs font-semibold uppercase tracking-widest text-slate-500">
            {language === "en" ? "Your details" : "I tuoi dati"}
          </span>
        </div>
        <div className="px-5 py-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="nome" className="text-xs font-medium text-slate-600 mb-1 block">
                {language === "en" ? "First name *" : "Nome *"}
              </Label>
              <Input
                id="nome"
                value={formData.nome}
                onChange={(e) => onFormChange("nome", e.target.value)}
                placeholder={language === "en" ? "Marco" : "Marco"}
                className="rounded-xl border-gray-200 focus:border-orange-400 focus:ring-orange-400/20 text-sm h-10"
              />
            </div>
            <div>
              <Label htmlFor="cognome" className="text-xs font-medium text-slate-600 mb-1 block">
                {language === "en" ? "Last name *" : "Cognome *"}
              </Label>
              <Input
                id="cognome"
                value={formData.cognome}
                onChange={(e) => onFormChange("cognome", e.target.value)}
                placeholder={language === "en" ? "Rossi" : "Rossi"}
                className="rounded-xl border-gray-200 focus:border-orange-400 focus:ring-orange-400/20 text-sm h-10"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="email" className="text-xs font-medium text-slate-600 mb-1 block">
              Email *
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => onFormChange("email", e.target.value)}
              placeholder="marco.rossi@email.com"
              className="rounded-xl border-gray-200 focus:border-orange-400 focus:ring-orange-400/20 text-sm h-10"
            />
          </div>

          <div>
            <Label htmlFor="telefono" className="text-xs font-medium text-slate-600 mb-1 block">
              {language === "en" ? "Phone number *" : "Numero di telefono *"}
            </Label>
            <Input
              id="telefono"
              type="tel"
              value={formData.telefono}
              onChange={(e) => onFormChange("telefono", e.target.value)}
              placeholder="+39 333 123 4567"
              className="rounded-xl border-gray-200 focus:border-orange-400 focus:ring-orange-400/20 text-sm h-10"
            />
          </div>

          <p className="text-xs text-slate-400 pt-1">
            {language === "en"
              ? "We'll use these details to confirm your booking."
              : "Useremo questi dati per confermare la tua prenotazione."}
          </p>
        </div>
      </div>
    </div>
  );
};

export default DetailsStep;