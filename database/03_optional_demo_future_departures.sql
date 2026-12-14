-- OPTIONAL DEMO DATA ONLY.
-- The supplied dump contains departures dated in 2025 and 2026, which are in the past.
-- Run ONLY if these are sample tours and you want them to appear as upcoming trips.
-- Replace the dates below with your real schedule before publishing the site.
BEGIN;
UPDATE public.tours SET startdate = DATE '2027-03-10', enddate = DATE '2027-03-18' WHERE tourid = 1;
UPDATE public.tours SET startdate = DATE '2027-04-11', enddate = DATE '2027-04-17' WHERE tourid = 2;
UPDATE public.tours SET startdate = DATE '2027-05-21', enddate = DATE '2027-05-26' WHERE tourid = 3;
UPDATE public.tours SET startdate = DATE '2027-06-01', enddate = DATE '2027-06-06' WHERE tourid = 4;
UPDATE public.tours SET startdate = DATE '2027-07-11', enddate = DATE '2027-07-18' WHERE tourid = 5;
UPDATE public.tours SET startdate = DATE '2027-08-21', enddate = DATE '2027-08-31' WHERE tourid = 6;
UPDATE public.tours SET startdate = DATE '2027-09-10', enddate = DATE '2027-09-15' WHERE tourid = 7;
UPDATE public.tours SET startdate = DATE '2027-10-10', enddate = DATE '2027-10-14' WHERE tourid = 8;
UPDATE public.tours SET startdate = DATE '2027-11-12', enddate = DATE '2027-11-17' WHERE tourid = 10;
COMMIT;
