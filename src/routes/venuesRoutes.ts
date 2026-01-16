import express from 'express';
import { getVenueController } from '../controllers/venuesController';

const router = express.Router();

router.get('/:id', getVenueController);

export default router;
