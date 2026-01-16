import express from 'express';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/authRoutes';
import eventsRoutes from './routes/eventsRoutes';
import venuesRoutes from './routes/venuesRoutes';
import bookingsRoutes from './routes/bookingRoutes';
import userRoutes from './routes/userRoutes';

const app = express();
app.use(express.json());

app.get('/api/status', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/venues', venuesRoutes);
app.use('/api/bookings', bookingsRoutes);
app.use('/api/users', userRoutes);
app.use(errorHandler);

export default app;
