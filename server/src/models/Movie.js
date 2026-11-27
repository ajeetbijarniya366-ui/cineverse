import mongoose from 'mongoose';

const mediaAssetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
  },
  { _id: false },
);

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Movie title is required'], trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    tagline: { type: String, default: '' },
    description: { type: String, default: '' },
    poster: { type: mediaAssetSchema, required: true },
    backdrop: { type: mediaAssetSchema, default: undefined },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    genres: { type: [String], default: [] },
    language: { type: String, default: 'English' },
    languages: { type: [String], default: ['English'] },
    releaseYear: { type: Number, required: true },
    durationMinutes: { type: Number, default: 0 },
    rating: { type: Number, min: 0, max: 10, default: 0 },
    maturityRating: { type: String, default: 'UA-13+' },
    cast: { type: [String], default: [] },
    director: { type: String, default: '' },
    trailerUrl: { type: String, default: '' },
    videoUrl: { type: String, default: '' },
    videoProvider: { type: String, enum: ['hosted', 'youtube', 'vimeo', 'external'], default: 'hosted' },
    featured: { type: Boolean, default: false },
    trending: { type: Boolean, default: false },
    status: { type: String, enum: ['published', 'draft'], default: 'published' },
    views: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } },
);

// Use a dedicated override field so the movie's UI `language` value
// (Hindi, Tamil, Japanese…) is never interpreted as a MongoDB text language.
movieSchema.index(
  { title: 'text', description: 'text', genres: 'text', cast: 'text' },
  { default_language: 'english', language_override: 'textSearchLanguage' },
);
movieSchema.index({ category: 1, releaseYear: -1 });
movieSchema.index({ trending: 1, rating: -1 });

movieSchema.virtual('categoryInfo', {
  ref: 'Category',
  localField: 'category',
  foreignField: '_id',
  justOne: true,
});

export default mongoose.model('Movie', movieSchema);