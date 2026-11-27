import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import multer from 'multer';

const imageStorage = multer.memoryStorage();
const allowedImages = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

const imageUpload = multer({
  storage: imageStorage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedImages.includes(file.mimetype)) return cb(new Error('Only JPG, PNG, WEBP and AVIF images are allowed.'));
    cb(null, true);
  },
});

// Media files are streamed to disk during the request, then into GridFS.
// Disk storage keeps large video uploads out of server memory.
const mediaStorage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, os.tmpdir()),
  filename: (_req, file, cb) => {
    const extension = path.extname(file.originalname || '').slice(0, 12);
    cb(null, `cineverse-${Date.now()}-${randomUUID()}${extension}`);
  },
});

const allowedMedia = [...allowedImages, 'video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska'];

const mediaUpload = multer({
  storage: mediaStorage,
  limits: { fileSize: 200 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedMedia.includes(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, WEBP, AVIF, MP4, WebM, MOV and MKV files are allowed.'));
    }
    cb(null, true);
  },
});

export const movieUploads = mediaUpload.fields([
  { name: 'poster', maxCount: 1 },
  { name: 'backdrop', maxCount: 1 },
  { name: 'video', maxCount: 1 },
]);

export const avatarUpload = imageUpload.single('avatar');
