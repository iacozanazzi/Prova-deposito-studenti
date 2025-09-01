import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { BookingModal } from "@/components/BookingModal";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import LanguageToggle from "@/components/LanguageToggle";
import { useLanguage } from "@/contexts/LanguageContext";
import { Package, MapPin, Calendar, Shield, Truck, Clock, DollarSign, Lock, Check, X } from "lucide-react";
import { Linkedin } from "lucide-react";

const Index = () => {
  const { t, language } = useLanguage();
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  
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
    setSelectedPackage(packageId);
    setIsBookingOpen(true);
  };

  // Team member data with translations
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

  // FAQ data with translations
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

  return <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          {/* Language Toggle - positioned absolutely in top right */}
          <div className="absolute top-8 right-8">
            <LanguageToggle />
          </div>
          
          <div className="text-center">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              {t('hero.title')} <br />
              <span className="text-orange-300">{t('hero.titleHighlight')}</span>
            </h1>
            <p className="text-xl lg:text-2xl mb-8 text-blue-100 max-w-4xl mx-auto">
              {t('hero.subtitle')}
            </p>
            <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 mb-4" onClick={() => setIsBookingOpen(true)}>{t('hero.cta')}</Button>
            <div className="text-sm text-orange-200">{t('hero.availability')}</div>
          </div>
        </div>
      </section>

      {/* Why Choose DepositoStudenti Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
            {t('whyChoose.title')}
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{t('whyChoose.easy.title')}</h3>
              <p className="text-gray-600">{t('whyChoose.easy.desc')}</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{t('whyChoose.price.title')}</h3>
              <p className="text-gray-600">{t('whyChoose.price.desc')}</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{t('whyChoose.security.title')}</h3>
              <p className="text-gray-600 my-[41px]">{t('whyChoose.security.desc')}</p>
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
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="w-8 h-8 text-blue-600" />
                </div>
                <CardTitle className="text-xl">{t('howItWorks.step1.title')}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">{t('howItWorks.step1.desc')}</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-orange-600" />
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
                <CardTitle className="text-xl text-green-800 flex items-center gap-2">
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
                <CardTitle className="text-xl text-red-800 flex items-center gap-2">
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
            {packages.map(pkg => <Card key={pkg.id} className={`relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 ${pkg.popular ? 'border-2 border-orange-500 shadow-lg' : 'border hover:border-blue-300'}`}>
                {pkg.popular && <div className="absolute top-0 right-0 bg-orange-500 text-white px-3 py-1 text-sm font-semibold rounded-bl-lg">
                    {t('pricing.popular')}
                  </div>}
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="w-8 h-8 text-blue-600" />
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
                      <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
                      <span className="font-medium">{pkg.volume}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {pkg.description}
                    </div>
                  </div>
                  <Button className={`w-full ${pkg.popular ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-600 hover:bg-blue-700'} transition-colors duration-200`} onClick={() => handleBookNow(pkg.id)}>
                    {t('pricing.choose')} {pkg.name}
                  </Button>
                </CardContent>
              </Card>)}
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
                  <div className="w-32 h-32 mx-auto mb-6 rounded-full overflow-hidden border-4 border-blue-100">
                    <img alt={member.name} className="w-full h-full object-cover" src={member.image} />
                  </div>
                  <CardTitle className="text-2xl font-bold text-gray-900">{member.name}</CardTitle>
                  <CardDescription className="text-blue-600 font-semibold">{member.role}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="font-medium">{member.education}</span>
                    </div>
                    <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span className="font-medium">{member.experience}</span>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">{member.bio}</p>
                  <div className="pt-4">
                    <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors duration-200">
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
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {language === 'en' ? 'What Our Students Say' : 'Cosa dicono i nostri studenti'}
            </h2>
            <p className="text-gray-600">
              {language === 'en' 
                ? 'Join thousands of satisfied students who trust us with their belongings' 
                : 'Unisciti a migliaia di studenti soddisfatti che si affidano a noi per i loro oggetti'}
            </p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-8 border border-gray-100">
            {/* TrustBox widget - Review Collector */}
            <div className="trustpilot-widget" data-locale="it-IT" data-template-id="56278e9abfbbba0bdcd568bc" data-businessunit-id="68b59680870691dd67b8e39c" data-style-height="52px" data-style-width="100%" data-token="58d0f3cb-c58d-4094-8ea9-9247ea50475a">
              <a href="https://it.trustpilot.com/review/depositostudenti.com" target="_blank" rel="noopener" className="text-blue-600 hover:text-blue-800 transition-colors">Trustpilot</a>
            </div>
            {/* End TrustBox widget */}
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
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            {t('cta.title')}
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            {t('cta.subtitle')}
          </p>
          <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105" onClick={() => setIsBookingOpen(true)}>{t('cta.button')}</Button>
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

      <BookingModal isOpen={isBookingOpen} onClose={() => setIsBookingOpen(false)} packages={packages} initialPackage={selectedPackage} />
      
      <WhatsAppFloat />
    </div>;
};

export default Index;
