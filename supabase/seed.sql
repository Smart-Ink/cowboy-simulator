-- Run after setting the target owner:
--   alter database postgres set app.seed_owner_id = 'YOUR-AUTH-USER-UUID';
-- This script intentionally creates simulation-mode records only.
do $$
declare
  seed_owner uuid := nullif(current_setting('app.seed_owner_id', true), '')::uuid;
  seed_ranch uuid := gen_random_uuid();
begin
  if seed_owner is null then
    raise notice 'Skipping Cowboy Simulator seed: app.seed_owner_id is not set.';
    return;
  end if;

  insert into public.ranches (
    id, owner_id, data_mode, name, currency, cash, settings
  ) values (
    seed_ranch,
    seed_owner,
    'simulation',
    'Rancho La Frontera',
    'MXN',
    250000,
    '{"seed":2608173,"scenario":"first-30-days"}'::jsonb
  );

  insert into public.resources (
    id, ranch_id, data_mode, type, name, stock, capacity, unit,
    purchase_price, reorder_point, estimated_daily_consumption
  ) values
    ('seed-corn', seed_ranch, 'simulation', 'corn', 'Maíz', 3000, 5000, 'kg', 7.40, 650, 37),
    ('seed-alfalfa', seed_ranch, 'simulation', 'alfalfa', 'Alfalfa', 2000, 4000, 'kg', 8.80, 500, 42),
    ('seed-straw', seed_ranch, 'simulation', 'straw', 'Paja', 1500, 3000, 'kg', 4.20, 400, 26),
    ('seed-water', seed_ranch, 'simulation', 'water', 'Agua', 40000, 60000, 'L', 0.05, 9000, 510),
    ('seed-vaccines', seed_ranch, 'simulation', 'vaccines', 'Vacunas', 30, 80, 'dosis', 115, 12, 0.3),
    ('seed-medicine', seed_ranch, 'simulation', 'medicine', 'Medicamento', 20, 60, 'dosis', 165, 10, 0.2),
    ('seed-diesel', seed_ranch, 'simulation', 'diesel', 'Diésel', 300, 600, 'L', 25.80, 90, 12),
    ('seed-gasoline', seed_ranch, 'simulation', 'gasoline', 'Gasolina', 250, 500, 'L', 24.90, 75, 9),
    ('seed-electricity', seed_ranch, 'simulation', 'electricity', 'Electricidad', 1000, 2000, 'kWh', 3.20, 250, 32);

  raise notice 'Created simulation ranch % for owner %; load the full demo snapshot from the app.', seed_ranch, seed_owner;
end $$;

