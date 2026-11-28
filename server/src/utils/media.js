import { createReadStream, promises as fs } from 'node:fs';
import { Readable } from 'node:stream';
import mongoose from 'mongoose';
import { GridFSBucket, ObjectId } from 'mongodb';
import { destroyAsset } from './cloudinary.js';
import { removeR2Object } from './r2.js';

const BUCKET_NAME = 'cineverse-media';

const bucket = () => new GridFSBucket(mongoose.connection.db, { bucketName: BUCKET_NAME });

// Stores an uploaded file in GridFS (MongoDB Atlas) and returns a local media URL.
// Works for memory uploads (images) and disk uploads (large videos).
export const saveMediaFile = async (file, folder = 'cineverse') => {
  if (!file) return null;

  const contentType = file.mimetype || 'application/octet-stream';
  const uploadStream = bucket().openUploadStream(file.originalname || 'upload', {
    contentType,
    metadata: {
      contentType,
      folder,
      originalName: file.originalname || 'upload',
      size: file.size,
    },
  });

  const source = file.path
    ? createReadStream(file.path)
    : Readable.from([file.buffer || Buffer.alloc(0)]);

  await new Promise((resolve, reject) => {
    source.on('error', reject);
    uploadStream.on('error', reject);
    uploadStream.on('finish', resolve);
    source.pipe(uploadStream);
  });

  if (file.path) await fs.unlink(file.path).catch(() => {});

  return { url: `/api/media/${uploadStream.id}`, publicId: '' };
};

export const removeMediaFile = async (asset) => {
  if (!asset) return;
  const url = typeof asset === 'string' ? asset : asset.url;
  const publicId = typeof asset === 'string' ? '' : asset.publicId;

  const local = /\/api\/media\/([a-f\d]{24})$/i.exec(url || '');
  if (local) {
    try {
      await bucket().delete(new ObjectId(local[1]));
    } catch {
      // Already removed or invalid id - nothing to do.
    }
    return;
  }

  try {
    if (await removeR2Object(url)) return;
  } catch (error) {
    console.error('[media] R2 delete failed:', error.message);
  }

  if (publicId) await destroyAsset(publicId);
};

export const absoluteMediaUrl = (req, url) => {
  if (!url || !url.startsWith('/api/media/')) return url;
  const base = process.env.API_PUBLIC_URL || `${req.protocol}://${req.get('host')}`;
  return `${base}${url}`;
};

export const findMediaFile = (id) => bucket().find({ _id: new ObjectId(id) }).next();

export const openMediaStream = (id, options = {}) => bucket().openDownloadStream(new ObjectId(id), options);
