-- Datos iniciales: la sucursal y los 7 proveedores.
insert into public.branches (name) values ('Sucursal principal');

insert into public.providers (name, order_mode, lead_time_hours, delivery_days, payment_terms, notes) values
  ('Nuup',          'programado', 48, '{0,1,2,3,4,5,6}', 'semanal',        'Entrega diaria; pedir 48 h antes'),
  ('P23',           'programado', 24, '{0,1,2,3,4,5,6}', 'semanal',        'Entrega diaria; pedir 24 h antes'),
  ('Share the Joy', 'cuando_sea', 72, '{}',              'contra_entrega', 'Entrega en 2 a 3 días; se planea con 3'),
  ('Tía',           'cuando_sea', 24, '{}',              'contra_entrega', null),
  ('Ana Torre',     'cuando_sea', 48, '{}',              'contra_entrega', null),
  ('Mariana',       'cuando_sea', 24, '{}',              'contra_entrega', null),
  ('Ana Paty',      'cuando_sea', 24, '{}',              'contra_entrega', null);
