-- Travello: migration for the existing PostgreSQL schema.
-- Run this against the EXISTING tour-reservation database after taking a backup.
-- This script is intentionally non-destructive: it does not drop tables or delete reservations.

BEGIN;

-- Extra fields used by the React tour detail pages.
ALTER TABLE public.tours
    ADD COLUMN IF NOT EXISTS image_url text,
    ADD COLUMN IF NOT EXISTS description text,
    ADD COLUMN IF NOT EXISTS highlights text[];

-- Normalize the sample tour catalogue to English.
UPDATE public.tours
SET tourname = CASE tourid
    WHEN 1 THEN 'Tehran City Highlights'
    WHEN 2 THEN 'Yazd Desert Escape'
    WHEN 3 THEN 'Northern Forest Retreat'
    WHEN 4 THEN 'Tehran Cultural Tour'
    WHEN 5 THEN 'Mount Damavand Trek'
    WHEN 6 THEN 'Yazd Desert Discovery'
    WHEN 7 THEN 'Lut Desert Expedition'
    WHEN 8 THEN 'Tabriz City Explorer'
    WHEN 10 THEN 'Hyrcanian Forest Journey'
    ELSE tourname
END,
destination = CASE tourid
    WHEN 1 THEN 'Tehran'
    WHEN 2 THEN 'Yazd'
    WHEN 3 THEN 'Rasht'
    WHEN 4 THEN 'Tehran'
    WHEN 5 THEN 'Mount Damavand'
    WHEN 6 THEN 'Yazd'
    WHEN 7 THEN 'Kerman'
    WHEN 8 THEN 'Tabriz'
    WHEN 10 THEN 'Rasht'
    ELSE destination
END;

UPDATE public.tours
SET description = CASE tourid
    WHEN 1 THEN 'Discover the capital through its landmarks, lively streets, museums, and local food.'
    WHEN 2 THEN 'Explore the historic desert city of Yazd, its traditional architecture, and nearby desert landscapes.'
    WHEN 3 THEN 'Enjoy a relaxing escape through the lush forests and green landscapes of northern Iran.'
    WHEN 4 THEN 'A cultural journey through Tehran, including historic sites, museums, and city highlights.'
    WHEN 5 THEN 'A guided mountain experience around Mount Damavand with scenic trails and highland views.'
    WHEN 6 THEN 'Experience the desert scenery, historic neighborhoods, and distinctive architecture of Yazd.'
    WHEN 7 THEN 'Explore the dramatic landscapes and unique geological scenery of the Lut Desert region.'
    WHEN 8 THEN 'Discover Tabriz through its historic bazaar, cultural landmarks, and local cuisine.'
    WHEN 10 THEN 'Explore the rich biodiversity and green scenery of the Hyrcanian forest region.'
    ELSE description
END,
highlights = CASE tourid
    WHEN 1 THEN ARRAY['City landmarks', 'Museums', 'Local cuisine']
    WHEN 2 THEN ARRAY['Historic Yazd', 'Desert scenery', 'Traditional architecture']
    WHEN 3 THEN ARRAY['Forest walks', 'Nature views', 'Local food']
    WHEN 4 THEN ARRAY['Historic sites', 'Museums', 'Cultural districts']
    WHEN 5 THEN ARRAY['Mountain trails', 'Scenic viewpoints', 'Guided hiking']
    WHEN 6 THEN ARRAY['Desert landscapes', 'Old town', 'Local culture']
    WHEN 7 THEN ARRAY['Lut Desert', 'Unique landscapes', 'Guided exploration']
    WHEN 8 THEN ARRAY['Historic bazaar', 'Cultural landmarks', 'Local cuisine']
    WHEN 10 THEN ARRAY['Hyrcanian forests', 'Nature walks', 'Biodiversity']
    ELSE highlights
END
WHERE tourid IN (1,2,3,4,5,6,7,8,10);

-- Translate accommodation labels shown in the English interface.
UPDATE public.accommodations
SET hotelname = CASE accommodationid
    WHEN 1 THEN 'Pars Hotel'
    WHEN 2 THEN 'Safaiyeh Hotel'
    WHEN 3 THEN 'Kadoos Hotel'
    WHEN 4 THEN 'Espinas Hotel'
    WHEN 5 THEN 'Avin Hotel'
    WHEN 6 THEN 'Azadi Hotel'
    WHEN 7 THEN 'Tourism Hotel'
    WHEN 8 THEN 'Shahryar Hotel'
    ELSE hotelname
END,
location = CASE location
    WHEN 'تهران' THEN 'Tehran'
    WHEN 'یزد' THEN 'Yazd'
    WHEN 'رشت' THEN 'Rasht'
    WHEN 'دماوند' THEN 'Mount Damavand'
    WHEN 'کرمان' THEN 'Kerman'
    WHEN 'تبریز' THEN 'Tabriz'
    ELSE location
END;

-- Traveler names are personal data and are intentionally not modified.

UPDATE public.payments
SET paymentmethod = CASE
    WHEN paymentmethod IN ('کارت بانکی', 'Card') THEN 'Bank Card'
    WHEN paymentmethod IN ('پرداخت نقدی', 'Cash') THEN 'Cash'
    ELSE paymentmethod
END;

-- Useful lookup index for case-insensitive login.
CREATE INDEX IF NOT EXISTS travelers_email_lower_idx
    ON public.travelers (LOWER(email));

-- Demo-only account. Password: TravelDemo2027!
-- Change this password after first sign-in. Existing legacy travelers can instead
-- activate their own account from the Register page using their stored email + passport number.
INSERT INTO public.travelers
    (firstname, lastname, email, phonenumber, passportnumber, password_hash)
VALUES
    ('Alex', 'Morgan', 'demo@travello.com', NULL, 'DEMO-TRAVEL-2027',
     '$argon2id$v=19$m=65536,t=3,p=4$6jxKEAZJkPBA2BYbW7XGkQ$U3klrvVgBf0Y9SqjfaQYK8gpt40WLnJZwFqVrrLSYDk')
ON CONFLICT (email) DO NOTHING;

COMMIT;

-- Verify the migration:
-- SELECT tourid, tourname, destination, startdate, enddate, price, maxparticipants, image_url, description FROM public.tours ORDER BY tourid;
-- SELECT travelerid, firstname, lastname, email, (password_hash IS NOT NULL) AS has_password FROM public.travelers ORDER BY travelerid;
