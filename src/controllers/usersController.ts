import { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import {
  getUserByEmail,
  getUserById,
  deleteUserAccount,
  updateUserPasswordHash,
  updateUserProfile,
} from '../models/userModel';

export const getMeController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = (req as any).user as { id: number };

    const me = await getUserById(user.id);
    if (!me) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.status(200).json({
      id: me.id,
      name: me.name,
      email: me.email,
      role: me.role,
      created_at: me.created_at,
      updated_at: me.updated_at,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Failed to fetch profile', details: err });
  }
};

export const updateMeController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = (req as any).user as { id: number };
    const { name, email } = req.body;

    if (email) {
      const existing = await getUserByEmail(email);
      if (existing && existing.id !== user.id) {
        res.status(409).json({ error: 'Email already in use' });
        return;
      }
    }

    const updated = await updateUserProfile(user.id, name, email);

    res.status(200).json({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      created_at: updated.created_at,
      updated_at: updated.updated_at,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Failed to update profile', details: err });
  }
};

export const updatePasswordController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = (req as any).user as { id: number };
    const { oldPassword, newPassword } = req.body;

    const me = await getUserById(user.id);
    if (!me) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const isMatch = await bcrypt.compare(oldPassword, me.password_hash);
    if (!isMatch) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const sameAsOld = await bcrypt.compare(newPassword, me.password_hash);
    if (sameAsOld) {
      res
        .status(400)
        .json({ error: 'New password must be different from old password' });
      return;
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await updateUserPasswordHash(user.id, newHash);

    res.status(200).json({ message: 'Password updated successfully' });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Failed to update password', details: err });
  }
};

export const deleteMeController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const user = (req as any).user as { id: number };

    const me = await getUserById(user.id);
    if (!me) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    await deleteUserAccount(user.id);

    res.status(200).json({ message: 'Account deleted successfully' });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: 'Failed to delete account', details: err });
  }
};
