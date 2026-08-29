import { Router } from 'express';
import { createReview, getUserReviews, canReview } from '../controllers/reviewController';
import { authenticate } from '../middleware/authenticate';

const router = Router();

router.post('/',                                   authenticate, createReview);
router.get('/user/:userId',                        getUserReviews);     // public — profile pages
router.get('/request/:requestId/can-review',       authenticate, canReview);

export default router;
