import db from '../config/db';

export interface Venue {
  id: number;
  name: string;
  address: string;
  city: string;
  capacity: number;
  created_at: Date;
}

export interface VenueEvent {
  id: number;
  name: string;
  description: string;
  starts_at: Date;
  venue_id: number;
  category_id: number;
  capacity: number;
  tickets_available: number;
  price: number;
  created_at: Date;
}

// Get a single venue by id
export const getVenueById = async (id: number): Promise<Venue | null> => {
  try {
    const venue = await db.oneOrNone<Venue>(
      `
      SELECT *
      FROM venues
      WHERE id = $1;
      `,
      [id]
    );
    console.log('Venue fetched from database:', venue);
    return venue;
  } catch (err) {
    throw new Error('Error loading venue by id ' + err);
  }
};

// Get upcoming events for a venue
export const getUpcomingEventsForVenue = async (
  venueId: number
): Promise<VenueEvent[]> => {
  try {
    const events = await db.any<VenueEvent>(
      `
      SELECT *
      FROM events
      WHERE venue_id = $1
        AND starts_at > NOW()
      ORDER BY starts_at ASC;
      `,
      [venueId]
    );
    console.log('Upcoming events for venue fetched from database:', events);
    return events;
  } catch (err) {
    throw new Error('Error loading events for venue ' + err);
  }
};
