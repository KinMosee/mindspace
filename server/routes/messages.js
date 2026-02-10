import express from "express";
import CommunityMessage from "../models/CommunityMessage.js";
import DirectMessage from "../models/DirectMessage.js";
import { authenticateToken } from "../middleware/auth.js";

const router = express.Router();

// Community Messages

// Get community messages
router.get("/community/:communityId", authenticateToken, async (req, res) => {
  try {
    const messages = await CommunityMessage.find({
      communityId: req.params.communityId,
    })
      .populate("userId", "email fullName avatarUrl")
      .populate({
        path: "replyTo",
        populate: {
          path: "userId",
          select: "email fullName avatarUrl",
        },
      })
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send community message
router.post("/community", authenticateToken, async (req, res) => {
  try {
    const { communityId, content, imageUrl, replyTo } = req.body;

    const message = new CommunityMessage({
      communityId,
      userId: req.user.id,
      content,
      imageUrl: imageUrl || "",
      replyTo: replyTo || null,
    });

    await message.save();

    const populatedMessage = await CommunityMessage.findById(message._id)
      .populate("userId", "email fullName avatarUrl")
      .populate({
        path: "replyTo",
        populate: {
          path: "userId",
          select: "email fullName avatarUrl",
        },
      });

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Direct Messages

// Get direct messages between two users
router.get("/direct/:otherUserId", authenticateToken, async (req, res) => {
  try {
    const messages = await DirectMessage.find({
      $or: [
        { senderId: req.user.id, receiverId: req.params.otherUserId },
        { senderId: req.params.otherUserId, receiverId: req.user.id },
      ],
    })
      .populate("senderId", "email fullName avatarUrl")
      .populate("receiverId", "email fullName avatarUrl")
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(messages.reverse());
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Send direct message
router.post("/direct", authenticateToken, async (req, res) => {
  try {
    const { receiverId, content, imageUrl } = req.body;

    const message = new DirectMessage({
      senderId: req.user.id,
      receiverId,
      content,
      imageUrl: imageUrl || "",
    });

    await message.save();

    const populatedMessage = await DirectMessage.findById(message._id)
      .populate("senderId", "email fullName avatarUrl")
      .populate("receiverId", "email fullName avatarUrl");

    res.status(201).json(populatedMessage);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark messages as read
router.put("/direct/:senderId/read", authenticateToken, async (req, res) => {
  try {
    await DirectMessage.updateMany(
      {
        senderId: req.params.senderId,
        receiverId: req.user.id,
        isRead: false,
      },
      { isRead: true },
    );
    res.json({ message: "Messages marked as read" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get unread message count
router.get("/direct/unread/count", authenticateToken, async (req, res) => {
  try {
    const count = await DirectMessage.countDocuments({
      receiverId: req.user.id,
      isRead: false,
    });
    res.json({ count });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recent messages (for dashboard)
router.get("/recent", authenticateToken, async (req, res) => {
  try {
    const messages = await DirectMessage.find({
      $or: [{ senderId: req.user.id }, { receiverId: req.user.id }],
    })
      .populate("senderId", "email fullName avatarUrl")
      .populate("receiverId", "email fullName avatarUrl")
      .sort({ createdAt: -1 })
      .limit(20);
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete community message (admin/moderator action)
router.delete("/community/:messageId", authenticateToken, async (req, res) => {
  try {
    const message = await CommunityMessage.findById(req.params.messageId);

    if (!message) {
      return res.status(404).json({ error: "Message not found" });
    }

    // Check if user is the message sender or community admin
    const communityMember = await CommunityMember.findOne({
      communityId: message.communityId,
      userId: req.user.id,
    });

    const isMessageSender = message.userId.toString() === req.user.id;
    const isCommunityAdmin =
      communityMember && communityMember.role === "admin";

    if (!isMessageSender && !isCommunityAdmin) {
      return res
        .status(403)
        .json({ error: "Not authorized to delete this message" });
    }

    await CommunityMessage.findByIdAndDelete(req.params.messageId);
    res.json({ message: "Message deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get conversations (unique users with messages)
router.get("/conversations", authenticateToken, async (req, res) => {
  try {
    // Find all messages involving the current user
    const messages = await DirectMessage.find({
      $or: [{ senderId: req.user.id }, { receiverId: req.user.id }],
    })
      .populate("senderId", "email fullName avatarUrl")
      .populate("receiverId", "email fullName avatarUrl")
      .sort({ createdAt: -1 });

    // Get unique users from messages
    const userMap = new Map();
    messages.forEach((msg) => {
      const otherUser =
        typeof msg.senderId === "object" && msg.senderId._id !== req.user.id
          ? msg.senderId
          : typeof msg.receiverId === "object" &&
              msg.receiverId._id !== req.user.id
            ? msg.receiverId
            : null;

      if (otherUser && !userMap.has(otherUser._id)) {
        const unreadCount = messages.filter(
          (m) =>
            ((typeof m.senderId === "object" &&
              m.senderId._id === otherUser._id) ||
              m.senderId === otherUser._id) &&
            m.receiverId === req.user.id &&
            !m.isRead,
        ).length;
        userMap.set(otherUser._id, {
          userId: otherUser._id,
          userName: otherUser.fullName,
          lastMessage: msg.content,
          lastMessageAt: msg.createdAt,
          unreadCount,
        });
      }
    });

    const conversations = Array.from(userMap.values()).sort(
      (a, b) =>
        new Date(b.lastMessageAt).getTime() -
        new Date(a.lastMessageAt).getTime(),
    );

    res.json(conversations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
