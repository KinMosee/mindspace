import express from "express";
import Therapist from "../models/Therapist.js";
import User from "../models/User.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Get all therapists
router.get("/", async (req, res) => {
  try {
    const therapists = await Therapist.find().populate(
      "userId",
      "email fullName avatarUrl",
    );
    res.json(therapists);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get therapist by ID
router.get("/:id", async (req, res) => {
  try {
    const therapist = await Therapist.findById(req.params.id).populate(
      "userId",
      "email fullName avatarUrl",
    );
    if (!therapist) {
      return res.status(404).json({ error: "Therapist not found" });
    }
    res.json(therapist);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get therapist by user ID
router.get("/user/:userId", async (req, res) => {
  try {
    const therapist = await Therapist.findOne({
      userId: req.params.userId,
    }).populate("userId", "email fullName avatarUrl");
    if (!therapist) {
      return res.status(404).json({ error: "Therapist not found" });
    }
    res.json(therapist);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create therapist (admin only)
router.post("/", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    const {
      userId,
      bio,
      hourlyRate,
      yearsExperience,
      specializations,
      isAvailable,
    } = req.body;

    const existingTherapist = await Therapist.findOne({ userId });
    if (existingTherapist) {
      return res.status(400).json({ error: "User is already a therapist" });
    }

    const therapist = new Therapist({
      userId,
      bio,
      hourlyRate,
      yearsExperience,
      specializations: specializations || [],
      isAvailable: isAvailable !== false,
    });

    await therapist.save();

    // Update user role
    await User.findByIdAndUpdate(userId, { role: "therapist" });

    const populatedTherapist = await Therapist.findById(therapist._id).populate(
      "userId",
      "email fullName avatarUrl",
    );
    res.status(201).json(populatedTherapist);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update therapist
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const {
      bio,
      hourlyRate,
      yearsExperience,
      specializations,
      isAvailable,
      phone,
      location,
    } = req.body;
    const therapist = await Therapist.findByIdAndUpdate(
      req.params.id,
      {
        bio,
        hourlyRate,
        yearsExperience,
        specializations,
        isAvailable,
        phone,
        location,
        updatedAt: new Date(),
      },
      { new: true },
    ).populate("userId", "email fullName avatarUrl");
    if (!therapist) {
      return res.status(404).json({ error: "Therapist not found" });
    }
    res.json(therapist);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete therapist
router.delete(
  "/:id",
  authenticateToken,
  requireRole("admin"),
  async (req, res) => {
    try {
      const therapist = await Therapist.findById(req.params.id);
      if (!therapist) {
        return res.status(404).json({ error: "Therapist not found" });
      }

      // Update user role back to user
      await User.findByIdAndUpdate(therapist.userId, { role: "user" });

      // Delete therapist profile
      await Therapist.findByIdAndDelete(req.params.id);

      res.json({ message: "Therapist deleted successfully" });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
);

export default router;
