import { Pool, types } from 'pg';
import { env } from './env';

types.setTypeParser(1082, (value) => value);

export const db = new Pool({
  connectionString: env.DATABASE_URL,
  max: env.NODE_ENV === 'test' ? 5 : 10
});
