import { useState } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format } from "date-fns";
import { ArrowRight, CheckCircle, MapPin, Calendar as CalendarIcon, Briefcase, ArrowLeft, ChevronDown } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import DateSelectorModal, { getDateLabel } from "@/components/DateSelector";
import cityList from "@/components/city_list.json";
import { useIsMobile } from "@/hooks/use-mobile";

import LocationStep from "@/components/booking/LocationStep";
import BoxesStep from "@/components/booking/BoxesStep";
import DetailsStep from "@/components/booking/DetailsStep";

const packages = [
  {
    id: 'small',
    name: 'Small',
    dimensions: '40 x 30 x 30 cm',
    volume_en: '~35 liters',
    volume_it: '~35 litri',
    description_en: 'Books, notebooks, light clothes',
    description_it: 'Libri, quaderni, vestiti leggeri',
    price: 19,
  },
  {
    id: 'medium',
    name: 'Medium',
    dimensions: '60 x 40 x 40 cm',
    volume_en: '~96 liters',
    volume_it: '~96 litri',
    description_en: 'Pots, clothes, sheets, mixed items',
    description_it: 'Pentole, vestiti, lenzuola, oggetti misti',
    price: 29,
    popular: true,
  },
  {
    id: 'large',
    name: 'Large',
    dimensions: '80 x 50 x 40 cm',
    volume_en: '~160 liters',
    volume_it: '~160 litri',
    description_en: 'Blankets, small appliances, backpacks',
    description_it: 'Coperte, piccoli elettrodomestici, zaini',
    price: 39,
  },
];

