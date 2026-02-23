import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'it' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Traduzioni
const translations = {
  it: {
    // Navigation
    'nav.hourlyDaily': 'Tariffa oraria / giornaliera',
    'nav.coverage': 'Copertura globale',
    
    // Hero section
    'hero.storage': 'Deposito Bagagli',
    'hero.city': 'Venezia',
    'hero.pricing': 'A partire da 0,80€/giorno. Prenota in meno di 2 minuti.',
    'hero.searchPlaceholder': 'Cerca città...',
    'hero.today': 'Oggi',
    'hero.bags': '2 Borse',
    'hero.findStorage': 'Trova deposito',
    'hero.bagsStored': '+2M borse custodite in sicurezza',
    'hero.rating': '4.3 stelle su Trustpilot',
    'hero.testimonial': 'Ottimo servizio - Molto cordiali e disponibili, ci hanno anche permesso di usare i loro servizi',
    'hero.traveler': 'Viaggiatore',
    'hero.usedToday': 'Ha usato DepositoHero oggi',
    'hero.title': 'Svuota la tua stanza,',
    'hero.titleHighlight': 'con zero stress',
    'hero.subtitle': 'Impacchetta le tue cose, noi veniamo a prenderle, le custodiamo nel nostro deposito e quando torni te le riportiamo!',
    'hero.cta': '👉 Prenota ora, paga alla riconsegna',
    'hero.availability': 'Pochi posti disponibili',
    
    // Why choose section
    'whyChoose.title': 'Perché scegliere DepositoStudenti?',
    'whyChoose.easy.title': 'Prenota in 3 click, al resto pensiamo noi.',
    'whyChoose.easy.desc': 'Prenota online, impacchetta e goditi l\'estate.',
    'whyChoose.price.title': 'Prezzi bassi e paghi dopo',
    'whyChoose.price.desc': 'Nessun anticipo, paghi quando ti restituiamo le box.',
    'whyChoose.security.title': 'Sicurezza e affidabilità',
    'whyChoose.security.desc': 'Le tue scatole staranno in un magazzino custodito.',
    
    // How it works
    'howItWorks.title': 'Come funziona?',
    'howItWorks.step1.title': 'Prenota online',
    'howItWorks.step1.desc': 'Scegli il box (Small, Medium o Large) e indica dove ritirarlo.',
    'howItWorks.step2.title': 'Ritiriamo nel tuo campus',
    'howItWorks.step2.desc': 'Il giorno del ritiro fatti trovare fuori dal tuo campus con le scatole che custodiremo.',
    'howItWorks.step3.title': 'Esplora il mondo e torna qui',
    'howItWorks.step3.desc': 'Ci rivediamo al tuo ritorno, con tutto esattamente come l\'hai lasciato.',
    
    // What you can leave
    'whatYouCanLeave.title': 'Cosa puoi lasciare?',
    'whatYouCanLeave.allowed.title': 'Cosa puoi lasciare',
    'whatYouCanLeave.allowed.clothes': 'Vestiti',
    'whatYouCanLeave.allowed.kitchen': 'Pentole e libri',
    'whatYouCanLeave.allowed.misc': 'Zaini, lenzuola, elettrodomestici',
    'whatYouCanLeave.notAllowed.title': 'Cosa NON puoi lasciare',
    'whatYouCanLeave.notAllowed.food': 'Niente cibo, animali o oggetti illegali',
    'whatYouCanLeave.notAllowed.valuables': 'Niente gioielli o oggetti di valore',
    
    // Pricing
    'pricing.title': 'Scegli la dimensione perfetta',
    'pricing.subtitle': 'Offriamo tre diverse opzioni per soddisfare tutte le tue esigenze di storage',
    'pricing.popular':  'Più scelto',
    'pricing.choose': 'Scegli',
    
    // Team
    'team.title': 'Il nostro team',
    
    // FAQ
    'faq.title': 'Domande Frequenti',
    
    // CTA
    'cta.title': 'Prenota oggi il tuo spazio',
    'cta.subtitle': 'Posti limitati disponibili. Non aspettare, prenota ora il tuo deposito estivo!',
    'cta.button': '👉 Prenota ora, paga alla riconsegna',
    
    // Footer
    'footer.tagline': 'Il tuo partner per il deposito estivo',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Termini di Servizio',
    
    // Booking Modal - City Selection
    'booking.city.title': 'Scegli la tua città',
    'booking.city.subtitle': 'In quale città vuoi utilizzare il nostro servizio?',
    'booking.city.venice': 'Venezia',
    'booking.city.gorizia': 'Gorizia',
    'booking.city.milan': 'Milano',
    'booking.city.bologna': 'Bologna',
    'booking.city.padova': 'Padova',
    
    // Booking Modal - Duration Selection
    'booking.duration.title': 'Scegli la durata del deposito',
    'booking.duration.subtitle': 'Per quanto tempo vuoi depositare le tue scatole?',
    'booking.duration.1-3': '1-3 mesi',
    'booking.duration.3-6': '3-6 mesi',
    'booking.duration.6-9': '6-9 mesi',
    'booking.duration.9-12': '9-12 mesi',
    'booking.duration.discount.10': 'sconto 10%',
    'booking.duration.discount.12': 'sconto 12%',
    'booking.duration.discount.15': 'sconto 15%',
    
    // Booking Modal - Gorizia Locations
    'booking.location.corso-italia': 'Corso Verdi',
    'booking.location.home-pickup': 'Ritiro a domicilio',
    
    // Calendar
    'booking.calendar.placeholder': 'Seleziona una data',
  },
  en: {
    // Navigation
    'nav.hourlyDaily': 'Hourly / Daily Rates',
    'nav.coverage': 'Global Coverage',
    
    // Hero section
    'hero.storage': 'Luggage Storage',
    'hero.city': 'Venice',
    'hero.pricing': 'Starting from €0.80/day. Book in under 2 minutes.',
    'hero.searchPlaceholder': 'Search city...',
    'hero.today': 'Today',
    'hero.bags': '2 Bags',
    'hero.findStorage': 'Find storage',
    'hero.bagsStored': '+2M bags safely stored',
    'hero.rating': '4.3 rating on Trustpilot',
    'hero.testimonial': 'Great service – They were very friendly and helpful even allowed us to use their facilities',
    'hero.traveler': 'Traveler',
    'hero.usedToday': 'Used DepositoHero Today',
    'hero.title': 'Empty your room,',
    'hero.titleHighlight': 'stress free',
    'hero.subtitle': 'Pack your things, we\'ll come pick them up, store them in our warehouse all summer, and return them to you in September!',
    'hero.cta': '👉 Book now, pay on delivery',
    'hero.availability': 'Limited spots available for June',
    
    // Why choose section
    'whyChoose.title': 'Why choose DepositoStudenti?',
    'whyChoose.easy.title': 'Book in 3 clicks, we\'ll take care of everything else.',
    'whyChoose.easy.desc': 'Book online, pack your stuff, and enjoy the summer.',
    'whyChoose.price.title': 'Low prices, pay in September',
    'whyChoose.price.desc': 'No upfront payment – you pay only when we return your boxes.',
    'whyChoose.security.title': 'Safe and reliable',
    'whyChoose.security.desc': 'Your boxes will be kept in a secure, monitored warehouse.',
    
    // How it works
    'howItWorks.title': 'How it works',
    'howItWorks.step1.title': 'Book online',
    'howItWorks.step1.desc': 'Choose your box (Small, Medium, or Large) and tell us where to pick it up.',
    'howItWorks.step2.title': 'We collect from your campus',
    'howItWorks.step2.desc': 'On pickup day, be ready outside your campus with your packed boxes.',
    'howItWorks.step3.title': 'Enjoy your summer',
    'howItWorks.step3.desc': 'We\'ll see you in September, with everything just like you left it.',
    
    // What you can leave
    'whatYouCanLeave.title': 'What can you store?',
    'whatYouCanLeave.allowed.title': 'Allowed',
    'whatYouCanLeave.allowed.clothes': 'Clothes',
    'whatYouCanLeave.allowed.kitchen': 'Pots and books',
    'whatYouCanLeave.allowed.misc': 'Backpacks, sheets, small appliances',
    'whatYouCanLeave.notAllowed.title': 'Not allowed',
    'whatYouCanLeave.notAllowed.food': 'No food, animals, or illegal items',
    'whatYouCanLeave.notAllowed.valuables': 'No jewelry or valuables',
    
    // Pricing
    'pricing.title': 'Choose the perfect size',
    'pricing.subtitle': 'We offer three different options to meet your storage needs',
    'pricing.popular': 'Most popular',
    'pricing.choose': 'Choose',
    
    // Team
    'team.title': 'Our Team',
    
    // FAQ
    'faq.title': 'FAQs',
    
    // CTA
    'cta.title': 'Book your space today',
    'cta.subtitle': 'Limited spots available. Don\'t wait, book your summer storage now!',
    'cta.button': '👉 Book now, pay on delivery',
    
    // Footer
    'footer.tagline': 'Your partner for summer storage',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Terms of Service',
    
    // Booking Modal - City Selection
    'booking.city.title': 'Choose your city',
    'booking.city.subtitle': 'In which city do you want to use our service?',
    'booking.city.venice': 'Venice',
    'booking.city.gorizia': 'Gorizia',
    'booking.city.milan': 'Milan',
    'booking.city.bologna': 'Bologna',
    'booking.city.padova': 'Padova',
    
    // Booking Modal - Duration Selection
    'booking.duration.title': 'Choose storage duration',
    'booking.duration.subtitle': 'How long do you want to store your boxes?',
    'booking.duration.1-3': '1-3 months',
    'booking.duration.3-6': '3-6 months',
    'booking.duration.6-9': '6-9 months',
    'booking.duration.9-12': '9-12 months',
    'booking.duration.discount.10': '10% discount',
    'booking.duration.discount.12': '12% discount',
    'booking.duration.discount.15': '15% discount',
    
    // Booking Modal - Gorizia Locations
    'booking.location.corso-italia': 'Corso Verdi',
    'booking.location.home-pickup': 'Home pickup',
    
    // Calendar
    'booking.calendar.placeholder': 'Select a date',
  }
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('it');

  useEffect(() => {
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && (savedLanguage === 'it' || savedLanguage === 'en')) {
      setLanguage(savedLanguage);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || translations.it[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
