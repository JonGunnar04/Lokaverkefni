import { Request, Response } from 'express';
import {
  getAllUpcomingEvents,
  getEventDetailsById,
} from '../models/eventModel';

export const getAllEventsController = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { categoryId, venueId, city, from, to, sort } = req.query;

    let parsedCategoryId: number | undefined;
    let parsedVenueId: number | undefined;
    let fromDate: string | undefined;
    let toDate: string | undefined;
    let sortValue: 'date' | 'price' | 'popularity' | undefined;

    // CategoryID
    if (typeof categoryId === 'string') {
      const id = Number(categoryId);
      if (isNaN(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid categoryId' });
        return;
      }
      parsedCategoryId = id;
    }

    // VenueId
    if (typeof venueId === 'string') {
      const id = Number(venueId);
      if (isNaN(id) || id <= 0) {
        res.status(400).json({ error: 'Invalid venueId' });
        return;
      }
      parsedVenueId = id;
    }

    // From Date
    if (typeof from === 'string') {
      const d = new Date(from);
      if (isNaN(d.getTime())) {
        res.status(400).json({ error: 'Invalid from date' });
        return;
      }
      fromDate = from;
    }

    // To Date
    if (typeof to === 'string') {
      const d = new Date(to);
      if (isNaN(d.getTime())) {
        res.status(400).json({ error: 'Invalid to date' });
        return;
      }
      toDate = to;
    }

    // Sort
    if (typeof sort === 'string') {
      if (sort !== 'date' && sort !== 'price' && sort !== 'popularity') {
        res.status(400).json({ error: 'Invalid sort value' });
        return;
      }
      sortValue = sort;
    }

    const events = await getAllUpcomingEvents({
      categoryId: parsedCategoryId,
      venueId: parsedVenueId,
      city: typeof city === 'string' ? city : undefined,
      fromDate,
      toDate,
      sort: sortValue,
    });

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
  res: Response,
): Promise<void> => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid event ID' });
      return;
    }

    const event = await getEventDetailsById(id);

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
