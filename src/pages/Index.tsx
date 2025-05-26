
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookingModal } from "@/components/BookingModal";
import { Package, MapPin, Calendar, Shield, Truck } from "lucide-react";

const Index = () => {
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);

  const packages = [
    {
      id: 'small',
      name: 'Small',
      dimensions: '40 x 30 x 30 cm',
      volume: '~35 litri',
      description: 'Libri, quaderni, vestiti leggeri',
      price: 19
    },
    {
      id: 'medium',
      name: 'Medium',
      dimensions: '60 x 40 x 40 cm',
      volume: '~96 litri',
      description: 'Pentole, vestiti, lenzuola, oggetti misti',
      price: 29,
      popular: true
    },
    {
      id: 'large',
      name: 'Large',
      dimensions: '80 x 50 x 40 cm',
      volume: '~160 litri',
      description: 'Coperte, piccoli elettrodomestici, zaini',
      price: 39
    }
  ];

  const handleBookNow = (packageId: string) => {
    setSelectedPackage(packageId);
    setIsBookingOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-orange-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
          <div className="text-center">
            <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
              Deposito<span className="text-orange-300">Studenti</span>
            </h1>
            <p className="text-xl lg:text-2xl mb-4 text-blue-100 max-w-3xl mx-auto">
              Il tuo spazio sicuro per l'estate
            </p>
            <p className="text-lg mb-8 text-blue-200 max-w-2xl mx-auto">
              Vai a casa per le vacanze estive senza preoccuparti dei tuoi oggetti. 
              Li custodiamo noi per 2-3 mesi e te li restituiamo al tuo ritorno.
            </p>
            <Button 
              size="lg" 
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              onClick={() => setIsBookingOpen(true)}
            >
              Prenota Ora
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
            Perché scegliere DepositoStudenti?
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Sicurezza Garantita</h3>
              <p className="text-gray-600">I tuoi oggetti sono al sicuro nei nostri depositi controllati e assicurati</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="w-8 h-8 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Ritiro Gratuito</h3>
              <p className="text-gray-600">Ritiriamo i tuoi oggetti direttamente nel campus universitario</p>
            </div>
            <div className="text-center p-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Flessibilità</h3>
              <p className="text-gray-600">Custodiamo i tuoi oggetti per 2-3 mesi, perfetto per le vacanze estive</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
              Scegli la dimensione perfetta
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Offriamo tre diverse opzioni per soddisfare tutte le tue esigenze di storage
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {packages.map((pkg) => (
              <Card 
                key={pkg.id}
                className={`relative overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-2 ${
                  pkg.popular ? 'border-2 border-orange-500 shadow-lg' : 'border hover:border-blue-300'
                }`}
              >
                {pkg.popular && (
                  <div className="absolute top-0 right-0 bg-orange-500 text-white px-3 py-1 text-sm font-semibold rounded-bl-lg">
                    Più scelto
                  </div>
                )}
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
                  <Button 
                    className={`w-full ${
                      pkg.popular 
                        ? 'bg-orange-500 hover:bg-orange-600' 
                        : 'bg-blue-600 hover:bg-blue-700'
                    } transition-colors duration-200`}
                    onClick={() => handleBookNow(pkg.id)}
                  >
                    Scegli {pkg.name}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Prenota oggi il tuo spazio
          </h2>
          <p className="text-xl mb-8 text-blue-100">
            Posti limitati disponibili. Non aspettare, prenota ora il tuo deposito estivo!
          </p>
          <Button 
            size="lg"
            className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-4 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            onClick={() => setIsBookingOpen(true)}
          >
            Prenota Subito
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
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

      <BookingModal 
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        packages={packages}
        initialPackage={selectedPackage}
      />
    </div>
  );
};

export default Index;
