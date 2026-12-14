-- OPTIONAL: run ONLY if traveler IDs 1-8 are still the sample/demo records
-- from the supplied database dump. Do not run if they represent real customers.
BEGIN;
UPDATE public.travelers
SET firstname = CASE travelerid
    WHEN 1 THEN 'Ali' WHEN 2 THEN 'Zahra' WHEN 3 THEN 'Sina' WHEN 4 THEN 'Negin'
    WHEN 5 THEN 'Reza' WHEN 6 THEN 'Amir' WHEN 7 THEN 'Parham' WHEN 8 THEN 'Nazanin'
    ELSE firstname END,
    lastname = CASE travelerid
    WHEN 1 THEN 'Mohammadi' WHEN 2 THEN 'Ahmadi' WHEN 3 THEN 'Mahdavi' WHEN 4 THEN 'Rahimi'
    WHEN 5 THEN 'Abbasi' WHEN 6 THEN 'Sharifi' WHEN 7 THEN 'Rahmani' WHEN 8 THEN 'Moradi'
    ELSE lastname END
WHERE travelerid BETWEEN 1 AND 8;
COMMIT;
