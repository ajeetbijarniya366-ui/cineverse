import mongoose from 'mongoose';
import Movie from '../models/Movie.js';
import UserActivity from '../models/UserActivity.js';
import { asyncHandler, failure, success, ApiError } from '../utils/response.js';
import { saveMediaFile, removeMediaFile, absoluteMediaUrl } from '../utils/media.js';
import { slugify } from '../utils/slug.js';

const parseList = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  return String(value).split(',').map((item) => item.trim()).filter(Boolean);
};

const buildQuery = (req) => {
  const query = { status: 'published' };
  const { search, category, genre, language, featured, trending, year, minRating } = req.query;

  if (search) {
    const escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { description: { $regex: escaped, $options: 'i' } },
      { cast: { $regex: escaped, $options: 'i' } },
      { genres: { $regex: escaped, $options: 'i' } },
    ];
  }
  if (category && mongoose.isValidObjectId(category)) query.category = category;
  if (genre) query.genres = { $in: parseList(genre) };
  if (language) query.languages = { $in: parseList(language) };
  if (featured === 'true') query.featured = true;
  if (trending === 'true') query.trending = true;
  if (year) query.releaseYear = Number(year);
  if (minRating) query.rating = { $gte: Number(minRating) };
  return query;
};

const sortOptions = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  rating: { rating: -1 },
  year: { releaseYear: -1 },
  title: { title: 1 },
  views: { views: -1 },
};

export const listMovies = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 12);
  const sort = sortOptions[req.query.sort] || sortOptions.newest;
  const query = buildQuery(req);
  if (req.query.includeDrafts === 'true' && req.user?.role === 'admin') {
    query.status = { $in: ['published', 'draft'] };
  }

  const [movies, total] = await Promise.all([
    Movie.find(query)
      .populate('categoryInfo', 'name slug accent')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Movie.countDocuments(query),
  ]);

  return success(res, 200, 'Movies loaded.', movies, {
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const homeContent = asyncHandler(async (_req, res) => {
  const [featured, trending, latest, categories] = await Promise.all([
    Movie.find({ status: 'published', featured: true }).sort({ rating: -1 }).limit(5).populate('categoryInfo', 'name slug accent').lean(),
    Movie.find({ status: 'published', trending: true }).sort({ views: -1 }).limit(12).populate('categoryInfo', 'name slug accent').lean(),
    Movie.find({ status: 'published' }).sort({ releaseYear: -1, createdAt: -1 }).limit(12).populate('categoryInfo', 'name slug accent').lean(),
    mongoose.model('Category').find({ isActive: true }).sort({ name: 1 }).lean(),
  ]);
  return success(res, 200, 'Home content loaded.', { featured, trending, latest, categories });
});

export const getMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findOne({
    $or: [{ slug: req.params.identifier }, ...(mongoose.isValidObjectId(req.params.identifier) ? [{ _id: req.params.identifier }] : [])],
  }).populate('categoryInfo', 'name slug accent');

  if (!movie || (movie.status !== 'published' && req.user?.role !== 'admin')) {
    return failure(res, 404, 'Movie not found.');
  }

  const related = await Movie.find({
    status: 'published',
    $or: [{ category: movie.category }, { genres: { $in: movie.genres } }],
    _id: { $ne: movie._id },
  })
    .limit(8)
    .populate('categoryInfo', 'name slug accent')
    .lean();

  return success(res, 200, 'Movie loaded.', { movie, related });
});

const processUploads = async (req) => {
  const poster = req.files?.poster?.[0];
  const backdrop = req.files?.backdrop?.[0];
  const video = req.files?.video?.[0];
  const updates = {};

  if (poster) {
    const saved = await saveMediaFile(poster, 'cineverse/posters');
    updates.poster = { url: absoluteMediaUrl(req, saved.url), publicId: saved.publicId };
  }
  if (backdrop) {
    const saved = await saveMediaFile(backdrop, 'cineverse/backdrops');
    updates.backdrop = { url: absoluteMediaUrl(req, saved.url), publicId: saved.publicId };
  }
  if (video) {
    const saved = await saveMediaFile(video, 'cineverse/videos');
    updates.videoUrl = absoluteMediaUrl(req, saved.url);
    updates.videoProvider = 'hosted';
  }
  return updates;
};

