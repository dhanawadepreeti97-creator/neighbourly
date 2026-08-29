import { Router } from 'express';
import {
  register, login, getMe,
  updateLocation, updateProfile, uploadProfilePhoto,
} from '../controllers/authController';
import { authenticate } from '../middleware/authenticate';
import { uploadSingle } from '../middleware/upload';

const router = Router();

router.post('/register', register);
router.post('/login',    login);
router.get('/me',        authenticate, getMe);
router.patch('/location', authenticate, updateLocation);
router.patch('/profile',  authenticate, updateProfile);
router.post('/profile-photo', authenticate, uploadSingle, uploadProfilePhoto);

export default router;
