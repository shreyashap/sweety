BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO users (id, name, email, password_hash)
VALUES (
  gen_random_uuid(),
  'Demo User',
  'demo@sweety.test',
  '$2b$10$9eoAOMGSxzJAcZCa93wwnOiQuePGtp6ZURgt5ESnbqeWxGthNClve'
)
ON CONFLICT (email) DO UPDATE
SET name = EXCLUDED.name,
    password_hash = EXCLUDED.password_hash;

DELETE FROM readings
WHERE user_id = (SELECT id FROM users WHERE email = 'demo@sweety.test');

INSERT INTO readings (user_id, reading_date, slot, value)
SELECT
  u.id,
  days.day::date,
  slots.slot,
  CASE slots.slot
    WHEN 'morning_fasting' THEN 82 + ((EXTRACT(DOY FROM days.day)::int + 3) % 19)
    WHEN 'after_breakfast' THEN 108 + ((EXTRACT(DOY FROM days.day)::int * 3) % 31)
    WHEN 'after_lunch' THEN 102 + ((EXTRACT(DOY FROM days.day)::int * 5) % 27)
    ELSE 110 + ((EXTRACT(DOY FROM days.day)::int * 7) % 33)
  END
FROM users u
CROSS JOIN generate_series(DATE '2026-09-01', DATE '2026-11-30', INTERVAL '1 day') AS days(day)
CROSS JOIN (
  VALUES
    ('morning_fasting'),
    ('after_breakfast'),
    ('after_lunch'),
    ('after_dinner')
) AS slots(slot)
WHERE u.email = 'demo@sweety.test';

SELECT
  u.email,
  COUNT(r.id) AS readings,
  MIN(r.reading_date) AS first_date,
  MAX(r.reading_date) AS last_date
FROM users u
LEFT JOIN readings r ON r.user_id = u.id
WHERE u.email = 'demo@sweety.test'
GROUP BY u.email;

COMMIT;
