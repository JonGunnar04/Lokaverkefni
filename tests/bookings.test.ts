import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import db from '../src/config/db';

async function loginToken(email: string) {
  await request(app).post('/api/auth/register').send({
    name: 'Booker',
    email,
    password: 'password123',
  });

  const login = await request(app).post('/api/auth/login').send({
    email,
    password: 'password123',
  });

  return login.body.token as string;
}

describe('Bookings', () => {
  it('should require auth for /api/bookings/me (401)', async () => {
    const res = await request(app).get('/api/bookings/me');
    expect(res.status).toBe(401);
  });

  it('should create a booking and reduce ticket availability (UC6)', async () => {
    const token = await loginToken('booker1@example.com');

    const before = await db.one<{ tickets_available: number }>(
      'SELECT tickets_available FROM events WHERE id = $1',
      [1],
    );

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ event_id: 1, quantity: 2 });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('booking_id');

    const after = await db.one<{ tickets_available: number }>(
      'SELECT tickets_available FROM events WHERE id = $1',
      [1],
    );

    expect(after.tickets_available).toBe(before.tickets_available - 2);
  });

  it('should reject overbooking', async () => {
    const token = await loginToken('booker2@example.com');

    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ event_id: 1, quantity: 999999 });

    expect(res.status).toBe(400);
  });

  it("should forbid cancelling someone else's booking (403)", async () => {
    const token1 = await loginToken('booker3@example.com');

    const create = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token1}`)
      .send({ event_id: 2, quantity: 1 });

    expect(create.status).toBe(201);
    const bookingId = create.body.booking_id as number;

    const token2 = await loginToken('booker4@example.com');

    const cancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token2}`);

    expect(cancel.status).toBe(403);
  });

  it('should block cancellation within 24 hours', async () => {
    const token = await loginToken('booker5@example.com');

    const event = await db.one<{ id: number }>(
      `
      INSERT INTO events (name, description, starts_at, venue_id, category_id, capacity, tickets_available, price)
      VALUES ('Soon Event', 'Starts soon', NOW() + INTERVAL '1 hour', 1, 1, 10, 10, 1000.00)
      RETURNING id;
      `,
    );

    const create = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ event_id: event.id, quantity: 1 });

    expect(create.status).toBe(201);
    const bookingId = create.body.booking_id as number;

    const cancel = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(cancel.status).toBe(400);
  });
});
