import express from "express";
import Content from "../models/Content.js";
import User from "../models/User.js";
import { authenticateToken, requireRole } from "../middleware/auth.js";

const router = express.Router();

// Get all content (admin sees all, users see published)
router.get("/", authenticateToken, async (req, res) => {
  try {
    const { status, category, search } = req.query;

    let query = {};

    // Non-admin users can only see published content
    if (req.user.role !== "admin") {
      query.status = "published";
    } else if (status) {
      query.status = status;
    }

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const content = await Content.find(query)
      .sort({ createdAt: -1 })
      .populate("authorId", "fullName email");

    res.json(content);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get content by ID
router.get("/:id", async (req, res) => {
  try {
    const content = await Content.findById(req.params.id).populate(
      "authorId",
      "fullName email",
    );

    if (!content) {
      return res.status(404).json({ error: "Content not found" });
    }

    // Increment views
    content.views += 1;
    await content.save();

    res.json(content);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create content (therapist or admin)
router.post("/", authenticateToken, async (req, res) => {
  try {
    const {
      title,
      content: body,
      excerpt,
      category,
      tags,
      coverImage,
      status,
    } = req.body;

    const newContent = new Content({
      title,
      content: body,
      excerpt,
      category,
      tags: tags || [],
      coverImage,
      authorId: req.user._id,
      authorName:
        req.user.fullName || req.user.email?.split("@")[0] || "Unknown",
      status: status || "draft",
    });

    await newContent.save();

    res.status(201).json(newContent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update content (author or admin)
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { title, content, excerpt, category, tags, coverImage, status } =
      req.body;

    const existingContent = await Content.findById(req.params.id);

    if (!existingContent) {
      return res.status(404).json({ error: "Content not found" });
    }

    // Check if user is author or admin
    const isAuthor = existingContent.authorId.toString() === req.user._id;
    const isAdmin = req.user.role === "admin";

    if (!isAuthor && !isAdmin) {
      return res
        .status(403)
        .json({ error: "Not authorized to edit this content" });
    }

    existingContent.title = title;
    existingContent.content = content;
    existingContent.excerpt = excerpt;
    existingContent.category = category;
    existingContent.tags = tags;
    existingContent.coverImage = coverImage;
    existingContent.status = status;
    existingContent.updatedAt = new Date();

    await existingContent.save();

    res.json(existingContent);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete content (author or admin)
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const existingContent = await Content.findById(req.params.id);

    if (!existingContent) {
      return res.status(404).json({ error: "Content not found" });
    }

    // Check if user is author or admin
    const isAuthor = existingContent.authorId.toString() === req.user._id;
    const isAdmin = req.user.role === "admin";

    if (!isAuthor && !isAdmin) {
      return res
        .status(403)
        .json({ error: "Not authorized to delete this content" });
    }

    await Content.findByIdAndDelete(req.params.id);

    res.json({ message: "Content deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
