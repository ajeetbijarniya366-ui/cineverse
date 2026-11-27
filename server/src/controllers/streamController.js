import jwt from 'jsonwebtoken';
import Movie from '../models/Movie.js';
import { asyncHandler, failure, success } from '../utils/response.js';
import { absoluteMediaUrl } from '../utils/media.js';

export const getStream = asyncHandler(async (req, res) => {
  const movie = await Movie.findOne({ _id: req.params.id, status: 'published' }).select('title videoUrl videoProvider durationMinutes poster');
  if (!movie) return failure(res, 404, 'Movie not found.');
  if (!movie.videoUrl) return failure(res, 404, 'Authorized video is not available for this title yet.');

  const expiresIn = 60 * 60;
  const playbackToken = jwt.sign(
    { movieId: String(movie._id), purpose: 'playback' },
    process.env.JWT_SECRET || 'dev-only-change-me',
    { expiresIn },
  );

  // Locally uploaded files are served from /api/media and need a playback token.
  // External CDN URLs (S3, Cloudinary, etc.) must stay untouched or they return 403.
  const isLocalMedia = /\/api\/media\/[a-f\d]{24}(?:\?|$)/i.test(movie.videoUrl);
  const isExternalSource = /^https?:\/\//i.test(movie.videoUrl) && !isLocalMedia;
  const mediaUrl = absoluteMediaUrl(req, movie.videoUrl);
  const separator = mediaUrl.includes('?') ? '&' : '?';
  const streamUrl = isExternalSource
    ? movie.videoUrl
    : `${mediaUrl}${separator}access_token=${encodeURIComponent(playbackToken)}&expires=${Math.floor(Date.now() / 1000) + expiresIn}`;

  return success(res, 200, 'Stream URL issued.', {
    playback: {
      url: streamUrl,
      provider: movie.videoProvider,
      expiresIn,
      title: movie.title,
      poster: movie.poster,
      durationMinutes: movie.durationMinutes,
    },
  });
});