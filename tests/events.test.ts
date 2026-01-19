import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import db from '../src/config/db';

describe('Events', () => {
  it('should list upcoming events for guests', async () => {
    const res = await request(app).get('/api/events');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('should filter by categoryId and sort by date', async () => {
    const res = await request(app).get('/api/events?categoryId=1&sort=date');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    for (const e of res.body) {
      expect(e.category_id).toBe(1);
    }
  });

  it('should sort by popularity', async () => {
    const user = await db.one<{ id: number }>(
      `
      INSERT INTO users (name, email, password_hash, role)
      VALUES ('Pop', 'pop@example.com', 'x', 'USER')
      RETURNING id;
      `,
    );

    await db.none(
      `
      INSERT INTO bookings (user_id, event_id, quantity, total_price, status)
      VALUES ($1, 2, 1, 3490.00, 'CONFIRMED');
      `,
      [user.id],
    );

    const res = await request(app).get('/api/events?sort=popularity');
    expect(res.status).toBe(200);
    expect(res.body[0]).toHaveProperty('id');
    expect(res.body[0].id).toBe(2);
  });

  it('should return event details', async () => {
    const res = await request(app).get('/api/events/1');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('venue');
    expect(res.body).toHaveProperty('category');
  });
});
