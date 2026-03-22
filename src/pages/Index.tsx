import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import LanguageToggle from "@/components/LanguageToggle";
import DateSelectorModal, { getDateLabel } from "@/components/DateSelector";
import { useLanguage } from "@/contexts/LanguageContext";
import { Package, MapPin, Calendar as CalendarIcon, Shield, Truck, Clock, DollarSign, Lock, Check, X, Globe, Menu, ArrowRight, Star, Navigation, Briefcase, ChevronLeft, ChevronRight } from "lucide-react";
import { Linkedin } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import testimonials from '@/components/testimonials.json';
import { useUserCity, CITY_MAP } from "@/hooks/useLocation";

// ── Expandable Quote Component ──────────────────────────────────────────────
const ExpandableQuote = ({ text, language }: { text: string; language: string }) => {
  const [expanded, setExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = textRef.current;
    if (el) {
      // Temporarily remove clamp to measure true scrollHeight
      el.style.webkitLineClamp = 'unset';
      el.style.display = 'block';
      const fullHeight = el.scrollHeight;
      el.style.webkitLineClamp = '3';
      el.style.display = '-webkit-box';
      // A single line is roughly 1.5em; at ~16px base that's ~24px. 3 lines ≈ 72px
      setIsClamped(fullHeight > 76);
    }
  }, [text]);

  return (
    <div>
      {/* Animated container */}
      <div
        style={{
          maxHeight: expanded ? '300px' : '4.8em',
          overflow: 'hidden',
          transition: 'max-height 0.45s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <p
          ref={textRef}
          className="text-gray-700 text-sm italic"
          style={{
            lineHeight: '1.6em',
            display: '-webkit-box',
            WebkitBoxOrient: 'vertical',
            WebkitLineClamp: expanded ? 'unset' : 3,
            overflow: 'hidden',
          } as React.CSSProperties}
        >
          "{text}"
        </p>
      </div>

      {/* Read more / less toggle — only shown when text overflows */}
      {(isClamped || expanded) && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((v) => !v);
          }}
          className="mt-1 text-xs font-medium text-black-500 hover:text-black-700 underline underline-offset-2 transition-colors duration-200"
        >
          {expanded
            ? (language === 'en' ? 'Read less' : 'Mostra meno')
            : (language === 'en' ? 'Read more' : 'Leggi tutto')}
        </button>
      )}
    </div>
  );
};

