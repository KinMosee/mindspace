import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
  therapistId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Therapist",
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5,
  },
  comment: {
    type: String,
    default: "",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index for efficient queries
reviewSchema.index({ therapistId: 1 });
reviewSchema.index({ userId: 1 });
reviewSchema.index({ rating: 1 });

export default mongoose.model("Review", reviewSchema);
