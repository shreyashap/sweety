import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../src/app';

describe('API foundation', () => {
  it('reports that the API is available', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('returns a JSON error for unknown routes', async () => {
    const response = await request(app).get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('error');
  });
});
