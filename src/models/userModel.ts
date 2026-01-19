import db from '../config/db';

export interface User {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: 'USER' | 'ADMIN';
  created_at: Date;
  updated_at: Date;
}

export const getUserByEmail = async (email: string): Promise<User | null> => {
  try {
    const user = await db.oneOrNone<User>(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
    console.log('User fetched from database:', user);
    return user;
  } catch (err) {
    throw new Error('Error loading user by email: ' + err);
  }
};

export const createUser = async (
  name: string,
  email: string,
  passwordHash: string
): Promise<User> => {
  try {
    const user = await db.one<User>(
      `
      INSERT INTO users (name, email, password_hash, role)
      VALUES ($1, $2, $3, 'USER')
      RETURNING *;
      `,
      [name, email, passwordHash]
    );
    console.log('Created user successfully:', user);
    return user;
  } catch (err) {
    throw new Error('Error creating user: ' + err);
  }
};

export const getUserById = async (id: number): Promise<User | null> => {
  try {
    const user = await db.oneOrNone<User>('SELECT * FROM users WHERE id = $1', [
      id,
    ]);
    console.log('User fetched by id:', user);
    return user;
  } catch (err) {
    throw new Error('Error loading user by id: ' + err);
  }
};

export const updateUserProfile = async (
  userId: number,
  name?: string,
  email?: string
): Promise<User> => {
  try {
    const updated = await db.one<User>(
      `
      UPDATE users
      SET
        name = COALESCE($1, name),
        email = COALESCE($2, email),
        updated_at = NOW()
      WHERE id = $3
      RETURNING *;
      `,
      [name ?? null, email ?? null, userId]
    );

    console.log('User updated successfully:', updated);
    return updated;
  } catch (err) {
    throw new Error('Error updating user profile: ' + err);
  }
};

export const updateUserPasswordHash = async (
  userId: number,
  passwordHash: string
): Promise<User> => {
  try {
    const updated = await db.one<User>(
      `
      UPDATE users
      SET password_hash = $1,
          updated_at = NOW()
      WHERE id = $2
      RETURNING *;
      `,
      [passwordHash, userId]
    );

    console.log('User password updated:', updated);
    return updated;
  } catch (err) {
    throw new Error('Error updating user password: ' + err);
  }
};

export const deleteUserAccount = async (userId: number): Promise<void> => {
  try {
    await db.tx(async (t) => {
      const futureBookings = await t.any<{
        booking_id: number;
        event_id: number;
        quantity: number;
        capacity: number;
      }>(
        `
        SELECT
          b.id AS booking_id,
          b.event_id,
          b.quantity,
          e.capacity
        FROM bookings b
        JOIN events e ON e.id = b.event_id
        WHERE b.user_id = $1
          AND b.status = 'CONFIRMED'
          AND e.starts_at > NOW()
        FOR UPDATE;
        `,
        [userId]
      );

      for (const b of futureBookings) {
        await t.none(
          `
          UPDATE bookings
          SET status = 'CANCELLED',
              cancelled_at = NOW()
          WHERE id = $1;
          `,
          [b.booking_id]
        );

        await t.none(
          `
          UPDATE events
          SET tickets_available = LEAST(capacity, tickets_available + $1)
          WHERE id = $2;
          `,
          [b.quantity, b.event_id]
        );
      }

      await t.none('DELETE FROM users WHERE id = $1', [userId]);
    });

    console.log('Deleted user account successfully:', userId);
  } catch (err) {
    throw new Error('Error deleting user account: ' + err);
  }
};
