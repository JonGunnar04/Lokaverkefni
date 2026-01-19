import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app';

describe('Venues', () => {
  it('should return venue details with upcoming events', async () => {
    const res = await request(app).get('/api/venues/1');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('upcoming_events');
    expect(Array.isArray(res.body.upcoming_events)).toBe(true);
  });

  it('should return 404 for missing venue', async () => {
    const res = await request(app).get('/api/venues/999999');
    expect(res.status).toBe(404);
  });
});
