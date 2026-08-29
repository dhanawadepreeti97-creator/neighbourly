import { Router } from 'express';
import {
  createRequest, getSentRequests, getReceivedRequests,
  acceptRequest, declineRequest, cancelRequest, returnItem,
} from '../controllers/requestController';
import { authenticate } from '../middleware/authenticate';

const router = Router();

router.post('/',              authenticate, createRequest);
router.get('/sent',           authenticate, getSentRequests);
router.get('/received',       authenticate, getReceivedRequests);
router.patch('/:id/accept',   authenticate, acceptRequest);
router.patch('/:id/decline',  authenticate, declineRequest);
router.patch('/:id/cancel',   authenticate, cancelRequest);
router.patch('/:id/return',   authenticate, returnItem);

export default router;
