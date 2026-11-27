import mongoose from 'mongoose';
import Watchlist from '../models/Watchlist.js';
import Favorite from '../models/Favorite.js';
import WatchHistory from '../models/WatchHistory.js';
import UserActivity from '../models/UserActivity.js';
import Movie from '../models/Movie.js';
import { asyncHandler, failure, success, ApiError } from '../utils/response.js';

const movieLookup = [
  { $lookup: { from: 'movies', localField: 'movie', foreignField: '_id', as: 'movie' } },
  { $unwind: '$movie' },
  { $lookup: { from: 'categories', localField: 'movie.category', foreignField: '_id', as: 'movie.categoryInfo' } },
  { $unwind: { path: '$movie.categoryInfo', preserveNullAndEmptyArrays: true } },
];

const validMovie = async (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid movie id.');
  const movie = await Movie.findById(id);
  if (!movie) throw new ApiError(404, 'Movie not found.');
  return movie;
};

export const getWatchlist = asyncHandler(async (req, res) => {
  const items = await Watchlist.aggregate([
    { $match: { user: req.user._id } },
    ...movieLookup,
    { $sort: { createdAt: -1 } },
    { $project: { _id: 1, note: 1, createdAt: 1, movie: 1 } },
  ]);
  return success(res, 200, 'Watchlist loaded.', { items });
});

export const toggleWatchlist = asyncHandler(async (req, res) => {
  const movie = await validMovie(req.params.movieId);
  const existing = await Watchlist.findOne({ user: req.user._id, movie: movie._id });
  if (existing) {
    await existing.deleteOne();
    return success(res, 200, 'Removed from watchlist.', { inWatchlist: false });
  }
  await Watchlist.create({ user: req.user._id, movie: movie._id });
  await UserActivity.create({ user: req.user._id, type: 'watchlist', metadata: { movieId: movie._id, title: movie.title } });
  return success(res, 201, 'Added to watchlist.', { inWatchlist: true });
});

export const getFavorites = asyncHandler(async (req, res) => {
  const items = await Favorite.aggregate([{ $match: { user: req.user._id } }, ...movieLookup, { $sort: { createdAt: -1 } }]);
  return success(res, 200, 'Favourites loaded.', { items });
});

export const toggleFavorite = asyncHandler(async (req, res) => {
  const movie = await validMovie(req.params.movieId);
  const existing = await Favorite.findOne({ user: req.user._id, movie: movie._id });
  if (existing) {
    await existing.deleteOne();
    return success(res, 200, 'Removed from favourites.', { isFavorite: false });
  }
  await Favorite.create({ user: req.user._id, movie: movie._id });
  await UserActivity.create({ user: req.user._id, type: 'favourite', metadata: { movieId: movie._id, title: movie.title } });
  return success(res, 201, 'Added to favourites.', { isFavorite: true });
});

export const getLibraryState = asyncHandler(async (req, res) => {
  const [watchlist, favorites, history] = await Promise.all([
    Watchlist.find({ user: req.user._id }).select('movie'),
    Favorite.find({ user: req.user._id }).select('movie'),
    WatchHistory.find({ user: req.user._id }).select('movie progressSeconds durationSeconds completed lastWatchedAt'),
  ]);
  return success(res, 200, 'Library state loaded.', {
    watchlist: watchlist.map((item) => String(item.movie)),
    favorites: favorites.map((item) => String(item.movie)),
    history: history.map((item) => ({
      movieId: String(item.movie),
      progressSeconds: item.progressSeconds,
      durationSeconds: item.durationSeconds,
      completed: item.completed,
      lastWatchedAt: item.lastWatchedAt,
    })),
  });
});

export const getHistory = asyncHandler(async (req, res) => {
  const items = await WatchHistory.aggregate([
    { $match: { user: req.user._id } },
    ...movieLookup,
    { $sort: { lastWatchedAt: -1 } },
  ]);
  const continueWatching = items.filter((item) => !item.completed && item.progressSeconds > 0).slice(0, 12);
  return success(res, 200, 'Watch history loaded.', { items, continueWatching });
});

export const saveProgress = asyncHandler(async (req, res) => {
  const movie = await validMovie(req.params.movieId);
  const progressSeconds = Math.max(0, Number(req.body.progressSeconds) || 0);
  const durationSeconds = Math.max(0, Number(req.body.durationSeconds) || movie.durationMinutes * 60 || 0);
  const completed = progressSeconds > 0 && durationSeconds > 0 && progressSeconds / durationSeconds >= 0.92;

  await WatchHistory.findOneAndUpdate(
    { user: req.user._id, movie: movie._id },
    {
      $set: { progressSeconds, durationSeconds, completed, lastWatchedAt: new Date() },
      $inc: { watchCount: 1 },
      $setOnInsert: { user: req.user._id, movie: movie._id },
    },
    { upsert: true, new: true },
  );

  return success(res, 200, 'Playback progress saved.', { progressSeconds, durationSeconds, completed });
});

export const removeHistory = asyncHandler(async (req, res) => {
  await WatchHistory.deleteOne({ user: req.user._id, movie: req.params.movieId });
  return success(res, 200, 'History entry removed.');
});

export const clearHistory = asyncHandler(async (req, res) => {
  await WatchHistory.deleteMany({ user: req.user._id });
  return success(res, 200, 'Watch history cleared.');
});