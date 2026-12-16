import request from 'supertest';
import app from '../../src/app.js';

describe('Additional Modules Routes Authentication Guard', () => {
  test('GET /api/v1/notifications rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/notifications');
    expect(res.status).toBe(401);
  });

  test('POST /api/v1/support rejects unauthenticated requests with 401', async () => {
    const res = await request(app).post('/api/v1/support').send({ subject: 'Help', description: 'Issue' });
    expect(res.status).toBe(401);
  });

  test('GET /api/v1/admin/audit-logs rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/admin/audit-logs');
    expect(res.status).toBe(401);
  });

  test('GET /api/v1/admin/settings rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/admin/settings');
    expect(res.status).toBe(401);
  });

  test('GET /api/v1/admin/reports/leads-csv rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/admin/reports/leads-csv');
    expect(res.status).toBe(401);
  });
});
