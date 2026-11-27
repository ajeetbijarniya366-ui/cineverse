import User from '../models/User.js';
import Movie from '../models/Movie.js';
import Category from '../models/Category.js';
import WatchHistory from '../models/WatchHistory.js';
import UserActivity from '../models/UserActivity.js';
import { asyncHandler, failure, success, ApiError } from '../utils/response.js';

export const overview = asyncHandler(async (_req, res) => {
  const [totalMovies, totalUsers, totalCategories, totalViews, recentActivity, popular] = await Promise.all([
    Movie.countDocuments(),
    User.countDocuments(),
    Category.countDocuments(),
    Movie.aggregate([{ $group: { _id: null, views: { $sum: '$views' } } }]),
    UserActivity.find().sort({ createdAt: -1 }).limit(12).populate('user', 'name email').lean(),
    Movie.find({ status: 'published' }).sort({ views: -1 }).limit(5).select('title slug views poster rating').lean(),
  ]);

  const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);
  const watchStats = await WatchHistory.aggregate([
    { $match: { lastWatchedAt: { $gte: thirtyDaysAgo } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$lastWatchedAt' } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  return success(res, 200, 'Dashboard overview loaded.', {
    stats: {
      totalMovies,
      totalUsers,
      totalCategories,
      totalViews: totalViews[0]?.views || 0,
      activeUsers: await User.countDocuments({ isActive: 'active' }),
    },
    recentActivity,
    popular,
    watchStats,
  });
});

export const listUsers = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Number(req.query.limit) || 10);
  const search = req.query.search || '';
  const filter = search
    ? { $or: [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }] }
    : {};

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    User.countDocuments(filter),
  ]);
  return success(res, 200, 'Users loaded.', users.map((user) => ({ ...user, password: undefined })), {
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const { name, email, role, isActive } = req.body;
  if (role && !['user', 'admin'].includes(role)) throw new ApiError(400, 'Invalid role.');
  if (isActive && !['active', 'suspended'].includes(isActive)) throw new ApiError(400, 'Invalid status.');
  if (email && email.toLowerCase() !== (await User.findById(req.params.id))?.email) {
    const exists = await User.exists({ email: email.toLowerCase(), _id: { $ne: req.params.id } });
    if (exists) throw new ApiError(409, 'Email already in use.');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { $set: { ...(name && { name }), ...(email && { email: email.toLowerCase() }), ...(role && { role }), ...(isActive && { isActive }) } },
    { new: true, runValidators: true },
  );
  if (!user) return failure(res, 404, 'User not found.');
  return success(res, 200, 'User updated.', { user: user.publicProfile() });
});

export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.user._id) === req.params.id) throw new ApiError(400, 'You cannot delete your own account.');
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return failure(res, 404, 'User not found.');
  return success(res, 200, 'User deleted.');
});

export const activity = asyncHandler(async (req, res) => {
  const limit = Math.min(100, Number(req.query.limit) || 30);
  const items = await UserActivity.find().sort({ createdAt: -1 }).limit(limit).populate('user', 'name email').lean();
  return success(res, 200, 'Activity loaded.', { items });
});