import { Router } from 'express';
import statusRoutes from './statusRoutes';
import authRoutes from './authRoutes';
import eventsRoutes from './eventsRoutes';

const router = Router();

router.use('/', statusRoutes);
router.use('/auth', authRoutes);
router.use('/events', eventsRoutes);

export default router;
