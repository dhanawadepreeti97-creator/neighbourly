import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { uploadSingle } from '../middleware/upload';
import { uploadItemImage } from '../controllers/authController';

const router = Router();

// POST /api/upload/item  — upload a single item image, returns Cloudinary URL
router.post('/item', authenticate, uploadSingle, uploadItemImage);

export default router;
