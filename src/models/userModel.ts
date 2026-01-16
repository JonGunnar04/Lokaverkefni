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
