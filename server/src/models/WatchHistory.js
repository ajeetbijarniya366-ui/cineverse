import mongoose from 'mongoose';

const watchHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    movie: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
    progressSeconds: { type: Number, default: 0 },
    durationSeconds: { type: Number, default: 0 },
    completed: { type: Boolean, default: false },
    watchCount: { type: Number, default: 1 },
    lastWatchedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

watchHistorySchema.index({ user: 1, movie: 1 }, { unique: true });
watchHistorySchema.index({ user: 1, lastWatchedAt: -1 });

export default mongoose.model('WatchHistory', watchHistorySchema);