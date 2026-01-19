import express from 'express';
import { validate } from '../middleware/validate';
import { requireAuth } from '../middleware/requireAuth';
import { createBookingSchema } from '../schemas/bookingSchema';
import {
  cancelBookingController,
  createBookingController,
  getMyBookingsController,
} from '../controllers/bookingsController';

const router = express.Router();

router.get('/me', requireAuth, getMyBookingsController);
router.post(
  '/',
  requireAuth,
  validate(createBookingSchema),
  createBookingController,
);
router.post('/:id/cancel', requireAuth, cancelBookingController);

export default router;
