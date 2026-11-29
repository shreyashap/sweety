import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import app from '../src/app';
import { userRepository } from '../src/repositories/userRepository';
import type { Slot } from '../src/types';
import { getReportRange } from '../src/utils/reportRanges';

const pad = (value: number): string => String(value).padStart(2, '0');

const formatDate = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const selectedDate = formatDate(new Date());
const [selectedYear, selectedMonth] = selectedDate.split('-').map(Number);
const firstOfMonth = `${selectedYear}-${pad(selectedMonth)}-01`;
const currentMonth = getReportRange('monthly', selectedDate);
const outsideMonthDate = formatDate(new Date(selectedYear, selectedMonth - 2, 5));

const testEmails: string[] = [];

const createUser = async (): Promise<{ email: string; cookie: string }> => {
  const email = `sweety-reports-${randomUUID()}@example.com`;
  testEmails.push(email);

  await request(app)
    .post('/api/auth/register')
    .send({ name: 'Report User', email, password: 'password123' });

  const login = await request(app)
    .post('/api/auth/login')
    .send({ email, password: 'password123' });

  const cookie = login.headers['set-cookie'];
  if (!cookie) {
    throw new Error('Login did not set an auth cookie.');
  }

  return { email, cookie };
};

const createReading = (
  cookie: string,
  date: string,
  slot: Slot,
  value: number
) =>
  request(app)
    .post('/api/readings')
    .set('Cookie', cookie)
    .send({ date, slot, value });

const getReport = (cookie: string, path: string) =>
  request(app)
    .get(`/api/reports/${path}`)
    .query({ date: selectedDate })
    .set('Cookie', cookie);

afterEach(async () => {
  for (const email of testEmails.splice(0)) {
    await userRepository.deleteByEmail(email);
  }
});

describe('reports', () => {
  it('returns a daily summary with its readings', async () => {
    const { cookie } = await createUser();
    await createReading(cookie, selectedDate, 'morning_fasting', 90);
    await createReading(cookie, selectedDate, 'after_lunch', 120);
    await createReading(cookie, selectedDate, 'after_dinner', 100);

    const response = await getReport(cookie, 'daily');

    expect(response.status).toBe(200);
    expect(response.body.report.range).toEqual({
      from: selectedDate,
      to: selectedDate
    });
    expect(response.body.report.summary).toEqual({
      highest: 120,
      lowest: 90,
      average: 103.3,
      count: 3
    });
    expect(response.body.report.readings).toHaveLength(3);
    expect(response.body.report.readings[0]).toMatchObject({
      slot: 'morning_fasting',
      value: 90
    });
  });

  it('returns a friendly empty state when there are no readings', async () => {
    const { cookie } = await createUser();

    const response = await getReport(cookie, 'daily');

    expect(response.status).toBe(200);
    expect(response.body.report.summary).toEqual({
      highest: null,
      lowest: null,
      average: null,
      count: 0
    });
    expect(response.body.report.readings).toEqual([]);
    expect(response.body.report.message).toBe('No readings found for this period.');
  });

  it('includes only the current month for month-to-date', async () => {
    const { cookie } = await createUser();
    await createReading(cookie, firstOfMonth, 'morning_fasting', 80);
    await createReading(cookie, selectedDate, 'after_lunch', 120);
    await createReading(cookie, outsideMonthDate, 'morning_fasting', 200);

    const response = await getReport(cookie, 'month-to-date');

    expect(response.body.report.range).toEqual({
      from: firstOfMonth,
      to: selectedDate
    });
    expect(response.body.report.summary).toEqual({
      highest: 120,
      lowest: 80,
      average: 100,
      count: 2
    });
    expect(response.body.report.readings).toHaveLength(2);
    expect(response.body.report.readings[0]).toMatchObject({
      date: firstOfMonth,
      value: 80
    });
  });

  it('uses only the whole selected month for the monthly report', async () => {
    const { cookie } = await createUser();
    await createReading(cookie, firstOfMonth, 'morning_fasting', 110);
    await createReading(cookie, selectedDate, 'after_lunch', 130);
    await createReading(cookie, outsideMonthDate, 'morning_fasting', 90);

    const response = await getReport(cookie, 'monthly');

    expect(response.body.report.range).toEqual(currentMonth);
    expect(response.body.report.summary).toEqual({
      highest: 130,
      lowest: 110,
      average: 120,
      count: 2
    });
    expect(response.body.report.readings).toHaveLength(2);
    expect(response.body.report.readings.map((reading: { value: number }) => reading.value)).toEqual([
      110,
      130
    ]);
  });

  it('keeps report data scoped to the logged-in user', async () => {
    const owner = await createUser();
    const other = await createUser();
    await createReading(owner.cookie, selectedDate, 'morning_fasting', 100);

    const response = await getReport(other.cookie, 'daily');

    expect(response.body.report.summary.count).toBe(0);
    expect(response.body.report.message).toBe('No readings found for this period.');
  });
});
