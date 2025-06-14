
-- Create a table for bookings
CREATE TABLE public.bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  -- Customer information
  customer_nome TEXT NOT NULL,
  customer_cognome TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_telefono TEXT NOT NULL,
  
  -- Location data
  location_id TEXT NOT NULL,
  location_name TEXT NOT NULL,
  location_date TEXT NOT NULL,
  
  -- Box quantities and prices
  quantita_scatole_piccole INTEGER DEFAULT 0,
  prezzo_scatole_piccole DECIMAL(10,2) DEFAULT 0,
  quantita_scatole_medie INTEGER DEFAULT 0,
  prezzo_scatole_medie DECIMAL(10,2) DEFAULT 0,
  quantita_scatole_grandi INTEGER DEFAULT 0,
  prezzo_scatole_grandi DECIMAL(10,2) DEFAULT 0,
  
  -- Totals
  totale_quantita INTEGER NOT NULL,
  prezzo_totale DECIMAL(10,2) NOT NULL,
  
  -- Language for emails
  customer_language TEXT DEFAULT 'it' CHECK (customer_language IN ('it', 'en')),
  
  -- Booking status
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'cancelled')),
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add Row Level Security (RLS) - for now make it accessible to everyone since we don't have user auth
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Create policy that allows anyone to insert bookings (for the booking form)
CREATE POLICY "Anyone can create bookings" 
  ON public.bookings 
  FOR INSERT 
  WITH CHECK (true);

-- Create policy that allows anyone to view bookings (you might want to restrict this later)
CREATE POLICY "Anyone can view bookings" 
  ON public.bookings 
  FOR SELECT 
  USING (true);

-- Create an index on email for faster lookups
CREATE INDEX idx_bookings_email ON public.bookings(customer_email);

-- Create an index on created_at for sorting
CREATE INDEX idx_bookings_created_at ON public.bookings(created_at);
