import { Router } from 'express';
import { presignVideo, uploadConfig } from '../controllers/uploadController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();
router.use(protect, authorize('admin'));

router.get('/config', uploadConfig);
router.post('/presign-video', presignVideo);

export default router;
