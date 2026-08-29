import { Router } from 'express';
import {
  createItem, getNearbyItems, getItemById,
  updateItem, deleteItem, getMyItems,
} from '../controllers/itemController';
import { authenticate } from '../middleware/authenticate';
import { uploadMultiple } from '../middleware/upload';

const router = Router();

router.get('/nearby', getNearbyItems);          // public — no auth needed to browse
router.get('/mine',   authenticate, getMyItems);
router.get('/:id',    getItemById);             // public
router.post('/',      authenticate, uploadMultiple, createItem);
router.patch('/:id',  authenticate, updateItem);
router.delete('/:id', authenticate, deleteItem);

export default router;
