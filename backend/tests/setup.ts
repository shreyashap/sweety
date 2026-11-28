import dotenv from 'dotenv';

dotenv.config();

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL ??= 'postgres://postgres:postgres@localhost:5432/sweety';
process.env.JWT_SECRET ??= 'test-secret-with-at-least-32-characters';
