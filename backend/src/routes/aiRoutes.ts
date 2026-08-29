import { Router } from 'express';
import { analyzeItem } from '../controllers/aiController';
import { authenticate } from '../middleware/authenticate';

const router = Router();

// POST /api/ai/analyze-item — requires auth so anonymous users cannot abuse the AI quota
router.post('/analyze-item', authenticate, analyzeItem);

export default router;
