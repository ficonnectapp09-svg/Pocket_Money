import request from 'supertest';
import app from '../../src/app.js';

describe('Health & Auth API Endpoints', () => {
  test('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.service).toBe('pocket-money-backend');
  });

  test('POST /api/v1/auth/register rejects invalid payload with 400', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      fullName: 'Test',
      mobile: '12345',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/v1/auth/login rejects empty payload with 400', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({});
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/v1/auth/logout requires authentication (401)', async () => {
    const res = await request(app).post('/api/v1/auth/logout').send({});
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
