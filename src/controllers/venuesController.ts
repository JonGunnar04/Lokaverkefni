import { Request, Response } from 'express';
import { getVenueById, getUpcomingEventsForVenue } from '../models/venueModel';

export const getVenueController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid venue ID' });
      return;
    }

    const venue = await getVenueById(id);
    if (!venue) {
      res.status(404).json({ error: 'Venue not found' });
      return;
    }
    const events = await getUpcomingEventsForVenue(id);
    res.status(200).json({
      id: venue.id,
      name: venue.name,
      address: venue.address,
      city: venue.city,
      capacity: venue.capacity,
      created_at: venue.created_at,
      upcoming_events: events,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({
      error: 'Failed to fetch venue',
      details: err,
    });
  }
};
