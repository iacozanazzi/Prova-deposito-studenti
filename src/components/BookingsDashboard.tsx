
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Calendar, MapPin, Package, Phone, Mail, User, Euro } from "lucide-react";

interface Booking {
  id: string;
  customer_nome: string;
  customer_cognome: string;
  customer_email: string;
  customer_telefono: string;
  location_name: string;
  location_date: string;
  quantita_scatole_piccole: number;
  quantita_scatole_medie: number;
  quantita_scatole_grandi: number;
  prezzo_totale: number;
  customer_language: string;
  status: string;
  created_at: string;
}

export const BookingsDashboard = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const { toast } = useToast();

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      setBookings(data || []);
    } catch (error: any) {
      console.error('Error fetching bookings:', error);
      toast({
        title: "Errore nel caricamento",
        description: "Impossibile caricare le prenotazioni",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const updateBookingStatus = async (bookingId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', bookingId);

      if (error) {
        throw error;
      }

      // Update local state
      setBookings(prev => 
        prev.map(booking => 
          booking.id === bookingId 
            ? { ...booking, status: newStatus }
            : booking
        )
      );

      toast({
        title: "Status aggiornato",
        description: `Prenotazione aggiornata a: ${newStatus}`,
      });
    } catch (error: any) {
      console.error('Error updating booking status:', error);
      toast({
        title: "Errore nell'aggiornamento",
        description: "Impossibile aggiornare lo status della prenotazione",
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredBookings = filterStatus === 'all' 
    ? bookings 
    : bookings.filter(booking => booking.status === filterStatus);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Caricamento prenotazioni...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Prenotazioni</h1>
          <p className="text-gray-600 mt-1">Gestisci tutte le prenotazioni ricevute</p>
        </div>
        
        <div className="flex items-center gap-4">
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filtra per status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tutte</SelectItem>
              <SelectItem value="pending">In Attesa</SelectItem>
              <SelectItem value="confirmed">Confermate</SelectItem>
              <SelectItem value="completed">Completate</SelectItem>
              <SelectItem value="cancelled">Annullate</SelectItem>
            </SelectContent>
          </Select>
          
          <Button onClick={fetchBookings} variant="outline">
            Aggiorna
          </Button>
        </div>
      </div>

      <div className="grid gap-6">
        {filteredBookings.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Package className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                Nessuna prenotazione trovata
              </h3>
              <p className="text-gray-500">
                {filterStatus === 'all' 
                  ? 'Non ci sono ancora prenotazioni nel sistema'
                  : `Non ci sono prenotazioni con status: ${filterStatus}`
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredBookings.map((booking) => (
            <Card key={booking.id} className="border-l-4 border-l-blue-500">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <User className="w-5 h-5" />
                      {booking.customer_nome} {booking.customer_cognome}
                      <Badge className={getStatusColor(booking.status)}>
                        {booking.status}
                      </Badge>
                    </CardTitle>
                    <p className="text-sm text-gray-500 mt-1">
                      ID: {booking.id.slice(0, 8)} • {new Date(booking.created_at).toLocaleString('it-IT')}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {booking.customer_language.toUpperCase()}
                    </Badge>
                    <Select 
                      value={booking.status} 
                      onValueChange={(value) => updateBookingStatus(booking.id, value)}
                    >
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">In Attesa</SelectItem>
                        <SelectItem value="confirmed">Confermata</SelectItem>
                        <SelectItem value="completed">Completata</SelectItem>
                        <SelectItem value="cancelled">Annullata</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  {/* Customer Info */}
                  <div className="space-y-2">
                    <h4 className="font-semibold text-gray-700 mb-3">Contatti</h4>
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <a href={`mailto:${booking.customer_email}`} className="text-blue-600 hover:underline">
                        {booking.customer_email}
                      </a>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <a href={`tel:${booking.customer_telefono}`} className="text-blue-600 hover:underline">
                        {booking.customer_telefono}
                      </a>
                    </div>
                  </div>

                  {/* Location Info */}
                  <div className="space-y-2">
                    <h4 className="font-semibold text-gray-700 mb-3">Ritiro</h4>
                    <div className="flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span>{booking.location_name}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>{booking.location_date}</span>
                    </div>
                  </div>

                  {/* Package Info */}
                  <div className="space-y-2">
                    <h4 className="font-semibold text-gray-700 mb-3">Scatole & Prezzo</h4>
                    <div className="space-y-1 text-sm">
                      {booking.quantita_scatole_piccole > 0 && (
                        <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-gray-400" />
                          <span>Piccole: {booking.quantita_scatole_piccole}</span>
                        </div>
                      )}
                      {booking.quantita_scatole_medie > 0 && (
                        <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-gray-400" />
                          <span>Medie: {booking.quantita_scatole_medie}</span>
                        </div>
                      )}
                      {booking.quantita_scatole_grandi > 0 && (
                        <div className="flex items-center gap-2">
                          <Package className="w-4 h-4 text-gray-400" />
                          <span>Grandi: {booking.quantita_scatole_grandi}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 font-semibold text-green-600 mt-2">
                        <Euro className="w-4 h-4" />
                        <span>Totale: €{booking.prezzo_totale}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
