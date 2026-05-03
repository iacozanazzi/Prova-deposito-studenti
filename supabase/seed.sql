-- ============================================================
-- Deposito Studenti — Seed Data per Test
-- Esegui nel SQL Editor di Supabase (Project > SQL Editor)
-- ============================================================
-- PREREQUISITO: schema.sql già eseguito (cities presenti)
-- ============================================================

-- ============================================================
-- 1. PICKUP POINTS — 2 per città
-- ============================================================

INSERT INTO public.pickup_points (city_id, name, address, notes) VALUES

  -- Bologna
  ((SELECT id FROM public.cities WHERE slug = 'bologna'),
   'Residenza Irnerio',
   'Via Irnerio 42, 40126 Bologna',
   'Portineria aperta lun-ven 8:00-20:00. Suonare al campanello "Deposito Studenti".'),

  ((SELECT id FROM public.cities WHERE slug = 'bologna'),
   'Campus Navile',
   'Via del Navile 8, 40131 Bologna',
   'Ingresso secondario lato parcheggio. Citofono "Portineria".'),

  -- Padova
  ((SELECT id FROM public.cities WHERE slug = 'padova'),
   'Residenza Forcellini',
   'Via Forcellini 172, 35128 Padova',
   'Portineria aperta tutti i giorni 7:00-22:00.'),

  ((SELECT id FROM public.cities WHERE slug = 'padova'),
   'Campus Agripolis',
   'Viale dell''Università 16, 35020 Legnaro (PD)',
   'Edificio C, piano terra. Portineria centrale.'),

  -- Milano
  ((SELECT id FROM public.cities WHERE slug = 'milano'),
   'Residenza Campus Bovisa',
   'Via Durando 10, 20158 Milano',
   'Ingresso da Via Lambruschini. Portineria H24.'),

  ((SELECT id FROM public.cities WHERE slug = 'milano'),
   'Residenza Martinitt',
   'Via Pitteri 58, 20134 Milano',
   'Metro M2 Cimiano. Portineria aperta 7:00-21:00.'),

  -- Torino
  ((SELECT id FROM public.cities WHERE slug = 'torino'),
   'Residenza Olimpia',
   'Via Giuria 15, 10125 Torino',
   'Vicino Politecnico. Portineria aperta lun-sab 8:00-20:00.'),

  ((SELECT id FROM public.cities WHERE slug = 'torino'),
   'Campus Luigi Einaudi',
   'Lungo Dora Siena 100, 10153 Torino',
   'Edificio D3, piano terra. Chiedere al front desk.'),

  -- Firenze
  ((SELECT id FROM public.cities WHERE slug = 'firenze'),
   'Residenza Calamandrei',
   'Viale Morgagni 51, 50134 Firenze',
   'Portineria aperta lun-ven 8:00-20:00, sab 9:00-14:00.'),

  ((SELECT id FROM public.cities WHERE slug = 'firenze'),
   'Campus Novoli',
   'Via delle Pandette 9, 50127 Firenze',
   'Blocco A, portineria principale. Parcheggio disponibile.')

ON CONFLICT DO NOTHING;


-- ============================================================
-- 2. PICKUP DATES — 2-3 per punto, giugno-luglio 2026
-- ============================================================
-- Slot mattina: 09:00-13:00 | Slot pomeriggio: 14:00-18:00
-- max_capacity = 20 posti per slot
-- ============================================================

INSERT INTO public.pickup_dates (pickup_point_id, date, time_slot_start, time_slot_end, max_capacity)
SELECT
  pp.id,
  slot.date::date,
  slot.time_start::time,
  slot.time_end::time,
  20
FROM public.pickup_points pp
CROSS JOIN (
  VALUES
    ('2026-06-13', '09:00', '13:00'),
    ('2026-06-13', '14:00', '18:00'),
    ('2026-06-20', '09:00', '13:00'),
    ('2026-06-20', '14:00', '18:00'),
    ('2026-07-04', '09:00', '13:00'),
    ('2026-07-04', '14:00', '18:00'),
    ('2026-07-11', '09:00', '13:00'),
    ('2026-07-11', '14:00', '18:00')
) AS slot(date, time_start, time_end)
ON CONFLICT (pickup_point_id, date) DO NOTHING;


