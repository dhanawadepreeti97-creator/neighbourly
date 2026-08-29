import { Router } from 'express';
import {
  getConversations, getOrCreateConversation,
  getMessages, sendMessage, getUnreadCount,
} from '../controllers/chatController';
import { authenticate } from '../middleware/authenticate';

const router = Router();

router.get('/conversations',               authenticate, getConversations);
router.post('/conversations',              authenticate, getOrCreateConversation);
router.get('/conversations/:id/messages',  authenticate, getMessages);
router.post('/conversations/:id/messages', authenticate, sendMessage);
router.get('/unread-count',                authenticate, getUnreadCount);

export default router;
