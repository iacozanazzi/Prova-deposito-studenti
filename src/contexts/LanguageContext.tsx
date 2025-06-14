
import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'it' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Traduzioni - per ora solo italiano, aggiungerai tu l'inglese
const translations = {
  it: {
    // Hero section
    'hero.title': 'Svuota la tua stanza,',
    'hero.titleHighlight': 'con zero stress',
    'hero.subtitle': 'Impacchetta le tue cose, noi veniamo a prenderle, le custodiamo nel nostro deposito tutta l\'estate e a Settembre te le riportiamo!',
    'hero.cta': '👉 Prenota ora, paga a Settembre',
    'hero.availability': 'Pochi posti disponibili per Giugno',
    
    // Why choose section
    'whyChoose.title': 'Perché scegliere DepositoStudenti?',
    'whyChoose.easy.title': 'Prenota in 3 click, al resto pensiamo noi.',
    'whyChoose.easy.desc': 'Prenota online, impacchetta e goditi l\'estate.',
    'whyChoose.price.title': 'Prezzi bassi e paghi a settembre',
    'whyChoose.price.desc': 'Nessun anticipo, paghi quando ti restituiamo le box.',
    'whyChoose.security.title': 'Sicurezza e affidabilità',
    'whyChoose.security.desc': 'Le tue scatole staranno in un magazzino custodito.',
    
    // How it works
    'howItWorks.title': 'Come funziona?',
    'howItWorks.step1.title': 'Prenota online',
    'howItWorks.step1.desc': 'Scegli il box (Small, Medium o Large) e indica dove ritirarlo.',
    'howItWorks.step2.title': 'Ritiriamo nel tuo campus',
    'howItWorks.step2.desc': 'Il giorno del ritiro fatti trovare fuori dal tuo campus con le scatole che custodiremo.',
    'howItWorks.step3.title': 'Goditi l\'estate',
    'howItWorks.step3.desc': 'Ci rivediamo a settembre, con tutto esattamente come l\'hai lasciato.',
    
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
    'cta.button': '👉 Prenota ora, paga a Settembre',
    
    // Footer
    'footer.tagline': 'Il tuo partner per il deposito estivo',
    'footer.privacy': 'Privacy Policy',
    'footer.terms': 'Termini di Servizio',
  },
  en: {
    // Per ora vuoto - aggiungerai tu le traduzioni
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
