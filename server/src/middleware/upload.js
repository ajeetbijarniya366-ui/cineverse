import multer from 'multer';

const storage = multer.memoryStorage();
const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowed.includes(file.mimetype)) return cb(new Error('Only JPG, PNG, WEBP and AVIF images are allowed.'));
    cb(null, true);
  },
});

export const movieUploads = upload.fields([
  { name: 'poster', maxCount: 1 },
  { name: 'backdrop', maxCount: 1 },
]);

export const avatarUpload = upload.single('avatar');