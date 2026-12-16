import request from 'supertest';
import app from '../../src/app.js';

describe('Withdrawal & Finance Routes Authentication Guard', () => {
  test('POST /api/v1/wallet/withdrawals rejects unauthenticated requests with 401', async () => {
    const res = await request(app).post('/api/v1/wallet/withdrawals').send({ amount: 500, payoutMethod: 'UPI' });
    expect(res.status).toBe(401);
  });

  test('GET /api/v1/admin/withdrawals rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/admin/withdrawals');
    expect(res.status).toBe(401);
  });

  test('POST /api/v1/admin/wallet/adjust rejects unauthenticated requests with 401', async () => {
    const res = await request(app).post('/api/v1/admin/wallet/adjust').send({});
    expect(res.status).toBe(401);
  });

  test('GET /api/v1/admin/reports/financial rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/admin/reports/financial');
    expect(res.status).toBe(401);
  });
});
