import { Request, Response } from 'express';
import { getAllUpcomingEvents, getEventById } from '../models/eventModel';

export const getAllEventsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const events = await getAllUpcomingEvents();
    res.status(200).json(events);
  } catch (err) {
    console.log(err);
    res.status(500).json({
      error: 'Failed to fetch events',
      details: err,
    });
  }
};

export const getEventController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid event ID' });
      return;
    }

    const event = await getEventById(id);

    if (!event) {
      res.status(404).json({ error: 'Event not found' });
      return;
    }

    res.status(200).json(event);
  } catch (err) {
    console.log(err);
    res.status(500).json({
      error: 'Failed to fetch event',
      details: err,
    });
  }
};
