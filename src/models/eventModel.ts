import db from '../config/db';

export interface Event {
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

// Get all upcoming events
export const getAllUpcomingEvents = async (): Promise<Event[]> => {
  try {
    const result = await db.any<Event>(
      `
      SELECT *
      FROM events
      WHERE starts_at > NOW()
      ORDER BY starts_at ASC;
      `
    );
    console.log('Upcoming events fetched from database:', result);
    return result;
  } catch (err) {
    throw new Error('Error loading upcoming events ' + err);
  }
};

// Get single event by id
export const getEventById = async (id: number): Promise<Event | null> => {
  try {
    const result = await db.oneOrNone<Event>(
      `
      SELECT *
      FROM events
      WHERE id = $1;
      `,
      [id]
    );
    console.log('Event fetched from database:', result);
    return result;
  } catch (err) {
    throw new Error('Error loading event by id ' + err);
  }
};