// ── Main Page Component ──────────────────────────────────────────────────────
const Index = () => {
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const [dateMode, setDateMode] = useState<'flexible' | 'specific'>('flexible');
  const [startDate, setStartDate] = useState('june');
  const [endDate, setEndDate] = useState('september');
  const [specificStartDate, setSpecificStartDate] = useState<Date | undefined>(undefined);
  const [specificEndDate, setSpecificEndDate] = useState<Date | undefined>(undefined);
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [currentTestimonialIndex, setCurrentTestimonialIndex] = useState(0);

  const cityId = useUserCity();
  const [city, setCity] = useState<string>(() => {
    return sessionStorage.getItem('userCity') ?? 'milan';
  });

  useEffect(() => {
    if (cityId) setCity(cityId);
  }, [cityId]);

  const dateTriggerRef = useRef<HTMLButtonElement>(null);
  const [modalPosition, setModalPosition] = useState<{ top: number; left: number } | null>(null);
  const autoRotateRef = useRef<NodeJS.Timeout | null>(null);

  const isMobile = useIsMobile();

  const startAutoRotate = () => {
    if (autoRotateRef.current) clearInterval(autoRotateRef.current);
    autoRotateRef.current = setInterval(() => {
      setCurrentTestimonialIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
  };

  useEffect(() => {
    startAutoRotate();
    return () => {
      if (autoRotateRef.current) clearInterval(autoRotateRef.current);
    };
  }, []);

  const openDateModal = () => {
    if (!isMobile && dateTriggerRef.current) {
      const rect = dateTriggerRef.current.getBoundingClientRect();
      setModalPosition({
        top: rect.bottom + window.scrollY + 8,
        left: rect.left + rect.width / 2 + window.scrollX,
      });
    }
    setDateModalOpen(true);
  };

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

  const citiesList = [
    { id: 'venice', name: t('booking.city.venice') || 'Venice' },
    { id: 'gorizia', name: t('booking.city.gorizia') || 'Gorizia' },
    { id: "milan", name: t('booking.city.milan') || 'Milan' },
    { id: "bologna", name: t('booking.city.bologna') || 'Bologna' },
    { id: "padova", name: t('booking.city.padova') || 'Padova' },
  ];

  const goToBooking = () => {
    navigate('/booking', { state: { city, dateMode, startDate, endDate, specificStartDate, specificEndDate } });
  };

  const packages = [{
    id: 'small',
    name: 'Small',
    dimensions: '40 x 30 x 30 cm',
    volume: language === 'en' ? '~35 liters' : '~35 litri',
    description: language === 'en' ? 'Books, notebooks, light clothes' : 'Libri, quaderni, vestiti leggeri',
    price: 19
  }, {
    id: 'medium',
    name: 'Medium',
    dimensions: '60 x 40 x 40 cm',
    volume: language === 'en' ? '~96 liters' : '~96 litri',
    description: language === 'en' ? 'Pots, clothes, sheets, mixed items' : 'Pentole, vestiti, lenzuola, oggetti misti',
    price: 29,
    popular: true
  }, {
    id: 'large',
    name: 'Large',
    dimensions: '80 x 50 x 40 cm',
    volume: language === 'en' ? '~160 liters' : '~160 litri',
    description: language === 'en' ? 'Blankets, small appliances, backpacks' : 'Coperte, piccoli elettrodomestici, zaini',
    price: 39
  }];

  const handleBookNow = (packageId: string) => {
    navigate(`/booking?package=${packageId}`, { state: { city, dateMode, startDate, endDate, specificStartDate, specificEndDate } });
  };

  const currentTestimonial = testimonials[currentTestimonialIndex];
  const quote = currentTestimonial?.quote?.[language === 'en' ? 'en' : 'it'] ?? '';
  const label = currentTestimonial?.label?.[language === 'en' ? 'en' : 'it'] ?? '';

  const nextTestimonial = () => {
    setCurrentTestimonialIndex((prev) => (prev + 1) % testimonials.length);
    startAutoRotate();
  };

  const prevTestimonial = () => {
    setCurrentTestimonialIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
    startAutoRotate();
  };

  const teamMembers = [
    {
      name: 'Niccolò Venier',
      role: 'Co-founder',
      image: '/lovable-uploads/b2790a57-1c35-4e4f-b9b0-c07a84ee86bd.jpg',
      education: language === 'en' ? 'CEMS Master in Management – Bocconi' : 'Master in Management CEMS - Bocconi',
      experience: language === 'en' ? 'Intern at KPMG & Digital Marketing' : 'Intern presso KPMG & Digital Marketing',
      bio: language === 'en' 
        ? 'Last year, I had to empty my room for the summer and started looking for storage. On casaforte.com it would\'ve cost me €108. That\'s when the idea for depositostudenti.com was born.'
        : 'L\'anno scorso dovevo liberare la mia stanza per l\'estate e mi sono messo a cercare un deposito per le mie cose. Su casaforte.com avrei dovuto pagare 108€. Lì è nata l\'idea di depositostudenti.com.',
      linkedin: 'https://www.linkedin.com/in/niccol%C3%B2-venier-romano-794b57134/'
    },
    {
      name: 'Iacopo Zanazzi',
      role: 'Co-founder',
      image: '/lovable-uploads/10e13a52-23e9-45e8-98cc-bf218f3c17e6.png',
      education: language === 'en' ? 'Economics and Business – Ca\' Foscari' : 'Economia e Commercio - Ca\' Foscari',
      experience: language === 'en' ? 'Student Marketeer Team Leader – Red Bull' : 'Marketeer Team Leader - Red Bull',
      bio: language === 'en'
        ? 'We created this service to give students like you and me access to affordable storage, and made it as convenient as possible.'
        : 'Abbiamo pensato di creare questo servizio per dare la possibilità a studenti come me e te di avere un deposito ad un prezzo decente e lo abbiamo reso il più comodo possibile.',
      linkedin: 'https://www.linkedin.com/in/iacopo-zanazzi-7730821a6/'
    }
  ];

  const faqItems = [
    {
      icon: '🧳',
      question: language === 'en' ? 'How does it work?' : 'Come funziona?',
      answer: language === 'en' 
        ? 'We handle pickup, storage, and return of your items. You book online, we collect them directly from your residence, and deliver them back in September.'
        : 'Ci occupiamo noi del ritiro, dello stoccaggio e della riconsegna dei tuoi effetti personali. Tu prenoti online, noi veniamo a prenderli direttamente in residenza e te li riportiamo a settembre.'
    },
    {
      icon: '📍',
      question: language === 'en' ? 'Where do you operate?' : 'Dove operate?',
      answer: language === 'en'
        ? 'Currently, we serve student residences in Venice (e.g., San Giobbe, Santa Marta, and similar). We\'re expanding to other cities – if you\'d like to suggest yours, let us know!'
        : 'Attualmente serviamo le residenze universitarie di Venezia (es. San Giobbe, Santa Marta e simili). Stiamo espandendoci in nuove città: se vuoi segnalarci la tua, scrivici!'
    },
    {
      icon: '💸',
      question: language === 'en' ? 'How much does it cost?' : 'Quanto costa il servizio?',
      answer: language === 'en'
        ? 'Prices depend on the number of boxes and storage duration. It\'s cheaper than shipping or renting a storage unit. You pay only upon return – no upfront costs.'
        : 'I prezzi variano in base al numero di scatole e alla durata del deposito. Il costo è più basso rispetto alla spedizione o al noleggio di box. Paghi solo al momento della riconsegna, senza anticipo.'
    },
    {
      icon: '📦',
      question: language === 'en' ? 'How many boxes can I store?' : 'Quante scatole posso lasciare?',
      answer: language === 'en'
        ? 'Up to 5 boxes per student. If you need more space or have oversized items (e.g., suitcases, fans, backpacks), contact us – we\'ll find a custom solution.'
        : 'Fino a 5 scatole per studente. Se ti servono spazi extra o oggetti fuori misura (es. valigie, ventilatori, zaini), contattaci e troviamo una soluzione personalizzata.'
    },
    {
      icon: '🛡️',
      question: language === 'en' ? 'Is my stuff safe?' : 'Le mie cose sono al sicuro?',
      answer: language === 'en'
        ? 'Yes, all boxes are stored in dry, monitored warehouses. Every deposit includes basic insurance.'
        : 'Sì, le scatole sono conservate in magazzini sorvegliati e asciutti. Ogni deposito è coperto da assicurazione base.'
    },
    {
      icon: '🕒',
      question: language === 'en' ? 'What if I\'m late on pickup or delivery day?' : 'Cosa succede se arrivo in ritardo il giorno della consegna o del ritiro?',
      answer: language === 'en'
        ? 'It\'s important to respect the agreed time. If you\'re more than 30 minutes late, a €10 fee applies to reschedule your delivery.'
        : 'È importante rispettare l\'orario concordato. In caso di ritardo oltre 30 minuti, è prevista una penale di 10€ per organizzare una nuova finestra di consegna.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── DATE MODAL PORTAL ── */}
      {dateModalOpen && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 99998 }}
            onClick={() => setDateModalOpen(false)}
          />
          {isMobile ? (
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
          ) : (
            <div
              style={{
                position: 'fixed',
                top: modalPosition?.top ?? 0,
                left: modalPosition?.left ?? '50%',
                transform: 'translateX(-50%)',
                zIndex: 99999,
              }}
            >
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
        </>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden min-h-[85vh]" style={{ backgroundImage: 'linear-gradient(to left bottom, #60a5fa, #81c3ff, #9dd5ff, #b5e0ff, #cde7ff, #dceeff, #e8f0ff, #f2f8ff, #f8fbff, #fcfdff, #fefeff, #ffffff)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
          {/* Top Navigation Bar */}
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-2">
              <img src="/logo-1-nobg.png" alt="DepositoStudenti" className="h-20 w-auto" />
            </div>
            <div className="flex items-center gap-4">
              <LanguageToggle />
              <button className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                <Menu className="w-6 h-6 text-gray-800" />
              </button>
            </div>
          </div>

          {/* Main Hero Content */}
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-lg text-gray-800 mb-2 font-medium">
              {t('hero.storage')}
            </p>
            <h1 className="text-6xl lg:text-7xl font-bold mb-4 text-gray-900">
              {citiesList.find(c => c.id === city)?.name ?? t('hero.storage')}
            </h1>
            <p className="text-lg text-gray-800 mb-8">
              {t('hero.pricing')}
            </p>

            {/* Search Card */}
            <div className="relative max-w-md mx-auto mb-8">
              <Card className="bg-white shadow-2xl rounded-3xl overflow-visible">
                <CardContent className="p-6 space-y-4">
                  {/* City Selection */}
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <MapPin className="w-5 h-5 text-gray-600 flex-shrink-0" />
                    <Select value={city} onValueChange={setCity}>
                      <SelectTrigger className="border-0 bg-transparent p-0 font-medium text-base focus-visible:ring-0 focus-visible:ring-offset-0 h-auto">
                        <SelectValue placeholder={t('hero.searchPlaceholder')} />
                      </SelectTrigger>
                      <SelectContent className="bg-white border border-gray-200 rounded-xl shadow-lg">
                        {citiesList.map((c) => (
                          <SelectItem key={c.id} value={c.id} className="px-8 py-3 cursor-pointer hover:bg-brand-blue-50 focus:bg-brand-blue-50 transition-colors duration-150 rounded-lg my-1 mx-2">
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Navigation className="w-5 h-5 text-gray-600" />
                  </div>

                  {/* Date Selector */}
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200">
                    <CalendarIcon className="w-5 h-5 text-gray-600 flex-shrink-0" />
                    <button
                      ref={dateTriggerRef}
                      onClick={openDateModal}
                      className="flex-1 text-left text-gray-800 font-medium hover:text-gray-900 transition-colors"
                    >
                      {getDateLabel(dateMode, startDate, endDate, specificStartDate, specificEndDate, language === 'en' ? 'en' : 'it')}
                    </button>
                    <svg
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      viewBox="0 0 24 24"
                      className="text-gray-600 flex-shrink-0"
                      style={{
                        transform: dateModalOpen ? "rotate(180deg)" : "rotate(0deg)",
                        transition: "transform 0.2s",
                      }}
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>

                  {/* Find Storage Button */}
                  <Button 
                    size="lg" 
                    className="w-full bg-brand-orange hover:bg-brand-orange-700 text-white font-semibold py-6 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                    onClick={goToBooking}
                  >
                    {t('hero.findStorage')}
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* Trust Indicators */}
            <div className="text-center space-y-4 mb-6">
              {/* Star Rating */}
              <div className="flex items-center justify-center gap-1 mb-2">
                {[1, 2, 3, 4].map((star) => (
                  <Star key={star} className="w-8 h-8 fill-yellow-500 text-yellow-500" />
                ))}
                <Star className="w-8 h-8 fill-yellow-500 text-yellow-500" style={{ clipPath: 'inset(0 50% 0 0)' }} />
              </div>

              {/* Stats */}
              <p className="text-2xl font-semibold text-gray-800">
                {t('hero.rating')}
              </p>

              {/* Testimonial Carousel */}
              <div className="flex items-start justify-center gap-4 max-w-sm mx-auto">
                {/* Left Arrow */}
                <button
                  onClick={prevTestimonial}
                  className="p-2 hover:bg-white/20 rounded-full transition-all hover:scale-110 flex-shrink-0 mt-1"
                  aria-label="Previous testimonial"
                >
                  <ChevronLeft className="w-6 h-6 text-gray-700" />
                </button>

                {/* Testimonial Content */}
                <div className="flex-1 min-w-0 text-center">
                  {/* Key forces remount (reset expanded state) on slide change */}
                  <ExpandableQuote
                    key={currentTestimonialIndex}
                    text={quote}
                    language={language}
                  />
                  <p className="text-gray-900 font-semibold text-sm mt-3">
                    {testimonials[currentTestimonialIndex].author}
                  </p>
                  <p className="text-gray-600 text-xs">
                    {label}
                  </p>
                  <div className="flex items-center justify-center gap-1 mt-2">
                    {[...Array(testimonials[currentTestimonialIndex].rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-500 text-yellow-500" />
                    ))}
                  </div>
                </div>

                {/* Right Arrow */}
                <button
                  onClick={nextTestimonial}
                  className="p-2 hover:bg-white/20 rounded-full transition-all hover:scale-110 flex-shrink-0 mt-1"
                  aria-label="Next testimonial"
                >
                  <ChevronRight className="w-6 h-6 text-gray-700" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose DepositoStudenti Section */}
      <section className="py-20 bg-white">
        <div className="max-w-xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold text-center mb-16 text-gray-900">
            {t('whyChoose.title')}
          </h2>

          <div className="space-y-8">
            <div className="flex items-center gap-5">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6 text-brand-blue" />
              </div>
              <div>
                <p className="text-xl font-semibold text-gray-900 leading-snug">
                  {language === 'en' ? 'Booked in 3 clicks.' : 'Prenoti in 3 click.'}
                </p>
                <p className="text-gray-400 text-base">
                  {language === 'en' ? 'We handle the rest.' : 'Al resto pensiamo noi.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5">
              <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center shrink-0">
                <DollarSign className="w-6 h-6 text-brand-orange" />
              </div>
              <div>
                <p className="text-xl font-semibold text-gray-900 leading-snug">
                  {language === 'en' ? 'Zero upfront.' : 'Zero anticipo.'}
                </p>
                <p className="text-gray-400 text-base">
                  {language === 'en' ? 'Pay only when we bring it back.' : 'Paghi solo alla riconsegna.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5">
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center shrink-0">
                <Lock className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-xl font-semibold text-gray-900 leading-snug">
                  {language === 'en' ? 'Monitored and safe.' : 'Sorvegliato e sicuro.'}
                </p>
                <p className="text-gray-400 text-base">
                  {language === 'en' ? 'Always.' : 'Sempre.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">{t('howItWorks.title')}</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="text-center">
              <CardHeader>
                <div className="w-16 h-16 bg-brand-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="w-8 h-8 text-brand-blue" />
                </div>
                <CardTitle className="text-xl">{t('howItWorks.step1.title')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">{t('howItWorks.step1.desc')}</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-16 h-16 bg-brand-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CalendarIcon className="w-8 h-8 text-brand-orange" />
                </div>
                <CardTitle className="text-xl">{t('howItWorks.step2.title')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">{t('howItWorks.step2.desc')}</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-green-600" />
                </div>
                <CardTitle className="text-xl">{t('howItWorks.step3.title')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">{t('howItWorks.step3.desc')}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* What You Can Leave Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">{t('whatYouCanLeave.title')}</h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="bg-green-50 border-green-200">
              <CardHeader>
                <CardTitle className="text-xl text-green-700 flex items-center gap-2">
                  <Check className="w-6 h-6" />
                  {t('whatYouCanLeave.allowed.title')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600" />
                  <span>{t('whatYouCanLeave.allowed.clothes')}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600" />
                  <span>{t('whatYouCanLeave.allowed.kitchen')}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-green-600" />
                  <span>{t('whatYouCanLeave.allowed.misc')}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-red-50 border-red-200">
              <CardHeader>
                <CardTitle className="text-xl text-red-700 flex items-center gap-2">
                  <X className="w-6 h-6" />
                  {t('whatYouCanLeave.notAllowed.title')}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <X className="w-5 h-5 text-red-600" />
                  <span>{t('whatYouCanLeave.notAllowed.food')}</span>
                </div>
                <div className="flex items-center gap-3">
                  <X className="w-5 h-5 text-red-600" />
                  <span>{t('whatYouCanLeave.notAllowed.valuables')}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              {t('pricing.title')}
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {t('pricing.subtitle')}
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {packages.map(pkg => (
              <Card key={pkg.id} className={`relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 ${pkg.popular ? 'border-2 border-brand-orange shadow-lg' : 'border hover:border-brand-blue-700'}`}>
                {pkg.popular && (
                  <div className="absolute top-0 right-0 bg-brand-orange text-white px-3 py-1 text-sm font-semibold rounded-bl-lg">
                    {t('pricing.popular')}
                  </div>
                )}
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-brand-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="w-8 h-8 text-brand-blue" />
                  </div>
                  <CardTitle className="text-2xl font-bold">{pkg.name}</CardTitle>
                  <CardDescription className="text-sm text-gray-500">
                    {pkg.dimensions}
                  </CardDescription>
                  <div className="text-3xl font-bold text-gray-900 mt-2">
                    {pkg.price}€
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center text-sm">
                      <div className="w-2 h-2 bg-brand-blue rounded-full mr-3"></div>
                      <span className="font-medium">{pkg.volume}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {pkg.description}
                    </div>
                  </div>
                  <Button
                    className={`w-full ${pkg.popular ? 'bg-brand-orange hover:bg-brand-orange-700' : 'bg-brand-blue hover:bg-brand-blue-800'} transition-colors duration-200`}
                    onClick={() => handleBookNow(pkg.id)}
                  >
                    {t('pricing.choose')} {pkg.name}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              {t('team.title')}
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {teamMembers.map((member, index) => (
              <Card key={index} className="text-center overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
                <CardHeader className="pb-4">
                  <div className="w-32 h-32 mx-auto mb-6 rounded-full overflow-hidden border-4 border-brand-blue-50">
                    <img alt={member.name} className="w-full h-full object-cover" src={member.image} />
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900">{member.name}</CardTitle>
                  <CardDescription className="text-brand-blue font-semibold">{member.role}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                      <div className="w-2 h-2 bg-brand-blue rounded-full"></div>
                      <span className="font-medium">{member.education}</span>
                    </div>
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                      <div className="w-2 h-2 bg-brand-orange rounded-full"></div>
                      <span className="font-medium">{member.experience}</span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">{member.bio}</p>
                  <div className="pt-4">
                    <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-brand-blue hover:text-brand-blue-700 transition-colors duration-200">
                      <Linkedin className="w-5 h-5" />
                      <span className="font-medium">LinkedIn</span>
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Trustpilot Section */}
      <section className="py-16 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-8 border border-gray-100">
            <div className="trustpilot-widget" data-locale="it-IT" data-template-id="56278e9abfbbba0bdcd568bc" data-businessunit-id="68b59680870691dd67b8e39c" data-style-height="52px" data-style-width="100%" data-theme="light" data-sans-review-count="true" data-min-review-count="0" data-token="58d0f3cb-c58d-4094-8ea9-9247ea50475a">
              <a href="https://it.trustpilot.com/evaluate/depositostudenti.com" target="_blank" rel="noopener" className="text-brand-blue hover:text-brand-blue-700 transition-colors">Trustpilot</a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              {t('faq.title')}
            </h2>
          </div>
          
          <Accordion type="single" collapsible className="space-y-4">
            {faqItems.map((item, index) => (
              <AccordionItem key={index} value={`item-${index + 1}`} className="bg-white rounded-lg border shadow-sm">
                <AccordionTrigger className="px-6 py-4 text-left hover:no-underline">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{item.icon}</span>
                    <span className="font-semibold text-gray-900">{item.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-6 pb-4 text-gray-600">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-brand-blue-600 to-indigo-700 text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            {t('cta.title')}
          </h2>
          <p className="text-xl mb-8 text-brand-blue-50">
            {t('cta.subtitle')}
          </p>
          <Button
            size="lg"
            className="bg-brand-orange hover:bg-brand-orange-700 text-white font-semibold px-8 py-4 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            onClick={() => navigate('/booking')}
          >
            {t('cta.button')}
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-4">DepositoStudenti</h3>
            <p className="text-gray-400 mb-4">{t('footer.tagline')}</p>
            <div className="flex justify-center space-x-6 text-sm text-gray-400">
              <span>© 2024 DepositoStudenti</span>
              <span>•</span>
              <span>{t('footer.privacy')}</span>
              <span>•</span>
              <span>{t('footer.terms')}</span>
            </div>
          </div>
        </div>
      </footer>

      <WhatsAppFloat />
    </div>
  );
};

export default Index;