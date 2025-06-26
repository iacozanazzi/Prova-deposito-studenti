import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MapPin, Calendar, Package, ArrowLeft, ArrowRight, Plus, Minus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  packages: Array<{
    id: string;
    name: string;
    dimensions: string;
    volume: string;
    description: string;
    price: number;
    popular?: boolean;
  }>;
  initialPackage?: string | null;
}

export const BookingModal = ({
  isOpen,
  onClose,
  packages,
  initialPackage
}: BookingModalProps) => {
  const { t, language } = useLanguage();
  const [step, setStep] = useState(1);
  const [selectedLocation, setSelectedLocation] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  
  // Sort packages by size: large -> medium -> small
  const sortedPackages = [...packages].sort((a, b) => {
    const getSizeOrder = (pkg: typeof a) => {
      const name = pkg.name.toLowerCase();
      const id = pkg.id.toLowerCase();
      const dimensions = pkg.dimensions.toLowerCase();
      
      if (name.includes('grand') || name.includes('large') || name.includes('big') || 
          id.includes('grand') || id.includes('large') || id.includes('big') || 
          dimensions.includes('50x40x30')) return 0;
      if (name.includes('medi') || name.includes('medium') || 
          id.includes('medi') || id.includes('medium') || 
          dimensions.includes('40x30x20')) return 1;
      if (name.includes('piccol') || name.includes('small') || 
          id.includes('piccol') || id.includes('small') || 
          dimensions.includes('30x20x15')) return 2;
      return 3;
    };
    
    return getSizeOrder(a) - getSizeOrder(b);
  });
  
  const [quantities, setQuantities] = useState<Record<string, number>>(packages.reduce((acc, pkg) => ({
    ...acc,
    [pkg.id]: initialPackage === pkg.id ? 1 : 0
  }), {}));
  const [formData, setFormData] = useState({
    nome: '',
    cognome: '',
    email: '',
    telefono: ''
  });
  const { toast } = useToast();
  
  const locations = [{
    id: 'san-giobbe',
    name: 'Campus San Giobbe',
    extra: 0
  }, {
    id: 'santa-fosca',
    name: 'Campus X Mestre',
    extra: 0
  }, {
    id: 'santa-marta',
    name: 'Campus Santa Marta',
    extra: 0
  }, {
    id: 'campus-combo',
    name: 'Campus Combo',
    extra: 0
  }];

  const availableDates = [
    { id: '21-june', label: language === 'en' ? 'June 21st' : '21 giugno' },
    { id: '22-june', label: language === 'en' ? 'June 22nd' : '22 giugno' },
    { id: '23-june', label: language === 'en' ? 'June 23rd' : '23 giugno' },
    { id: '24-june', label: language === 'en' ? 'June 24th' : '24 giugno' },
    { id: '29-june', label: language === 'en' ? 'June 29th' : '29 giugno' },
    { id: '30-june', label: language === 'en' ? 'June 30th' : '30 giugno' },
    { id: '9-july', label: language === 'en' ? 'July 9th' : '9 luglio' }
  ];

  const updateQuantity = (packageId: string, change: number) => {
    setQuantities(prev => {
      const newQuantities = {
        ...prev,
        [packageId]: Math.max(0, (prev[packageId] || 0) + change)
      };
      console.log('Updated quantities:', newQuantities);
      return newQuantities;
    });
  };
  
  const getTotalSelectedQuantity = () => {
    return Object.values(quantities).reduce((sum, qty) => sum + qty, 0);
  };
  
  const getTotalPrice = () => {
    const packageTotal = packages.reduce((sum, pkg) => {
      return sum + pkg.price * (quantities[pkg.id] || 0);
    }, 0);
    const selectedLocationData = locations.find(loc => loc.id === selectedLocation);
    const locationExtra = selectedLocationData?.extra || 0;
    return packageTotal + (getTotalSelectedQuantity() > 0 ? locationExtra : 0);
  };

  const handleNext = () => {
    if (step === 1 && getTotalSelectedQuantity() === 0) {
      toast({
        title: language === 'en' ? "Select at least one box" : "Seleziona almeno una scatola",
        description: language === 'en' ? "You must select at least one box to continue" : "Devi selezionare almeno una scatola per continuare",
        variant: "destructive"
      });
      return;
    }
    if (step === 2 && !selectedLocation) {
      toast({
        title: language === 'en' ? "Select a location" : "Seleziona una località",
        description: language === 'en' ? "You must select a pickup location to continue" : "Devi selezionare un punto di ritiro per continuare",
        variant: "destructive"
      });
      return;
    }
    if (step === 3 && !selectedDate) {
      toast({
        title: language === 'en' ? "Select a date" : "Seleziona una data",
        description: language === 'en' ? "You must select a pickup date to continue" : "Devi selezionare una data di ritiro per continuare",
        variant: "destructive"
      });
      return;
    }
    setStep(step + 1);
  };
  
  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = async () => {
    if (!formData.nome || !formData.cognome || !formData.email || !formData.telefono) {
      toast({
        title: language === 'en' ? "Fill all fields" : "Compila tutti i campi",
        description: language === 'en' ? "All fields are required to complete the booking" : "Tutti i campi sono obbligatori per completare la prenotazione",
        variant: "destructive"
      });
      return;
    }

    const selectedLocationData = locations.find(loc => loc.id === selectedLocation);
    const selectedDateData = availableDates.find(date => date.id === selectedDate);

    const piccolaPackage = packages.find(pkg => {
      const name = pkg.name.toLowerCase();
      const id = pkg.id.toLowerCase();
      return name.includes('piccol') || name.includes('small') || id.includes('piccol') || id.includes('small') || pkg.dimensions.includes('30x20x15');
    });
    const mediaPackage = packages.find(pkg => {
      const name = pkg.name.toLowerCase();
      const id = pkg.id.toLowerCase();
      return name.includes('medi') || name.includes('medium') || id.includes('medi') || id.includes('medium') || pkg.dimensions.includes('40x30x20');
    });
    const grandePackage = packages.find(pkg => {
      const name = pkg.name.toLowerCase();
      const id = pkg.id.toLowerCase();
      return name.includes('grand') || name.includes('large') || name.includes('big') || id.includes('grand') || id.includes('large') || id.includes('big') || pkg.dimensions.includes('50x40x30');
    });

    console.log('=== PACKAGE IDENTIFICATION DEBUG ===');
    console.log('All available packages:');
    packages.forEach((pkg, index) => {
      console.log(`Package ${index + 1}:`, {
        id: pkg.id,
        name: pkg.name,
        dimensions: pkg.dimensions,
        currentQuantity: quantities[pkg.id] || 0
      });
    });
    console.log('\nFound packages:');
    console.log('Piccola/Small package:', piccolaPackage ? {
      id: piccolaPackage.id,
      name: piccolaPackage.name,
      quantity: quantities[piccolaPackage.id] || 0
    } : 'NOT FOUND');
    console.log('Media/Medium package:', mediaPackage ? {
      id: mediaPackage.id,
      name: mediaPackage.name,
      quantity: quantities[mediaPackage.id] || 0
    } : 'NOT FOUND');
    console.log('Grande/Large package:', grandePackage ? {
      id: grandePackage.id,
      name: grandePackage.name,
      quantity: quantities[grandePackage.id] || 0
    } : 'NOT FOUND');
    console.log('\nCurrent quantities object:', quantities);

    const quantitaPiccole = piccolaPackage ? quantities[piccolaPackage.id] || 0 : 0;
    const quantitaMediae = mediaPackage ? quantities[mediaPackage.id] || 0 : 0;
    const quantitaGrandi = grandePackage ? quantities[grandePackage.id] || 0 : 0;
    const prezzoPiccole = piccolaPackage ? piccolaPackage.price * quantitaPiccole : 0;
    const prezzoMediae = mediaPackage ? mediaPackage.price * quantitaMediae : 0;
    const prezzoGrandi = grandePackage ? grandePackage.price * quantitaGrandi : 0;
    console.log('\nCalculated values:');
    console.log('Piccole - quantity:', quantitaPiccole, 'price:', prezzoPiccole);
    console.log('Medie - quantity:', quantitaMediae, 'price:', prezzoMediae);
    console.log('Grandi - quantity:', quantitaGrandi, 'price:', prezzoGrandi);
    const webhookData = {
      customer_nome: formData.nome,
      customer_cognome: formData.cognome,
      customer_email: formData.email,
      customer_telefono: formData.telefono,
      location_id: selectedLocation,
      location_name: selectedLocationData?.name || '',
      location_date: selectedDateData?.label || '',
      quantita_scatole_piccole: quantitaPiccole,
      prezzo_scatole_piccole: prezzoPiccole,
      quantita_scatole_medie: quantitaMediae,
      prezzo_scatole_medie: prezzoMediae,
      quantita_scatole_grandi: quantitaGrandi,
      prezzo_scatole_grandi: prezzoGrandi,
      totale_quantita: getTotalSelectedQuantity(),
      prezzo_totale: getTotalPrice(),
      timestamp: new Date().toISOString()
    };
    console.log('\n=== FINAL WEBHOOK DATA ===');
    console.log('Webhook data being sent:', JSON.stringify(webhookData, null, 2));
    try {
      const response = await fetch('https://hook.eu2.make.com/whrew6a5rn4cbnv2gz0gc23fkk69ktfh', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(webhookData)
      });
      if (response.ok) {
        toast({
          title: language === 'en' ? "Booking received!" : "Prenotazione ricevuta!",
          description: language === 'en' ? "We'll contact you soon to confirm all details" : "Ti contatteremo presto per confermare tutti i dettagli"
        });

        setStep(1);
        setQuantities(packages.reduce((acc, pkg) => ({
          ...acc,
          [pkg.id]: 0
        }), {}));
        setSelectedLocation('');
        setSelectedDate('');
        setFormData({
          nome: '',
          cognome: '',
          email: '',
          telefono: ''
        });
        onClose();
      } else {
        throw new Error('Failed to send booking data');
      }
    } catch (error) {
      console.error('Error sending webhook:', error);
      toast({
        title: language === 'en' ? "Error sending" : "Errore nell'invio",
        description: language === 'en' ? "An error occurred while sending the booking. Please try again." : "Si è verificato un errore durante l'invio della prenotazione. Riprova.",
        variant: "destructive"
      });
    }
  };

  const handleClose = () => {
    setStep(1);
    setQuantities(packages.reduce((acc, pkg) => ({
      ...acc,
      [pkg.id]: initialPackage === pkg.id ? 1 : 0
    }), {}));
    setSelectedLocation('');
    setSelectedDate('');
    onClose();
  };

  const canContinue = () => {
    if (step === 1) return getTotalSelectedQuantity() > 0;
    if (step === 2) return selectedLocation !== '';
    if (step === 3) return selectedDate !== '';
    return true;
  };

  // Get filtered packages for order summary
  const getSelectedPackages = () => {
    const selectedPackages = packages.filter(pkg => {
      const qty = quantities[pkg.id] || 0;
      console.log(`Package ${pkg.name}: quantity = ${qty}`);
      return qty > 0;
    });
    console.log('Selected packages for order summary:', selectedPackages);
    return selectedPackages;
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl h-[90vh] flex flex-col p-0">
        {/* Fixed Header */}
        <DialogHeader className="flex-shrink-0 p-6 pb-4 border-b bg-white">
          <DialogTitle className="text-2xl font-bold text-center">
            {language === 'en' ? 'Book your deposit' : 'Prenota il tuo deposito'}
          </DialogTitle>
          <div className="flex justify-center mt-4">
            <div className="flex space-x-2">
              {[1, 2, 3, 4].map(num => (
                <div
                  key={num}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step >= num ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  {num}
                </div>
              ))}
            </div>
          </div>
        </DialogHeader>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            <div className="p-6 pb-6">
              {/* Step 1: Package Selection with Quantities */}
              {step === 1 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-lg font-semibold mb-2">
                      {language === 'en' ? 'Choose your boxes' : 'Scegli le tue scatole'}
                    </h3>
                    <p className="text-gray-600">
                      {language === 'en' ? 'Select the quantity you need for each type' : 'Seleziona la quantità che ti serve per ogni tipo'}
                    </p>
                  </div>
                  
                  <div className="grid gap-4">
                    {sortedPackages.map((pkg, index) => (
                      <Card
                        key={pkg.id}
                        className={`border transition-all duration-200 ${
                          quantities[pkg.id] > 0 
                            ? 'border-2 border-blue-500 bg-blue-50' 
                            : 'hover:border-blue-300 hover:bg-gray-50'
                        } ${index === sortedPackages.length - 1 ? 'mb-4' : ''}`}
                      >
                        <CardHeader className="pb-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <CardTitle className="flex items-center gap-2">
                                <Package className="w-5 h-5 text-blue-600" />
                                {pkg.name}
                                {pkg.popular && (
                                  <Badge variant="secondary">
                                    {language === 'en' ? 'Popular' : 'Popolare'}
                                  </Badge>
                                )}
                              </CardTitle>
                              <CardDescription>{pkg.dimensions} • {pkg.volume}</CardDescription>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-blue-600">{pkg.price}€</div>
                              <div className="text-sm text-gray-500">
                                {language === 'en' ? 'each box' : 'ogni scatola'}
                              </div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <p className="text-sm text-gray-600 mb-4">{pkg.description}</p>
                          
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-medium">
                              {language === 'en' ? 'Quantity:' : 'Quantità:'}
                            </span>
                            <div className="flex items-center gap-3">
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => updateQuantity(pkg.id, -1)}
                                disabled={quantities[pkg.id] === 0}
                              >
                                <Minus className="w-4 h-4" />
                              </Button>
                              <span className="w-8 text-center font-semibold">
                                {quantities[pkg.id] || 0}
                              </span>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => updateQuantity(pkg.id, 1)}
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                          
                          {quantities[pkg.id] > 0 && (
                            <div className="mt-2 text-right">
                              <span className="text-sm font-medium text-blue-600">
                                {language === 'en' ? 'Subtotal:' : 'Subtotale:'} {(pkg.price * quantities[pkg.id]).toFixed(0)}€
                              </span>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 2: Location Selection */}
              {step === 2 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-lg font-semibold mb-2">
                      {language === 'en' ? 'Choose your pickup location' : 'Scegli il tuo punto di ritiro'}
                    </h3>
                    <p className="text-gray-600">
                      {language === 'en' ? 'Where do you want us to pick up your boxes?' : 'Dove vuoi che veniamo a prendere le tue scatole?'}
                    </p>
                  </div>

                  <div className="grid gap-4">
                    {locations.map((location, index) => (
                      <Card
                        key={location.id}
                        className={`cursor-pointer transition-all duration-200 ${
                          selectedLocation === location.id
                            ? 'border-2 border-blue-500 bg-blue-50'
                            : 'border hover:border-blue-300 hover:bg-gray-50'
                        } ${index === locations.length - 1 ? 'mb-4' : ''}`}
                        onClick={() => setSelectedLocation(location.id)}
                      >
                        <CardHeader>
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-3">
                              <MapPin className="w-5 h-5 text-blue-600" />
                              <div>
                                <CardTitle className="text-base">{location.name}</CardTitle>
                              </div>
                            </div>
                            {location.extra > 0 && (
                              <Badge variant="outline">+{location.extra}€</Badge>
                            )}
                          </div>
                        </CardHeader>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 3: Date Selection */}
              {step === 3 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-lg font-semibold mb-2">
                      {language === 'en' ? 'Choose your pickup date' : 'Scegli la data di ritiro'}
                    </h3>
                    <p className="text-gray-600">
                      {language === 'en' ? 'When would you like us to pick up your boxes?' : 'Quando vuoi che veniamo a prendere le tue scatole?'}
                    </p>
                  </div>

                  <div className="grid gap-4">
                    {availableDates.map((date, index) => (
                      <Card
                        key={date.id}
                        className={`cursor-pointer transition-all duration-200 ${
                          selectedDate === date.id
                            ? 'border-2 border-blue-500 bg-blue-50'
                            : 'border hover:border-blue-300 hover:bg-gray-50'
                        } ${index === availableDates.length - 1 ? 'mb-4' : ''}`}
                        onClick={() => setSelectedDate(date.id)}
                      >
                        <CardHeader>
                          <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5 text-blue-600" />
                            <CardTitle className="text-base">{date.label}</CardTitle>
                          </div>
                        </CardHeader>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: User Information */}
              {step === 4 && (
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-lg font-semibold mb-2">
                      {language === 'en' ? 'Your details' : 'I tuoi dati'}
                    </h3>
                    <p className="text-gray-600">
                      {language === 'en' ? 'Fill in your details to complete the booking' : 'Compila i tuoi dati per completare la prenotazione'}
                    </p>
                  </div>

                  {/* Order Summary */}
                  <Card className="bg-gray-50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">
                        {language === 'en' ? 'Order summary' : 'Riepilogo ordine'}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {getSelectedPackages().map(pkg => {
                        const qty = quantities[pkg.id] || 0;
                        return (
                          <div key={pkg.id} className="flex justify-between text-sm">
                            <span>{pkg.name} x{qty}</span>
                            <span>{pkg.price * qty}€</span>
                          </div>
                        );
                      })}
                      {selectedLocation && locations.find(loc => loc.id === selectedLocation)?.extra && (
                        <div className="flex justify-between text-sm">
                          <span>{locations.find(loc => loc.id === selectedLocation)?.name}</span>
                          <span>+{locations.find(loc => loc.id === selectedLocation)?.extra}€</span>
                        </div>
                      )}
                      <hr />
                      <div className="flex justify-between font-semibold">
                        <span>{language === 'en' ? 'Total' : 'Totale'}</span>
                        <span>{getTotalPrice()}€</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Form */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="nome">
                        {language === 'en' ? 'First name *' : 'Nome *'}
                      </Label>
                      <Input
                        id="nome"
                        value={formData.nome}
                        onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                        placeholder={language === 'en' ? 'Your first name' : 'Il tuo nome'}
                      />
                    </div>
                    <div>
                      <Label htmlFor="cognome">
                        {language === 'en' ? 'Last name *' : 'Cognome *'}
                      </Label>
                      <Input
                        id="cognome"
                        value={formData.cognome}
                        onChange={(e) => setFormData({ ...formData, cognome: e.target.value })}
                        placeholder={language === 'en' ? 'Your last name' : 'Il tuo cognome'}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder={language === 'en' ? 'your-email@example.com' : 'la-tua-email@esempio.com'}
                      />
                    </div>
                    <div className="col-span-2">
                      <Label htmlFor="telefono">
                        {language === 'en' ? 'Phone number *' : 'Numero di telefono *'}
                      </Label>
                      <Input
                        id="telefono"
                        type="tel"
                        value={formData.telefono}
                        onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                        placeholder="+39 123 456 7890"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
        </div>

        {/* Fixed Bottom Bar */}
        <div className="flex-shrink-0 border-t bg-white p-6 shadow-lg">
          {/* Price Summary - Always visible when items are selected */}
          {getTotalSelectedQuantity() > 0 && (
            <div className="bg-blue-50 p-4 rounded-lg mb-4 border border-blue-200">
              <div className="flex justify-between items-center">
                <div className="text-sm">
                  <span className="font-medium">
                    {language === 'en' ? 'Total boxes:' : 'Totale scatole:'} {getTotalSelectedQuantity()}
                  </span>
                </div>
                <div className="text-lg font-bold text-blue-600">
                  {getTotalPrice()}€
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between">
            {step > 1 ? (
              <Button variant="outline" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                {language === 'en' ? 'Back' : 'Indietro'}
              </Button>
            ) : (
              <div></div>
            )}

            {step < 4 ? (
              <Button 
                onClick={handleNext} 
                disabled={!canContinue()}
                className="text-base"
              >
                {language === 'en' ? 'Continue' : 'Continua'}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <div className="text-right">
                <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
                  {language === 'en' ? 'Book your spot' : 'Prenota il tuo posto'}
                </Button>
                <p className="text-xs text-gray-500 mt-1">
                  {language === 'en' ? 'limited spots' : 'posti limitati'}
                </p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
