import express from 'express';
import {
  getAllEventsController,
  getEventController,
} from '../controllers/eventsController';

const router = express.Router();

router.get('/', getAllEventsController);
router.get('/:id', getEventController);

export default router;
