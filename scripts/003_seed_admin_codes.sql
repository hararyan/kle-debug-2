-- Generate 100 unique access codes for participants
INSERT INTO public.admin_codes (code) 
SELECT 'DEBUG' || LPAD((ROW_NUMBER() OVER())::TEXT, 3, '0')
FROM generate_series(1, 100);