export const createMovie = asyncHandler(async (req, res) => {
  const payload = { ...req.body };
  const slug = slugify(payload.slug || payload.title);
  if (await Movie.exists({ slug })) throw new ApiError(409, 'A movie with this slug already exists.');

  const uploads = await processUploads(req);
  if (!uploads.poster?.url && !payload.posterUrl) {
    if (uploads.videoUrl) await removeMediaFile(uploads.videoUrl);
    return failure(res, 400, 'A poster image is required.');
  }

  const movie = await Movie.create({
    ...payload,
    slug,
    poster: uploads.poster || { url: payload.posterUrl },
    ...(uploads.backdrop ? { backdrop: uploads.backdrop } : payload.backdropUrl ? { backdrop: { url: payload.backdropUrl } } : {}),
    ...(uploads.videoUrl ? { videoUrl: uploads.videoUrl, videoProvider: uploads.videoProvider } : {}),
    genres: parseList(payload.genres),
    languages: parseList(payload.languages?.length ? payload.languages : payload.language),
    cast: parseList(payload.cast),
    releaseYear: Number(payload.releaseYear),
    durationMinutes: Number(payload.durationMinutes || 0),
    rating: Number(payload.rating || 0),
    featured: payload.featured === 'true' || payload.featured === true,
    trending: payload.trending === 'true' || payload.trending === true,
    createdBy: req.user._id,
  });

  return success(res, 201, 'Movie created.', { movie });
});

export const updateMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return failure(res, 404, 'Movie not found.');

  const uploads = await processUploads(req);
  if (uploads.poster && movie.poster) await removeMediaFile(movie.poster);
  if (uploads.backdrop && movie.backdrop) await removeMediaFile(movie.backdrop);
  if (uploads.videoUrl && movie.videoUrl) await removeMediaFile(movie.videoUrl);

  const payload = { ...req.body };
  delete payload.posterUrl;
  delete payload.backdropUrl;

  if (payload.title && (!payload.slug || payload.slug !== movie.slug)) payload.slug = slugify(payload.slug || payload.title);
  if (payload.slug && payload.slug !== movie.slug) payload.slug = slugify(payload.slug);

  for (const key of ['genres', 'languages', 'cast']) {
    if (payload[key] !== undefined) payload[key] = parseList(payload[key]);
  }
  for (const key of ['releaseYear', 'durationMinutes', 'rating']) {
    if (payload[key] !== undefined) payload[key] = Number(payload[key]);
  }
  for (const key of ['featured', 'trending']) {
    if (payload[key] !== undefined) payload[key] = payload[key] === 'true' || payload[key] === true;
  }

  const duplicate = await Movie.exists({ slug: payload.slug, _id: { $ne: movie._id } });
  if (duplicate) {
    if (uploads.poster) await removeMediaFile(uploads.poster);
    if (uploads.backdrop) await removeMediaFile(uploads.backdrop);
    if (uploads.videoUrl) await removeMediaFile(uploads.videoUrl);
    throw new ApiError(409, 'This slug is already in use.');
  }

  Object.assign(movie, payload, uploads);
  await movie.save();
  return success(res, 200, 'Movie updated.', { movie });
});

export const deleteMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return failure(res, 404, 'Movie not found.');
  await removeMediaFile(movie.poster);
  if (movie.backdrop) await removeMediaFile(movie.backdrop);
  if (movie.videoUrl) await removeMediaFile(movie.videoUrl);
  await movie.deleteOne();
  return success(res, 200, 'Movie deleted.');
});

export const recordWatch = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) return failure(res, 404, 'Movie not found.');
  movie.views += 1;
  await movie.save({ validateBeforeSave: false });
  if (req.user) {
    await UserActivity.create({ user: req.user._id, type: 'watch', metadata: { movieId: movie._id, title: movie.title } });
  }
  return success(res, 200, 'View recorded.');
});