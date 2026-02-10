import mongoose from "mongoose";

const communityMessageSchema = new mongoose.Schema({
  communityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Community",
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  imageUrl: {
    type: String,
    default: "",
  },
  replyTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "CommunityMessage",
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

communityMessageSchema.index({ communityId: 1, createdAt: -1 });

export default mongoose.model("CommunityMessage", communityMessageSchema);
