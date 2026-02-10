import express from "express";
import Community from "../models/Community.js";
import CommunityMember from "../models/CommunityMember.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Get all communities
router.get("/", async (req, res) => {
  try {
    const communities = await Community.find().sort({ createdAt: -1 });
    // Get member count for each community
    const communitiesWithCount = await Promise.all(
      communities.map(async (community) => {
        const count = await CommunityMember.countDocuments({
          communityId: community._id,
        });
        return {
          ...community.toObject(),
          memberCount: count,
        };
      }),
    );
    res.json(communitiesWithCount);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get community by ID
router.get("/:id", async (req, res) => {
  try {
    const community = await Community.findById(req.params.id);
    if (!community) {
      return res.status(404).json({ error: "Community not found" });
    }
    res.json(community);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create community
router.post("/", authenticateToken, async (req, res) => {
  try {
    const { name, description, category, isPublic, profilePicture } = req.body;

    const community = new Community({
      name,
      description,
      category,
      isPublic: isPublic !== false,
      profilePicture: profilePicture || "",
      createdBy: req.user.id,
    });

    await community.save();

    // Auto-join creator as admin
    const member = new CommunityMember({
      communityId: community._id,
      userId: req.user.id,
      role: "admin",
    });
    await member.save();

    res.status(201).json(community);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update community
router.put("/:id", authenticateToken, async (req, res) => {
  try {
    const { name, description, category, isPublic, profilePicture } = req.body;
    const community = await Community.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description,
        category,
        isPublic,
        profilePicture,
        updatedAt: new Date(),
      },
      { new: true },
    );
    if (!community) {
      return res.status(404).json({ error: "Community not found" });
    }
    res.json(community);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete community
router.delete("/:id", authenticateToken, async (req, res) => {
  try {
    const community = await Community.findByIdAndDelete(req.params.id);
    if (!community) {
      return res.status(404).json({ error: "Community not found" });
    }
    // Delete all members
    await CommunityMember.deleteMany({ communityId: req.params.id });
    res.json({ message: "Community deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Join community
router.post("/:id/join", authenticateToken, async (req, res) => {
  try {
    const existingMember = await CommunityMember.findOne({
      communityId: req.params.id,
      userId: req.user.id,
    });

    if (existingMember) {
      return res.status(400).json({ error: "Already a member" });
    }

    const member = new CommunityMember({
      communityId: req.params.id,
      userId: req.user.id,
      role: "member",
    });

    await member.save();
    res.json({ message: "Joined community successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Leave community
router.post("/:id/leave", authenticateToken, async (req, res) => {
  try {
    await CommunityMember.findOneAndDelete({
      communityId: req.params.id,
      userId: req.user.id,
    });
    res.json({ message: "Left community successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get community members
router.get("/:id/members", authenticateToken, async (req, res) => {
  try {
    const members = await CommunityMember.find({
      communityId: req.params.id,
    }).populate("userId", "email fullName avatarUrl");
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check membership
router.get("/:id/membership", authenticateToken, async (req, res) => {
  try {
    const member = await CommunityMember.findOne({
      communityId: req.params.id,
      userId: req.user.id,
    });
    res.json({ isMember: !!member, role: member?.role });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get member count
router.get("/:id/member-count", async (req, res) => {
  try {
    const count = await CommunityMember.countDocuments({
      communityId: req.params.id,
    });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get moderators (admins)
router.get("/:id/moderators", authenticateToken, async (req, res) => {
  try {
    const moderators = await CommunityMember.find({
      communityId: req.params.id,
      role: "admin",
    }).populate("userId", "email fullName avatarUrl");
    res.json(moderators);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user's role in community
router.get("/:id/my-role", authenticateToken, async (req, res) => {
  try {
    const member = await CommunityMember.findOne({
      communityId: req.params.id,
      userId: req.user.id,
    });
    res.json({ role: member?.role || "none" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove member (moderator action with reason)
router.post(
  "/:id/members/:userId/remove",
  authenticateToken,
  async (req, res) => {
    try {
      // Check if requester is admin
      const requesterMember = await CommunityMember.findOne({
        communityId: req.params.id,
        userId: req.user.id,
      });

      if (!requesterMember || requesterMember.role !== "admin") {
        return res
          .status(403)
          .json({ error: "Only moderators can remove members" });
      }

      const { reason } = req.body;

      // Don't allow removing yourself
      if (req.params.userId === req.user.id) {
        return res.status(400).json({ error: "Cannot remove yourself" });
      }

      // Don't allow removing the creator (original admin)
      const community = await Community.findById(req.params.id);
      if (
        community &&
        community.createdBy &&
        community.createdBy.toString() === req.params.userId
      ) {
        return res
          .status(400)
          .json({ error: "Cannot remove the community creator" });
      }

      const deletedMember = await CommunityMember.findOneAndDelete({
        communityId: req.params.id,
        userId: req.params.userId,
      });

      if (!deletedMember) {
        return res.status(404).json({ error: "Member not found" });
      }

      res.json({
        message: "Member removed successfully",
        reason: reason || "No reason provided",
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  },
);

export default router;
