import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import app from '../src/app';
import { userRepository } from '../src/repositories/userRepository';
import { SLOTS } from '../src/types';
import type { Slot } from '../src/types';

const pad = (value: number): string => String(value).padStart(2, '0');

const formatDate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const dateFromToday = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return formatDate(date);
};

const today = dateFromToday(0);
const testEmails: string[] = [];

const createUser = async (): Promise<{ email: string; cookie: string }> => {
  const email = `sweety-readings-${randomUUID()}@example.com`;
  testEmails.push(email);

  await request(app)
    .post('/api/auth/register')
    .send({ name: 'Reading User', email, password: 'password123' });

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email, password: 'password123' });

  const cookie = login.headers['set-cookie'];
  if (!cookie) {
    throw new Error('Login did not set an auth cookie.');
  }

  return { email, cookie };
};

const readingBody = (overrides: Partial<{ date: string; slot: Slot; value: number }> = {}) => ({
  date: today,
  slot: 'morning_fasting' as Slot,
  value: 100,
  ...overrides
});

const createReading = (cookie: string, overrides: Partial<{ date: string; slot: Slot; value: number }> = {}) =>
  request(app).post('/api/readings').set('Cookie', cookie).send(readingBody(overrides));

afterEach(async () => {
  for (const email of testEmails.splice(0)) {
    await userRepository.deleteByEmail(email);
  }
});

describe('readings', () => {
  it('creates and lists readings in slot order', async () => {
    const { cookie } = await createUser();

    await createReading(cookie, { slot: 'after_lunch', value: 140 });
    await createReading(cookie, { slot: 'morning_fasting', value: 95 });

    const response = await request(app)
      .get('/api/readings')
      .query({ date: today })
      .set('Cookie', cookie);

    expect(response.status).toBe(200);
    expect(response.body.readings).toHaveLength(2);
    expect(response.body.readings.map((reading: { slot: Slot }) => reading.slot)).toEqual([
      'morning_fasting',
      'after_lunch'
    ]);
  });

  it('requires a glucose value', async () => {
    const { cookie } = await createUser();

    const response = await request(app)
      .post('/api/readings')
      .set('Cookie', cookie)
      .send({ date: today, slot: 'morning_fasting' });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Please enter a glucose value.');
  });

  it('accepts only whole values from 40 to 600', async () => {
    const { cookie } = await createUser();

    for (const value of [39, 601, 100.5]) {
      const response = await createReading(cookie, { value });
      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Value must be between 40 and 600 mg/dl.');
    }
  });

  it('rejects future dates', async () => {
    const { cookie } = await createUser();

    const response = await createReading(cookie, { date: dateFromToday(1) });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Date cannot be in the future.');
  });

  it('rejects two readings in the same slot on one date', async () => {
    const { cookie } = await createUser();
    await createReading(cookie, { slot: 'after_lunch' });

    const response = await createReading(cookie, { slot: 'after_lunch', value: 150 });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('You already have an After lunch reading for this date.');
  });

  it('allows at most four readings per date', async () => {
    const { cookie } = await createUser();

    for (const slot of SLOTS) {
      const response = await createReading(cookie, { slot });
      expect(response.status).toBe(201);
    }

    const response = await createReading(cookie, { slot: 'after_lunch' });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('You can add only 4 readings per day.');
  });

  it('updates a reading and checks duplicate slots', async () => {
    const { cookie } = await createUser();
    const created = await createReading(cookie, { slot: 'after_dinner' });
    const id = created.body.reading.id as string;

    const duplicate = await createReading(cookie, { slot: 'after_lunch' });
    expect(duplicate.status).toBe(201);

    const conflict = await request(app)
      .put(`/api/readings/${id}`)
      .set('Cookie', cookie)
      .send(readingBody({ slot: 'after_lunch', value: 120 }));

    expect(conflict.status).toBe(400);
    expect(conflict.body.error).toBe('You already have an After lunch reading for this date.');

    const updated = await request(app)
      .put(`/api/readings/${id}`)
      .set('Cookie', cookie)
      .send(readingBody({ slot: 'morning_fasting', value: 110 }));

    expect(updated.status).toBe(200);
    expect(updated.body.reading).toMatchObject({ slot: 'morning_fasting', value: 110 });
  });

  it('deletes readings and keeps users scoped to their own data', async () => {
    const owner = await createUser();
    const other = await createUser();
    const created = await createReading(owner.cookie);
    const id = created.body.reading.id as string;

    const otherList = await request(app)
      .get('/api/readings')
      .query({ date: today })
      .set('Cookie', other.cookie);

    expect(otherList.body.readings).toEqual([]);

    const otherDelete = await request(app)
      .delete(`/api/readings/${id}`)
      .set('Cookie', other.cookie);

    expect(otherDelete.status).toBe(404);

    const deleted = await request(app)
      .delete(`/api/readings/${id}`)
      .set('Cookie', owner.cookie);

    expect(deleted.status).toBe(204);

    const ownerList = await request(app)
      .get('/api/readings')
      .query({ date: today })
      .set('Cookie', owner.cookie);

    expect(ownerList.body.readings).toEqual([]);
  });
});
