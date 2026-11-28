import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import mongoose from 'mongoose';
import { GridFSBucket } from 'mongodb';
import { asyncHandler, failure, success } from '../utils/response.js';
import { MAX_UPLOAD_MB } from '../middleware/upload.js';
import { absoluteMediaUrl } from '../utils/media.js';

const CHUNK_SIZE = 8 * 1024 * 1024;
const MAX_BYTES = MAX_UPLOAD_MB * 1024 * 1024;
const ALLOWED_VIDEO_TYPES = new Set([
  'video/mp4',
  'video/webm',
  'video/quicktime',
  'video/x-matroska',
]);

const bucket = () => new GridFSBucket(mongoose.connection.db, { bucketName: 'cineverse-media' });

// Sessions live only while this Render instance is alive. A retry starts a new
// session; unused partial GridFS files are aborted when the client cancels.
const sessions = new Map();

const expireStaleSessions = () => {
  const cutoff = Date.now() - 6 * 60 * 60 * 1000;
  for (const [id, session] of sessions) {
    if (session.createdAt < cutoff) {
      try { session.stream.abort?.(); } catch { /* already closed */ }
      sessions.delete(id);
    }
  }
};

export const startVideoUpload = asyncHandler(async (req, res) => {
  expireStaleSessions();
  const { fileName, contentType, size } = req.body || {};
  const bytes = Number(size);

  if (!fileName || !Number.isFinite(bytes) || bytes <= 0) {
    return failure(res, 400, 'fileName and a valid size are required.');
  }
  if (bytes > MAX_BYTES) {
    return failure(res, 413, `Video exceeds the ${MAX_UPLOAD_MB} MB upload limit.`);
  }
  if (contentType && !ALLOWED_VIDEO_TYPES.has(contentType)) {
    return failure(res, 400, 'Only MP4, WebM, MOV and MKV videos are allowed.');
  }

  const uploadId = randomUUID();
  const metadata = {
    contentType: contentType || 'video/mp4',
    folder: 'cineverse/videos',
    originalName: String(fileName).slice(-120),
    size: bytes,
  };
  const stream = bucket().openUploadStream(metadata.originalName, {
    contentType: metadata.contentType,
    metadata,
  });
  const session = {
    id: uploadId,
    stream,
    metadata,
    expected: bytes,
    received: 0,
    createdAt: Date.now(),
    error: null,
  };
  stream.on('error', (error) => {
    session.error = error;
    sessions.delete(uploadId);
  });
  sessions.set(uploadId, session);

  return success(res, 200, 'Video upload started.', {
    uploadId,
    chunkSize: CHUNK_SIZE,
    expectedChunks: Math.ceil(bytes / CHUNK_SIZE),
    maxUploadMb: MAX_UPLOAD_MB,
  });
});

export const uploadVideoChunk = asyncHandler(async (req, res) => {
  const session = sessions.get(req.params.id);
  if (!session) return failure(res, 404, 'Upload session expired. Please select the file again.');
  if (session.error) throw session.error;

  const chunk = req.body;
  if (!Buffer.isBuffer(chunk) || !chunk.length) return failure(res, 400, 'Empty or invalid chunk.');
  if (session.received + chunk.length > session.expected) {
    return failure(res, 413, 'Uploaded data is larger than the declared file size.');
  }

  if (!session.stream.write(chunk)) await once(session.stream, 'drain');
  if (session.error) throw session.error;

  session.received += chunk.length;
  return success(res, 200, 'Chunk received.', {
    received: session.received,
    expected: session.expected,
    progress: Math.round((session.received / session.expected) * 100),
  });
});

export const completeVideoUpload = asyncHandler(async (req, res) => {
  const session = sessions.get(req.params.id);
  if (!session) return failure(res, 404, 'Upload session expired. Please select the file again.');
  if (session.error) throw session.error;
  if (session.received !== session.expected) {
    return failure(res, 400, `Incomplete upload: received ${session.received} of ${session.expected} bytes.`);
  }

  await new Promise((resolve, reject) => {
    session.stream.once('finish', resolve);
    session.stream.once('error', reject);
    session.stream.end();
  });
  sessions.delete(session.id);

  const url = `/api/media/${session.stream.id}`;
  return success(res, 200, 'Video upload complete.', {
    url: absoluteMediaUrl(req, url),
    publicId: '',
    mediaId: String(session.stream.id),
  });
});

export const abortVideoUpload = asyncHandler(async (req, res) => {
  const session = sessions.get(req.params.id);
  if (!session) return failure(res, 404, 'Upload session not found.');
  try { session.stream.abort?.(); } catch { /* already closed */ }
  sessions.delete(session.id);
  return success(res, 200, 'Video upload cancelled.');
});
