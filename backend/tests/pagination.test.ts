import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import app from '../src/app';
import { userRepository } from '../src/repositories/userRepository';

const pad = (value: number): string => String(value).padStart(2, '0');

const formatDate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const dateFromToday = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDate(date);
};

const testEmails: string[] = [];

const createUser = async (): Promise<string> => {
  const email = `sweety-pagination-${randomUUID()}@example.com`;
  testEmails.push(email);

  await request(app)
    .post('/api/auth/register')
    .send({ name: 'Pagination User', email, password: 'password123' });

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email, password: 'password123' });

  const cookie = login.headers['set-cookie'];
  if (!cookie) {
    throw new Error('Login did not set an auth cookie.');
  }

  return cookie;
};

afterEach(async () => {
  for (const email of testEmails.splice(0)) {
    await userRepository.deleteByEmail(email);
  }
});

describe('reading history pagination', () => {
  it('paginates readings newest first', async () => {
    const cookie = await createUser();

    for (let index = 0; index < 12; index++) {
      const response = await request(app)
        .post('/api/readings')
        .set('Cookie', cookie)
        .send({
          date: dateFromToday(-index),
          slot: 'morning_fasting',
          value: 90 + index
        });
      expect(response.status).toBe(201);
    }

    const first = await request(app)
      .get('/api/readings/history')
      .query({ page: 1, limit: 5 })
      .set('Cookie', cookie);

    expect(first.status).toBe(200);
    expect(first.body.readings).toHaveLength(5);
    expect(first.body.readings[0].date).toBe(dateFromToday(0));
    expect(first.body.pagination).toEqual({
      page: 1,
      limit: 5,
      total: 12,
      totalPages: 3,
      hasNext: true,
      hasPrevious: false
    });

    const last = await request(app)
      .get('/api/readings/history')
      .query({ page: 3, limit: 5 })
      .set('Cookie', cookie);

    expect(last.status).toBe(200);
    expect(last.body.readings).toHaveLength(2);
    expect(last.body.pagination.hasNext).toBe(false);
    expect(last.body.pagination.hasPrevious).toBe(true);
  });

  it('rejects an excessive page size', async () => {
    const cookie = await createUser();

    const response = await request(app)
      .get('/api/readings/history')
      .query({ limit: 51 })
      .set('Cookie', cookie);

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('limit cannot exceed 50.');
  });
});
