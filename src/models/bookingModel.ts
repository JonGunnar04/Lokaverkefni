import db from '../config/db';

export interface Booking {
  id: number;
  user_id: number | null;
  event_id: number;
  quantity: number;
  total_price: number;
  status: 'CONFIRMED' | 'CANCELLED';
  created_at: Date;
  cancelled_at: Date | null;
}

// Create booking and decrement tickets
export const createBooking = async (
  userId: number,
  eventId: number,
  quantity: number
): Promise<Booking> => {
  try {
    const booking = await db.tx(async (t) => {
      const event = await t.oneOrNone<{
        id: number;
        starts_at: Date;
        tickets_available: number;
        price: number;
      }>(
        `
        SELECT id, starts_at, tickets_available, price
        FROM events
        WHERE id = $1
        FOR UPDATE;
        `,
        [eventId]
      );

      if (!event) throw new Error('EVENT_NOT_FOUND');

      if (new Date(event.starts_at).getTime() <= Date.now()) {
        throw new Error('EVENT_IN_PAST');
      }

      if (event.tickets_available < quantity) {
        throw new Error('NOT_ENOUGH_TICKETS');
      }

      const totalPrice = Number(event.price) * quantity;

      const inserted = await t.one<Booking>(
        `
        INSERT INTO bookings (user_id, event_id, quantity, total_price, status)
        VALUES ($1, $2, $3, $4, 'CONFIRMED')
        RETURNING *;
        `,
        [userId, eventId, quantity, totalPrice]
      );

      await t.none(
        `
        UPDATE events
        SET tickets_available = tickets_available - $1
        WHERE id = $2;
        `,
        [quantity, eventId]
      );

      return inserted;
    });

    console.log('Booking created successfully:', booking);
    return booking;
  } catch (err) {
    throw new Error('Error creating booking ' + err);
  }
};

// Booking history for user
export const getBookingsForUser = async (userId: number) => {
  try {
    const result = await db.any(
      `
      SELECT
        b.id,
        b.quantity,
        b.total_price,
        b.status,
        b.created_at,
        b.cancelled_at,
        json_build_object(
          'id', e.id,
          'name', e.name,
          'starts_at', e.starts_at,
          'venue_id', e.venue_id
        ) AS event
      FROM bookings b
      JOIN events e ON e.id = b.event_id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC;
      `,
      [userId]
    );

    console.log('Bookings fetched for user:', result);
    return result;
  } catch (err) {
    throw new Error('Error loading bookings for user ' + err);
  }
};

// Cancel booking
export const cancelBooking = async (
  userId: number,
  bookingId: number
): Promise<Booking> => {
  try {
    const updated = await db.tx(async (t) => {
      const booking = await t.oneOrNone<{
        id: number;
        user_id: number | null;
        event_id: number;
        quantity: number;
        status: 'CONFIRMED' | 'CANCELLED';
        starts_at: Date;
        capacity: number;
        tickets_available: number;
      }>(
        `
        SELECT
          b.id,
          b.user_id,
          b.event_id,
          b.quantity,
          b.status,
          e.starts_at,
          e.capacity,
          e.tickets_available
        FROM bookings b
        JOIN events e ON e.id = b.event_id
        WHERE b.id = $1
        FOR UPDATE;
        `,
        [bookingId]
      );

      if (!booking) throw new Error('BOOKING_NOT_FOUND');
      if (booking.user_id !== userId) throw new Error('FORBIDDEN');
      if (booking.status === 'CANCELLED') throw new Error('ALREADY_CANCELLED');

      const eventTime = new Date(booking.starts_at).getTime();
      const nowPlus24h = Date.now() + 24 * 60 * 60 * 1000;

      if (eventTime <= nowPlus24h) {
        throw new Error('TOO_LATE_TO_CANCEL');
      }

      const cancelled = await t.one<Booking>(
        `
        UPDATE bookings
        SET status = 'CANCELLED',
            cancelled_at = NOW()
        WHERE id = $1
        RETURNING *;
        `,
        [bookingId]
      );

      await t.none(
        `
        UPDATE events
        SET tickets_available = LEAST(capacity, tickets_available + $1)
        WHERE id = $2;
        `,
        [booking.quantity, booking.event_id]
      );

      return cancelled;
    });

    console.log('Booking cancelled successfully:', updated);
    return updated;
  } catch (err) {
    throw new Error('Error cancelling booking ' + err);
  }
};
