import express from "express";
import mongoose from "mongoose";
import Review from "../models/Review.js";
import Therapist from "../models/Therapist.js";

const router = express.Router();

// Get reviews for a therapist
router.get("/therapist/:therapistId", async (req, res) => {
  try {
    const { therapistId } = req.params;
    const reviews = await Review.find({ therapistId })
      .populate("userId", "fullName email")
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    console.error("Error fetching reviews:", error);
    res.status(500).json({ error: "Failed to fetch reviews" });
  }
});

// Add a review
router.post("/", async (req, res) => {
  try {
    const { therapistId, userId, rating, comment } = req.body;

    // Validate required fields
    if (!therapistId || !userId || !rating) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Check if therapist exists
    const therapist = await Therapist.findById(therapistId);
    if (!therapist) {
      return res.status(404).json({ error: "Therapist not found" });
    }

    // Check if user already reviewed this therapist
    const existingReview = await Review.findOne({ therapistId, userId });
    if (existingReview) {
      return res
        .status(400)
        .json({ error: "You have already reviewed this therapist" });
    }

    const review = new Review({
      therapistId,
      userId,
      rating,
      comment: comment || "",
    });

    await review.save();
    await review.populate("userId", "fullName email");

    res.status(201).json(review);
  } catch (error) {
    console.error("Error creating review:", error);
    res.status(500).json({ error: "Failed to create review" });
  }
});

// Get average rating for a therapist
router.get("/therapist/:therapistId/average", async (req, res) => {
  try {
    const { therapistId } = req.params;
    const result = await Review.aggregate([
      { $match: { therapistId: new mongoose.Types.ObjectId(therapistId) } },
      {
        $group: {
          _id: "$therapistId",
          averageRating: { $avg: "$rating" },
          totalReviews: { $sum: 1 },
        },
      },
    ]);

    if (result.length === 0) {
      return res.json({ averageRating: 0, totalReviews: 0 });
    }

    res.json({
      averageRating: Math.round(result[0].averageRating * 10) / 10,
      totalReviews: result[0].totalReviews,
    });
  } catch (error) {
    console.error("Error calculating average rating:", error);
    res.status(500).json({ error: "Failed to calculate average rating" });
  }
});

// Delete a review
router.delete("/:reviewId", async (req, res) => {
  try {
    const { reviewId } = req.params;
    await Review.findByIdAndDelete(reviewId);
    res.json({ message: "Review deleted successfully" });
  } catch (error) {
    console.error("Error deleting review:", error);
    res.status(500).json({ error: "Failed to delete review" });
  }
});

export default router;
