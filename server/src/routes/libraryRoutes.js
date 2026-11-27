import { Router } from 'express';
import {
  clearHistory, getFavorites, getHistory, getLibraryState, getWatchlist,
  removeHistory, saveProgress, toggleFavorite, toggleWatchlist,
} from '../controllers/libraryController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

router.get('/state', getLibraryState);

router.get('/watchlist', getWatchlist);
router.post('/watchlist/:movieId', toggleWatchlist);

router.get('/favorites', getFavorites);
router.post('/favorites/:movieId', toggleFavorite);

router.get('/history', getHistory);
router.post('/history/:movieId/progress', saveProgress);
router.delete('/history/:movieId', removeHistory);
router.delete('/history', clearHistory);

export default router;