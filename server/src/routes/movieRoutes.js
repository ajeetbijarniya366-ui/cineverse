import { Router } from 'express';
import { getMovie, homeContent, listMovies, recordWatch } from '../controllers/movieController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, listMovies);
router.get('/home', homeContent);
router.get('/:identifier', optionalAuth, getMovie);
router.post('/:id/view', optionalAuth, recordWatch);

export default router;