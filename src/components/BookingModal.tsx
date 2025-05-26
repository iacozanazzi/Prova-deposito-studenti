
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, Package, ArrowLeft, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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

export const BookingModal = ({ isOpen, onClose, packages, initialPackage }: BookingModalProps) => {
  const [step, setStep] = useState(1);
  const [selectedPackage, setSelectedPackage] = useState(initialPackage || '');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [formData, setFormData] = useState({
    nome: '',
    cognome: '',
    email: '',
    telefono: ''
  });
  const { toast } = useToast();

  const locations = [
    { id: 'san-giobbe', name: 'Campus San Giobbe', date: '23 giugno', extra: 0 },
    { id: 'santa-fosca', name: 'Campus Santa Fosca', date: '22 giugno', extra: 0 },
    { id: 'other', name: 'Altra località', date: 'Da concordare', extra: 6 }
  ];

  const selectedPackageData = packages.find(pkg => pkg.id === selectedPackage);
  const selectedLocationData = locations.find(loc => loc.id === selectedLocation);
  const totalPrice = (selectedPackageData?.price || 0) + (selectedLocationData?.extra || 0);

  const handleNext = () => {
    if (step === 1 && !selectedPackage) {
      toast({
        title: "Seleziona un pacchetto",
        description: "Devi selezionare una dimensione per continuare",
        variant: "destructive"
      });
      return;
    }
    if (step === 2 && !selectedLocation) {
      toast({
        title: "Seleziona una località",
        description: "Devi selezionare un punto di ritiro per continuare",
        variant: "destructive"
      });
      return;
    }
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleSubmit = () => {
    if (!formData.nome || !formData.cognome || !formData.email || !formData.telefono) {
      toast({
        title: "Compila tutti i campi",
        description: "Tutti i campi sono obbligatori per completare la prenotazione",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Prenotazione ricevuta!",
      description: "Ti contatteremo presto per confermare tutti i dettagli",
    });
    
    // Reset form and close modal
    setStep(1);
    setSelectedPackage('');
    setSelectedLocation('');
    setFormData({ nome: '', cognome: '', email: '', telefono: '' });
    onClose();
  };

  const handleClose = () => {
    setStep(1);
    setSelectedPackage(initialPackage || '');
    setSelectedLocation('');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            Prenota il tuo deposito
          </DialogTitle>
          <div className="flex justify-center mt-4">
            <div className="flex space-x-2">
              {[1, 2, 3].map((num) => (
                <div
                  key={num}
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step >= num
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  {num}
                </div>
              ))}
            </div>
          </div>
        </DialogHeader>

        {/* Step 1: Package Selection */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Scegli la dimensione</h3>
              <p className="text-gray-600">Seleziona il pacchetto più adatto alle tue esigenze</p>
            </div>
            
            <div className="grid gap-4">
              {packages.map((pkg) => (
                <Card
                  key={pkg.id}
                  className={`cursor-pointer transition-all duration-200 ${
                    selectedPackage === pkg.id
                      ? 'border-2 border-blue-500 bg-blue-50'
                      : 'border hover:border-blue-300 hover:bg-gray-50'
                  }`}
                  onClick={() => setSelectedPackage(pkg.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <Package className="w-5 h-5 text-blue-600" />
                          {pkg.name}
                          {pkg.popular && <Badge variant="secondary">Più scelto</Badge>}
                        </CardTitle>
                        <CardDescription>{pkg.dimensions} • {pkg.volume}</CardDescription>
                      </div>
                      <div className="text-2xl font-bold text-blue-600">{pkg.price}€</div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-gray-600">{pkg.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-end">
              <Button onClick={handleNext} disabled={!selectedPackage}>
                Continua <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Location Selection */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">Scegli il punto di ritiro</h3>
              <p className="text-gray-600">Dove vuoi che ritiriamo i tuoi oggetti?</p>
            </div>

            <div className="grid gap-4">
              {locations.map((location) => (
                <Card
                  key={location.id}
                  className={`cursor-pointer transition-all duration-200 ${
                    selectedLocation === location.id
                      ? 'border-2 border-blue-500 bg-blue-50'
                      : 'border hover:border-blue-300 hover:bg-gray-50'
                  }`}
                  onClick={() => setSelectedLocation(location.id)}
                >
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-blue-600" />
                        <div>
                          <CardTitle className="text-base">{location.name}</CardTitle>
                          <CardDescription className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {location.date}
                          </CardDescription>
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

            <div className="flex justify-between">
              <Button variant="outline" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Indietro
              </Button>
              <Button onClick={handleNext} disabled={!selectedLocation}>
                Continua <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: User Information */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">I tuoi dati</h3>
              <p className="text-gray-600">Compila i tuoi dati per completare la prenotazione</p>
            </div>

            {/* Order Summary */}
            <Card className="bg-gray-50">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Riepilogo ordine</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Pacchetto {selectedPackageData?.name}</span>
                  <span>{selectedPackageData?.price}€</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>{selectedLocationData?.name}</span>
                  <span>{selectedLocationData?.extra ? `+${selectedLocationData.extra}€` : 'Gratuito'}</span>
                </div>
                <hr />
                <div className="flex justify-between font-semibold">
                  <span>Totale</span>
                  <span>{totalPrice}€</span>
                </div>
              </CardContent>
            </Card>

            {/* Form */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="nome">Nome *</Label>
                <Input
                  id="nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({...formData, nome: e.target.value})}
                  placeholder="Il tuo nome"
                />
              </div>
              <div>
                <Label htmlFor="cognome">Cognome *</Label>
                <Input
                  id="cognome"
                  value={formData.cognome}
                  onChange={(e) => setFormData({...formData, cognome: e.target.value})}
                  placeholder="Il tuo cognome"
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  placeholder="la-tua-email@esempio.com"
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="telefono">Numero di telefono *</Label>
                <Input
                  id="telefono"
                  type="tel"
                  value={formData.telefono}
                  onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                  placeholder="+39 123 456 7890"
                />
              </div>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Indietro
              </Button>
              <div className="text-right">
                <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
                  Prenota il tuo posto
                </Button>
                <p className="text-xs text-gray-500 mt-1">posti limitati</p>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
