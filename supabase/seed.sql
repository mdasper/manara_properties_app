-- Seed real MANARA properties & tenants into Supabase
insert into public.properties (id, name, category, address, area, area_sqft, total_units, occupied_units, vacant_units, monthly_revenue, deposit_total, is_available)
values
  ('prop-homes', 'MANARA HOMES', 'mixed', '14, 2nd Main Road, Anna Nagar', 'Anna Nagar, Chennai', 6800, 13, 2, 11, 60400, 120800, true),
  ('prop-center', 'MANARA CENTER', 'commercial', '218, Anna Salai, Mount Road', 'Mount Road, Chennai', 9500, 23, 4, 19, 86000, 172000, true),
  ('prop-grandeur', 'GRANDEUR GOLD', 'apartment', '8, Harrington Road, Chetpet', 'Chetpet, Chennai', 6600, 4, 4, 0, 100000, 200000, false)
on conflict (id) do nothing;

insert into public.tenants (id, name, phone, email, property_id, property_name, unit_number, rent, deposit)
values
  ('ten-sbi', 'STATE BANK OF INDIA', '044-26154000', 'sbi.branch@sbi.co.in', 'prop-homes', 'MANARA HOMES', 'G01', 37400, 74800),
  ('ten-clinic', 'POLY CLINIC', '9840123456', 'admin@polyclinic.in', 'prop-homes', 'MANARA HOMES', 'G02', 23000, 46000),
  ('ten-pandian', 'PANDIAN XEROX', '9841234001', 'pandian.xerox@gmail.com', 'prop-center', 'MANARA CENTER', 'G01', 4000, 8000),
  ('ten-jayadev', 'JAYADEV HARDWARE', '9841234002', 'jayadev.hardware@gmail.com', 'prop-center', 'MANARA CENTER', 'G02', 30000, 60000),
  ('ten-jayam', 'JAYAM SUPERMARKET', '9841234003', 'jayam.supermarket@gmail.com', 'prop-center', 'MANARA CENTER', 'G03', 45000, 90000),
  ('ten-poppaiah', 'POPPAIAH', '9841234004', 'poppaiah.store@gmail.com', 'prop-center', 'MANARA CENTER', 'FS02', 7000, 14000),
  ('ten-vivek', 'VIVEK RAJ', '9884011221', 'vivek.raj@gmail.com', 'prop-grandeur', 'GRANDEUR GOLD', 'G01', 25000, 50000),
  ('ten-devis', 'DEVIS', '9884011222', 'devis.m@gmail.com', 'prop-grandeur', 'GRANDEUR GOLD', 'G02', 25000, 50000),
  ('ten-noble', 'NOBLE', '9884011223', 'noble.antony@gmail.com', 'prop-grandeur', 'GRANDEUR GOLD', '101', 25000, 50000),
  ('ten-amit', 'AMIT', '9884011224', 'amit.sharma@gmail.com', 'prop-grandeur', 'GRANDEUR GOLD', '102', 25000, 50000)
on conflict (id) do nothing;
