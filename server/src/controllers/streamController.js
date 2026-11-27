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

  // External CDN URLs (Google sample bucket, S3, Cloudinary, etc.) must stay untouched.
  // Adding unknown query params to them causes 403/400 from the storage provider.
  const isExternalSource = /^https?:\/\//i.test(movie.videoUrl);
  const separator = movie.videoUrl.includes('?') ? '&' : '?';
  const streamUrl = isExternalSource
    ? movie.videoUrl
    : `${absoluteMediaUrl(req, movie.videoUrl)}${separator}access_token=${encodeURIComponent(playbackToken)}&expires=${Math.floor(Date.now() / 1000) + expiresIn}`;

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