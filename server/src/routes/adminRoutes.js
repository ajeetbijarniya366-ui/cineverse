import { Router } from 'express';
import { activity, deleteUser, listUsers, overview, updateUser } from '../controllers/adminController.js';
import { createMovie, deleteMovie, listMovies, updateMovie } from '../controllers/movieController.js';
import { createCategory, deleteCategory, listCategories, updateCategory } from '../controllers/categoryController.js';
import { authorize, protect } from '../middleware/auth.js';
import { movieUploads } from '../middleware/upload.js';

const router = Router();
router.use(protect, authorize('admin'));

router.get('/overview', overview);
router.get('/activity', activity);

router.get('/movies', listMovies);
router.post('/movies', movieUploads, createMovie);
router.put('/movies/:id', movieUploads, updateMovie);
router.delete('/movies/:id', deleteMovie);

router.get('/categories', listCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

router.get('/users', listUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

router.get('/settings', (_req, res) =>
  res.json({
    success: true,
    message: 'Admin settings loaded.',
    data: {
      cloudinaryConfigured: Boolean(process.env.CLOUDINARY_CLOUD_NAME),
      smtpConfigured: Boolean(process.env.SMTP_HOST),
      nodeEnv: process.env.NODE_ENV || 'development',
    },
  }),
);

export default router;