import express from 'express';
import { Router } from 'express';
import {
  abortVideoUpload,
  completeVideoUpload,
  startVideoUpload,
  uploadVideoChunk,
} from '../controllers/chunkedVideoController.js';
import { presignVideo, uploadConfig } from '../controllers/uploadController.js';
import { authorize, protect } from '../middleware/auth.js';

const router = Router();
router.use(protect, authorize('admin'));

router.get('/config', uploadConfig);
router.post('/presign-video', presignVideo);

// Chunked GridFS upload. Each request is at most 8 MB, so Render never has to
// hold a 490 MB request body or keep a file on its ephemeral disk.
router.post('/video/start', startVideoUpload);
router.post('/video/chunk/:id', express.raw({ type: 'application/octet-stream', limit: '9mb' }), uploadVideoChunk);
router.post('/video/complete/:id', completeVideoUpload);
router.delete('/video/:id', abortVideoUpload);

export default router;
