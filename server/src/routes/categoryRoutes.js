import { Router } from 'express';
import { getCategory, listCategories } from '../controllers/categoryController.js';

const router = Router();

router.get('/', listCategories);
router.get('/:id', getCategory);

export default router;