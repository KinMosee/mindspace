import express from "express";
import User from "../models/User.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";
import bcrypt from "bcryptjs";

const router = express.Router();

// Get all profiles (for admin)
router.get("/", authenticateToken, requireRole("admin"), async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user profile by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user profile
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { fullName, avatarUrl, password } = req.body;

    const updateData = { fullName, avatarUrl, updatedAt: new Date() };

    // Hash password if provided
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    }).select("-password");

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user role
router.get("/:id/role", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("role");
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ role: user.role });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
