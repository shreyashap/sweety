import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import app from '../src/app';
import { userRepository } from '../src/repositories/userRepository';

const testEmails: string[] = [];

const newEmail = (): string => {
  const email = `sweety-test-${randomUUID()}@example.com`;
  testEmails.push(email);
  return email;
};

const register = (email: string, password = 'password123') =>
  request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email, password });

afterEach(async () => {
  for (const email of testEmails.splice(0)) {
    await userRepository.deleteByEmail(email);
  }
});

describe('auth', () => {
  it('registers a user with a hashed password', async () => {
    const email = newEmail();

    const response = await register(email);

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({ name: 'Test User', email });
    expect(response.body.user).not.toHaveProperty('passwordHash');

    const credentials = await userRepository.findCredentialsByEmail(email);
    expect(credentials?.passwordHash).not.toBe('password123');
    expect(await bcrypt.compare('password123', credentials?.passwordHash ?? '')).toBe(true);
  });

  it('rejects a duplicate email', async () => {
    const email = newEmail();
    await register(email);

    const response = await register(email);

    expect(response.status).toBe(409);
    expect(response.body.error).toBe('An account with this email already exists.');
  });

  it('validates registration input', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: newEmail(), password: 'short' });

    expect(response.status).toBe(400);
    expect(response.body.error).toBe('Password must be at least 8 characters.');
  });

  it('logs in and returns the current user from the auth cookie', async () => {
    const email = newEmail();
    await register(email);

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'password123' });

    expect(login.status).toBe(200);
    expect(login.body.user.email).toBe(email);

    const cookie = login.headers['set-cookie'];
    expect(cookie).toBeDefined();

    const me = await request(app).get('/api/auth/me').set('Cookie', cookie ?? '');

    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(email);
  });

  it('rejects wrong passwords and unauthenticated requests', async () => {
    const email = newEmail();
    await register(email);

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'wrong-password' });

    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.error).toBe('Invalid email or password.');

    const me = await request(app).get('/api/auth/me');

    expect(me.status).toBe(401);
    expect(me.body.error).toBe('Please log in to continue.');
  });
});
