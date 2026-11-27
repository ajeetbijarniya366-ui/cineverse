import Category from '../models/Category.js';
import Movie from '../models/Movie.js';
import { asyncHandler, failure, success, ApiError } from '../utils/response.js';
import { slugify } from '../utils/slug.js';

export const listCategories = asyncHandler(async (req, res) => {
  const filter = req.query.includeInactive === 'true' ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ name: 1 }).lean();
  const counts = await Movie.aggregate([
    { $match: { status: 'published' } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((item) => [String(item._id), item.count]));
  return success(res, 200, 'Categories loaded.', categories.map((category) => ({ ...category, movieCount: countMap[String(category._id)] || 0 })));
});

export const getCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return failure(res, 404, 'Category not found.');
  return success(res, 200, 'Category loaded.', { category });
});

export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, icon, accent, isActive } = req.body;
  const slug = slugify(req.body.slug || name);
  if (await Category.exists({ slug })) throw new ApiError(409, 'This category already exists.');
  const category = await Category.create({
    name,
    slug,
    description,
    icon,
    accent,
    isActive: isActive !== false && isActive !== 'false',
  });
  return success(res, 201, 'Category created.', { category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return failure(res, 404, 'Category not found.');
  const payload = { ...req.body };
  if (payload.name || payload.slug) payload.slug = slugify(payload.slug || payload.name);
  if (payload.isActive !== undefined) payload.isActive = payload.isActive === true || payload.isActive === 'true';
  if (await Category.exists({ slug: payload.slug, _id: { $ne: category._id } })) {
    throw new ApiError(409, 'This slug is already in use.');
  }
  Object.assign(category, payload);
  await category.save();
  return success(res, 200, 'Category updated.', { category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return failure(res, 404, 'Category not found.');
  const inUse = await Movie.countDocuments({ category: category._id });
  if (inUse) throw new ApiError(409, `This category is used by ${inUse} movie(s). Reassign them before deleting.`);
  await category.deleteOne();
  return success(res, 200, 'Category deleted.');
});