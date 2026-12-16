import request from 'supertest';
import app from '../../src/app.js';

describe('Manager & Lead Routes Authentication Guard', () => {
  test('GET /api/v1/manager/leads rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/manager/leads');
    expect(res.status).toBe(401);
  });

  test('POST /api/v1/manager/leads/123/approve rejects unauthenticated requests with 401', async () => {
    const res = await request(app).post('/api/v1/manager/leads/123/approve').send({});
    expect(res.status).toBe(401);
  });

  test('POST /api/v1/leads rejects unauthenticated requests with 401', async () => {
    const res = await request(app).post('/api/v1/leads').send({});
    expect(res.status).toBe(401);
  });
});
