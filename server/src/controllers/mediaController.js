import jwt from 'jsonwebtoken';
import { asyncHandler, failure } from '../utils/response.js';
import { findMediaFile, openMediaStream } from '../utils/media.js';

export const serveMedia = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!/^[a-f\d]{24}$/i.test(id)) return failure(res, 400, 'Invalid media id.');

  const file = await findMediaFile(id);
  if (!file) return failure(res, 404, 'Media not found.');

  const size = file.length || 0;
  const contentType = file.metadata?.contentType || file.contentType || 'application/octet-stream';

  // Posters are public; videos require a short-lived playback token.
  if (contentType.startsWith('video/') || contentType.startsWith('audio/')) {
    const token = req.query.access_token;
    if (!token) return failure(res, 401, 'Playback token is required.');

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-only-change-me');
      if (payload?.purpose !== 'playback') throw new Error('Wrong token purpose.');
    } catch {
      return failure(res, 403, 'Playback token is invalid or has expired.');
    }
  }
  let start = 0;
  let end = Math.max(size - 1, 0);

  const range = req.headers.range;
  if (range) {
    const match = /bytes=(\d*)-(\d*)/.exec(range);
    if (!match) {
      res.setHeader('Content-Range', `bytes */${size}`);
      return failure(res, 416, 'Invalid range header.');
    }
    if (match[1]) start = Number(match[1]);
    if (match[2]) end = Math.min(Number(match[2]), size - 1);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) {
      res.setHeader('Content-Range', `bytes */${size}`);
      return failure(res, 416, 'Requested range is not satisfiable.');
    }
  }

  const length = end - start + 1;
  res.setHeader('Content-Type', contentType);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Length', String(length));
  res.setHeader('Cache-Control', 'private, max-age=3600');
  if (range) {
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
  } else {
    res.status(200);
  }

  const stream = openMediaStream(id, { start, end: end + 1 });
  stream.on('error', (error) => {
    console.error('[media] stream error:', error);
    if (!res.headersSent) failure(res, 500, 'Unable to stream media.');
    else res.destroy(error);
  });
  return stream.pipe(res);
});
