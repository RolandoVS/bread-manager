-- Initial data: the branch and the 7 providers.
-- The branch name is shown in the (Spanish) app, so it stays in Spanish.
insert into public.branches (name) values ('Sucursal principal');

insert into public.providers (name, order_mode, lead_time_hours, delivery_days, payment_terms, notes) values
  ('Nuup',          'scheduled', 48, '{0,1,2,3,4,5,6}', 'weekly',      'Daily delivery; order 48 h ahead'),
  ('P23',           'scheduled', 24, '{0,1,2,3,4,5,6}', 'weekly',      'Daily delivery; order 24 h ahead'),
  ('Share the Joy', 'anytime',   72, '{}',              'on_delivery', 'Delivers in 2 to 3 days; plan with 3'),
  ('Tía',           'anytime',   24, '{}',              'on_delivery', null),
  ('Ana Torre',     'anytime',   48, '{}',              'on_delivery', null),
  ('Mariana',       'anytime',   24, '{}',              'on_delivery', null),
  ('Ana Paty',      'anytime',   24, '{}',              'on_delivery', null);
