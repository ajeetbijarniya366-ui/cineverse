import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: {
      type: String,
      enum: ['login', 'logout', 'register', 'watch', 'watchlist', 'favourite', 'profile_update'],
      required: true,
    },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
  },
  { timestamps: true },
);

activitySchema.index({ user: 1, createdAt: -1 });

export default mongoose.model('UserActivity', activitySchema);