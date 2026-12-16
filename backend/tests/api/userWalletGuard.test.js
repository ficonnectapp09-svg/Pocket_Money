import request from 'supertest';
import app from '../../src/app.js';

describe('User & Wallet Routes Authentication Guard', () => {
  test('GET /api/v1/users/dashboard rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/users/dashboard');
    expect(res.status).toBe(401);
  });

  test('PUT /api/v1/users/bank-details rejects unauthenticated requests with 401', async () => {
    const res = await request(app).put('/api/v1/users/bank-details').send({});
    expect(res.status).toBe(401);
  });

  test('GET /api/v1/wallet rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/wallet');
    expect(res.status).toBe(401);
  });

  test('GET /api/v1/wallet/transactions rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/wallet/transactions');
    expect(res.status).toBe(401);
  });
});
