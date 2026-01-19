import express from 'express';
import {
  loginController,
  registerController,
} from '../controllers/authController';
import { validate } from '../middleware/validate';
import { loginSchema, registerSchema } from '../schemas/authSchema';

const router = express.Router();

router.post('/register', validate(registerSchema), registerController);
router.post('/login', validate(loginSchema), loginController);

export default router;
