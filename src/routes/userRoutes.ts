import express from 'express';
import { requireAuth } from '../middleware/requireAuth';
import { validate } from '../middleware/validate';
import {
  updatePasswordSchema,
  updateProfileSchema,
} from '../schemas/userSchema';
import {
  getMeController,
  updateMeController,
  updatePasswordController,
} from '../controllers/usersController';

const router = express.Router();

router.get('/me', requireAuth, getMeController);
router.put(
  '/me',
  requireAuth,
  validate(updateProfileSchema),
  updateMeController
);
router.put(
  '/me/password',
  requireAuth,
  validate(updatePasswordSchema),
  updatePasswordController
);

export default router;
