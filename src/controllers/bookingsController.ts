import { Request, Response } from 'express';
import {
  cancelBooking,
  createBooking,
  getBookingsForUser,
} from '../models/bookingModel';

export const createBookingController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = (req as any).user as { id: number };
    const { event_id, quantity } = req.body;

    const booking = await createBooking(user.id, event_id, quantity);

    res.status(201).json({
      message: 'Booking created',
      booking_id: booking.id,
      booking,
    });
  } catch (err) {
    const msg = String(err);

    if (msg.includes('EVENT_NOT_FOUND')) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    if (msg.includes('EVENT_IN_PAST')) {
      res.status(400).json({ error: 'Cannot book tickets for a past event' });
      return;
    }

    if (msg.includes('NOT_ENOUGH_TICKETS')) {
      res.status(400).json({ error: 'Not enough tickets available' });
      return;
    }

    console.log(err);
    res.status(500).json({ error: 'Failed to create booking', details: err });
  }
};

export const getMyBookingsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = (req as any).user as { id: number };

    const bookings = await getBookingsForUser(user.id);
    res.status(200).json(bookings);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Failed to fetch bookings', details: err });
  }
};

export const cancelBookingController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = (req as any).user as { id: number };
    const bookingId = Number(req.params.id);

    if (isNaN(bookingId) || bookingId <= 0) {
      res.status(400).json({ error: 'Invalid booking ID' });
      return;
    }

    const updated = await cancelBooking(user.id, bookingId);

    res.status(200).json({
      message: 'Booking cancelled',
      booking: updated,
    });
  } catch (err) {
    const msg = String(err);

    if (msg.includes('BOOKING_NOT_FOUND')) {
      res.status(404).json({ error: 'Booking not found' });
      return;
    }

    if (msg.includes('FORBIDDEN')) {
      res
        .status(403)
        .json({ error: 'You do not have permission to cancel this booking' });
      return;
    }

    if (msg.includes('TOO_LATE_TO_CANCEL')) {
      res
        .status(400)
        .json({
          error: 'Cancellation is not allowed within 24 hours of the event',
        });
      return;
    }

    if (msg.includes('ALREADY_CANCELLED')) {
      res.status(400).json({ error: 'Booking is already cancelled' });
      return;
    }

    console.log(err);
    res.status(500).json({ error: 'Failed to cancel booking', details: err });
  }
};
