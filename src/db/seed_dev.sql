TRUNCATE TABLE bookings RESTART IDENTITY CASCADE;
TRUNCATE TABLE events RESTART IDENTITY CASCADE;
TRUNCATE TABLE venues RESTART IDENTITY CASCADE;
TRUNCATE TABLE categories RESTART IDENTITY CASCADE;
TRUNCATE TABLE users RESTART IDENTITY CASCADE;

INSERT INTO categories (name) VALUES
  ('Concert'),
  ('Sports'),
  ('Theatre'),
  ('Comedy');

INSERT INTO venues (name, address, city, capacity) VALUES
  ('Harpa - Silfurberg', 'Austurbakki 2', 'Reykjavík', 800),
  ('Laugardalshöll', 'Engjavegur 8', 'Reykjavík', 5000),
  ('Borgarleikhúsið', 'Listabraut 3', 'Reykjavík', 600);

INSERT INTO events (
  name,
  description,
  starts_at,
  venue_id,
  category_id,
  capacity,
  tickets_available,
  price
) VALUES
  (
    'Of Monsters and Men Live',
    'Icelandic indie rock band performing their greatest hits.',
    NOW() + INTERVAL '7 days',
    1,
    1,
    500,
    200,
    7990.00
  ),
  (
    'Valur vs KR Football Match',
    'Úrvalsdeildin football match between Valur and KR.',
    NOW() + INTERVAL '14 days',
    2,
    2,
    3000,
    2500,
    3490.00
  ),
  (
    'Hamlet',
    'Classic Shakespeare theatre performance.',
    NOW() + INTERVAL '30 days',
    3,
    3,
    400,
    150,
    5990.00
  ),
  (
    'Rock Festival 2024 (Past Event)',
    'A big rock festival that already happened.',
    NOW() - INTERVAL '10 days',
    2,
    1,
    4000,
    0,
    9990.00
  );
