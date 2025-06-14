
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface BookingData {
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
  created_at: string;
}

const getEmailTemplate = (booking: BookingData, isAdmin = false) => {
  const isItalian = booking.customer_language === 'it';
  
  if (isAdmin) {
    return {
      subject: `Nuova prenotazione - ${booking.customer_nome} ${booking.customer_cognome}`,
      html: `
        <h2>Nuova prenotazione ricevuta</h2>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Dettagli cliente:</h3>
          <p><strong>Nome:</strong> ${booking.customer_nome} ${booking.customer_cognome}</p>
          <p><strong>Email:</strong> ${booking.customer_email}</p>
          <p><strong>Telefono:</strong> ${booking.customer_telefono}</p>
          <p><strong>Lingua:</strong> ${booking.customer_language}</p>
        </div>
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Dettagli prenotazione:</h3>
          <p><strong>ID Prenotazione:</strong> ${booking.id}</p>
          <p><strong>Località ritiro:</strong> ${booking.location_name}</p>
          <p><strong>Data ritiro:</strong> ${booking.location_date}</p>
          <p><strong>Scatole piccole:</strong> ${booking.quantita_scatole_piccole}</p>
          <p><strong>Scatole medie:</strong> ${booking.quantita_scatole_medie}</p>
          <p><strong>Scatole grandi:</strong> ${booking.quantita_scatole_grandi}</p>
          <p><strong>Prezzo totale:</strong> €${booking.prezzo_totale}</p>
          <p><strong>Data prenotazione:</strong> ${new Date(booking.created_at).toLocaleString('it-IT')}</p>
        </div>
      `
    };
  }

  // Customer email templates
  const templates = {
    it: {
      subject: `Conferma prenotazione DepositoStudenti - ID: ${booking.id.slice(0, 8)}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">DepositoStudenti</h1>
            <p style="color: white; margin: 10px 0 0 0; opacity: 0.9;">Il tuo partner per il deposito estivo</p>
          </div>
          
          <div style="padding: 30px; background: white;">
            <h2 style="color: #333; margin-bottom: 20px;">Ciao ${booking.customer_nome}!</h2>
            <p style="color: #666; line-height: 1.6; margin-bottom: 25px;">
              Grazie per aver scelto DepositoStudenti! Abbiamo ricevuto la tua prenotazione e siamo pronti ad aiutarti con il deposito estivo.
            </p>
            
            <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin: 25px 0;">
              <h3 style="color: #333; margin-bottom: 15px; font-size: 18px;">📋 Dettagli della tua prenotazione</h3>
              <div style="border-left: 4px solid #667eea; padding-left: 15px;">
                <p style="margin: 8px 0; color: #555;"><strong>ID Prenotazione:</strong> ${booking.id.slice(0, 8)}</p>
                <p style="margin: 8px 0; color: #555;"><strong>Nome:</strong> ${booking.customer_nome} ${booking.customer_cognome}</p>
                <p style="margin: 8px 0; color: #555;"><strong>📍 Punto di ritiro:</strong> ${booking.location_name}</p>
                <p style="margin: 8px 0; color: #555;"><strong>📅 Data ritiro:</strong> ${booking.location_date}</p>
              </div>
            </div>
            
            <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin: 25px 0;">
              <h3 style="color: #333; margin-bottom: 15px; font-size: 18px;">📦 Le tue scatole</h3>
              <div style="border-left: 4px solid #28a745; padding-left: 15px;">
                ${booking.quantita_scatole_piccole > 0 ? `<p style="margin: 8px 0; color: #555;">📦 Scatole piccole: <strong>${booking.quantita_scatole_piccole}</strong></p>` : ''}
                ${booking.quantita_scatole_medie > 0 ? `<p style="margin: 8px 0; color: #555;">📦 Scatole medie: <strong>${booking.quantita_scatole_medie}</strong></p>` : ''}
                ${booking.quantita_scatole_grandi > 0 ? `<p style="margin: 8px 0; color: #555;">📦 Scatole grandi: <strong>${booking.quantita_scatole_grandi}</strong></p>` : ''}
                <p style="margin: 15px 0 8px 0; color: #333; font-size: 18px;"><strong>💰 Totale: €${booking.prezzo_totale}</strong></p>
                <p style="margin: 8px 0; color: #28a745; font-weight: bold;">✅ Pagamento a settembre!</p>
              </div>
            </div>
            
            <div style="background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 25px 0;">
              <h3 style="color: #1976d2; margin-bottom: 10px; font-size: 16px;">🎯 Cosa succede ora?</h3>
              <ol style="color: #555; line-height: 1.6; padding-left: 20px;">
                <li>Ti contatteremo entro 24 ore per confermare tutti i dettagli</li>
                <li>Ti invieremo le istruzioni per preparare le scatole</li>
                <li>Ci incontreremo nel giorno stabilito per il ritiro</li>
                <li>Le tue cose saranno al sicuro per tutta l'estate</li>
                <li>A settembre te le riportiamo e paghi!</li>
              </ol>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <p style="color: #666; margin-bottom: 20px;">Hai domande? Siamo qui per aiutarti!</p>
              <div style="background: #667eea; color: white; padding: 15px; border-radius: 8px; display: inline-block;">
                <p style="margin: 0; font-weight: bold;">📞 Contattaci</p>
                <p style="margin: 5px 0 0 0;">WhatsApp: +39 XXX XXX XXXX</p>
              </div>
            </div>
          </div>
          
          <div style="background: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #eee;">
            <p style="color: #999; margin: 0; font-size: 14px;">
              © 2024 DepositoStudenti - Il tuo partner per il deposito estivo
            </p>
          </div>
        </div>
      `
    },
    en: {
      subject: `DepositoStudenti Booking Confirmation - ID: ${booking.id.slice(0, 8)}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center;">
            <h1 style="color: white; margin: 0; font-size: 28px;">DepositoStudenti</h1>
            <p style="color: white; margin: 10px 0 0 0; opacity: 0.9;">Your summer storage partner</p>
          </div>
          
          <div style="padding: 30px; background: white;">
            <h2 style="color: #333; margin-bottom: 20px;">Hello ${booking.customer_nome}!</h2>
            <p style="color: #666; line-height: 1.6; margin-bottom: 25px;">
              Thank you for choosing DepositoStudenti! We have received your booking and we're ready to help you with your summer storage needs.
            </p>
            
            <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin: 25px 0;">
              <h3 style="color: #333; margin-bottom: 15px; font-size: 18px;">📋 Your booking details</h3>
              <div style="border-left: 4px solid #667eea; padding-left: 15px;">
                <p style="margin: 8px 0; color: #555;"><strong>Booking ID:</strong> ${booking.id.slice(0, 8)}</p>
                <p style="margin: 8px 0; color: #555;"><strong>Name:</strong> ${booking.customer_nome} ${booking.customer_cognome}</p>
                <p style="margin: 8px 0; color: #555;"><strong>📍 Pickup location:</strong> ${booking.location_name}</p>
                <p style="margin: 8px 0; color: #555;"><strong>📅 Pickup date:</strong> ${booking.location_date}</p>
              </div>
            </div>
            
            <div style="background: #f8f9fa; padding: 25px; border-radius: 8px; margin: 25px 0;">
              <h3 style="color: #333; margin-bottom: 15px; font-size: 18px;">📦 Your boxes</h3>
              <div style="border-left: 4px solid #28a745; padding-left: 15px;">
                ${booking.quantita_scatole_piccole > 0 ? `<p style="margin: 8px 0; color: #555;">📦 Small boxes: <strong>${booking.quantita_scatole_piccole}</strong></p>` : ''}
                ${booking.quantita_scatole_medie > 0 ? `<p style="margin: 8px 0; color: #555;">📦 Medium boxes: <strong>${booking.quantita_scatole_medie}</strong></p>` : ''}
                ${booking.quantita_scatole_grandi > 0 ? `<p style="margin: 8px 0; color: #555;">📦 Large boxes: <strong>${booking.quantita_scatole_grandi}</strong></p>` : ''}
                <p style="margin: 15px 0 8px 0; color: #333; font-size: 18px;"><strong>💰 Total: €${booking.prezzo_totale}</strong></p>
                <p style="margin: 8px 0; color: #28a745; font-weight: bold;">✅ Payment in September!</p>
              </div>
            </div>
            
            <div style="background: #e3f2fd; padding: 20px; border-radius: 8px; margin: 25px 0;">
              <h3 style="color: #1976d2; margin-bottom: 10px; font-size: 16px;">🎯 What happens next?</h3>
              <ol style="color: #555; line-height: 1.6; padding-left: 20px;">
                <li>We'll contact you within 24 hours to confirm all details</li>
                <li>We'll send you instructions on how to prepare your boxes</li>
                <li>We'll meet on the scheduled day for pickup</li>
                <li>Your belongings will be safe all summer long</li>
                <li>In September we'll bring them back and you pay!</li>
              </ol>
            </div>
            
            <div style="text-align: center; margin: 30px 0;">
              <p style="color: #666; margin-bottom: 20px;">Have questions? We're here to help!</p>
              <div style="background: #667eea; color: white; padding: 15px; border-radius: 8px; display: inline-block;">
                <p style="margin: 0; font-weight: bold;">📞 Contact us</p>
                <p style="margin: 5px 0 0 0;">WhatsApp: +39 XXX XXX XXXX</p>
              </div>
            </div>
          </div>
          
          <div style="background: #f8f9fa; padding: 20px; text-align: center; border-top: 1px solid #eee;">
            <p style="color: #999; margin: 0; font-size: 14px;">
              © 2024 DepositoStudenti - Your summer storage partner
            </p>
          </div>
        </div>
      `
    }
  };

  return templates[isItalian ? 'it' : 'en'];
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const body = await req.json();
    const booking: BookingData = body.record;

    console.log('Processing booking confirmation for:', booking.id);

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      throw new Error('RESEND_API_KEY is not configured');
    }

    // Get customer email template
    const customerTemplate = getEmailTemplate(booking, false);
    
    // Get admin email template
    const adminTemplate = getEmailTemplate(booking, true);

    // Send customer confirmation email
    const customerEmailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'DepositoStudenti <noreply@depositostudenti.com>',
        to: [booking.customer_email],
        subject: customerTemplate.subject,
        html: customerTemplate.html,
      }),
    });

    // Send admin notification email
    const adminEmailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'DepositoStudenti <noreply@depositostudenti.com>',
        to: ['admin@depositostudenti.com'], // Replace with your admin email
        subject: adminTemplate.subject,
        html: adminTemplate.html,
      }),
    });

    const customerResult = await customerEmailResponse.json();
    const adminResult = await adminEmailResponse.json();

    console.log('Customer email result:', customerResult);
    console.log('Admin email result:', adminResult);

    return new Response(
      JSON.stringify({ 
        success: true, 
        customerEmail: customerResult,
        adminEmail: adminResult 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error: any) {
    console.error('Error sending booking confirmation:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});
