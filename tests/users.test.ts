import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import db from '../src/config/db';

async function registerAndLogin(email: string, password = 'password123') {
  await request(app).post('/api/auth/register').send({
    name: 'Profile User',
    email,
    password,
  });

  const login = await request(app).post('/api/auth/login').send({
    email,
    password,
  });

  return login.body.token as string;
}

describe('Users', () => {
  it('should return my profile', async () => {
    const token = await registerAndLogin('me@example.com');

    const res = await request(app)
      .get('/api/users/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.email).toBe('me@example.com');
  });

  it('should update profile fields', async () => {
    const token = await registerAndLogin('update@example.com');

    const res = await request(app)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Updated Name' });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Updated Name');
  });

  it('should prevent setting the same password', async () => {
    const token = await registerAndLogin('pass@example.com');

    const res = await request(app)
      .put('/api/users/me/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ oldPassword: 'password123', newPassword: 'password123' });

    expect(res.status).toBe(400);
  });

  it('should delete account and cancel future bookings', async () => {
    const email = 'delete@example.com';
    const token = await registerAndLogin(email);

    const before = await db.one<{ tickets_available: number }>(
      'SELECT tickets_available FROM events WHERE id = $1',
      [3],
    );

    const bookingRes = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${token}`)
      .send({ event_id: 3, quantity: 2 });

    expect(bookingRes.status).toBe(201);
    const bookingId = bookingRes.body.booking_id as number;

    const afterBooking = await db.one<{ tickets_available: number }>(
      'SELECT tickets_available FROM events WHERE id = $1',
      [3],
    );
    expect(afterBooking.tickets_available).toBe(before.tickets_available - 2);

    const del = await request(app)
      .delete('/api/users/me')
      .set('Authorization', `Bearer ${token}`);

    expect(del.status).toBe(200);

    const afterDelete = await db.one<{ tickets_available: number }>(
      'SELECT tickets_available FROM events WHERE id = $1',
      [3],
    );
    expect(afterDelete.tickets_available).toBe(before.tickets_available);

    const booking = await db.one<{ status: string; user_id: number | null }>(
      'SELECT status, user_id FROM bookings WHERE id = $1',
      [bookingId],
    );
    expect(booking.status).toBe('CANCELLED');
    expect(booking.user_id).toBeNull();

    const userRow = await db.oneOrNone(
      'SELECT id FROM users WHERE email = $1',
      [email],
    );
    expect(userRow).toBeNull();
  });
});
