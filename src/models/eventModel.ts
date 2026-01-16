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
  popularity?: number;
}

export interface EventFilterOptions {
  categoryId?: number;
  venueId?: number;
  city?: string;
  fromDate?: string;
  toDate?: string;
  sort?: 'date' | 'price' | 'popularity';
}

export interface EventDetails {
  id: number;
  name: string;
  description: string;
  starts_at: Date;
  capacity: number;
  tickets_available: number;
  price: number;
  created_at: Date;

  venue: {
    id: number;
    name: string;
    address: string;
    city: string;
    capacity: number;
  };

  category: {
    id: number;
    name: string;
  };
}

// Get all upcoming events with optional filters
export const getAllUpcomingEvents = async (
  options: EventFilterOptions = {}
): Promise<Event[]> => {
  const { categoryId, venueId, city, fromDate, toDate, sort } = options;

  try {
    const params: unknown[] = [];
    const whereClauses: string[] = ['e.starts_at > NOW()'];

    if (categoryId !== undefined) {
      params.push(categoryId);
      whereClauses.push(`e.category_id = $${params.length}`);
    }

    if (venueId !== undefined) {
      params.push(venueId);
      whereClauses.push(`e.venue_id = $${params.length}`);
    }

    if (city !== undefined) {
      params.push(city);
      whereClauses.push(`v.city ILIKE $${params.length}`);
    }

    if (fromDate !== undefined) {
      params.push(fromDate);
      whereClauses.push(`e.starts_at >= $${params.length}`);
    }

    if (toDate !== undefined) {
      params.push(toDate);
      whereClauses.push(`e.starts_at <= $${params.length}`);
    }

    const whereSql =
      whereClauses.length > 0 ? 'WHERE ' + whereClauses.join(' AND ') : '';

    let orderBy = 'ORDER BY e.starts_at ASC';

    if (sort === 'price') {
      orderBy = 'ORDER BY e.price ASC';
    } else if (sort === 'popularity') {
      orderBy = 'ORDER BY popularity DESC, e.starts_at ASC';
    } else {
      orderBy = 'ORDER BY e.starts_at ASC';
    }

    const query = `
      SELECT
        e.*,
        COALESCE(b.booking_count, 0) AS popularity
      FROM events e
      JOIN venues v ON v.id = e.venue_id
      LEFT JOIN (
        SELECT event_id, COUNT(*) AS booking_count
        FROM bookings
        WHERE status = 'CONFIRMED'
        GROUP BY event_id
      ) b ON b.event_id = e.id
      ${whereSql}
      ${orderBy};
    `;

    const result = await db.any<Event>(query, params);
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

export const getEventDetailsById = async (
  id: number
): Promise<EventDetails | null> => {
  try {
    const result = await db.oneOrNone<EventDetails>(
      `
      SELECT
        e.id,
        e.name,
        e.description,
        e.starts_at,
        e.capacity,
        e.tickets_available,
        e.price,
        e.created_at,
        json_build_object(
          'id', v.id,
          'name', v.name,
          'address', v.address,
          'city', v.city,
          'capacity', v.capacity
        ) AS venue,
        json_build_object(
          'id', c.id,
          'name', c.name
        ) AS category
      FROM events e
      JOIN venues v ON v.id = e.venue_id
      JOIN categories c ON c.id = e.category_id
      WHERE e.id = $1;
      `,
      [id]
    );

    console.log('Event details fetched from database:', result);
    return result;
  } catch (err) {
    throw new Error('Error loading event details by id ' + err);
  }
};
