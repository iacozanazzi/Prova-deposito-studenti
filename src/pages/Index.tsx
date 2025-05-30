
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookingModal } from "@/components/BookingModal";
import { Package, MapPin, Calendar, Shield, Truck, Clock, DollarSign, Lock, Check, X } from "lucide-react";
import { Linkedin } from "lucide-react";

const Index = () => {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);

  const packages = [{
    id: 'small',
    name: 'Small',
    dimensions: '40 x 30 x 30 cm',
    volume: '~35 litri',
    description: 'Libri, quaderni, vestiti leggeri',
    price: 19
  }, {
    id: 'medium',
    name: 'Medium',
    dimensions: '60 x 40 x 40 cm',
    volume: '~96 litri',
    description: 'Pentole, vestiti, lenzuola, oggetti misti',
    price: 29,
    popular: true
  }, {
    id: 'large',
    name: 'Large',
    dimensions: '80 x 50 x 40 cm',
    volume: '~160 litri',
    description: 'Coperte, piccoli elettrodomestici, zaini',
    price: 39
  }];

  const handleBookNow = (packageId: string) => {
    setSelectedPackage(packageId);
    setIsBookingOpen(true);
  };

  return <div className="min-h-screen bg-gradient-to-br from-blue-steel/10 via-white to-yellow-sun/10">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-steel to-blue-night text-white">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Svuota la tua stanza, <br />
              <span className="text-yellow-sun">con zero stress</span>
            </h1>
            <p className="text-xl lg:text-2xl mb-8 text-blue-100 max-w-4xl mx-auto">
              Impacchetta le tue cose, noi veniamo a prenderle, le custodiamo nel nostro deposito tutta l'estate e a Settembre te le riportiamo!
            </p>
            <Button size="lg" className="bg-yellow-sun hover:bg-yellow-sun/90 text-blue-night font-semibold px-8 py-4 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 mb-4" onClick={() => setIsBookingOpen(true)}>
              👉 Prenota ora, paga dopo
            </Button>
            <div className="text-sm text-yellow-sun/80">Pochi posti disponibili per Giugno</div>
          </div>
        </div>
      </section>

      {/* Why Choose DepositoStudenti Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-blue-night">
            Perché scegliere DepositoStudenti?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-steel/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-blue-steel" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-blue-night">30 secondi e hai risolto tutto</h3>
              <p className="text-gray-600">Prenota online, impacchetta e ci pensiamo noi. Non devi perdere tempo con le poste.</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-yellow-sun/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-8 h-8 text-yellow-sun" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-blue-night">Prezzi chiari, nessuna sorpresa</h3>
              <p className="text-gray-600">A partire da 19 € per tutta l'estate, un bel risparmio rispetto a spedire tutte le tue cose!</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-mint-green/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-mint-green" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-blue-night">Sicurezza e affidabilità</h3>
              <p className="text-gray-600 my-[41px]">Le tue scatole saranno conservate in un magazzino custodito e asciutto.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-20 bg-gray-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-blue-night mb-4">Come funziona?</h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="text-center">
              <CardHeader>
                <div className="w-16 h-16 bg-blue-steel/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="w-8 h-8 text-blue-steel" />
                </div>
                <CardTitle className="text-xl text-blue-night">Prenota online</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Scegli il box (Small, Medium o Large) e indica dove ritirarlo.</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-16 h-16 bg-yellow-sun/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="w-8 h-8 text-yellow-sun" />
                </div>
                <CardTitle className="text-xl text-blue-night">Preparati al ritiro</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Il giorno del ritiro fatti trovare nella zona di ritiro con le tue scatole.</p>
              </CardContent>
            </Card>

            <Card className="text-center">
              <CardHeader>
                <div className="w-16 h-16 bg-mint-green/50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-mint-green" />
                </div>
                <CardTitle className="text-xl text-blue-night">Goditi l'estate</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600">Ci rivediamo a settembre, con tutto esattamente come l'hai lasciato.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* What You Can Leave Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-blue-night mb-4">Cosa puoi lasciare?</h2>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="bg-mint-green/20 border-mint-green">
              <CardHeader>
                <CardTitle className="text-xl text-blue-night flex items-center gap-2">
                  <Check className="w-6 h-6 text-mint-green" />
                  Cosa puoi lasciare
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-mint-green" />
                  <span>Vestiti</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-mint-green" />
                  <span>Pentole e libri</span>
                </div>
                <div className="flex items-center gap-3">
                  <Check className="w-5 h-5 text-mint-green" />
                  <span>Zaini, lenzuola, elettrodomestici piccoli</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-red-50 border-red-200">
              <CardHeader>
                <CardTitle className="text-xl text-red-800 flex items-center gap-2">
                  <X className="w-6 h-6" />
                  Cosa NON puoi lasciare
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <X className="w-5 h-5 text-red-600" />
                  <span>Niente cibo, animali o oggetti illegali</span>
                </div>
                <div className="flex items-center gap-3">
                  <X className="w-5 h-5 text-red-600" />
                  <span>Niente gioielli o oggetti di valore</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-blue-night mb-4">
              Scegli la dimensione perfetta
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Offriamo tre diverse opzioni per soddisfare tutte le tue esigenze di storage
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {packages.map(pkg => <Card key={pkg.id} className={`relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 ${pkg.popular ? 'border-2 border-yellow-sun shadow-lg' : 'border hover:border-blue-steel'}`}>
                {pkg.popular && <div className="absolute top-0 right-0 bg-yellow-sun text-blue-night px-3 py-1 text-sm font-semibold rounded-bl-lg">
                    Più scelto
                  </div>}
                <CardHeader className="text-center pb-4">
                  <div className="w-16 h-16 bg-blue-steel/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="w-8 h-8 text-blue-steel" />
                  </div>
                  <CardTitle className="text-2xl font-bold text-blue-night">{pkg.name}</CardTitle>
                  <CardDescription className="text-sm text-gray-500">
                    {pkg.dimensions}
                  </CardDescription>
                  <div className="text-3xl font-bold text-blue-night mt-2">
                    {pkg.price}€
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center text-sm">
                      <div className="w-2 h-2 bg-blue-steel rounded-full mr-3"></div>
                      <span className="font-medium">{pkg.volume}</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {pkg.description}
                    </div>
                  </div>
                  <Button className={`w-full ${pkg.popular ? 'bg-yellow-sun hover:bg-yellow-sun/90 text-blue-night' : 'bg-blue-steel hover:bg-blue-steel/90 text-white'} transition-colors duration-200`} onClick={() => handleBookNow(pkg.id)}>
                    Scegli {pkg.name}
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
            <h2 className="text-3xl lg:text-4xl font-bold text-blue-night mb-4">
              Il nostro team
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Due studenti che hanno vissuto il problema in prima persona e hanno deciso di risolverlo
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Niccolò Card */}
            <Card className="text-center overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
              <CardHeader className="pb-4">
                <div className="w-32 h-32 mx-auto mb-6 rounded-full overflow-hidden border-4 border-blue-steel/20">
                  <img 
                    src="/lovable-uploads/5fe95d1c-5018-4c7d-a520-c1a1dd7c52cc.png" 
                    alt="Niccolò Venier"
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardTitle className="text-2xl font-bold text-blue-night">Niccolò Venier</CardTitle>
                <CardDescription className="text-blue-steel font-semibold">Co-founder & CEO</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                    <div className="w-2 h-2 bg-blue-steel rounded-full"></div>
                    <span className="font-medium">Master in Management CEMS - Bocconi</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                    <div className="w-2 h-2 bg-yellow-sun rounded-full"></div>
                    <span className="font-medium">Intern presso KPMG</span>
                  </div>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Studente di management con esperienza in consulenza. Ha vissuto personalmente il problema del deposito estivo e ha co-fondato DepositoStudenti per aiutare altri studenti.
                </p>
                <div className="pt-4">
                  <a 
                    href="https://www.linkedin.com/in/niccol%C3%B2-venier-romano-794b57134/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-blue-steel hover:text-blue-night transition-colors duration-200"
                  >
                    <Linkedin className="w-5 h-5" />
                    <span className="font-medium">LinkedIn</span>
                  </a>
                </div>
              </CardContent>
            </Card>

            {/* Iacopo Card */}
            <Card className="text-center overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-2">
              <CardHeader className="pb-4">
                <div className="w-32 h-32 mx-auto mb-6 rounded-full overflow-hidden border-4 border-blue-steel/20">
                  <img 
                    src="/lovable-uploads/10e13a52-23e9-45e8-98cc-bf218f3c17e6.png" 
                    alt="Iacopo Zanazzi"
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardTitle className="text-2xl font-bold text-blue-night">Iacopo Zanazzi</CardTitle>
                <CardDescription className="text-blue-steel font-semibold">Co-founder & COO</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                    <div className="w-2 h-2 bg-blue-steel rounded-full"></div>
                    <span className="font-medium">Economia e Commercio - Ca' Foscari</span>
                  </div>
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                    <div className="w-2 h-2 bg-yellow-sun rounded-full"></div>
                    <span className="font-medium">Marketeer Team Leader - Red Bull</span>
                  </div>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Studente di economia con esperienza nel marketing. Lavora in Red Bull e comprende le esigenze degli studenti universitari, portando competenze operative al team.
                </p>
                <div className="pt-4">
                  <a 
                    href="https://www.linkedin.com/in/iacopo-zanazzi-7730821a6/" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-blue-steel hover:text-blue-night transition-colors duration-200"
                  >
                    <Linkedin className="w-5 h-5" />
                    <span className="font-medium">LinkedIn</span>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-steel to-blue-night text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Prenota oggi il tuo spazio
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Posti limitati disponibili. Non aspettare, prenota ora il tuo deposito estivo!
          </p>
          <Button size="lg" className="bg-yellow-sun hover:bg-yellow-sun/90 text-blue-night font-semibold px-8 py-4 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105" onClick={() => setIsBookingOpen(true)}>
            👉 Prenota ora, paga dopo
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-blue-night text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-4">DepositoStudenti</h3>
            <p className="text-gray-400 mb-4">Il tuo partner per il deposito estivo</p>
            <div className="flex justify-center space-x-6 text-sm text-gray-400">
              <span>© 2024 DepositoStudenti</span>
              <span>•</span>
              <span>Privacy Policy</span>
              <span>•</span>
              <span>Termini di Servizio</span>
            </div>
          </div>
        </div>
      </footer>

      <BookingModal isOpen={isBookingOpen} onClose={() => setIsBookingOpen(false)} packages={packages} initialPackage={selectedPackage} />
    </div>;
};

export default Index;
