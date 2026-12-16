import request from 'supertest';
import app from '../../src/app.js';

describe('Admin Routes Authentication Guard', () => {
  test('GET /api/v1/admin/dashboard rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/admin/dashboard');
    expect(res.status).toBe(401);
  });

  test('POST /api/v1/admin/manager rejects unauthenticated requests with 401', async () => {
    const res = await request(app).post('/api/v1/admin/manager').send({});
    expect(res.status).toBe(401);
  });

  test('POST /api/v1/admin/categories rejects unauthenticated requests with 401', async () => {
    const res = await request(app).post('/api/v1/admin/categories').send({ name: 'Banking' });
    expect(res.status).toBe(401);
  });

  test('POST /api/v1/admin/rewards rejects unauthenticated requests with 401', async () => {
    const res = await request(app).post('/api/v1/admin/rewards').send({ level: 'CATEGORY', amount: 100 });
    expect(res.status).toBe(401);
  });
});
