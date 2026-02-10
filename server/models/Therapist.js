import mongoose from "mongoose";

const therapistSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  bio: {
    type: String,
    default: null,
  },
  hourlyRate: {
    type: Number,
    default: null,
  },
  yearsExperience: {
    type: Number,
    default: null,
  },
  specializations: [
    {
      type: String,
    },
  ],
  phone: {
    type: String,
    default: null,
  },
  location: {
    type: String,
    default: null,
  },
  isAvailable: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Therapist", therapistSchema);