-- ============================================================
-- 3. DELIVERY DATES — 2 per città, settembre 2026
-- ============================================================

INSERT INTO public.delivery_dates (city_id, date, notes) VALUES

  ((SELECT id FROM public.cities WHERE slug = 'bologna'), '2026-09-07', 'Consegna a domicilio 9:00-18:00. Contatta il manager per confermare l''indirizzo.'),
  ((SELECT id FROM public.cities WHERE slug = 'bologna'), '2026-09-14', 'Consegna a domicilio 9:00-18:00.'),

  ((SELECT id FROM public.cities WHERE slug = 'padova'), '2026-09-07', 'Consegna a domicilio 9:00-18:00.'),
  ((SELECT id FROM public.cities WHERE slug = 'padova'), '2026-09-14', 'Consegna a domicilio 9:00-18:00.'),

  ((SELECT id FROM public.cities WHERE slug = 'milano'), '2026-09-07', 'Consegna a domicilio 9:00-18:00.'),
  ((SELECT id FROM public.cities WHERE slug = 'milano'), '2026-09-14', 'Consegna a domicilio 9:00-18:00.'),

  ((SELECT id FROM public.cities WHERE slug = 'torino'), '2026-09-07', 'Consegna a domicilio 9:00-18:00.'),
  ((SELECT id FROM public.cities WHERE slug = 'torino'), '2026-09-14', 'Consegna a domicilio 9:00-18:00.'),

  ((SELECT id FROM public.cities WHERE slug = 'firenze'), '2026-09-07', 'Consegna a domicilio 9:00-18:00.'),
  ((SELECT id FROM public.cities WHERE slug = 'firenze'), '2026-09-14', 'Consegna a domicilio 9:00-18:00.')

ON CONFLICT DO NOTHING;


-- ============================================================
-- 4. MANAGER SETUP
-- ============================================================
-- I. Registra 5 account tramite l'app (/registrati), uno per città:
--    manager-bologna@test.com
--    manager-padova@test.com
--    manager-milano@test.com
--    manager-torino@test.com
--    manager-firenze@test.com
--
-- II. Poi esegui i comandi seguenti per promuoverli a manager
--     e assegnare la città. Sostituisci le email se diverse.
-- ============================================================

/*
UPDATE public.profiles
SET
  role = 'manager',
  city_id = (SELECT id FROM public.cities WHERE slug = 'bologna')
WHERE id = (
  SELECT id FROM auth.users WHERE email = 'manager-bologna@test.com'
);

UPDATE public.profiles
SET
  role = 'manager',
  city_id = (SELECT id FROM public.cities WHERE slug = 'padova')
WHERE id = (
  SELECT id FROM auth.users WHERE email = 'manager-padova@test.com'
);

UPDATE public.profiles
SET
  role = 'manager',
  city_id = (SELECT id FROM public.cities WHERE slug = 'milano')
WHERE id = (
  SELECT id FROM auth.users WHERE email = 'manager-milano@test.com'
);

UPDATE public.profiles
SET
  role = 'manager',
  city_id = (SELECT id FROM public.cities WHERE slug = 'torino')
WHERE id = (
  SELECT id FROM auth.users WHERE email = 'manager-torino@test.com'
);

UPDATE public.profiles
SET
  role = 'manager',
  city_id = (SELECT id FROM public.cities WHERE slug = 'firenze')
WHERE id = (
  SELECT id FROM auth.users WHERE email = 'manager-firenze@test.com'
);
*/

-- ============================================================
-- 5. AGGIORNAMENTO TRIGGER handle_new_user()
-- ============================================================
-- Aggiorna il trigger per estrarre anche il telefono dal metadata.
-- Questo elimina la dipendenza dal double sign-in nel client.
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, phone, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'full_name', ''),
    new.raw_user_meta_data->>'phone',
    'student'
  );
  RETURN new;
END;
$$;