const Booking = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const locationState = useLocation();
  const initialPackage = searchParams.get('package');
  const { t, language } = useLanguage();
  const { toast } = useToast();

  const [step, setStep] = useState(1);
  const [selectedCity, setSelectedCity] = useState((locationState.state?.city) || 'venice');
  const [dateMode, setDateMode] = useState<'flexible' | 'specific'>(locationState.state?.dateMode || 'flexible');
  const [startDate, setStartDate] = useState(locationState.state?.startDate || 'june');
  const [endDate, setEndDate] = useState(locationState.state?.endDate || 'september');
  const [specificStartDate, setSpecificStartDate] = useState<Date | undefined>(locationState.state?.specificStartDate || undefined);
  const [specificEndDate, setSpecificEndDate] = useState<Date | undefined>(locationState.state?.specificEndDate || undefined);
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const isMobile = useIsMobile();

  const monthsList = [
    { id: 'january', name: language === 'en' ? 'January' : 'Gennaio' },
    { id: 'february', name: language === 'en' ? 'February' : 'Febbraio' },
    { id: 'march', name: language === 'en' ? 'March' : 'Marzo' },
    { id: 'april', name: language === 'en' ? 'April' : 'Aprile' },
    { id: 'may', name: language === 'en' ? 'May' : 'Maggio' },
    { id: 'june', name: language === 'en' ? 'June' : 'Giugno' },
    { id: 'july', name: language === 'en' ? 'July' : 'Luglio' },
    { id: 'august', name: language === 'en' ? 'August' : 'Agosto' },
    { id: 'september', name: language === 'en' ? 'September' : 'Settembre' },
    { id: 'october', name: language === 'en' ? 'October' : 'Ottobre' },
    { id: 'november', name: language === 'en' ? 'November' : 'Novembre' },
    { id: 'december', name: language === 'en' ? 'December' : 'Dicembre' },
  ];
  const [selectedDuration, setSelectedDuration] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [submitted, setSubmitted] = useState(false);

  const [quantities, setQuantities] = useState<Record<string, number>>(
    packages.reduce((acc, pkg) => ({
      ...acc,
      [pkg.id]: initialPackage === pkg.id ? 1 : 0,
    }), {})
  );

  const [formData, setFormData] = useState({
    nome: '',
    cognome: '',
    email: '',
    telefono: '',
  });

  type CityWithLocations = {
    id: string;
    name: string;
    locations?: { id: string; name: string; extra?: number }[];
  };

  const cities: CityWithLocations[] = (cityList as unknown as CityWithLocations[]).map(({ id, name, locations }) => ({
    id,
    name,
    locations: locations ?? [],
  }));

  const durations = [
    { id: '1-3', label: t('booking.duration.1-3'), multiplier: 1.0, discount: null },
    { id: '3-6', label: t('booking.duration.3-6'), multiplier: 1.8, discount: t('booking.duration.discount.10') },
    { id: '6-9', label: t('booking.duration.6-9'), multiplier: 2.64, discount: t('booking.duration.discount.12') },
    { id: '9-12', label: t('booking.duration.9-12'), multiplier: 3.4, discount: t('booking.duration.discount.15') },
  ];

  const getLocationsForCity = (cityId: string) => {
    const city = cities.find(c => c.id === cityId);
    if (!city || !Array.isArray(city.locations)) return [];
    return (city.locations || []).map((loc: any) => ({
      id: loc.id,
      name: loc.name,
      extra: typeof loc.extra === 'number' ? loc.extra : 0,
      image: loc.image,
    }));
  };

  const packageImages: Record<string, string> = {
    small: '/luggage/box-red-1.png',
    medium: '/luggage/small-blue-1.webp',
    large: '/luggage/big-orange-1.png',
  };

  const getPreviewImage = () => {
    const smallQty = quantities.small || 0;
    const mediumQty = quantities.medium || 0;
    const largeQty = quantities.large || 0;

    if (smallQty === 1 && mediumQty === 0 && largeQty === 0) return '/luggage/box-red-1.png';
    if (smallQty === 2 && mediumQty === 0 && largeQty === 0) return '/luggage/box-red-2.png';
    if (smallQty >= 3 && mediumQty === 0 && largeQty === 0) return '/luggage/box-red-3.png';
    if (mediumQty === 1 && smallQty === 0 && largeQty === 0) return '/luggage/small-blue-1.webp';
    if (mediumQty === 2 && smallQty === 0 && largeQty === 0) return '/luggage/small-blue-2.png';
    if (mediumQty >= 3 && smallQty === 0 && largeQty === 0) return '/luggage/small-blue-3.png';
    if (largeQty === 1 && smallQty === 0 && mediumQty === 0) return '/luggage/big-orange-1.png';
    if (largeQty === 2 && smallQty === 0 && mediumQty === 0) return '/luggage/big-orange-2.png';
    if (largeQty >= 3 && smallQty === 0 && mediumQty === 0) return '/luggage/big-orange-3.png';
    if (smallQty === 1 && mediumQty === 1 && largeQty === 0) return '/luggage/box1-small1.png';
    if (smallQty === 1 && mediumQty === 0 && largeQty === 1) return '/luggage/box1-big1.png';
    if (smallQty === 0 && mediumQty === 1 && largeQty === 1) return '/luggage/small1-big1.png';
    if (smallQty === 1 && mediumQty === 1 && largeQty === 1) return '/luggage/box1-small1-big1.png';
    if (smallQty >= 2 && mediumQty >= 1 && largeQty === 0) return '/luggage/box1-small1.png';
    if (smallQty >= 2 && mediumQty === 0 && largeQty >= 1) return '/luggage/box1-big1.png';
    if (smallQty === 0 && mediumQty >= 2 && largeQty >= 1) return '/luggage/small1-big1.png';
    if (smallQty >= 1 && mediumQty === 0 && largeQty >= 2) return '/luggage/box1-big1.png';
    if (smallQty === 0 && mediumQty >= 1 && largeQty >= 2) return '/luggage/small1-big1.png';
    return '/luggage/box1-small1-big1.png';
  };

  const updateQuantity = (packageId: string, change: number) => {
    setQuantities(prev => ({
      ...prev,
      [packageId]: Math.max(0, (prev[packageId] || 0) + change),
    }));
  };

  const getTotalSelectedQuantity = () => Object.values(quantities).reduce((sum, qty) => sum + qty, 0);

  const getDurationMultiplier = () => {
    const duration = durations.find(d => d.id === selectedDuration);
    return duration ? duration.multiplier : 1.0;
  };

  const getPriceForDuration = (durationId: string) => {
    const duration = durations.find(d => d.id === durationId);
    const multiplier = duration ? duration.multiplier : 1.0;
    const packageTotal = packages.reduce((sum, pkg) => sum + (pkg.price * multiplier) * (quantities[pkg.id] || 0), 0);
    const selectedLocationData = getLocationsForCity(selectedCity).find(loc => loc.id === selectedLocation);
    const locationExtra = selectedLocationData?.extra || 0;
    return Math.ceil(packageTotal + (getTotalSelectedQuantity() > 0 ? locationExtra : 0));
  };

  const getTotalPrice = () => getPriceForDuration(selectedDuration);

  const getSelectedPackages = () => packages.filter(pkg => (quantities[pkg.id] || 0) > 0);

  const canContinue = () => {
    const currentStepConfig = getCurrentStepConfig();
    return currentStepConfig ? currentStepConfig.getCanContinue() : false;
  };

  const handleNext = () => {
    const currentStepConfig = getCurrentStepConfig();
    if (!currentStepConfig?.validation()) {
      toast({ title: currentStepConfig?.validationMessage, variant: "destructive" });
      return;
    }
    setStep(step + 1);
  };

  const handleSubmit = async () => {
    if (!formData.nome || !formData.cognome || !formData.email || !formData.telefono) {
      toast({
        title: language === 'en' ? "Fill all fields" : "Compila tutti i campi",
        variant: "destructive",
      });
      return;
    }

    const selectedCityData = cities.find(c => c.id === selectedCity);
    const selectedDurationData = durations.find(d => d.id === selectedDuration);
    const selectedLocationData = getLocationsForCity(selectedCity).find(loc => loc.id === selectedLocation);
    const multiplier = getDurationMultiplier();

    const smallPkg = packages.find(p => p.id === 'small');
    const mediumPkg = packages.find(p => p.id === 'medium');
    const largePkg = packages.find(p => p.id === 'large');

    const webhookData = {
      customer_nome: formData.nome,
      customer_cognome: formData.cognome,
      customer_email: formData.email,
      customer_telefono: formData.telefono,
      city_id: selectedCity,
      city_name: selectedCityData?.name || '',
      date_mode: dateMode,
      start_month: dateMode === 'flexible' ? startDate : null,
      end_month: dateMode === 'flexible' ? endDate : null,
      specific_start_date: dateMode === 'specific' && specificStartDate ? format(specificStartDate, 'PPP') : null,
      specific_end_date: dateMode === 'specific' && specificEndDate ? format(specificEndDate, 'PPP') : null,
      duration_id: selectedDuration,
      duration_name: selectedDurationData?.label || '',
      duration_multiplier: multiplier,
      location_id: selectedLocation,
      location_name: selectedLocationData?.name || '',
      location_extra: selectedLocationData?.extra || 0,
      location_date: selectedDate ? format(selectedDate, 'PPP') : '',
      quantita_scatole_piccole: smallPkg ? quantities[smallPkg.id] || 0 : 0,
      prezzo_scatole_piccole: smallPkg ? Math.ceil(smallPkg.price * multiplier * (quantities[smallPkg.id] || 0)) : 0,
      quantita_scatole_medie: mediumPkg ? quantities[mediumPkg.id] || 0 : 0,
      prezzo_scatole_medie: mediumPkg ? Math.ceil(mediumPkg.price * multiplier * (quantities[mediumPkg.id] || 0)) : 0,
      quantita_scatole_grandi: largePkg ? quantities[largePkg.id] || 0 : 0,
      prezzo_scatole_grandi: largePkg ? Math.ceil(largePkg.price * multiplier * (quantities[largePkg.id] || 0)) : 0,
      totale_quantita: getTotalSelectedQuantity(),
      prezzo_totale: getTotalPrice(),
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await fetch('https://hook.eu2.make.com/whrew6a5rn4cbnv2gz0gc23fkk69ktfh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(webhookData),
      });
      if (response.ok) {
        setSubmitted(true);
      } else {
        throw new Error('Failed');
      }
    } catch {
      toast({
        title: language === 'en' ? "Error sending" : "Errore nell'invio",
        description: language === 'en' ? "Please try again." : "Riprova.",
        variant: "destructive",
      });
    }
  };

  const stepsConfig = [
    {
      Component: LocationStep,
      titleEn: 'Choose pickup location',
      titleIt: 'Scegli il punto di ritiro',
      labelEn: 'Location',
      labelIt: 'Luogo',
      validation: () => selectedLocation !== '',
      validationMessage: language === 'en' ? "Select a location" : "Seleziona una località",
      getCanContinue: () => selectedLocation !== '',
    },
    {
      Component: BoxesStep,
      titleEn: 'Choose your boxes',
      titleIt: 'Scegli le tue scatole',
      labelEn: 'Boxes',
      labelIt: 'Scatole',
      validation: () => getTotalSelectedQuantity() > 0,
      validationMessage: language === 'en' ? "Select at least one box" : "Seleziona almeno una scatola",
      getCanContinue: () => getTotalSelectedQuantity() > 0,
    },
    {
      Component: DetailsStep,
      titleEn: 'Your details',
      titleIt: 'I tuoi dati',
      labelEn: 'Details',
      labelIt: 'Dati',
      validation: () => !formData.nome || !formData.cognome || !formData.email || !formData.telefono ? false : true,
      validationMessage: language === 'en' ? "Fill all fields" : "Compila tutti i campi",
      getCanContinue: () => true,
    },
  ];

  const getCurrentStepConfig = () => stepsConfig[step - 1];

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-5" />
          <h1 className="text-2xl font-bold text-gray-900 mb-3">
            {language === 'en' ? 'Booking received!' : 'Prenotazione ricevuta!'}
          </h1>
          <p className="text-sm text-gray-600 mb-6">
            {language === 'en'
              ? "We'll contact you soon to confirm all details."
              : "Ti contatteremo presto per confermare tutti i dettagli."}
          </p>
          <Button onClick={() => navigate('/')} className="bg-brand-blue hover:bg-brand-blue-800 text-sm">
            <ArrowLeft className="w-3.5 h-3.5 mr-2" />
            {language === 'en' ? 'Back to home' : 'Torna alla home'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── 1. Orange brand bar: logo + nav only ── */}
      {(step < stepsConfig.length) && (
        <div className="bg-orange-500 sticky top-0 z-50 shadow-sm">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-white/20 backdrop-blur-sm shadow-md rounded-md p-1">
                <img
                  src="/only-logo-1.png"
                  alt="Deposito Studenti logo"
                  className="w-7 h-7 object-contain"
                />
              </div>
              <span className="text-white font-semibold text-sm tracking-wide">Deposito Studenti</span>
            </div>
            <a
              href="#how-it-works"
              className="text-white/90 text-sm font-medium hover:text-white underline underline-offset-2 transition-colors"
            >
              {language === 'en' ? 'How it works' : 'Come funziona'}
            </a>
          </div>
        </div>
      )}

      {/* ── 2. White search strip: single pill bar ── */}
      {step < stepsConfig.length && (
        <div className="bg-white sticky top-[52px] z-40 shadow-[0_2px_8px_rgba(0,0,0,0.07)]">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 relative">
            {/* Pill container */}
            <div className="flex items-center rounded-full border border-gray-200 bg-white shadow-sm overflow-visible divide-x divide-gray-200">

              {/* City */}
              <div className="flex items-center gap-2 px-4 py-2.5 flex-1 min-w-0 hover:bg-gray-50 transition-colors rounded-l-full">
                <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <Select value={selectedCity} onValueChange={setSelectedCity}>
                  <SelectTrigger className="border-0 bg-transparent p-0 font-medium text-sm text-gray-700 focus-visible:ring-0 focus-visible:ring-offset-0 h-auto w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white border border-gray-200 rounded-xl shadow-lg">
                    {cities.map((c) => (
                      <SelectItem
                        key={c.id}
                        value={c.id}
                        className="px-6 py-2.5 text-sm cursor-pointer hover:bg-orange-50 focus:bg-orange-50 transition-colors duration-150 rounded-lg my-1 mx-2"
                      >
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Start date */}
              <button
                onClick={() => setDateModalOpen(!dateModalOpen)}
                className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 whitespace-nowrap"
              >
                <CalendarIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span>
                  {dateMode === 'flexible'
                    ? (monthsList.find(m => m.id === startDate)?.name ?? startDate)
                    : specificStartDate
                      ? format(specificStartDate, 'd MMM')
                      : (language === 'en' ? 'Start' : 'Inizio')}
                </span>
              </button>

              {/* End date */}
              <button
                onClick={() => setDateModalOpen(!dateModalOpen)}
                className="flex items-center gap-2 px-4 py-2.5 hover:bg-gray-50 transition-colors text-sm font-medium text-gray-700 whitespace-nowrap rounded-r-full"
              >
                <CalendarIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                <span>
                  {dateMode === 'flexible'
                    ? (monthsList.find(m => m.id === endDate)?.name ?? endDate)
                    : specificEndDate
                      ? format(specificEndDate, 'd MMM')
                      : (language === 'en' ? 'End' : 'Fine')}
                </span>
              </button>
            </div>

            {/* Desktop: Backdrop and dropdown modal inside pill container */}
            {!isMobile && dateModalOpen && (
              <div className="fixed inset-0 z-40" onClick={() => setDateModalOpen(false)} />
            )}

            {!isMobile && (
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2" style={{ zIndex: 9999 }}>
                <DateSelectorModal
                  language={language === 'en' ? 'en' : 'it'}
                  open={dateModalOpen}
                  onClose={() => setDateModalOpen(false)}
                  dateMode={dateMode}
                  setDateMode={setDateMode}
                  startDate={startDate}
                  setStartDate={setStartDate}
                  endDate={endDate}
                  setEndDate={setEndDate}
                  specificStartDate={specificStartDate}
                  setSpecificStartDate={setSpecificStartDate}
                  specificEndDate={specificEndDate}
                  setSpecificEndDate={setSpecificEndDate}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile: Full-screen date modal outside header */}
      {isMobile && dateModalOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setDateModalOpen(false)} />
          <DateSelectorModal
            language={language === 'en' ? 'en' : 'it'}
            open={dateModalOpen}
            onClose={() => setDateModalOpen(false)}
            dateMode={dateMode}
            setDateMode={setDateMode}
            startDate={startDate}
            setStartDate={setStartDate}
            endDate={endDate}
            setEndDate={setEndDate}
            specificStartDate={specificStartDate}
            setSpecificStartDate={setSpecificStartDate}
            specificEndDate={specificEndDate}
            setSpecificEndDate={setSpecificEndDate}
            fullScreen
          />
        </>
      )}

      {/* ── 3. Main content ── */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
        {(() => {
          const currentStepConfig = getCurrentStepConfig();
          const CurrentComponent = currentStepConfig?.Component;

          if (!CurrentComponent) return null;

          if (CurrentComponent === LocationStep) {
            return (
              <LocationStep
                locations={getLocationsForCity(selectedCity)}
                selectedLocation={selectedLocation}
                onSelectLocation={setSelectedLocation}
              />
            );
          }

          if (CurrentComponent === BoxesStep) {
            return (
              <BoxesStep
                packages={packages}
                quantities={quantities}
                onUpdateQuantity={updateQuantity}
                getTotalSelectedQuantity={getTotalSelectedQuantity}
                getPreviewImage={getPreviewImage}
                packageImages={packageImages}
                language={language}
              />
            );
          }

          if (CurrentComponent === DetailsStep) {
            return (
              <DetailsStep
                language={language}
                cities={cities}
                durations={durations}
                selectedCity={selectedCity}
                selectedDuration={selectedDuration}
                selectedDate={selectedDate}
                selectedLocation={selectedLocation}
                getLocationsForCity={getLocationsForCity}
                getSelectedPackages={getSelectedPackages}
                quantities={quantities}
                getDurationMultiplier={getDurationMultiplier}
                getTotalPrice={getTotalPrice}
                formData={formData}
                onFormChange={(field, value) => setFormData({ ...formData, [field]: value })}
                // NEW props for the redesigned layout:
                packages={packages}
                onUpdateQuantity={updateQuantity}
                getPreviewImage={getPreviewImage}
                dateMode={dateMode}
                startDate={startDate}
                endDate={endDate}
                specificStartDate={specificStartDate}
                specificEndDate={specificEndDate}
                onOpenDateModal={() => setDateModalOpen(true)}
                onGoBack={() => setStep(step - 1)}
              />
            );
          }

          return null;
        })()}

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          {step > 1 ? (
            <Button variant="outline" onClick={() => setStep(step - 1)} className="px-5 text-sm">
              <ArrowLeft className="w-3.5 h-3.5 mr-2" />
              {language === 'en' ? 'Back' : 'Indietro'}
            </Button>
          ) : (
            <Button variant="outline" onClick={() => navigate('/')} className="px-5 text-sm">
              <ArrowLeft className="w-3.5 h-3.5 mr-2" />
              {language === 'en' ? 'Home' : 'Home'}
            </Button>
          )}

          {step < stepsConfig.length ? (
            <Button onClick={handleNext} disabled={!canContinue()} className="px-7 text-sm bg-brand-blue hover:bg-brand-blue-800">
              {language === 'en' ? 'Continue' : 'Continua'}
              <ArrowRight className="w-3.5 h-3.5 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} className="px-7 text-sm bg-green-600 hover:bg-green-700">
              {language === 'en' ? 'Book now' : 'Prenota ora'}
              <CheckCircle className="w-3.5 h-3.5 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Booking;