import { Router } from 'express';
import { getStream } from '../controllers/streamController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.get('/:id', getStream);

export default router;